import { afterEach, describe, expect, it, vi } from 'vitest';
import { submitContact } from './contact';

const url = 'https://example.org/api/contact/';
const verified = { success: true, hostname: 'example.org', action: 'contact' };

function setup(overrides = {}) {
  const request = new Request(url, {
    method: 'POST',
    body: new URLSearchParams({
      name: 'Ada',
      email: 'ada@example.org',
      message: 'Hello',
      'cf-turnstile-response': 'token',
      ...overrides,
    }),
  });
  const verify = vi.fn().mockResolvedValue(Response.json(verified));
  vi.stubGlobal('fetch', verify);
  const send = vi.fn().mockResolvedValue({ messageId: 'id' });
  const env = { SEND_EMAIL: { send }, CONTACT_EMAIL: 'inbox@example.org', TURNSTILE_SECRET_KEY: 'secret' };
  return { request, env, verify, send };
}

afterEach(() => vi.unstubAllGlobals());

describe('contact submissions', () => {
  it('sends to the configured inbox before redirecting', async () => {
    const { request, env, send, verify } = setup();
    const response = await submitContact(request, env);
    expect(verify.mock.calls[0][1].body.get('response')).toBe('token');
    expect(send).toHaveBeenCalledWith({
      from: 'contact@christopherrobinson.uk',
      to: env.CONTACT_EMAIL,
      replyTo: 'ada@example.org',
      subject: 'Website enquiry',
      text: 'From: Ada <ada@example.org>\n\nHello',
    });
    expect(response.status).toBe(303);
    expect(response.headers.get('Location')).toBe('/contact/thank-you/');
  });

  it.each([
    { name: ' ' }, { email: 'invalid' }, { message: ' ' }, { message: 'a'.repeat(5001) },
    { subject: 'a'.repeat(61) }, { subject: 'Hi\nBcc: other@example.org' }, { 'cf-turnstile-response': '' },
  ])('rejects invalid fields %s', async (fields) => {
    const { request, env, send, verify } = setup(fields);
    expect((await submitContact(request, env)).status).toBe(400);
    expect(verify).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it.each([{ success: false }, { hostname: 'other.example.org' }, { action: 'login' }])('rejects invalid verification %s', async (change) => {
    const { request, env, send, verify } = setup();
    verify.mockResolvedValue(Response.json({ ...verified, ...change }));
    expect((await submitContact(request, env)).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it.each(['verify', 'send'] as const)('reports %s failures without redirecting', async (stage) => {
    const context = setup();
    context[stage].mockRejectedValue(new Error('Service unavailable'));
    const response = await submitContact(context.request, context.env);
    expect(response.status).toBe(503);
    expect(response.headers.has('Location')).toBe(false);
  });
});
