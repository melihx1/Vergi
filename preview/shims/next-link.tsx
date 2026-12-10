import * as React from "react";
import { pathToHash } from "./route";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; scroll?: boolean; replace?: boolean };
const Link = React.forwardRef<HTMLAnchorElement, Props>(function Link({ href, prefetch: _p, scroll: _s, replace: _r, ...rest }, ref) {
  const h = href.startsWith("/") ? `#${pathToHash(href)}` : href;
  return <a ref={ref} href={h} {...rest} />;
});
export default Link;
