"use client";

/* eslint-disable @next/next/no-img-element -- static captures from /public */
import { LoopVideo } from "@/components/marketing/LoopVideo";
import type { CatalogueItem } from "@/lib/marketing/catalogue";

const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;

/** WCAG relative luminance of a #rrggbb colour. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** The palette's text colour if it reads on the card background, else a light or dark ink.
 * (Some templates put their text on cream panels, so palette text is dark on a dark bg.) */
export function readableInk(bg: string, ink: string) {
  const [hi, lo] = [luminance(bg), luminance(ink)].sort((a, b) => b - a);
  if ((hi! + 0.05) / (lo! + 0.05) >= 4.5) return ink;
  return luminance(bg) < 0.18 ? "#fff6e6" : "#17130f";
}

function Price({ price }: { price: CatalogueItem["price"] }) {
  const paid = price.premium && price.paise;
  const off =
    paid && price.comparePaise ? Math.round((1 - price.paise! / price.comparePaise) * 100) : null;
  // Fixed light pill on purpose: it sits on template art in both themes.
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[#17130f] shadow-sm">
      <span className="text-sm font-bold">{paid ? rupees(price.paise!) : "Free"}</span>
      {paid && price.comparePaise ? (
        <s className="text-xs text-[#736b62]">{rupees(price.comparePaise)}</s>
      ) : null}
      {off ? (
        <span className="rounded-full bg-[#b4421f] px-1.5 py-0.5 text-[10px] font-semibold text-white">
          {off}% off
        </span>
      ) : null}
    </span>
  );
}

const phone =
  "absolute top-0 left-1/2 block aspect-[9/18] w-[42%] overflow-hidden rounded-[9cqw] border-[1.4cqw] border-[#17130f] bg-[#17130f] shadow-[0_24px_40px_-18px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-out motion-reduce:transition-none";

/**
 * THE template preview, used everywhere a design is shown (landing, designs page, dashboard,
 * create wizard, editor picker): two tilted phones on the template's own backdrop, which fan out
 * when the surrounding `.group` is hovered or focused. Purely visual — wrap it in a link or
 * button. Only spans, so it is valid inside a button.
 */
export function TemplateShowcase({
  item,
  priority = false,
  compact = false,
}: {
  item: CatalogueItem;
  priority?: boolean;
  /** Small pickers: hide the tagline and the "View design" pill. */
  compact?: boolean;
}) {
  const { theme } = item;
  return (
    <span
      className="@container relative block aspect-[4/5] overflow-hidden rounded-xl"
      style={{ background: theme.bg, color: readableInk(theme.bg, theme.ink) }}
    >
      {theme.image ? (
        <img
          src={theme.image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-55 blur-[2px]"
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 block"
          style={{
            background: `radial-gradient(circle at 50% 30%, color-mix(in srgb, ${theme.accent} 35%, transparent), transparent 65%)`,
          }}
        />
      )}
      <span aria-hidden="true" className="absolute inset-x-0 top-[17%] block h-[75%]">
        <span
          className={`${phone} -translate-x-[30%] translate-y-[3%] rotate-[7deg] group-hover:-translate-x-[14%] group-hover:rotate-[13deg] group-focus-visible:-translate-x-[14%] group-focus-visible:rotate-[13deg]`}
        >
          <img
            src={item.media.screen}
            alt=""
            loading="lazy"
            className="h-full w-full rounded-[7.5cqw] object-cover object-top"
          />
        </span>
        <span
          className={`${phone} -translate-x-[62%] -rotate-[4deg] group-hover:-translate-x-[80%] group-hover:-rotate-[9deg] group-focus-visible:-translate-x-[80%] group-focus-visible:-rotate-[9deg]`}
        >
          <LoopVideo
            poster={item.media.poster}
            mp4={item.media.mp4}
            webm={item.media.webm}
            label={`${item.name} invitation opening`}
            lazy={!priority}
            className="rounded-[7.5cqw]"
          />
        </span>
      </span>
      <span className="absolute inset-x-[4cqw] top-[4cqw] flex items-start justify-between gap-2">
        {item.isNew ? (
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#b4421f]">
            New
          </span>
        ) : (
          <span />
        )}
        <Price price={item.price} />
      </span>
      <span
        className="absolute inset-x-0 bottom-0 block px-[5cqw] pt-[18cqw] pb-[7cqw]"
        style={{ background: `linear-gradient(180deg, transparent, ${theme.bg} 62%)` }}
      >
        <span className="block truncate text-[11px] font-semibold tracking-[0.14em] uppercase">
          {item.styleLabel}
        </span>
        <span className="block truncate font-display text-[clamp(1.1rem,8cqw,2.2rem)] leading-tight font-semibold">
          {item.name}
        </span>
        {!compact && (
          <span className="flex items-end justify-between gap-3">
            <span className="line-clamp-2 text-sm leading-snug">{item.tagline}</span>
            <span className="shrink-0 rounded-full bg-[#17130f] px-3 py-1.5 text-xs font-medium text-white opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
              View design →
            </span>
          </span>
        )}
      </span>
    </span>
  );
}
