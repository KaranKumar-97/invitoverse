import "server-only";
import { toItem, type CatalogueItem } from "@/lib/marketing/catalogue";
import { withRow } from "./catalogue";
import { prisma } from "@/server/db/prisma";
import { isTemplateSlug, templateManifests, type TemplateSlug } from "@/templates/registry";

export type TemplateOption = {
  slug: TemplateSlug;
  name: string;
  tagline: string;
  styleLabel: string;
  tier: "FREE" | "PREMIUM";
  isNew: boolean;
  swatch: { bg: string; accent: string; text: string };
  /** Everything the shared showcase card needs. */
  item: CatalogueItem;
};

/** Active, non-retired catalogue rows that also have template code registered, in the order set
 * in /admin/templates (docs/19 §4.1; the seed numbers new templates in registry order). */
export async function listAvailableTemplates(): Promise<TemplateOption[]> {
  const rows = await prisma.template.findMany({
    where: { isActive: true, retiredAt: null },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, tier: true, isNew: true, pricePaise: true, comparePaise: true },
  });
  return rows
    .filter((r) => isTemplateSlug(r.slug))
    .map((r) => {
      const m = templateManifests[r.slug as TemplateSlug];
      const c = m.palettes[0].colors;
      return {
        slug: m.slug as TemplateSlug,
        name: m.name,
        tagline: m.tagline,
        styleLabel: m.styleLabel,
        tier: r.tier,
        isNew: r.isNew,
        swatch: { bg: c.bg, accent: c.accent, text: c.text },
        item: withRow(toItem(m, 0), r),
      };
    });
}
