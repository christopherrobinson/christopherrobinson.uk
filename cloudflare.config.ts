import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'christopherrobinson-uk',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: [
      'nodejs_compat',
    ],
    assets: {
      notFoundHandling: '404-page',
      runWorkerFirst: [
        '/api/contact/',
      ],
    },
    env: {
      CONTACT_EMAIL: bindings.secret(),
      SEND_EMAIL: bindings.sendEmail(),
      TURNSTILE_SECRET_KEY: bindings.secret(),
    },
    observability: {
      enabled: true,
    },
  },
});
