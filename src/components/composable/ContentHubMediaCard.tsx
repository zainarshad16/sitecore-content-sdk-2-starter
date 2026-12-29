import { JSX } from 'react';
import Image from 'next/image';
import { Field, ImageField, Text } from '@sitecore-content-sdk/nextjs';
import { ComponentWithContextProps } from 'lib/component-props';

interface ContentHubMediaFields {
  Title?: Field<string>;
  Summary?: Field<string>;
  Asset?: ImageField;
}

type ContentHubMediaCardProps = ComponentWithContextProps & {
  fields?: ContentHubMediaFields;
};

/**
 * Pure React Server Component (zero 'use client' directive — 0 kB browser JS).
 *
 * Demonstrates two Content SDK 2.x App Router patterns:
 * 1. Reading `page.mode.isEditing` straight from Server props passed by `<AppPlaceholder>`
 *    without opting into Client Components via `useSitecore()`.
 * 2. Rendering Sitecore Content Hub DAM public links via `next/image` (supported by the
 *    `*.sitecorecontenthub.cloud` / `*.stylelabs.io` entries in `next.config.ts`).
 */
export const Default = ({
  fields,
  params,
  page,
}: ContentHubMediaCardProps): JSX.Element => {
  const isEditing = page.mode.isEditing;
  const assetValue = fields?.Asset?.value;
  const imageSrc = typeof assetValue?.src === 'string' ? assetValue.src : '';
  const imageAlt =
    typeof assetValue?.alt === 'string' && assetValue.alt.trim().length > 0
      ? assetValue.alt
      : 'Content Hub DAM asset';

  return (
    <article
      id={params?.RenderingIdentifier || undefined}
      className={`rounded-xl border border-slate-200 bg-white p-6 shadow-sm ${params?.styles ?? ''}`.trim()}
    >
      {isEditing && (
        <div className="mb-3 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
          Server Component • Page Builder Editing Mode
        </div>
      )}

      {imageSrc ? (
        <div className="relative mb-4 aspect-video w-full overflow-hidden rounded-lg bg-slate-100">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      ) : (
        isEditing && (
          <div className="mb-4 flex aspect-video w-full items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-sm text-slate-500">
            Select a Content Hub DAM asset in Page Builder
          </div>
        )
      )}

      <h3 className="text-xl font-semibold text-slate-900">
        <Text field={fields?.Title} />
      </h3>

      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        <Text field={fields?.Summary} />
      </p>
    </article>
  );
};
