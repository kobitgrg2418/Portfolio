export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return Response.json({ error: 'Invalid request origin.' }, { status: 403 })
  }
  let data: Record<string, unknown>
  try { data = await request.json() } catch {
    return Response.json({ error: 'Invalid message.' }, { status: 400 })
  }
  if (!data || typeof data !== 'object') return Response.json({ error: 'Invalid message.' }, { status: 400 })
  const field = (key: string) => typeof data[key] === 'string' ? data[key].trim() : ''
  const name = field('name'), email = field('email'), budget = field('budget'), details = field('details')
  if (!name || name.length > 100 || /[\r\n]/.test(name) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || details.length < 10 || details.length > 1500 || budget.length > 100) {
    return Response.json({ error: 'Please check your name, email and project details.' }, { status: 400 })
  }
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM_EMAIL) {
    return Response.json({ error: 'Email delivery is currently unavailable. Please email kobitgrg22@gmail.com directly.' }, { status: 503 })
  }
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: ['kobitgrg22@gmail.com'],
        reply_to: email,
        subject: `Portfolio inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nBudget: ${budget || 'Not specified'}\n\n${details}`,
      }),
      signal: AbortSignal.timeout(15000),
    })
    if (!result.ok) throw new Error('Email provider rejected request')
    return Response.json({ success: true })
  } catch {
    return Response.json({ error: 'Your message could not be sent. Please try again or email kobitgrg22@gmail.com.' }, { status: 502 })
  }
}
