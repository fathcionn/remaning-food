// Inline brand glyphs — lucide-react dropped brand icons, so we ship our own.
// They scale to the width/height set via className and use currentColor.
type IconProps = React.SVGProps<SVGSVGElement>;

export function AppleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M16.37 1.43c.06.78-.25 1.55-.74 2.12-.52.6-1.37 1.06-2.2.99-.08-.76.29-1.55.77-2.07.53-.59 1.46-1.03 2.17-1.04ZM19.6 17.2c-.36.83-.53 1.2-1 1.94-.65 1.03-1.57 2.31-2.71 2.32-1.01.01-1.27-.66-2.64-.65-1.37.01-1.65.66-2.66.65-1.14-.01-2.01-1.17-2.66-2.2-1.82-2.86-2.01-6.22-.89-8.01.8-1.27 2.06-2.02 3.24-2.02 1.2 0 1.96.66 2.95.66.96 0 1.55-.66 2.94-.66 1.05 0 2.16.57 2.95 1.56-2.59 1.42-2.17 5.12.49 6.41Z" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <rect x="2" y="2" width="20" height="20" rx="5.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function XIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M18.9 2H22l-7.6 8.68L23.3 22h-6.83l-5.35-6.99L4.99 22H1.86l8.13-9.29L1 2h7l4.83 6.39L18.9 2Zm-1.2 18.06h1.69L7.39 3.86H5.58l12.12 16.2Z" />
    </svg>
  );
}

export function LinkedinIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.71h.05c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.29-.03-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9V9Z" />
    </svg>
  );
}
