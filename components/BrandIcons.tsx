/**
 * Brand marks drawn inline — the installed lucide build ships no brand icons,
 * and these read better at 15px than a generic substitute.
 */
type Props = { size?: number; className?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function ArrowUpRightIcon({ size = 16, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 12, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 12, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function SunIcon({ size = 12, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1l-1.5 1.5" />
    </svg>
  );
}

export function MoonIcon({ size = 12, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 16, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6Z" />
      <path d="M9 8.6c.2-.4.5-.4.8-.4h.5c.2 0 .4 0 .5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.5c-.1.2-.2.4 0 .6.4.7 1.1 1.4 1.9 1.8.2.1.4.1.6-.1l.5-.5c.2-.2.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.5c0 .4-.2.7-.5.9-.5.4-1.2.5-1.9.3-1.3-.3-2.5-1-3.4-1.9-.9-.9-1.6-2.1-1.9-3.3-.2-.8-.1-1.5.3-2Z" />
    </svg>
  );
}

export function TikTokIcon({ size = 16, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M13.4 3v10.6a3.2 3.2 0 1 1-3.2-3.2c.3 0 .6 0 .9.1" />
      <path d="M13.4 3c.3 2 1.7 3.4 3.7 3.6" />
    </svg>
  );
}

export function InstagramIcon({ size = 16, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ShopeeIcon({ size = 15, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M4.6 7h14.8l-.9 12.2a1.6 1.6 0 01-1.6 1.5H7.1a1.6 1.6 0 01-1.6-1.5L4.6 7z" />
      <path d="M9 7V5.4A3 3 0 0112 2.4a3 3 0 013 3V7" />
    </svg>
  );
}

export function GlobeIcon({ size = 16, className }: Props) {
  return (
    <svg {...base(size)} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.2 9h17.6M3.2 15h17.6" />
      <path d="M12 3c2.4 2.2 3.6 5.2 3.6 9S14.4 18.8 12 21c-2.4-2.2-3.6-5.2-3.6-9S9.6 5.2 12 3Z" />
    </svg>
  );
}
