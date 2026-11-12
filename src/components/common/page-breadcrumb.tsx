import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export interface PageBreadcrumbItem {
  label: string;
  /** Absent pour la page courante (dernier élément). */
  href?: string;
}

/**
 * Fil d'Ariane à partir d'une liste d'éléments. Le dernier élément est la page courante.
 * Les données structurées (JSON-LD) seront générées à partir de la même liste.
 */
export function PageBreadcrumb({
  items,
  className,
  tone = "default",
}: {
  items: PageBreadcrumbItem[];
  className?: string;
  /** `hero` : couleurs lisibles sur le dégradé du hero. */
  tone?: "default" | "hero";
}) {
  return (
    <Breadcrumb className={className}>
      <BreadcrumbList
        className={
          tone === "hero"
            ? "text-hero-muted [&_[data-slot=breadcrumb-page]]:text-hero-foreground [&_a:hover]:text-hero-foreground"
            : undefined
        }
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <Fragment key={`${item.label}-${index}`}>
              <BreadcrumbItem>
                {isLast || !item.href ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={item.href} />}>{item.label}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {isLast ? null : <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
