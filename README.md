<p align="center">
  <img src="./docs/assets/cover.jpg" alt="Migrating from Sitecore JSS to Content SDK 2.0 (Next.js 16 App Router)" width="100%" />
</p>

<h1 align="center">Sitecore Content SDK 2.0 Starter &amp; JSS Migration Auditor</h1>

<p align="center">
  <strong>Production-verified Next.js 16 App Router starter for Sitecore XM Cloud / SitecoreAI with Content Hub DAM patterns, a Sitecore Search Client Island, and a zero-dependency JSS migration audit CLI.</strong>
</p>

<p align="center">
  <a href="https://zainarshad.hashnode.dev/migrating-sitecore-jss-to-content-sdk-2-nextjs-app-router">
    <img src="https://img.shields.io/badge/Read_Full_Guide-Hashnode-2962FF?style=for-the-badge&logo=hashnode&logoColor=white" alt="Read Full Migration Guide on Hashnode" />
  </a>
  <img src="https://img.shields.io/badge/Content_SDK-v2.5.2-EB1F1F?style=for-the-badge" alt="Sitecore Content SDK 2.5.2" />
  <img src="https://img.shields.io/badge/Next.js-16.2_App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.2 App Router" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/License-Apache_2.0-10B981?style=for-the-badge" alt="Apache 2.0 License" />
</p>

---

This is the companion open-source repository for my production migration guide:
👉 **[Migrating from Sitecore JSS to Content SDK 2.0 (Next.js 16 App Router): Production Checklist & 5 Real Gotchas](https://zainarshad.hashnode.dev/migrating-sitecore-jss-to-content-sdk-2-nextjs-app-router)**

Built directly from the official `@sitecore-content-sdk/nextjs@^2.5.2` `nextjs-app-router` template (`Next.js 16.2`, `React 19`, `next-intl v4`, `Tailwind CSS v4`, 10 direct runtime dependencies) and extended with practical composable DXP patterns you actually need on real XM Cloud / SitecoreAI projects.

---

## What's Added Beyond the Default Content SDK Template

| Addition | Location | Why It Matters |
| :--- | :--- | :--- |
| **JSS → Content SDK 2.0 Audit CLI** | [`scripts/audit-jss-migration.mjs`](./scripts/audit-jss-migration.mjs) | Zero-dependency Node.js scanner that audits any legacy JSS `src/` folder for Pages Router hooks, `<Placeholder>`, `@sitecore-cloudsdk/*`, legacy middleware, and Server vs. Client component ratios before you touch `package.json`. |
| **Content Hub DAM Server Component** | [`src/components/composable/ContentHubMediaCard.tsx`](./src/components/composable/ContentHubMediaCard.tsx) | Pure React Server Component (`0 kB` browser JS) that reads `page.mode.isEditing` directly from `<AppPlaceholder>` props without `'use client'` and optimizes Content Hub DAM public links via `next/image`. |
| **Content Hub `remotePatterns`** | [`next.config.ts`](./next.config.ts) | Pre-whitelists `*.sitecorecontenthub.cloud` and `*.stylelabs.io` alongside `edge*.**` and `xmc-*.**` so `next/image` doesn't throw runtime hostname errors on Content Hub DAM assets. |
| **Sitecore Search Client Island** | [`src/components/composable/SearchIsland.tsx`](./src/components/composable/SearchIsland.tsx) | Isolated `'use client'` leaf boundary for `@sitecore-search/react` that lands strictly in `.sitecore/component-map.client.ts` and pauses live search tracking during Page Builder editing mode. |
| **Composable Search Env Config** | [`.env.remote.example`](./.env.remote.example) | Adds `NEXT_PUBLIC_SEARCH_ENV`, `NEXT_PUBLIC_SEARCH_CUSTOMER_KEY`, and `NEXT_PUBLIC_SEARCH_API_KEY` alongside Sitecore Edge / Design Library variables. |

---

## Run the JSS Migration Audit CLI on Your Existing Repo

Before upgrading dependencies in a legacy Sitecore JSS (Pages Router) codebase, point the included scanner at your existing `src/` directory:

```bash
# Audit this starter (expected: 0 legacy markers)
npm run audit:jss

# Audit an existing legacy Sitecore JSS repository
npm run audit:jss -- ../your-legacy-jss-app/src
```

Or run it directly with Node (zero `npm install` required for the CLI script):

```bash
node scripts/audit-jss-migration.mjs /path/to/your-legacy-jss-app/src
```

### What It Detects
1. **Legacy Pages Router APIs** — `getServerSideProps`, `getStaticProps`, `getStaticPaths`, `next/router`
2. **Legacy JSS Context & Placeholders** — `useSitecoreContext`, `sitecoreContext.pageEditing`, `<Placeholder>`, `@sitecore-jss/*`
3. **Deprecated Cloud SDK Imports** — `@sitecore-cloudsdk/*`
4. **Legacy Middleware References** — `middleware.ts`, `defineMiddleware`, `jss-nextjs/middleware`
5. **Server vs. Client Component Split** — Strips comments before scanning so JSDoc mentions never cause false positives, then flags interactive components missing top-level `'use client'`.

---

## Key Content SDK 2.5.2 Reference Files

Use this starter as a side-by-side reference while migrating an existing repository:

- **`src/proxy.ts`** — Replaces `src/middleware.ts` with `defineProxy(...)` in the required 6-proxy App Router order: `preview → botTracking → locale → multisite → redirects → personalize`.
- **`src/Layout.tsx`, `src/Layout.client.tsx`, & `src/LayoutPlaceholders.tsx`** — Dual layout split so `src/app/global-error.tsx` (`'use client'`) imports `.sitecore/component-map.client` and never pulls Server Components into browser bundles.
- **`src/app/[site]/[locale]/[[...path]]/layout.tsx`** — Calls `setCachedPageParams({ locale, site })` so `notFound()` stays SSG-safe without invoking `headers()`.
- **`src/Bootstrap.tsx` & `src/components/content-sdk/CdpPageView.tsx`** — Replaces `@sitecore-cloudsdk/*` with `initContentSdk(...)`, `@sitecore-content-sdk/analytics-core`, and `@sitecore-content-sdk/events`.
- **`src/app/api/llms-txt/route.ts`** — Built-in `/llms.txt` route handler via `createLlmsTxtRouteHandler` for AI search / LLM discoverability.

---

## Architecture Diagrams

### 1. Request-to-Render Pipeline (`src/proxy.ts` → `<AppPlaceholder>`)
<p align="center">
  <img src="./docs/assets/request-pipeline.gif" alt="Content SDK 2.0 App Router Request-to-Render Pipeline" width="100%" />
</p>

### 2. Dual Component Maps &amp; Server/Client Boundary
<p align="center">
  <img src="./docs/assets/server-client-boundary.gif" alt="Dual Component Maps and Server vs Client Boundary in Content SDK 2.0" width="100%" />
</p>

### 3. Legacy JSS → Content SDK 2.0 Migration Map
<p align="center">
  <img src="./docs/assets/migration-map.gif" alt="Legacy Sitecore JSS to Content SDK 2.0 Migration Map" width="100%" />
</p>

---

## Quick Start

### Prerequisites
- Node.js `20+` (verified on Node `24.x` and npm `11.x`)
- A Sitecore XM Cloud / SitecoreAI environment (for remote Edge rendering & Page Builder editing)

### 1. Clone &amp; Install
```bash
git clone https://github.com/zainarshad16/sitecore-content-sdk-2-starter.git
cd sitecore-content-sdk-2-starter
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.remote.example .env.local
```
Fill in `SITECORE_EDGE_CONTEXT_ID`, `NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID`, `NEXT_PUBLIC_DEFAULT_SITE_NAME`, `SITECORE_EDITING_SECRET`, and optionally your Sitecore Search keys (`NEXT_PUBLIC_SEARCH_CUSTOMER_KEY`, `NEXT_PUBLIC_SEARCH_API_KEY`).

### 3. Generate Dual Component Maps
```bash
npm run sitecore-tools:generate-map
```
Inspect the generated files to see the Server/Client isolation in action:
- `.sitecore/component-map.ts` — includes both `ContentHubMediaCard` (Server Component) and `SearchIsland` (Client Component).
- `.sitecore/component-map.client.ts` — includes only Client Components (`SearchIsland`), keeping `ContentHubMediaCard` out of browser bundles.

### 4. Run Locally
```bash
npm run dev
```

---

## Pre-Launch Migration Checklist

- [ ] `npm run audit:jss -- ./path/to/legacy/src` reports **0** legacy JSS / Pages Router / Cloud SDK hits
- [ ] `src/proxy.ts` preserves `preview → botTracking → locale → multisite → redirects → personalize` with `skip: () => false` on `LocaleProxy` and `AppRouterMultisiteProxy`
- [ ] `redirects.appLocalePrefix` in `sitecore.config.ts` matches `localePrefix` in `src/i18n/routing.ts`
- [ ] Only Server files import `.sitecore/component-map`; `'use client'` files import `.sitecore/component-map.client`
- [ ] `next.config.ts` whitelists your Sitecore Content Hub DAM delivery hostname(s)
- [ ] Live Page Builder drag-and-drop editing and `/llms.txt` verified in staging

---

## Author &amp; Community

Built and maintained by **Zain Arshad** — Sitecore Composable DXP Developer (XM Cloud / SitecoreAI, Content Hub, Sitecore Search), Full-Stack Team Lead, and AI Engineer.

- **Blog &amp; Full Migration Guide:** [zainarshad.hashnode.dev](https://zainarshad.hashnode.dev/migrating-sitecore-jss-to-content-sdk-2-nextjs-app-router)
- **LinkedIn:** [linkedin.com/in/zainarshad16](https://www.linkedin.com/in/zainarshad16/)
- **Sitecore Stack Exchange:** [sitecore.stackexchange.com/users/18523/zain-arshad](https://sitecore.stackexchange.com/users/18523/zain-arshad)
- **X (Twitter):** [@zain_arshad16](https://x.com/zain_arshad16)
- **Email:** [zainarshad110@gmail.com](mailto:zainarshad110@gmail.com)

Questions, edge cases, or PRs adding more composable patterns are always welcome—open an issue or reach out directly!

---

## License &amp; Attribution

Licensed under the [Apache License 2.0](./LICENSE) (where applicable). Built on top of the official [Sitecore Content SDK Next.js App Router](https://doc.sitecore.com/sai/en/developers/content-sdk/sitecore-content-sdk-for-sitecoreai.html) starter template.
