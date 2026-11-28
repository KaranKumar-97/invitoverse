"use client";

/* eslint-disable @next/next/no-img-element -- scene art, sized by layout */
import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { BRAND } from "@/lib/brand";
import { monogram, orderedNames } from "@/lib/invitation/couple";
import { dateParts, formatTime, formatTimeRange } from "@/lib/invitation/dates";
import type { InvitationEvent } from "@/lib/invitation/schema";
import { useInvitation } from "@/invitation-kit/context";
import { useCountdown } from "@/invitation-kit/countdown/useCountdown";
import { EventActions } from "@/invitation-kit/events/EventActions";
import { ScratchReveal } from "@/invitation-kit/interactive/ScratchReveal";
import { Gallery } from "@/invitation-kit/media/Gallery";
import { KitImage } from "@/invitation-kit/media/KitImage";
import { VideoBlock } from "@/invitation-kit/media/VideoBlock";
import { Reveal } from "@/invitation-kit/motion/Reveal";
import { ScrollMotion } from "@/invitation-kit/motion/ScrollMotion";
import type { SectionProps } from "@/invitation-kit/types";
import { ART, VIDEOS, type ArtImage } from "./art";

// ───────────── Shared ─────────────

function Art({
  img,
  className = "",
  style,
}: {
  img: ArtImage;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <img
      src={img.src}
      alt=""
      width={img.w}
      height={img.h}
      loading="lazy"
      className={className}
      style={style}
    />
  );
}

function Title({ children, rule = ART.divider1 }: { children: ReactNode; rule?: ArtImage }) {
  return (
    <Reveal className="mb-6 flex flex-col items-center text-center">
      <h2 className="f-script mg-gold text-[clamp(2.4rem,12cqw,3rem)] leading-[1.15]">
        {children}
      </h2>
      <Art img={rule} className="mt-1 w-[62%]" />
    </Reveal>
  );
}

/** The main ceremony: the event on the wedding date that looks like the wedding, else the last. */
function mainEvent(events: readonly InvitationEvent[], weddingDate: string) {
  const day = events.filter((e) => e.date === weddingDate);
  return (
    day.find((e) => e.icon === "mandap" || e.icon === "rings") ??
    day[0] ??
    events[events.length - 1]
  );
}

// ───────────── Hero + date ─────────────

/** The couple scene (looping film) with the names inside the arch, then "The Date". */
export function Hero({ data }: SectionProps) {
  const c = data.content;
  const [first, second] = orderedNames(c.couple);
  const { reducedMotion } = useInvitation();
  const film = useRef<HTMLVideoElement>(null);
  const move = Boolean(data.options.scrollMotion) && !reducedMotion;

  useEffect(() => {
    const v = film.current;
    if (!v || reducedMotion || !v.canPlayType?.("video/mp4")) return;
    v.play().catch(() => {});
  }, [reducedMotion]);

  const nameSize = Math.max(first.length, second.length) > 8 ? "text-[7cqw]" : "text-[9.4cqw]";

  // A 9:16 box sized like the film's object-cover, so positions are % of the artwork itself and the
  // names stay inside the garlanded frame painted in the sky.
  const scene = (
    <div className="mg-scene absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <video
        ref={film}
        src={VIDEOS.couple.src}
        poster={ART.couple.src}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="mg-frame absolute flex flex-col items-center justify-center text-center">
        <h1 id="invite-title" tabIndex={-1} className="outline-none">
          <span className={`f-display block leading-[1.15] ${nameSize}`}>{first}</span>
          <span className="block text-[4cqw] leading-none italic">&amp;</span>
          <span className={`f-display block leading-[1.15] ${nameSize}`}>{second}</span>
        </h1>
      </div>
      {/* Just under the frame, on the pale sky. */}
      <p className="mg-below absolute inset-x-0 text-center text-[2.6cqw] font-semibold tracking-[0.24em] uppercase">
        {c.city ? `Wedding in ${c.city}` : "We are getting married"}
      </p>
    </div>
  );

  return (
    <section className="relative">
      <div className="mg-stage relative h-[100dvh] min-h-[34rem] overflow-hidden bg-[#cbb894]">
        {move ? (
          <ScrollMotion to={{ y: 90 }} distance={1} className="absolute inset-0">
            {scene}
          </ScrollMotion>
        ) : (
          <div className="absolute inset-0">{scene}</div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24"
          style={{ background: "linear-gradient(180deg, transparent, var(--c-bg))" }}
        />
      </div>
      <TheDate data={data} />
    </section>
  );
}

function DateTile({ value, small }: { value: string; small?: boolean }) {
  return (
    <div className="mg-tile grid aspect-[5/6] w-full place-items-center px-1 select-none">
      <span
        className={`leading-none ${small ? "text-[clamp(1rem,5cqw,1.35rem)]" : "text-[clamp(1.9rem,9cqw,2.4rem)]"}`}
        style={{ color: "var(--c-text)", fontFamily: "var(--f-heading)" }}
      >
        {value}
      </span>
    </div>
  );
}

/** Day · month · year on three tiles, scratched (or tapped) open. */
function TheDate({ data }: Pick<SectionProps, "data">) {
  const p = dateParts(data.content.weddingDate);
  const scratch = Boolean(data.options.scratchDate);
  const tiles: Array<[string, string, boolean]> = [
    ["Day", p.day, false],
    ["Month", p.month, true],
    ["Year", p.year, false],
  ];
  return (
    <div className="relative overflow-hidden px-6 pt-16 pb-12 text-center">
      <Art img={ART.spray2} className="absolute -top-2 -left-8 w-[44%] opacity-90" />
      <Art img={ART.spray1} className="absolute -top-2 -right-9 w-[44%] -scale-x-100 opacity-90" />
      <div className="relative pt-14">
        <Title rule={ART.divider2}>The Date</Title>
        {scratch && <p className="mg-eyebrow -mt-2 mb-5">✦ Scratch to reveal the date ✦</p>}
        <Reveal className="mx-auto grid w-[min(86cqw,21rem)] grid-cols-3 gap-3">
          {tiles.map(([label, value, small]) =>
            scratch ? (
              <ScratchReveal
                key={label}
                label=""
                threshold={0.45}
                foil={["#a9813f", "#f3dfa8"]}
                surfaceStyle={{ borderRadius: 14 }}
                tapClassName="mt-1.5 no-underline mg-eyebrow opacity-100"
                tapLabel={
                  <>
                    {label}
                    <span className="sr-only"> — tap to reveal</span>
                  </>
                }
              >
                <DateTile value={value} small={small} />
              </ScratchReveal>
            ) : (
              <div key={label}>
                <DateTile value={value} small={small} />
                <p className="mg-eyebrow mt-3">{label}</p>
              </div>
            ),
          )}
        </Reveal>
        <p className="mt-6 text-lg italic" style={{ color: "var(--c-muted)" }}>
          {p.weekday}
        </p>
      </div>
    </div>
  );
}

// ───────────── Invitation inside the arch ─────────────

/** Invocation, both partners and their parents inside the carved arch. */
export function Couple({ data }: SectionProps) {
  const { couple, families, invocation } = data.content;
  const people =
    couple.order === "GROOM_FIRST"
      ? [
          { p: couple.groom, fam: families.groom },
          { p: couple.bride, fam: families.bride },
        ]
      : [
          { p: couple.bride, fam: families.bride },
          { p: couple.groom, fam: families.groom },
        ];
  const photos = data.content.media.couplePhotos.slice(0, 2);
  return (
    <section className="relative min-h-[161cqw] pt-6 pb-[24cqw] text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `url(${ART.arch.src})`,
          // Stretches with long content so the pillars always frame the text.
          backgroundSize: "100% 100%",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
      />
      <div className="relative mx-auto w-[60cqw] pt-[30cqw]">
        {invocation && <p className="mg-gold text-lg">{invocation}</p>}
        <p className="mg-eyebrow mt-4 text-[0.62rem]">You are invited to the wedding of</p>
        <h2 className="sr-only">{orderedNames(couple).join(" and ")}</h2>
        {people.map(({ p, fam }, i) => (
          <Reveal key={i}>
            {i === 1 && <p className="f-script mg-gold my-2 text-3xl">With</p>}
            {photos[i] && (
              <div className="mg-arch-photo mx-auto mt-4 w-28">
                <KitImage media={photos[i]} sizes="112px" alt="" className="h-full w-full" />
              </div>
            )}
            <p className="f-script mg-gold text-[clamp(2.6rem,13cqw,3.2rem)] leading-[1.2]">
              {p.firstName}
            </p>
            {(fam.label || fam.lines.length > 0) && (
              <>
                {fam.label && <p className="mg-eyebrow">{fam.label}</p>}
                {fam.lines.map((l) => (
                  <p key={l} className="text-[1.05rem]">
                    {l}
                  </p>
                ))}
              </>
            )}
            {p.shortBio && (
              <p className="mt-2 text-[0.95rem] italic" style={{ color: "var(--c-muted)" }}>
                {p.shortBio}
              </p>
            )}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ───────────── Welcome + blessing ─────────────

export function Greeting({ data }: SectionProps) {
  const g = data.guest;
  const c = data.content;
  return (
    <section className="relative overflow-hidden px-10 py-14 text-center">
      <Art img={ART.vineLeft} className="absolute bottom-2 -left-10 w-[34%]" />
      <Art img={ART.vineRight} className="absolute -right-10 bottom-2 w-[34%]" />
      <div className="relative">
        <Reveal as="p" className="f-script mg-gold text-[2.4rem] leading-tight">
          {g ? g.greeting || `Dear ${g.displayName},` : "Dear Friends and Family"}
        </Reveal>
        {c.messages.welcome && (
          <Reveal as="p" className="mx-auto mt-4 max-w-[20rem] text-[1.15rem] leading-relaxed">
            {c.messages.welcome}
          </Reveal>
        )}
        {g?.personalNote && (
          <Reveal as="p" className="mt-4 italic" style={{ color: "var(--c-muted)" }}>
            “{g.personalNote}”
          </Reveal>
        )}
        <Reveal className="mt-8 flex justify-center">
          <Art img={ART.divider2} className="w-[56%]" />
        </Reveal>
      </div>
    </section>
  );
}

export function Message({ data }: SectionProps) {
  const text = data.content.messages.invitation;
  if (!text) return null;
  return (
    <section className="px-8 py-10 text-center">
      <Reveal className="mx-auto max-w-[22rem]">
        <p className="inv-pre-line mg-gold text-[1.25rem] leading-relaxed">{text}</p>
      </Reveal>
    </section>
  );
}

// ───────────── Wedding timeline ─────────────

const EVENT_ART: Record<InvitationEvent["icon"], ArtImage> = {
  mehndi: ART.eventBride,
  haldi: ART.eventBride,
  music: ART.eventMusic,
  baraat: ART.eventMusic,
  rings: ART.eventBride,
  mandap: ART.eventBride,
  reception: ART.eventReception,
  cocktail: ART.eventReception,
  puja: ART.eventDinner,
  generic: ART.eventDinner,
};

/**
 * A gold blossom on the timeline that follows the reader: it sits level with the middle of the
 * screen, moving down (and turning) as they scroll down and back up as they scroll up.
 */
function TimelineBlossom() {
  const ref = useRef<HTMLImageElement>(null);
  const { reducedMotion } = useInvitation();

  useEffect(() => {
    const el = ref.current;
    const track = el?.parentElement;
    if (!el || !track || reducedMotion) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = track.getBoundingClientRect();
      const y = Math.min(r.height, Math.max(0, window.innerHeight * 0.55 - r.top));
      el.style.transform = `translate3d(0, ${y}px, 0) rotate(${y * 0.5}deg)`;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  return (
    <img
      ref={ref}
      src={ART.timelineFlower.src}
      alt=""
      aria-hidden="true"
      width={ART.timelineFlower.w}
      height={ART.timelineFlower.h}
      className="mg-blossom pointer-events-none absolute"
    />
  );
}

/** Each function on a centre line, art and details alternating sides. */
export function Events({ data }: SectionProps) {
  return (
    <section className="px-4 py-12">
      <Title rule={ART.divider3}>Wedding Timeline</Title>
      <div className="relative mx-auto max-w-[26rem]">
        <TimelineBlossom />
        <ol aria-label="Events" className="mg-timeline relative">
          {data.content.events.map((e, i) => {
            const p = dateParts(e.date);
            const flip = i % 2 === 1;
            return (
              <li key={e.id} className="grid grid-cols-2 items-center gap-x-8 py-4">
                <Reveal
                  x={flip ? 24 : -24}
                  y={0}
                  className={`flex justify-center ${flip ? "order-2" : ""}`}
                >
                  <Art
                    img={EVENT_ART[e.icon] ?? ART.eventDinner}
                    className="w-[85%] max-w-[9rem]"
                  />
                </Reveal>
                <Reveal
                  x={flip ? -24 : 24}
                  y={0}
                  className={`flex flex-col ${flip ? "order-1 items-end text-right" : "items-start text-left"}`}
                >
                  <p className="f-script mg-gold text-[2rem] leading-tight">
                    {formatTime(e.startTime).toLowerCase()}
                  </p>
                  <p className="mg-eyebrow">
                    <time dateTime={`${e.date}T${e.startTime}`}>
                      {p.weekdayShort}, {p.day} {p.monthShort}
                    </time>
                  </p>
                  <h3 className="mt-1 text-[1.3rem] leading-tight">{e.name}</h3>
                  <p className="text-[0.95rem] leading-snug">{e.venue.name}</p>
                  {e.endTime && (
                    <p className="text-sm" style={{ color: "var(--c-muted)" }}>
                      {formatTimeRange(e.startTime, e.endTime)}
                    </p>
                  )}
                  {e.description && (
                    <p className="mt-1 text-sm italic" style={{ color: "var(--c-muted)" }}>
                      {e.description}
                    </p>
                  )}
                  {e.dressCode && (
                    <p className="mg-gold mt-1 text-sm italic">Dress: {e.dressCode}</p>
                  )}
                  <EventActions
                    event={e}
                    className={`mt-1 flex-col gap-0 ${flip ? "items-end" : "items-start"}`}
                    buttonClassName="mg-link"
                  />
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// ───────────── Countdown ─────────────

export function Countdown({ data }: SectionProps) {
  const v = useCountdown(data.countdownTo);
  const cells: Array<[string, number | undefined]> = [
    ["Days", v?.days],
    ["Hours", v?.hours],
    ["Minutes", v?.minutes],
    ["Seconds", v?.seconds],
  ];
  return (
    <section className="relative overflow-hidden px-6 py-14 text-center">
      <Art
        img={ART.spray2}
        className="absolute -right-16 bottom-0 w-[36%] -scale-x-100 opacity-70"
      />
      <Title rule={ART.divider1}>
        {v?.isPast ? "The celebrations have begun" : "The Celebration Begins"}
      </Title>
      {!v?.isPast && (
        <Reveal
          className="mx-auto flex max-w-[21rem] justify-center gap-4"
          role="timer"
          aria-live="off"
        >
          {cells.map(([label, n]) => (
            <div key={label} className="flex w-16 flex-col items-center">
              <span
                className="mg-gold text-[2.4rem] leading-none tabular-nums"
                style={{ fontFamily: "var(--f-heading)" }}
              >
                {n === undefined ? "––" : String(n).padStart(2, "0")}
              </span>
              <span className="mt-2 text-xs" style={{ color: "var(--c-muted)" }}>
                {label}
              </span>
            </div>
          ))}
        </Reveal>
      )}
    </section>
  );
}

// ───────────── Families, gallery, video ─────────────

export function Families({ data }: SectionProps) {
  const { families, couple } = data.content;
  const order =
    couple.order === "GROOM_FIRST"
      ? [
          { fam: families.groom, last: couple.groom.lastName },
          { fam: families.bride, last: couple.bride.lastName },
        ]
      : [
          { fam: families.bride, last: couple.bride.lastName },
          { fam: families.groom, last: couple.groom.lastName },
        ];
  const elders = order.flatMap((o) => o.fam.grandparents);
  const hosts = order.map((o) => o.last).filter(Boolean) as string[];
  if (!elders.length && !hosts.length) return null;
  return (
    <section className="px-8 py-12 text-center">
      <Title rule={ART.divider2}>Our Families</Title>
      {elders.length > 0 && (
        <Reveal>
          <p className="mg-eyebrow">With the blessings of</p>
          {elders.map((l) => (
            <p key={l} className="mt-1 text-[1.15rem]">
              {l}
            </p>
          ))}
        </Reveal>
      )}
      {hosts.length > 0 && (
        <Reveal className="mt-7">
          <p className="mg-eyebrow">Eager to welcome you</p>
          {hosts.map((h) => (
            <p key={h} className="mt-1 text-[1.15rem]">
              The {h} family
            </p>
          ))}
        </Reveal>
      )}
    </section>
  );
}

export function GallerySection({ data }: SectionProps) {
  const images = [...data.content.media.gallery, ...data.content.media.familyPhotos];
  if (!images.length) return null;
  return (
    <section className="py-12">
      <Title rule={ART.divider3}>Moments</Title>
      <Gallery
        images={images}
        variant="carousel"
        itemClassName="mg-arch-photo"
        captionClassName="text-center italic text-[var(--c-muted)]"
      />
    </section>
  );
}

export function Video({ data }: SectionProps) {
  const v = data.content.media.video;
  if (!v) return null;
  return (
    <section className="px-6 py-12">
      <Title>Our Film</Title>
      <Reveal>
        <VideoBlock video={v} />
      </Reveal>
    </section>
  );
}

// ───────────── Location, dress code, note, closing ─────────────

export function Footer({ data }: SectionProps) {
  const c = data.content;
  const main = mainEvent(c.events, c.weddingDate);
  const [first, second] = orderedNames(c.couple);
  return (
    <footer className="relative overflow-hidden text-center">
      {main && (
        <div className="px-8 pt-12">
          <Title>Location</Title>
          <Reveal>
            {c.city && <p className="text-lg tracking-[0.18em] uppercase">{c.city}</p>}
            <p className="text-[1.1rem]">{main.venue.name}</p>
            {main.venue.address && (
              <p className="mx-auto mt-1 max-w-[20rem] text-[0.95rem]">{main.venue.address}</p>
            )}
          </Reveal>
          <Reveal>
            <Art
              img={ART.venue}
              className="mx-auto mt-4 w-full"
              style={{ maskImage: "linear-gradient(#000 75%, transparent)" }}
            />
          </Reveal>
          {main.venue.mapsUrl && (
            <a
              href={main.venue.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mg-button mt-3"
            >
              Open in Google Maps
            </a>
          )}
        </div>
      )}

      {(data.options.familyArt || main?.dressCode) && (
        <div className="px-6 pt-16">
          <Title rule={ART.divider3}>Dress Code</Title>
          {Boolean(data.options.familyArt) && (
            <Reveal>
              <Art img={ART.family} className="mx-auto w-full max-w-[22rem]" />
            </Reveal>
          )}
          <p className="mx-auto mt-3 max-w-[18rem] text-[1.1rem]">
            {main?.dressCode
              ? `For the wedding: ${main.dressCode}`
              : "Come dressed in your festive best."}
          </p>
        </div>
      )}

      {c.messages.closing && (
        <div className="px-5 pt-14">
          <Reveal className="relative mx-auto max-w-[22rem]">
            <Art img={ART.card} className="w-full" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-12">
              <h2 className="f-script mg-gold text-[2rem] leading-tight whitespace-nowrap">
                A Note From Us
              </h2>
              <p className="mt-3 text-[1.05rem] leading-relaxed">{c.messages.closing}</p>
            </div>
          </Reveal>
        </div>
      )}

      {/* Bottom padding is taller than the corner sprays (36cqw wide ≈ 40cqw tall), so they sit
          wholly below the text; the music button stays clear of the blooms. */}
      <div className="relative px-6 pt-16 pb-[46cqw]">
        <Art img={ART.cluster} className="mx-auto mb-4 w-24" />
        <p className="f-script mg-gold text-[2.8rem] leading-tight">Hope to see you there</p>
        <p className="mt-2 text-[1.3rem]">
          {first} &amp; {second}
        </p>
        {c.hashtag && <p className="italic">{c.hashtag}</p>}
        <p className="mt-3 text-sm tracking-[0.2em]">{monogram(c.couple)}</p>
        <p className="mg-eyebrow mt-8 text-[0.55rem] tracking-[0.14em]! text-balance">
          Crafted with love on{" "}
          <Link href="/?ref=invite" className="underline-offset-4 hover:underline">
            {BRAND.name}
          </Link>
        </p>
        {/* The same spray mirrored, so the two corners match. */}
        <Art img={ART.spray2} className="absolute bottom-0 -left-6 w-[36cqw] -scale-x-100" />
        <Art img={ART.spray2} className="absolute -right-6 bottom-0 w-[36cqw]" />
      </div>
    </footer>
  );
}
