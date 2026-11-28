"use client";

/* eslint-disable @next/next/no-img-element -- full-screen art, sized by layout */
// WAAPI-based mini animate (~2 KB); transforms are written as strings.
import { useAnimate } from "motion/react-mini";
import { useRef, useState } from "react";
import type { EnvelopeProps } from "@/invitation-kit/types";
import { ART, VIDEOS } from "./art";

const wait = (s: number) => new Promise((r) => setTimeout(r, s * 1000));

/**
 * Mangalam opening: the sealed envelope waits (a still). Tap → the envelope film plays (golden
 * light on the florals, then the flap lifts), sped up to fit the intensity, and cross-fades into
 * the couple scene the hero shows. If the film can't play, it simply cross-fades. Reduced motion
 * → 300ms crossfade.
 */
export function MangalamEnvelope({
  data,
  reducedMotion,
  onOpenStart,
  onReveal,
  onOpened,
}: EnvelopeProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const film = useRef<HTMLVideoElement>(null);
  const [busy, setBusy] = useState(false);
  const guest = data.guest;

  const open = async () => {
    if (busy) return;
    setBusy(true);
    onOpenStart();
    const root = scope.current;
    if (!root) return onOpened();
    try {
      if (reducedMotion) {
        onReveal();
        await animate(root, { opacity: 0 }, { duration: 0.3 });
        return onOpened();
      }
      const total = data.durationMs / 1000;
      animate("[data-ui]", { opacity: 0, transform: "translateY(12px)" }, { duration: 0.35 });
      const v = film.current;
      let playing = false;
      if (v && v.canPlayType?.("video/mp4")) {
        try {
          v.playbackRate = Math.min(2.5, Math.max(1, VIDEOS.opening.seconds / total));
          await Promise.race([v.play(), wait(0.8).then(() => Promise.reject(new Error("slow")))]);
          playing = true;
          animate(v, { opacity: 1 }, { duration: 0.2 });
        } catch {
          playing = false;
        }
      }
      await wait(playing ? Math.min(total, VIDEOS.opening.seconds / (v?.playbackRate ?? 1)) : 0.6);
      onReveal();
      await animate(root, { opacity: 0 }, { duration: playing ? 0.9 : 0.6 });
    } catch {
      /* interrupted (e.g. skipped) */
    }
    onOpened();
  };

  return (
    <div ref={scope} className="absolute inset-0 overflow-hidden" style={{ background: "#E9E1D3" }}>
      <img
        src={ART.envelope.src}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl"
      />
      <div className="mg-col absolute inset-y-0 left-1/2 -translate-x-1/2 overflow-hidden">
        <img
          src={ART.envelope.src}
          alt=""
          width={ART.envelope.w}
          height={ART.envelope.h}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <video
          ref={film}
          src={VIDEOS.opening.src}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          className="absolute inset-0 h-full w-full object-cover opacity-0"
        />
        <div
          data-ui
          className="absolute inset-x-0 bottom-0 flex flex-col items-center px-8 pb-[max(12dvh,3.5rem)] text-center"
        >
          {guest && (
            <>
              <p className="mg-eyebrow">A special invitation for</p>
              <p className="f-script mg-gold mb-3 text-[2.2rem] leading-tight">
                {guest.displayName}
              </p>
            </>
          )}
          <button type="button" onClick={open} disabled={busy} className="mg-open">
            Open invitation
          </button>
          <p className="mg-gold mt-2 italic" aria-hidden="true">
            Tap to break the seal
          </p>
        </div>
      </div>
    </div>
  );
}
