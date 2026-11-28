"use client";

import { InvitationRenderer } from "@/invitation-kit/InvitationRenderer";
import type { RenderableInvitation, TemplateModule } from "@/invitation-kit/types";
import { MangalamEnvelope } from "./Envelope";
import { mangalamFonts } from "./fonts";
import { MangalamLayout } from "./Layout";
import {
  Countdown,
  Couple,
  Events,
  Families,
  Footer,
  GallerySection,
  Greeting,
  Hero,
  Message,
  Video,
} from "./sections";
import "./styles.css";

export const mangalamModule: TemplateModule = {
  Envelope: MangalamEnvelope,
  Layout: MangalamLayout,
  fonts: mangalamFonts,
  sections: {
    hero: Hero,
    couple: Couple,
    greeting: Greeting,
    message: Message,
    events: Events,
    countdown: Countdown,
    families: Families,
    gallery: GallerySection,
    video: Video,
    footer: Footer,
  },
};

export default function Mangalam({ data }: { data: RenderableInvitation }) {
  return <InvitationRenderer data={data} module={mangalamModule} />;
}
