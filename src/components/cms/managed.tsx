'use client';
import {
  createContext,
  useContext,
  createElement,
  Children,
  useState,
  useEffect,
  type ReactNode,
  type HTMLAttributes,
  type ComponentPropsWithRef,
  type JSX,
} from 'react';
import { usePathname } from 'next/navigation';
import Image, { type ImageProps } from 'next/image';
import Link, { type LinkProps } from 'next/link';
import type { CmsField, PublicCms } from '@/lib/cms/types';
import { contentKey } from '@/lib/cms/types';

const Context = createContext<{ data: PublicCms; catalog: boolean } | null>(null);
export function CmsProvider({
  data,
  catalog = false,
  children,
}: {
  data: PublicCms;
  catalog?: boolean;
  children: ReactNode;
}) {
  const [preview, setPreview] = useState<PublicCms | null>(null);
  useEffect(() => {
    if (!catalog || window.parent === window) return;
    function receive(event: MessageEvent) {
      if (event.origin !== location.origin || event.source !== window.parent) return;
      if (event.data?.type === 'godson-cms-preview' && event.data.content?.collections)
        setPreview(event.data.content);
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [catalog]);
  return <Context.Provider value={{ data: preview || data, catalog }}>{children}</Context.Provider>;
}
export function useCms() {
  const context = useContext(Context);
  if (!context) throw new Error('School content provider is missing.');
  return context;
}
function normalize(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}
function useManaged(scope: string) {
  const context = useCms();
  const pathname = usePathname() || '/';
  const route = scope.startsWith('@') ? '@global' : pathname;
  const fields: CmsField[] = [];
  function field(original: string, kind: CmsField['kind'], label: string) {
    const normalized = kind === 'text' ? normalize(original) : original;
    if (
      !normalized ||
      (kind === 'text' && (!/[\p{L}\p{N}]/u.test(normalized) || normalized.length < 2))
    )
      return original;
    const key = contentKey(scope, route, kind, normalized);
    const value = Object.hasOwn(context.data.fields, key) ? context.data.fields[key] : normalized;
    fields.push({ key, kind, label, value, original: normalized });
    if (kind === 'text' && value !== normalized)
      return original.match(/^\s*/)?.[0] + value + (original.match(/\s*$/)?.[0] || '');
    return value === normalized ? original : value;
  }
  function children(value: ReactNode): ReactNode {
    return Children.map(value, (child) =>
      typeof child === 'string'
        ? field(child, 'text', normalize(child).slice(0, 90))
        : typeof child === 'number' && String(child).length > 2
          ? field(String(child), 'text', 'Number: ' + child)
          : child,
    );
  }
  function attributes(props: Record<string, unknown>, tag: string) {
    const next = { ...props };
    for (const key of ['href', 'src', 'srcSet', 'alt', 'title', 'placeholder', 'aria-label']) {
      // A carousel picture has several responsive sources. Its photograph is
      // changed atomically through Homepage slides rather than one source at a time.
      if (scope === 'home_slides' && (key === 'src' || key === 'srcSet')) continue;
      if (typeof props[key] !== 'string') continue;
      const kind =
        key === 'href' || (tag === 'iframe' && key === 'src')
          ? 'link'
          : key === 'src' || key === 'srcSet'
            ? 'image'
            : 'attribute';
      next[key] = field(props[key] as string, kind, tag + ' · ' + key);
    }
    if (context.catalog && fields.length) next['data-cms-fields'] = JSON.stringify(fields);
    return next;
  }
  return { field, children, attributes, fields, catalog: context.catalog };
}
export function CmsElement<T extends keyof JSX.IntrinsicElements>({
  as,
  cmsScope,
  children: original,
  ...props
}: { as: T; cmsScope: string } & ComponentPropsWithRef<T>) {
  const raw = props as Record<string, unknown>;
  const managed = useManaged(cmsScope);
  let children = managed.children(original);
  const next = { ...raw };
  if (raw.dangerouslySetInnerHTML) {
    const html = (raw.dangerouslySetInnerHTML as { __html: string }).__html;
    next.dangerouslySetInnerHTML = {
      __html: managed.field(html, 'html', 'Formatted page content'),
    };
    children = undefined;
  }
  if (
    as === 'option' &&
    raw.value === undefined &&
    typeof original === 'string' &&
    ['Phone', 'Email'].includes(original)
  )
    next.value = original;
  const attributes = managed.attributes(next, as);
  if (managed.catalog && managed.fields.length)
    attributes['data-cms-fields'] = JSON.stringify(managed.fields);
  return createElement(as, attributes, children);
}
export function CmsImage({ cmsScope, ...props }: ImageProps & { cmsScope: string }) {
  const managed = useManaged(cmsScope);
  const attributes = managed.attributes(props as unknown as Record<string, unknown>, 'Image');
  return (
    <Image
      {...(attributes as unknown as ImageProps)}
      alt={(attributes.alt as string) || ''}
      unoptimized={String(attributes.src).startsWith('/api/cms/media/') || props.unoptimized}
    />
  );
}
export function CmsLink({
  cmsScope,
  children,
  ...props
}: LinkProps &
  HTMLAttributes<HTMLAnchorElement> & {
    cmsScope: string;
    children?: ReactNode;
    target?: string;
    rel?: string;
  }) {
  const managed = useManaged(cmsScope);
  const nextChildren = managed.children(children);
  const attributes = managed.attributes(props as unknown as Record<string, unknown>, 'Link');
  return <Link {...(attributes as unknown as LinkProps)}>{nextChildren}</Link>;
}
export function SiteFrame({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  return pathname?.startsWith('/admin') ? (
    <>{children}</>
  ) : (
    <>
      {header}
      {children}
      {footer}
    </>
  );
}
