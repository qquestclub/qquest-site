import Image from "next/image";
import Link from "next/link";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { FOOTER_CONNECT, FOOTER_NAVIGATION, SITE } from "@/content/site";

export function Footer() {
  return (
    <footer className="relative z-20 border-t border-border bg-card py-14 text-sm">
      <LayoutContainer>
        <div className="mb-12 flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label="Qquest. Home"
              className="inline-flex items-center gap-3 rounded-md"
            >
              <Image
                src={SITE.logoPath}
                alt="Qquest. Logo"
                width={36}
                height={36}
                className="size-9 object-contain"
              />
              <span className="text-[1.35rem] font-bold tracking-tight text-foreground">
                {SITE.name}
              </span>
            </Link>
            <p className="mt-3.5 mb-1.5 font-serif text-base italic text-foreground/85">
              {SITE.tagline}
            </p>
            <p className="text-[0.85rem] leading-relaxed text-muted-foreground">
              {SITE.footerDescription}
            </p>
          </div>

          <div className="flex flex-wrap gap-12 sm:gap-16">
            <div>
              <h2 className="mb-3.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground">
                Navigation
              </h2>
              <ul className="flex flex-col gap-2">
                {FOOTER_NAVIGATION.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[0.88rem] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-3.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground">
                Connect
              </h2>
              <ul className="flex flex-col gap-2">
                {FOOTER_CONNECT.map((item) => (
                  <li key={item.href}>
                    {item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[0.88rem] text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <a
                        href={item.href}
                        className="text-[0.88rem] text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-7">
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>{SITE.disclaimer}</p>
            <p className="font-mono">
              © {SITE.copyrightYear} {SITE.copyrightSuffix}
            </p>
          </div>
        </div>
      </LayoutContainer>
    </footer>
  );
}
