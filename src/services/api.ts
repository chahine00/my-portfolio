// "Services" are files that talk to the outside world (like a server).
// Keeping this code here means the components stay simple and only care about the UI.

// The shape of the data the contact form sends.
export interface ContactMessage {
  name: string
  email: string
  message: string
}

// The site is static files, so a small AWS Lambda (lambda/contact-form) receives the message,
// emails it to contact@axihex.com and sends the visitor an auto-reply from that address,
// through Zoho's mail server. Its password lives only in the Lambda's settings: never put an
// email password in this file, because everything in the frontend is public.
const CONTACT_FORM_URL = 'https://qskbnsj7vyn5agtlqbt6n2fygi0cezvx.lambda-url.eu-central-1.on.aws/'

// "async" means this function does something that takes time (a network request).
// It returns a Promise. "Promise<void>" means "it finishes later and gives back nothing".
export async function sendContactMessage(data: ContactMessage): Promise<void> {
  // fetch() sends a request to a server. "await" waits until the answer comes back.
  // The body is sent as plain text: that's a "simple" request, so the browser sends it
  // without asking the Lambda first (CORS); the Lambda only answers axihex.com.
  const response = await fetch(CONTACT_FORM_URL, {
    method: 'POST', // POST = we are SENDING data
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(data), // turn the object into a JSON text string
  })

  // The Lambda answers with { success: true } or { success: false, message: "…" }.
  const result: { success?: boolean; message?: string } = await response.json().catch(() => ({}))

  // response.ok is true for success codes (200–299).
  // Throwing an error here makes the "catch" block in Contact.tsx run.
  if (!response.ok || result.success !== true) {
    throw new Error(result.message ?? `Failed to send message (${response.status})`)
  }
}
