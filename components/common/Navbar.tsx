"use client";

import { Menu, Monitor, Moon, Sun, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { ModeToggle } from "@/components/common/ModeToggleBtn";
import { MotionToggle } from "@/components/common/MotionToggle";
import { NAV_CTA, NAV_LINKS, SITE } from "@/content/site";
import { cn } from "@/lib/utils";

function isLinkActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const emptySubscribe = () => () => {};

function DrawerThemeSelector() {
  const { theme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const currentTheme = mounted ? (theme ?? "system") : "system";
  const options = [
    { id: "light", label: "Light", Icon: Sun },
    { id: "dark", label: "Dark", Icon: Moon },
    { id: "system", label: "System", Icon: Monitor },
  ] as const;

  return (
    <div className="space-y-2">
      <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
        Theme
      </p>
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Color theme">
        {options.map(({ id, label, Icon }) => {
          const active = currentTheme === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = React.useState(false);
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const menuBtnRef = React.useRef<HTMLButtonElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const swipeDeltaRef = React.useRef(0);

  const openDrawer = React.useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setOpen(true);
    closeBtnRef.current?.focus();
  }, []);

  const closeDrawer = React.useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setOpen(false);
  }, []);

  const handleDialogClose = React.useCallback(() => {
    if (panelRef.current) {
      panelRef.current.style.transform = "";
    }
    setOpen(false);
    menuBtnRef.current?.focus();
  }, []);

  const handleBackdropClick = React.useCallback(
    (event: React.MouseEvent<HTMLDialogElement>) => {
      const panel = panelRef.current;
      if (!panel) {
        if (event.target === dialogRef.current) closeDrawer();
        return;
      }
      const rect = panel.getBoundingClientRect();
      const outsidePanel =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (outsidePanel) {
        closeDrawer();
      }
    },
    [closeDrawer],
  );

  const handleTouchStart = React.useCallback(
    (event: React.TouchEvent<HTMLDivElement>) => {
      const touch = event.touches[0];
      if (!touch) return;
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      swipeDeltaRef.current = 0;
    },
    [],
  );

  const handleTouchMove = React.useCallback(
    (event: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      const touch = event.touches[0];
      const panel = panelRef.current;
      if (!start || !touch || !panel) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (dx > 8 && Math.abs(dx) > Math.abs(dy)) {
        swipeDeltaRef.current = dx;
        panel.style.transform = `translateX(${dx}px)`;
      }
    },
    [],
  );

  const handleTouchEnd = React.useCallback(() => {
    const panel = panelRef.current;
    const dx = swipeDeltaRef.current;
    touchStartRef.current = null;
    swipeDeltaRef.current = 0;
    if (panel) {
      panel.style.transform = "";
    }
    if (dx >= 64) {
      closeDrawer();
    }
  }, [closeDrawer]);

  const joinActive = isLinkActive(pathname, NAV_CTA.href);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur-md supports-backdrop-filter:bg-background/80">
      <LayoutContainer className="flex h-[4.5rem] items-center justify-between gap-4 sm:gap-6">
        <Link
          href="/"
          aria-label="Qquest. Home"
          className="inline-flex shrink-0 items-center gap-3 rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Image
            src={SITE.logoPath}
            alt="Qquest. Logo"
            width={38}
            height={38}
            priority
            className="size-[38px] object-contain"
          />
          <span className="text-[1.35rem] font-bold tracking-tight text-foreground">
            {SITE.name}
          </span>
        </Link>

        <div className="hidden items-center gap-3.5 md:flex lg:gap-6">
          <nav aria-label="Main">
            <ul className="flex items-center gap-3.5 lg:gap-6">
              {NAV_LINKS.map((item) => {
                const active = isLinkActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-block rounded-sm px-1.5 py-1 text-[0.92rem] font-medium transition-colors",
                        active
                          ? "font-semibold text-foreground after:absolute after:inset-x-1 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href={NAV_CTA.href}
                  aria-current={joinActive ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center justify-center rounded-[4px] border-[1.5px] border-[var(--brand-accent)] px-3.5 py-1.5 text-[0.92rem] font-semibold transition-all",
                    joinActive
                      ? "bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] underline decoration-2 underline-offset-4"
                      : "text-[var(--brand-accent)] hover:bg-[var(--brand-accent)] hover:text-[var(--brand-accent-foreground)] hover:shadow-[0_4px_14px_var(--brand-accent-tint)]",
                  )}
                >
                  {NAV_CTA.label}
                </Link>
              </li>
            </ul>
          </nav>
          <ModeToggle />
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ModeToggle />
          <button
            ref={menuBtnRef}
            type="button"
            onClick={openDrawer}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            aria-label="Open navigation menu"
            className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-muted"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </LayoutContainer>

      <dialog
        id="mobile-nav-drawer"
        ref={dialogRef}
        aria-label="Mobile navigation"
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
        className="drawer-dialog md:hidden"
      >
        <div
          ref={panelRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="drawer-panel flex h-full w-full flex-col justify-between border-l border-border bg-background p-5 text-foreground shadow-2xl touch-pan-y"
        >
          <div>
            <div className="flex items-center justify-between border-b border-border pb-4">
              <Link
                href="/"
                onClick={closeDrawer}
                aria-label="Qquest. Home"
                className="inline-flex items-center gap-2.5 rounded-md"
              >
                <Image
                  src={SITE.logoPath}
                  alt="Qquest. Logo"
                  width={32}
                  height={32}
                  className="size-8 object-contain"
                />
                <span className="text-lg font-bold tracking-tight">
                  {SITE.name}
                </span>
              </Link>
              <button
                ref={closeBtnRef}
                type="button"
                autoFocus
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="inline-flex size-9 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:bg-muted"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-5">
              <ul className="flex flex-col gap-1.5">
                {NAV_LINKS.map((item) => {
                  const active = isLinkActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeDrawer}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-md border-l-2 px-3 py-2.5 text-base font-medium transition-colors",
                          active
                            ? "border-foreground bg-muted/70 font-semibold text-foreground"
                            : "border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                        )}
                      >
                        <span>{item.label}</span>
                        {active && (
                          <span className="font-mono text-xs text-foreground">
                            Current
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
                <li className="pt-2">
                  <Link
                    href={NAV_CTA.href}
                    onClick={closeDrawer}
                    aria-current={joinActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center justify-center rounded-[4px] border-[1.5px] border-[var(--brand-accent)] px-4 py-2.5 text-base font-semibold transition-colors",
                      joinActive
                        ? "bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] underline decoration-2 underline-offset-4"
                        : "text-[var(--brand-accent)] hover:bg-[var(--brand-accent)] hover:text-[var(--brand-accent-foreground)]",
                    )}
                  >
                    {NAV_CTA.label}
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            <DrawerThemeSelector />
            <div className="space-y-2">
              <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                Motion &amp; 3D
              </p>
              <MotionToggle className="w-full justify-center" />
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
