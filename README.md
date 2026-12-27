# christopherrobinson.uk

Source code for [christopherrobinson.uk](https://christopherrobinson.uk), the personal website of Christopher Robinson. The site is built with Astro and includes portfolio pages, blog posts, downloadable templates, project tools, RSS, sitemap generation, and a small vehicle fuel tracking section.

## Tech Stack

- [Astro](https://astro.build/) for routing, content collections, static rendering, and the contact API
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [React](https://react.dev/) for interactive project components
- [Vitest](https://vitest.dev/) for helper tests
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) with Static Assets, Turnstile and Email Service
- `pnpm` for package management

## Requirements

- Node.js 24
- pnpm 12

## Getting Started

Install dependencies:

```sh
pnpm install
```

Start the local development server:

```sh
pnpm dev
```

Astro is configured to use HTTPS locally through Vite's basic SSL plugin.

## Scripts

```sh
pnpm dev      # Start the Astro development server
pnpm build    # Run tests, then build the production site
pnpm deploy   # Build and deploy to Cloudflare from an authenticated shell
pnpm preview  # Preview the production build locally
pnpm test     # Run Vitest tests once
pnpm check    # Run Astro type and template checks
pnpm astro    # Run the Astro CLI
```

## Project Structure

```text
src/
  components/       Astro and React UI components
  config/           Shared site configuration
  content/          Astro content collections
  data/             Static JSON data
  helpers/          Utility functions and tests
  images/           Source images and icons
  layouts/          Page layouts
  pages/            Astro file-based routes and endpoints
  schema/           Content collection schemas
  styles/           Global Tailwind CSS
  types/            Shared TypeScript types

public/
  download/         Downloadable ZIP files
  fonts/            Local font files
  templates/        Template preview HTML and CSS
```

## Content

Content collections are defined in `src/content.config.ts`.

- Blog posts live in `src/content/blog/**/index.md`
- Markdown pages live in `src/content/pages/**/index.md`
- Vehicle fuel-up data lives in `src/content/vehicles/*.json`

Each collection has a schema in `src/schema/`. Blog posts can include local images alongside their `index.md` file.

## Configuration

Shared site metadata is stored in `src/config/index.ts`.

Path aliases are configured in `tsconfig.json`.

## Cloudflare deployment

Connect the repository to Workers Builds with the root directory set to the repository root.
Use Node 24, production branch `main`, and Worker name `christopherrobinson-uk`.

| Setting | Value |
| --- | --- |
| Build command | `pnpm run build` |
| Deploy command | `pnpm exec cf deploy --prebuilt` |

The Astro adapter generates Cloudflare Build Output in `.cloudflare/output/` and Worker
types in `.cloudflare/types/`. Run `pnpm astro sync` after installing dependencies to
generate local types. The adapter prerenders pages and images in Node. Only the contact
API needs a Worker at request time. Sessions are disabled.

### Contact and analytics

1. Configure [Email Sending](https://developers.cloudflare.com/email-service/) for
   `christopherrobinson.uk` and verify the recipient inbox. The Worker sends from
   `contact@christopherrobinson.uk` with the visitor's address as Reply-To.
   The `SEND_EMAIL` binding is declared in `cloudflare.config.ts`.
2. Create a [Turnstile widget](https://developers.cloudflare.com/turnstile/) allowing
   the production hostname and any preview hostname used for testing.
3. Set the following values in Cloudflare. Rebuild after changing public build values.

| Name | Where | Purpose |
| --- | --- | --- |
| `GOOGLE_TAG_MANAGER_ID` | Build variable | Existing analytics container |
| `TURNSTILE_SITE_KEY` | Build variable | Public widget key. Without it the contact page shows an email link. |
| `TURNSTILE_SECRET_KEY` | Worker secret | Server-side verification |
| `CONTACT_EMAIL` | Worker secret | Verified recipient address |

For local development, use the ignored `.env.local` for build variables and
`.dev.vars` for Worker secrets. Unit tests mock verification and delivery.
The form posts to `/api/contact/` and redirects to `/contact/thank-you/` only after
Cloudflare accepts the message. No submission history is stored in the application.

### Cutover

- Check a preview deployment for the custom 404, static headers (`public/_headers`),
  weather-code redirects (`public/_redirects`), downloads, RSS and generated images.
  Test the contact form and confirm delivery and Reply-To in the recipient inbox.
- Attach `christopherrobinson.uk` as the Worker custom domain. Configure permanent
  Cloudflare Redirect Rules for `christopherrobinson.co.uk`, `www.christopherrobinson.co.uk`
  and `www.christopherrobinson.uk` to the HTTPS canonical domain, preserving paths
  and query strings. Ensure these source hostnames have proxied DNS records.
- Retain the old Netlify deployment for rollback and export any required form history
  before retiring it.

## License

This project is licensed under the Apache License 2.0. See [LICENSE](./LICENSE) for details.
