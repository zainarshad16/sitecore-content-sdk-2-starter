'use client';

import { JSX, ReactNode, useState } from 'react';
import { useSitecore } from '@sitecore-content-sdk/nextjs';

export interface SearchIslandProps {
  placeholder?: string;
  children?: ReactNode;
}

/**
 * Isolated Client Leaf Island for Sitecore Search (`@sitecore-search/react`).
 *
 * Why keep this in its own `'use client'` module?
 * - Registered in `.sitecore/component-map.client.ts` only, so search state and hooks
 *   never force surrounding Server Component layouts into browser bundles.
 * - Guards against firing Sitecore Search tracking/analytics events while authors edit
 *   pages inside XM Cloud / SitecoreAI Page Builder (`page.mode.isEditing`).
 *
 * To enable live Sitecore Search widgets:
 * 1. `npm install @sitecore-search/react @sitecore-search/ui`
 * 2. Populate `NEXT_PUBLIC_SEARCH_CUSTOMER_KEY` & `NEXT_PUBLIC_SEARCH_API_KEY` in `.env.local`
 * 3. Wrap `{children}` below with `<WidgetsProvider env={...} customerKey={...} apiKey={...}>`
 */
export const Default = ({
  placeholder = 'Search pages and Content Hub assets...',
  children,
}: SearchIslandProps): JSX.Element => {
  const { page } = useSitecore();
  const [query, setQuery] = useState('');

  if (page.mode.isEditing) {
    return (
      <div className="rounded-xl border-2 border-dashed border-indigo-400 bg-indigo-50/60 p-4 text-sm text-indigo-900">
        <strong>Sitecore Search Island</strong> — Live search widgets and analytics events
        are paused while editing in Page Builder.
      </div>
    );
  }

  const isConfigured = Boolean(
    process.env.NEXT_PUBLIC_SEARCH_CUSTOMER_KEY && process.env.NEXT_PUBLIC_SEARCH_API_KEY
  );

  return (
    <section
      aria-label="Sitecore Search"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
        />
        <span className="shrink-0 rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
          {isConfigured ? 'Search Ready' : 'Configure Env'}
        </span>
      </div>

      {/* Replace with <WidgetsProvider> from @sitecore-search/react when connected */}
      {children}
    </section>
  );
};
