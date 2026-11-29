import type { Route } from "next";
import { Button as BrandButton, TextLink as BrandTextLink, type ButtonProps } from "@Christus-Veritas-Technologies/brand/components/Button";

/** Internal routes are type-checked (typedRoutes); external links, "#" anchors and mailto/tel render a plain <a>. */
export type Href = Route | `http${string}` | `mailto:${string}` | `tel:${string}` | `#${string}`;

/** The shared CVT button (packages/brand), with `href` narrowed to this app's routes. */
export function Button(props: Omit<ButtonProps, "href"> & { href?: Href }) {
  return <BrandButton {...props} />;
}

export function TextLink(props: { href: Route; children: React.ReactNode }) {
  return <BrandTextLink {...props} />;
}
