"use client";

import { TemplateShowcase } from "@/components/templates/TemplateShowcase";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { CatalogueItem } from "@/lib/marketing/catalogue";
import { track } from "@/lib/analytics";

/** Catalogue card: the shared showcase, linking to the design's page. */
export function TemplateCard({
  item,
  priority = false,
}: {
  item: CatalogueItem;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/templates/${item.slug}`}
      onClick={() => track("template_card_click", { template: item.slug })}
      className="group block rounded-xl focus-visible:outline-offset-4"
    >
      <TemplateShowcase item={item} priority={priority} />
    </Link>
  );
}

/** One generic placeholder after the live designs: more templates are on the way. */
export function MoreComingCard() {
  return (
    <div aria-label="More templates coming soon">
      <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-surface p-6 text-center">
        <div className="relative">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-5 text-[11px] font-semibold tracking-[0.3em] text-muted-foreground uppercase">
            Coming soon
          </p>
          <p className="mt-3 font-display text-3xl leading-tight font-semibold text-ink">
            More
            <span className="block">templates</span>
          </p>
          <p className="mx-auto mt-3 max-w-[14rem] text-sm text-muted-foreground">
            New designs are added regularly.
          </p>
        </div>
      </div>
    </div>
  );
}
