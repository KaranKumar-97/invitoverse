"use client";

/* eslint-disable @next/next/no-img-element -- full-page backdrop */
import type { ReactNode } from "react";
import { Particles } from "@/invitation-kit/particles/Particles";
import type { RenderableInvitation } from "@/invitation-kit/types";
import { ART } from "./art";

/** One phone-width ivory column over a soft blurred backdrop; "Plain" drops the paper grain. */
export function MangalamLayout({
  data,
  children,
}: {
  data: RenderableInvitation;
  children: ReactNode;
}) {
  const { src, presetId } = data.theme.background;
  return (
    <div className="relative overflow-x-clip">
      <div aria-hidden="true" className="fixed inset-0" style={{ background: "var(--c-bg)" }}>
        <img
          src={src ?? ART.couple.src}
          alt=""
          className={`h-full w-full object-cover ${src ? "" : "scale-110 opacity-50 blur-2xl"}`}
        />
      </div>
      <main
        className={`mg-col @container relative z-10 mx-auto shadow-[0_0_80px_-30px_rgba(80,55,15,0.45)] ${!src && presetId !== "plain" ? "mg-paper" : ""}`}
        style={{ backgroundColor: "var(--c-bg)" }}
      >
        {children}
      </main>
      {Boolean(data.options.petals) && (
        <Particles kind="petals" colors={["#fff6e2", "#e9d3a8", "#c9a463"]} />
      )}
    </div>
  );
}
