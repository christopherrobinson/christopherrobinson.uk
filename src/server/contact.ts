import { z } from 'astro/zod';

const fields = z.object({
  name: z.string().trim().min(1).max(120).regex(/^[^\r\n]+$/),
  email: z.string().trim().max(254).email(),
  subject: z.string().trim().max(60).regex(/^[^\r\n]*$/).default(''),
  message: z.string().trim().min(1).max(5000),
  'cf-turnstile-response': z.string().min(1).max(2048),
});

const headers = {
  'Cache-Control': 'no-store',
  'Content-Type': 'text/plain; charset=utf-8',
  'Referrer-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

type ContactEnv = Pick<Cloudflare.Env, 'CONTACT_EMAIL' | 'TURNSTILE_SECRET_KEY' | 'SEND_EMAIL'>;

export async function submitContact(request: Request, env: ContactEnv) {
  const unavailable = () => new Response('Your message could not be sent. Please try again later.', { status: 503, headers });
  if (!env.CONTACT_EMAIL || !env.TURNSTILE_SECRET_KEY || !env.SEND_EMAIL) return unavailable();

  const form = await request.formData().catch(() => null);
  const result = fields.safeParse(form && Object.fromEntries(form));
  if (!result.success) {
    return new Response('Check your details and complete the security check.', { status: 400, headers });
  }

  const { name, email, subject, message, 'cf-turnstile-response': token } = result.data;
  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
      signal: AbortSignal.timeout(10000),
    });
    if (!verification.ok) return unavailable();
    const check = await verification.json<{ success: boolean; action: string; hostname: string }>();
    if (check.success !== true || check.action !== 'contact' || check.hostname !== new URL(request.url).hostname) {
      return new Response('The security check failed. Please try again.', { status: 403, headers });
    }

    await env.SEND_EMAIL.send({
      from: 'contact@christopherrobinson.uk',
      to: env.CONTACT_EMAIL,
      replyTo: email,
      subject: subject || 'Website enquiry',
      text: `From: ${name} <${email}>\n\n${message}`,
    });
  } catch {
    return unavailable();
  }

  return new Response(null, { status: 303, headers: { ...headers, Location: '/contact/thank-you/' } });
}
