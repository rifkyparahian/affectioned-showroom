import { useId } from "react";

/**
 * AFFECTIONED — the hanger.
 *
 * HangerHook : static, thin wire, drawn so the rod passes through the loop.
 *              It never rotates — only the garment below it swings.
 * HangerBody : neck + shoulders (hidden inside a tee) or the clips of a
 *              trouser hanger, which do sit in front of the waistband.
 */
type HookProps = { width: number | string; className?: string };

/** Wire hook, sized in px so it never gets stretched out of proportion. */
export function HangerHook({ width, className = "" }: HookProps) {
  // unique per instance: 69 hangers must not share one <linearGradient id>
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const wire = `wire-${uid}`;
  return (
    <svg
      viewBox="0 0 22 30"
      width={width}
      height={width === undefined ? undefined : undefined}
      className={`overflow-visible ${className}`}
      style={{ width, height: "auto", aspectRatio: "22 / 30" }}
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={wire} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#cfccc5" />
          <stop offset="40%" stopColor="#8e8b85" />
          <stop offset="70%" stopColor="#3e3d3a" />
          <stop offset="100%" stopColor="#b6b3ac" />
        </linearGradient>
      </defs>
      {/* stem */}
      <path d="M13 30 V13" stroke={`url(#${wire})`} strokeWidth="2.3" strokeLinecap="round" />
      {/* loop over the rod */}
      <path
        d="M13 13 C13 2.4 4.6 2.4 4.6 13.6"
        stroke={`url(#${wire})`}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* short leg so the loop reads as closed against the rod */}
      <path d="M4.6 13.6 V17" stroke={`url(#${wire})`} strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

type BodyProps = HookProps & { variant?: "wire" | "clips" };

/** Neck and shoulders, or clips for trousers. */
export function HangerBody({ width, variant = "wire", className = "" }: BodyProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const steel = `steel-${uid}`;
  return (
    <svg
      viewBox="0 0 300 108"
      preserveAspectRatio="none"
      className={`overflow-visible ${className}`}
      style={{
        width,
        height: `calc(${typeof width === "number" ? `${width}px` : width} * 0.36)`,
      }}
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={steel} x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stopColor="#d8d5ce" />
          <stop offset="40%" stopColor="#8a877f" />
          <stop offset="72%" stopColor="#3c3b38" />
          <stop offset="100%" stopColor="#a9a69f" />
        </linearGradient>
      </defs>

      {variant === "clips" ? (
        <>
          <rect x="58" y="34" width="184" height="7" rx="3.5" fill={`url(#${steel})`} />
          {[92, 208].map((x) => (
            <g key={x}>
              <rect x={x - 7} y="36" width="14" height="24" rx="2.5" fill={`url(#${steel})`} />
              <rect x={x - 7} y="36" width="14" height="6" rx="2.5" fill="#2c2b28" />
              <rect x={x - 5} y="48" width="10" height="12" rx="1.5" fill="#1b1b19" />
            </g>
          ))}
        </>
      ) : (
        <>
          {/* a tee is shot flat, so the shoulders are inside the fabric: only the
              neck of the hanger can ever be seen, and nothing sticks out past
              the shoulder line */}
          <path
            d="M150 18 V78"
            stroke={`url(#${steel})`}
            strokeWidth="2.6"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
          <path
            d="M150 78 l-5 8 M150 78 l5 8"
            stroke={`url(#${steel})`}
            strokeWidth="2.2"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
