export interface SkipLinkProps {
  readonly href: string;
  readonly label: string;
}

/** Keyboard skip link pointing at the page's main landmark. */
export function SkipLink(props: SkipLinkProps) {
  return (
    <a class="skip-link" href={props.href}>
      {props.label}
    </a>
  );
}
