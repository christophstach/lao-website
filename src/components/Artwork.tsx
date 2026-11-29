import { createMemo, createUniqueId, For, Show } from "solid-js";
import type { ArtStyle } from "../content";
import { createRandom } from "../lib/random";
import "./Artwork.css";

type Mark = {
  d: string;
  stroke?: string;
  fill?: string;
  width?: number;
  opacity: number;
};

const W = 400;
const H = 500;

const ink = {
  charcoal: "var(--cmp-artwork-charcoal)",
  graphite: "var(--cmp-artwork-graphite)",
  pigment: "var(--cmp-artwork-pigment)",
  pigmentSoft: "var(--cmp-artwork-pigment-soft)",
  rosin: "var(--cmp-artwork-rosin)",
  rosinSoft: "var(--cmp-artwork-rosin-soft)",
};

const f = (n: number) => n.toFixed(1);

/** Sweeping charcoal strokes — the trace of an arm in port de bras. */
const gesture = (seed: number): Mark[] => {
  const r = createRandom(seed);
  const marks: Mark[] = [];
  const strokes = r.int(3, 5);
  for (let s = 0; s < strokes; s++) {
    const x0 = r.range(-40, 120);
    const y0 = r.range(60, H - 60);
    const x3 = r.range(W - 120, W + 40);
    const y3 = r.range(60, H - 60);
    const c1 = [r.range(0, W), r.range(-80, H + 80)];
    const c2 = [r.range(0, W), r.range(-80, H + 80)];
    const echoes = r.int(6, 14);
    const main = s === 0;
    for (let e = 0; e < echoes; e++) {
      const o = (e - echoes / 2) * r.range(1.4, 3.2);
      marks.push({
        d: `M${f(x0)} ${f(y0 + o)} C${f(c1[0]! + o)} ${f(c1[1]! + o)} ${f(c2[0]! - o)} ${f(c2[1]! + o)} ${f(x3)} ${f(y3 - o)}`,
        stroke: main && e % 5 === 0 ? ink.pigment : ink.charcoal,
        width: main ? r.range(1.5, 7) : r.range(0.4, 2.2),
        opacity: main ? r.range(0.5, 0.95) : r.range(0.12, 0.45),
      });
    }
  }
  return marks;
};

/** Concentric, slightly drifting ellipses — the memory of turns. */
const orbit = (seed: number): Mark[] => {
  const r = createRandom(seed);
  const marks: Mark[] = [];
  const cx = r.range(W * 0.38, W * 0.62);
  const cy = r.range(H * 0.4, H * 0.6);
  const rings = r.int(18, 32);
  for (let i = 0; i < rings; i++) {
    const rx = 30 + i * r.range(4, 7);
    const ry = rx * r.range(0.25, 0.55);
    const rot = r.range(-25, 25);
    const dx = r.range(-6, 6);
    const dy = i * r.range(-2.5, 2.5);
    const rad = (rot * Math.PI) / 180;
    const ax = Math.cos(rad) * rx;
    const ay = Math.sin(rad) * rx;
    marks.push({
      d: `M${f(cx + dx - ax)} ${f(cy + dy - ay)} A${f(rx)} ${f(ry)} ${f(rot)} 1 0 ${f(cx + dx + ax)} ${f(cy + dy + ay)} A${f(rx)} ${f(ry)} ${f(rot)} 1 0 ${f(cx + dx - ax)} ${f(cy + dy - ay)}`,
      stroke: i === Math.floor(rings * 0.6) ? ink.pigment : ink.charcoal,
      width: i === Math.floor(rings * 0.6) ? 4 : r.range(0.5, 1.8),
      opacity: r.range(0.25, 0.85),
    });
  }
  marks.push({
    d: `M${f(cx)} ${f(cy - 220)} L${f(cx + r.range(-8, 8))} ${f(cy + 230)}`,
    stroke: ink.charcoal,
    width: 1.2,
    opacity: 0.7,
  });
  return marks;
};

/** Soft color fields — light on a city at a certain hour. */
const field = (seed: number): Mark[] => {
  const r = createRandom(seed);
  const palettes = [
    [ink.pigment, ink.rosinSoft, ink.charcoal],
    [ink.rosin, ink.pigmentSoft, ink.graphite],
    [ink.charcoal, ink.pigment, ink.rosinSoft],
  ];
  const palette = r.pick(palettes);
  const marks: Mark[] = [];
  let y = r.range(30, 50);
  palette.forEach((fill, i) => {
    const h = i === 0 ? r.range(180, 230) : r.range(90, 150);
    const inset = r.range(26, 44);
    marks.push({
      d: `M${f(inset)} ${f(y)} H${f(W - inset)} V${f(y + h)} H${f(inset)} Z`,
      fill,
      opacity: r.range(0.75, 0.95),
    });
    y += h + r.range(14, 26);
  });
  return marks;
};

/** Scattered pointe-shoe prints along a diagonal — choreography as notation. */
const pointe = (seed: number): Mark[] => {
  const r = createRandom(seed);
  const marks: Mark[] = [];
  const steps = r.int(26, 42);
  const amp = r.range(60, 120);
  const freq = r.range(1.5, 3);
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const x = W * 0.5 + Math.sin(t * Math.PI * freq) * amp + r.range(-14, 14);
    const y = 30 + t * (H - 60) + r.range(-6, 6);
    const rx = r.range(5, 9);
    const ry = rx * r.range(1.8, 2.4);
    marks.push({
      d: `M${f(x - rx)} ${f(y)} a${f(rx)} ${f(ry)} 0 1 0 ${f(rx * 2)} 0 a${f(rx)} ${f(ry)} 0 1 0 ${f(-rx * 2)} 0`,
      fill: i % 7 === 3 ? ink.pigment : ink.charcoal,
      opacity: r.range(0.35, 0.9),
    });
  }
  for (let i = 0; i < 120; i++) {
    const x = r.range(0, W);
    const y = r.range(0, H);
    const s = r.range(0.6, 2.2);
    marks.push({
      d: `M${f(x)} ${f(y)} h${f(s)} v${f(s)} h${f(-s)} Z`,
      fill: ink.rosin,
      opacity: r.range(0.2, 0.6),
    });
  }
  return marks;
};

const generators: Record<ArtStyle, (seed: number) => Mark[]> = { gesture, orbit, field, pointe };

type ArtworkProps = {
  style: ArtStyle;
  seed: number;
  label: string;
  image?: string | undefined;
  /** Monochrome hero plate variant. */
  tone?: "paper" | "ink";
  class?: string;
};

export const Artwork = (props: ArtworkProps) => {
  const id = createUniqueId();
  const marks = createMemo(() => generators[props.style](props.seed));

  return (
    <div class={["artwork", `artwork--${props.tone ?? "paper"}`, props.class]}>
      <Show
        when={props.image}
        fallback={
          <svg
            class="artwork__svg"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={props.label}
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <filter id={`grain-${id}`}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.9"
                  numOctaves="2"
                  seed={props.seed}
                />
                <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" />
                <feComposite in2="SourceGraphic" operator="in" />
              </filter>
              <filter id={`soft-${id}`}>
                <feGaussianBlur stdDeviation={props.style === "field" ? 3.5 : 0.4} />
              </filter>
            </defs>
            <rect class="artwork__ground" width={W} height={H} />
            <g filter={`url(#soft-${id})`} class="artwork__marks">
              <For each={marks()}>
                {(m) => (
                  <path
                    d={m.d}
                    style={{
                      fill: m.fill ?? "none",
                      stroke: m.stroke ?? "none",
                      "stroke-width": m.width ? String(m.width) : undefined,
                      opacity: String(m.opacity),
                    }}
                    stroke-linecap="round"
                  />
                )}
              </For>
            </g>
            <rect width={W} height={H} filter={`url(#grain-${id})`} class="artwork__grain" />
          </svg>
        }
      >
        {(src) => (
          <img class="artwork__img" src={src()} alt={props.label} loading="lazy" decoding="async" />
        )}
      </Show>
    </div>
  );
};
