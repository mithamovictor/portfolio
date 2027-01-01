import { forwardRef, ReactNode } from 'react';
import { Link, LinkProps } from 'react-router-dom';

/**
 * Drop-in replacement for next/link — accepts `href` like NextLink so
 * MUI `component={RouterLink} href="..."` keeps working unchanged.
 */
interface RouterLinkProps extends Omit<LinkProps, 'to'> {
  href: string;
  children?: ReactNode;
}

export const RouterLink = forwardRef<HTMLAnchorElement, RouterLinkProps>(({ href, children, ...rest }, ref) => (
  <Link ref={ref} to={href} {...rest}>
    {children}
  </Link>
));
RouterLink.displayName = 'RouterLink';
