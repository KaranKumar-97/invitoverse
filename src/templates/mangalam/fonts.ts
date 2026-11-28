import { Cormorant_Garamond, EB_Garamond, Great_Vibes, Marcellus } from "next/font/google";
import type { FontStacks } from "@/invitation-kit/types";

// Static families need an explicit weight; variable ones must NOT get one.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-mg-cormorant",
  display: "swap",
});
const vibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mg-vibes",
  display: "swap",
});
const marcellus = Marcellus({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mg-marcellus",
  display: "swap",
  preload: false,
});
const garamond = EB_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-mg-garamond",
  display: "swap",
  preload: false,
});

export const mangalamFonts: { className: string; stacks: Record<string, FontStacks> } = {
  className: [cormorant, vibes, marcellus, garamond].map((f) => f.variable).join(" "),
  stacks: {
    "vibes-cormorant": {
      display: "var(--font-mg-vibes), cursive",
      heading: "var(--font-mg-cormorant), serif",
      body: "var(--font-mg-cormorant), serif",
      script: "var(--font-mg-vibes), cursive",
    },
    "marcellus-garamond": {
      display: "var(--font-mg-marcellus), serif",
      heading: "var(--font-mg-marcellus), serif",
      body: "var(--font-mg-garamond), serif",
      script: "var(--font-mg-vibes), cursive",
    },
  },
};
