import Link from "next/link";
import { mainNav } from "@/config/navigation";
import { Container } from "./container";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { StickyHeader } from "./sticky-header";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <StickyHeader>
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-2">
          <nav aria-label="Navigation principale" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {mainNav.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-foreground/5 hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-foreground/20 md:block" />
          <ThemeToggle />
          <MobileNav links={mainNav} />
        </div>
      </Container>
    </StickyHeader>
  );
}
