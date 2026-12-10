// AWS Lambda that receives the site's contact form (src/services/api.ts), emails the message to
// contact@axihex.com and sends the visitor an auto-reply from contact@axihex.com.
//
// It sends through Zoho's mail server (where axihex.com's mail lives) with an app password made
// for it in Zoho (Account → Security → App Passwords, "lambda-form-auto-reply"). The password is
// only in the Lambda's environment (SMTP_PASS), never in this repo: everything here is public.
//
// Deployed as "axihex-contact-form" in eu-central-1, behind a Function URL (its CORS lets only
// axihex.com call it). To change it: edit, then run ./deploy.sh from this folder.

import nodemailer from 'nodemailer'

const TO = 'contact@axihex.com'
const FROM = { name: 'Axihex', address: 'contact@axihex.com' }

const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.zoho.com',
  port: 465,
  secure: true,
  auth: { user: process.env.SMTP_USER || 'contact@axihex.com', pass: process.env.SMTP_PASS },
})

// Keeps one visitor (by IP) from sending many in a row, while this instance is warm. A light brake
// only: the Function URL's own limits and the honeypot do the rest.
const recent = new Map()
const LIMIT = 5
const WINDOW_MS = 10 * 60 * 1000

const reply = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

const autoReply = (name) => `Hi ${name},

Thanks for reaching out to Axihex. Your message arrived safely.

We read every message ourselves and reply by email, usually within one to two working days. If it's a fit, we start with a short call.

In the meantime, you can see what we're building at https://axihex.com.

Best,
Ali Chahine
Axihex · https://axihex.com

This is an automatic reply to confirm we received your message.`

export const handler = async (event) => {
  if (event.requestContext?.http?.method !== 'POST') return reply(405, { success: false, message: 'Use POST.' })

  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : event.body || ''
    const data = JSON.parse(raw)

    // A hidden field people never see: bots fill in every field, so pretend it worked.
    if (data._honey) return reply(200, { success: true })

    const name = String(data.name || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 200)
    const email = String(data.email || '').trim().slice(0, 200)
    const message = String(data.message || '').trim().slice(0, 5000)

    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return reply(400, { success: false, message: 'Please fill in your name, a valid email and a message.' })
    }

    const ip = event.requestContext?.http?.sourceIp || 'unknown'
    const now = Date.now()
    const times = (recent.get(ip) || []).filter((t) => now - t < WINDOW_MS)
    if (times.length >= LIMIT) {
      return reply(429, { success: false, message: 'Too many messages in a short time. Please try again later.' })
    }
    recent.set(ip, [...times, now])

    // The message to us: pressing "Reply" answers the visitor directly.
    await transport.sendMail({
      from: { name: 'Axihex contact form', address: FROM.address },
      to: TO,
      replyTo: { name, address: email },
      subject: `Website message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    })

    // The auto-reply. It never repeats what they wrote (so it can't be used to send someone else
    // a message from our address), and a failure here doesn't fail the form: we already have it.
    try {
      await transport.sendMail({
        from: FROM,
        to: { name, address: email },
        subject: 'We got your message · Axihex',
        text: autoReply(name.slice(0, 60)),
        headers: { 'Auto-Submitted': 'auto-replied', 'X-Auto-Response-Suppress': 'All' },
      })
    } catch (err) {
      console.error('auto-reply failed', err.message)
    }

    return reply(200, { success: true })
  } catch (err) {
    console.error('send failed', err.message)
    return reply(500, { success: false, message: 'The message could not be sent.' })
  }
}
