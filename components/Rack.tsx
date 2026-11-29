"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { garmentSrc, productHref, rack, rupiah, type Garment } from "@/lib/garments";
import { nudgeAll, registerSwing } from "@/lib/swing";
import { HangerBody, HangerHook } from "./Hanger";
import { ArrowLeftIcon, ArrowRightIcon } from "./BrandIcons";

const FIRST_BATCH = 8; // images in the first screenful
const BATCH = 6; // then six more every 120ms

type ItemProps = {
  g: Garment;
  index: number;
  shown: boolean;
  onHover: (g: Garment | null) => void;
  dragged: () => boolean;
};

function Item({ g, index, shown, onHover, dragged }: ItemProps) {
  const pivot = useRef<HTMLDivElement>(null);
  const cloth = useRef<HTMLDivElement>(null);
  const depth = useRef<HTMLDivElement>(null);
  const swing = useRef<{ nudge: (v: number) => void } | null>(null);

  useEffect(() => {
    if (!pivot.current) return;

    const heavy = g.kind === "pants";
    const s = registerSwing(pivot.current, cloth.current, {
      depth: depth.current,
      stiffness: heavy ? 2.4 : g.kind === "hat" ? 3.4 : 2.9,
      damping: heavy ? 1.25 : 1.02,
      seed: (index % 7) / 6,
      bias: [0.22, -0.18, 0.14, -0.24, 0.16, -0.14, 0.28][index % 7],
    });
    swing.current = s;

    const t = window.setTimeout(
      () => s.nudge(index % 2 ? 0.035 : -0.032),
      380 + (index % 8) * 90,
    );

    return () => {
      window.clearTimeout(t);
      s.destroy();
    };
  }, [g.kind, index]);

  const isPants = g.kind === "pants";
  const width = `calc(var(--slot) * ${g.fit})`;
  // trousers hang from a full-width clip bar; a tee only ever shows the hanger's
  // neck, so it stays narrow and can never poke out past the shoulders
  const hangerW = `calc(${width} * ${isPants ? 0.82 : 0.34})`;
  const hangerH = `calc(${width} * 0.82 * 0.36)`;
  // wire hook: sized in px, lifted so its loop wraps the rod
  const hookW = `calc(${width} * 0.29)`;
  const hookTop = `calc(${hookW} * -0.34)`;
  // where the collar starts — hook stays above it, shoulders vanish inside
  const collar = isPants
    ? `calc(${hangerH} * 1.05)`
    : g.kind === "hat"
      ? `calc(${hookW} * 1.15)`
      : `calc(${hookW} * 0.82)`;

  return (
    <a
      data-slot
      data-index={index}
      href={productHref(g)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${g.name} — ${rupiah(g.price)}`}
      className="group relative shrink-0 snap-center outline-none"
      style={{ width, perspective: "700px" }}
      onPointerEnter={() => {
        swing.current?.nudge(0.02);
        onHover(g);
      }}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(g)}
      onBlur={() => onHover(null)}
      onClick={(e) => {
        // a drag across the rack must not count as a click on the garment
        if (dragged()) e.preventDefault();
      }}
    >
      {/* fixed hook: hangs on the rail and never moves */}
      <span
        className="pointer-events-none absolute left-1/2 z-40 -translate-x-1/2"
        style={{ top: hookTop }}
        aria-hidden
      >
        <HangerHook width={hookW} className="block" />
      </span>

      <div
        ref={pivot}
        className="relative will-change-transform"
        style={{ transformOrigin: "50% 0" }}
      >
        <div ref={depth} className="will-change-transform" style={{ transformOrigin: "50% 0" }}>
          <div ref={cloth} className="relative" style={{ transformOrigin: "50% 0" }}>
            {/* hanger body: behind the garment, so the shoulders sit inside the collar */}
            <span
              className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${
                isPants ? "z-30 top-0" : "z-0 top-0"
              }`}
              style={{ paddingTop: `calc(${hangerH} * 0.08)` }}
              aria-hidden
            >
              <HangerBody
                variant={isPants ? "clips" : "wire"}
                width={hangerW}
                className="block"
              />
            </span>

            {/* the box keeps its aspect before the image arrives, so nothing jumps */}
            <div
              className="relative z-10 w-full"
              style={{ marginTop: collar, aspectRatio: `${g.w} / ${g.h}` }}
            >
              {shown && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={garmentSrc(g, 320)}
                  srcSet={`${garmentSrc(g, 320)} 320w, ${garmentSrc(g, 520)} 520w`}
                  sizes="(max-width: 640px) 115px, 160px"
                  alt={g.name}
                  width={g.w}
                  height={g.h}
                  draggable={false}
                  fetchPriority={index < 4 ? "high" : "low"}
                  decoding="async"
                  className="block h-full w-full object-contain transition-transform duration-[900ms] [transition-timing-function:var(--ease-expo)] group-hover:-translate-y-[3px]"
                  style={{
                    filter:
                      "drop-shadow(var(--garment-shadow)) drop-shadow(var(--garment-rim))",
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}

export default function Rack() {
  const scroller = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hovered, setHovered] = useState<Garment | null>(null);
  const [hidden, setHidden] = useState(0);
  const [shown, setShown] = useState<Set<number>>(
    new Set(Array.from({ length: FIRST_BATCH }, (_, i) => i)),
  );
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: 0 });

  const dragged = useCallback(() => drag.current.moved > 8, []);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(el.scrollLeft >= max - 2);
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    // how many garments are still waiting off the right edge
    const slots = Array.from(el.querySelectorAll<HTMLElement>("[data-slot]"));
    const right = el.getBoundingClientRect().right;
    setHidden(slots.filter((s) => s.getBoundingClientRect().left > right - 8).length);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let last = el.scrollLeft;
    let frame = 0;

    const onScroll = () => {
      const delta = el.scrollLeft - last;
      last = el.scrollLeft;
      if (Math.abs(delta) > 0.4) nudgeAll(delta * 0.00055);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    // a vertical wheel over the rack moves it sideways, so nobody has to guess
    const onWheel = (e: WheelEvent) => {
      if (!el.scrollWidth || el.scrollWidth <= el.clientWidth + 2) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const atStartEdge = el.scrollLeft <= 0 && delta < 0;
      const atEndEdge = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1 && delta > 0;
      if (atStartEdge || atEndEdge) return;
      e.preventDefault();
      el.scrollLeft += delta;
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, [update]);

  // 69 garments must not fire 69 image requests on first paint, and a lazy
  // visibility observer is unreliable inside a horizontal scroller — so the rest
  // arrive in small batches right after paint. Everything is loaded in ~2s, no
  // garment can ever sit blank.
  useEffect(() => {
    let index = FIRST_BATCH;
    let timer = 0;
    let cancelled = false;

    const pump = () => {
      if (cancelled || index >= rack.length) return;
      const from = index;
      const to = Math.min(index + BATCH, rack.length);
      setShown((prev) => {
        const next = new Set(prev);
        for (let i = from; i < to; i++) next.add(i);
        return next;
      });
      index = to;
      timer = window.setTimeout(pump, 120);
    };

    timer = window.setTimeout(pump, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const first = el.querySelector<HTMLElement>("[data-slot]");
    const unit = first ? first.offsetWidth + 16 : el.clientWidth * 0.7;
    el.scrollBy({ left: dir * unit, behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = scroller.current;
    if (!el) return;
    drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: 0 };
    el.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const el = scroller.current;
    if (!el || !drag.current.active) return;
    const dx = e.clientX - drag.current.startX;
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
    el.scrollLeft = drag.current.startScroll - dx;
  };

  const endDrag = (e: React.PointerEvent) => {
    const el = scroller.current;
    if (!el) return;
    drag.current.active = false;
    // let the click handler read the distance, then reset it
    window.setTimeout(() => {
      drag.current.moved = 0;
    }, 0);
    try {
      el.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };

  return (
    <div
      className="relative w-full"
      style={{ ["--slot" as string]: "clamp(92px, 10.6vw, 148px)" }}
    >
      {/* fixed rail — garments slide along it */}
      <div
        className="rail absolute top-0 z-0"
        style={{ left: "50%", transform: "translateX(-50%)", width: "100vw" }}
        aria-hidden
      />

      <div className="relative z-10">
        <div
          ref={scroller}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => {
            if (dragged()) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          className="no-scrollbar flex snap-x snap-mandatory items-start overflow-x-auto overscroll-x-contain scroll-smooth md:cursor-grab md:active:cursor-grabbing"
          aria-label="AFFECTIONED garments on the rack"
          style={{
            // full-bleed: the rack runs past the content column to the screen edges,
            // so garments are never cut at an arbitrary line
            marginLeft: "calc(50% - 50vw)",
            marginRight: "calc(50% - 50vw)",
            paddingLeft: "clamp(26px,5vw,32px)",
            paddingRight: "clamp(26px,5vw,32px)",
            scrollPaddingLeft: "clamp(26px,5vw,32px)",
            // soft dissolve at the edges instead of a hard crop
            maskImage:
              "linear-gradient(90deg, transparent 0, #000 clamp(18px,6vw,80px), #000 calc(100% - clamp(18px,6vw,80px)), transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0, #000 clamp(18px,6vw,80px), #000 calc(100% - clamp(18px,6vw,80px)), transparent 100%)",
          }}
        >
          {/* the track centres itself while it fits, and overflows naturally when it doesn't */}
          <div className="mx-auto flex w-max shrink-0 snap-x snap-mandatory items-start gap-[clamp(10px,1.4vw,20px)]">
            {rack.map((item, i) => (
              <Item
                key={item.slug}
                g={item}
                index={i}
                shown={shown.has(i)}
                onHover={setHovered}
                dragged={dragged}
              />
            ))}
          </div>
        </div>
      </div>

      {/* hover caption + position */}
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <p className="label-sm min-w-0 flex-1 truncate">
          {hovered && (
            <>
              <span className="opacity-45">
                {String(rack.indexOf(hovered) + 1).padStart(2, "0")}
              </span>
              <span className="mx-2 opacity-25">/</span>
            </>
          )}
          <span className="truncate">
            {hovered ? hovered.name.toUpperCase() : `${rack.length} ARTICLES — SS26`}
          </span>
        </p>
        <p className="label-sm flex shrink-0 items-baseline gap-3 tabular-nums">
          {hidden > 0 && (
            <span className="opacity-45">+{hidden} →</span>
          )}
          <span className="opacity-45">{hovered ? rupiah(hovered.price) : "AFFECTIONED.COM"}</span>
        </p>
      </div>

      <div className="mt-2 flex items-center gap-3">
        <div className="relative h-px flex-1 bg-line">
          <span
            className="absolute inset-y-0 left-0 bg-fg/70 transition-[width] duration-150"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={atStart}
            aria-label="Previous garment"
            className="grid size-7 place-items-center rounded-full border border-line transition-colors hover:border-fg disabled:opacity-25"
          >
            <ArrowLeftIcon size={11} />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={atEnd}
            aria-label="Next garment"
            className="grid size-7 place-items-center rounded-full border border-line transition-colors hover:border-fg disabled:opacity-25"
          >
            <ArrowRightIcon size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}
