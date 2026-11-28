/**
 * Art for Mangalam (paths + natural sizes, so layouts can reserve space).
 * PLACEHOLDER until confirmed project-owned — see CREDITS.md.
 */
// Served through /t-art so admins can replace art from the portal (docs/19 §4.6); the files live
// in /public/templates/mangalam/art/.
const BASE = "/t-art/mangalam";

export type ArtImage = { src: string; w: number; h: number };

const a = (file: string, w: number, h: number): ArtImage => ({ src: `${BASE}/${file}`, w, h });

export const ART = {
  /** Closed embossed envelope with the Ganesha wax seal (the cover's still). */
  envelope: a("envelope.webp", 941, 1668),
  /** First frame of the couple scene (poster and reduced-motion still). */
  couple: a("couple.webp", 720, 1280),
  arch: a("frame-arch.webp", 960, 1546),
  card: a("frame-card-blank.webp", 816, 1224),
  venue: a("scene-venue-palace.webp", 880, 678),
  family: a("figure-family-group.webp", 542, 405),
  vineLeft: a("floral-vine-left.webp", 448, 566),
  vineRight: a("floral-vine-right.webp", 448, 566),
  spray1: a("floral-spray-01.webp", 560, 613),
  spray2: a("floral-spray-02.webp", 562, 615),
  cluster: a("floral-cluster.webp", 334, 442),
  divider1: a("divider-thin-01.webp", 468, 58),
  divider2: a("divider-thin-02.webp", 316, 49),
  divider3: a("divider-thin-03.webp", 296, 56),
  /** Gold blossom that travels down the timeline as guests scroll. */
  timelineFlower: a("timeline-flower.webp", 110, 110),
  eventBride: a("event-bride.webp", 312, 312),
  eventMusic: a("event-music.webp", 310, 310),
  eventDinner: a("event-dinner.webp", 310, 310),
  eventReception: a("event-reception.webp", 300, 300),
} as const;

/** Silent 720×1280 films: the envelope opening (flap lifts at the end) and the couple scene. */
export const VIDEOS = {
  opening: { src: `${BASE}/opening.mp4`, seconds: 8.1 },
  couple: { src: `${BASE}/couple.mp4` },
} as const;
