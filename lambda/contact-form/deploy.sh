#!/bin/sh
# Deploys the contact form Lambda (index.mjs). Needs the AWS CLI with the "axihex" profile.
# First time, or to change the Zoho app password: SMTP_PASS=xxxx ./deploy.sh
# Otherwise just ./deploy.sh (the password already set on the Lambda is kept).
set -e
cd "$(dirname "$0")"
export AWS_PROFILE=axihex AWS_REGION=eu-central-1
NAME=axihex-contact-form
ROLE=axihex-contact-form-role

npm ci --omit=dev --silent
rm -f function.zip && zip -qr function.zip index.mjs package.json node_modules

if ! aws iam get-role --role-name $ROLE >/dev/null 2>&1; then
  aws iam create-role --role-name $ROLE --assume-role-policy-document \
    '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}' >/dev/null
  aws iam attach-role-policy --role-name $ROLE --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
  sleep 10 # a new role takes a moment before Lambda can use it
fi
ROLE_ARN=$(aws iam get-role --role-name $ROLE --query Role.Arn --output text)

if aws lambda get-function --function-name $NAME >/dev/null 2>&1; then
  aws lambda update-function-code --function-name $NAME --zip-file fileb://function.zip >/dev/null
  aws lambda wait function-updated --function-name $NAME
  if [ -n "$SMTP_PASS" ]; then
    aws lambda update-function-configuration --function-name $NAME \
      --environment "Variables={SMTP_USER=contact@axihex.com,SMTP_HOST=smtp.zoho.com,SMTP_PASS=$SMTP_PASS}" >/dev/null
    aws lambda wait function-updated --function-name $NAME
  fi
else
  [ -n "$SMTP_PASS" ] || { echo "First deploy: run with SMTP_PASS=<Zoho app password>"; exit 1; }
  aws lambda create-function --function-name $NAME --runtime nodejs22.x --handler index.handler \
    --role "$ROLE_ARN" --zip-file fileb://function.zip --timeout 15 --memory-size 256 \
    --environment "Variables={SMTP_USER=contact@axihex.com,SMTP_HOST=smtp.zoho.com,SMTP_PASS=$SMTP_PASS}" >/dev/null
  aws lambda wait function-active --function-name $NAME
fi

CORS='AllowOrigins=https://axihex.com,https://www.axihex.com,http://localhost:5173,AllowMethods=POST,AllowHeaders=content-type,MaxAge=86400'
if aws lambda get-function-url-config --function-name $NAME >/dev/null 2>&1; then
  aws lambda update-function-url-config --function-name $NAME --auth-type NONE --cors "$CORS" >/dev/null
else
  aws lambda create-function-url-config --function-name $NAME --auth-type NONE --cors "$CORS" >/dev/null
  aws lambda add-permission --function-name $NAME --statement-id public-url --action lambda:InvokeFunctionUrl \
    --principal '*' --function-url-auth-type NONE >/dev/null
  aws lambda add-permission --function-name $NAME --statement-id public-invoke --action lambda:InvokeFunction \
    --principal '*' --invoked-via-function-url >/dev/null
fi
rm -f function.zip
echo "URL: $(aws lambda get-function-url-config --function-name $NAME --query FunctionUrl --output text)"
