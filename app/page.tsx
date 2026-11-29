import {
  ArrowUpRightIcon,
  GlobeIcon,
  InstagramIcon,
  ShopeeIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/BrandIcons";
import Rack from "@/components/Rack";
import ThemeToggle from "@/components/ThemeToggle";

const links = [
  {
    label: "WHATSAPP",
    handle: "+62 851-7995-3135",
    href: "https://wa.me/6285179953135",
    icon: WhatsAppIcon,
    primary: true,
  },
  {
    label: "TIKTOK",
    handle: "@affectioned_",
    href: "https://www.tiktok.com/@affectioned_",
    icon: TikTokIcon,
  },
  {
    label: "INSTAGRAM",
    handle: "@affectioned_",
    href: "https://www.instagram.com/affectioned_",
    icon: InstagramIcon,
  },
  {
    label: "SHOPEE",
    handle: "shopee.co.id/affectioned_",
    href: "https://shopee.co.id/affectioned_",
    icon: ShopeeIcon,
  },
  {
    label: "WEBSITE",
    handle: "affectioned.com",
    href: "https://affectioned.com",
    icon: GlobeIcon,
  },
];

export default function Home() {
  return (
    <main className="relative flex min-h-svh flex-col px-[clamp(16px,4vw,28px)]">
      {/* faint floor light — dark theme only, so light mode stays pure white */}
      <div
        aria-hidden
        className="wash pointer-events-none absolute inset-x-0 top-0 h-[62vh] opacity-50"
        style={{
          background:
            "radial-gradient(120% 70% at 50% -12%, color-mix(in srgb, var(--fg) 9%, transparent) 0%, transparent 62%)",
        }}
      />

      <div className="grain" aria-hidden />

      <header className="relative z-10 flex items-center justify-between py-[clamp(16px,2.6vh,26px)]">
        <span className="label-sm text-muted">MAKASSAR — ID · EST. 2023</span>
        <ThemeToggle />
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center py-[clamp(8px,2vh,28px)]">
        <Rack />

        <div className="mt-[clamp(26px,5vh,46px)] text-center">
          <h1 className="display text-[clamp(30px,9.2vw,54px)]">
            AFFECTIONED
            <span className="ml-1 align-super text-[0.28em] font-medium tracking-normal opacity-45">
              ®
            </span>
          </h1>
          <p className="label-sm mt-[clamp(12px,2vh,18px)] text-muted">
            INDEPENDENT STREETWEAR · MAKASSAR
          </p>
        </div>

        <nav
          aria-label="AFFECTIONED links"
          className="mt-[clamp(22px,4vh,38px)] flex flex-col gap-2"
        >
          {links.map(({ label, handle, href, icon: Icon, primary }, i) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`link-row ${primary ? "link-row--primary" : ""}`}
            >
              <span className="label-sm w-5 shrink-0 opacity-45">
                {String(i + 1).padStart(2, "0")}
              </span>

              <span className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex size-[18px] shrink-0 items-center justify-center opacity-80">
                  <Icon size={15} />
                </span>
                <span className="min-w-0">
                  <span className="label block">{label}</span>
                  <span className="label-sm mt-[7px] block truncate opacity-55">
                    {handle}
                  </span>
                </span>
              </span>

              <ArrowUpRightIcon size={16} className="link-arrow shrink-0" />
            </a>
          ))}
        </nav>
      </section>

      <footer className="relative z-10 mx-auto flex w-full max-w-[520px] items-center justify-center py-[clamp(16px,2.6vh,24px)]">
        <span className="label-sm text-muted">© 2026 AFFECTIONED</span>
      </footer>
    </main>
  );
}
