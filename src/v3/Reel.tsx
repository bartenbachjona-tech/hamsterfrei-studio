// Hamsterfrei Format v3 „Rechnung-Reveal“ (03.12.2026)
// Datengetrieben: ein Video = eine JSON-Spec (reels/NN/spec.json), gerendert mit
//   npx remotion render Reel out/reelNN.mp4 --props=reels/NN/spec.json
// Regeln: docs/brand/FORMAT_V3.md
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { Hamster } from "../Hamster";

loadFont({ family: "Fredoka", url: staticFile("fonts/fredoka-latin.woff2"), weight: "300 700" });
loadFont({ family: "Fredoka", url: staticFile("fonts/fredoka-latin-ext.woff2"), weight: "300 700", unicodeRange: "U+0100-024F, U+1E00-1EFF, U+20A0-20AB, U+20AD-20CF" });
loadFont({ family: "Nunito Sans", url: staticFile("fonts/nunito-latin.woff2"), weight: "200 1000" });
loadFont({ family: "Nunito Sans", url: staticFile("fonts/nunito-latin-ext.woff2"), weight: "200 1000", unicodeRange: "U+0100-02BA, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C4" });

export const C = {
  bg1: "#101A2B",
  bg2: "#1B2B45",
  text: "#FFF8EC",
  muted: "#A9B6CC",
  yellow: "#FFD23F",
  green: "#2BD17E",
  red: "#FF5A4E",
  card: "#22345299",
};
const NUM = "'Nunito Sans', sans-serif";
const BRAND = "Fredoka, 'Nunito Sans', sans-serif";
const colorOf = (c?: string) => (c && (C as Record<string, string>)[c]) || c || C.yellow;

export type Word = { text: string; start: number; end: number; type?: string };
type Mascot = "shock" | "happy" | "think" | "none";
export type Beat =
  | { at: number; type: "big"; kicker?: string; value: string; sub?: string; color?: string; mascot?: Mascot; sfx?: string }
  | { at: number; type: "counter"; kicker?: string; from: number; to: number; prefix?: string; suffix?: string; decimals?: number; sub?: string; color?: string; mascot?: Mascot; sfx?: string }
  | { at: number; type: "text"; lines: string[]; highlight?: string; color?: string; mascot?: Mascot; sfx?: string }
  | { at: number; type: "calc"; title?: string; rows: { label: string; value: string; at?: number }[]; total?: { label: string; value: string; color?: string; at?: number }; mascot?: Mascot; sfx?: string }
  | { at: number; type: "duel"; title?: string; a: { label: string; value: string; amount: number }; b: { label: string; value: string; amount: number }; winner?: "a" | "b"; mascot?: Mascot; sfx?: string }
  | { at: number; type: "bars"; title?: string; unit?: string; items: { label: string; value: number; color?: string }[]; mascot?: Mascot; sfx?: string }
  | { at: number; type: "list"; n: number; of?: number; title: string; sub?: string; color?: string; mascot?: Mascot; sfx?: string }
  | { at: number; type: "cta"; title: string; sub?: string; keyword?: string; mascot?: Mascot; sfx?: string };

export type ReelProps = {
  audio: string; // public/-Pfad, z. B. "reels/r01/voice.mp3"
  words: Word[];
  totalSeconds: number;
  beats: Beat[];
  werbung?: boolean;
  music?: string;
  musicVolume?: number;
  captionMap?: Record<string, string>; // "neun" -> "9" usw. (exakte Wort-Ersetzung)
  series?: string; // kleines Serien-Label oben, z. B. "GELD-CHECK #3"
};

export const calculateReelMetadata: CalculateMetadataFunction<ReelProps> = ({ props }) => ({
  durationInFrames: Math.max(30, Math.round((props.totalSeconds || 20) * 30)),
});

// ---------- Hilfen ----------
const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 180, mass: 0.7 } });
};

const fmt = (n: number, decimals = 0) =>
  n.toLocaleString("de-DE", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

// ---------- Hintergrund ----------
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = (frame * 0.6) % 120;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 30%, ${C.bg2} 0%, ${C.bg1} 70%)` }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.text}0A 2px, transparent 2px), linear-gradient(90deg, ${C.text}0A 2px, transparent 2px)`,
          backgroundSize: "120px 120px",
          backgroundPosition: `0 ${shift}px`,
          opacity: 0.8,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Beat-Inhalte (Bühne: y 200–1180) ----------
const Kicker: React.FC<{ text?: string; delay?: number }> = ({ text, delay = 0 }) => {
  const p = usePop(delay);
  if (!text) return null;
  return (
    <div style={{ fontFamily: BRAND, fontWeight: 600, fontSize: 64, color: C.muted, transform: `translateY(${(1 - p) * 30}px)`, opacity: p, textAlign: "center", lineHeight: 1.1, marginBottom: 20 }}>
      {text}
    </div>
  );
};

const BigValue: React.FC<{ value: string; color: string; size?: number; delay?: number }> = ({ value, color, size, delay = 0 }) => {
  const p = usePop(delay, 9);
  const fs = size ?? Math.min(300, Math.floor(900 / (0.6 * Math.max(1, value.length))));
  return (
    <div
      style={{
        fontFamily: NUM,
        fontWeight: 1000,
        fontSize: fs,
        lineHeight: 1,
        color,
        letterSpacing: "-0.04em",
        transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -6}deg)`,
        textShadow: `0 12px 0 #00000055`,
        textAlign: "center",
        whiteSpace: "nowrap",
      }}
    >
      {value}
    </div>
  );
};

const Sub: React.FC<{ text?: string; delay?: number; color?: string }> = ({ text, delay = 6, color = C.text }) => {
  const p = usePop(delay);
  if (!text) return null;
  return (
    <div style={{ fontFamily: BRAND, fontWeight: 600, fontSize: 62, color, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, textAlign: "center", marginTop: 28, lineHeight: 1.15, maxWidth: 900 }}>
      {text}
    </div>
  );
};

const Center: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 230, height: 900, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
    {children}
  </div>
);

const BigBeat: React.FC<{ b: Extract<Beat, { type: "big" }> }> = ({ b }) => (
  <Center>
    <Kicker text={b.kicker} />
    <BigValue value={b.value} color={colorOf(b.color)} delay={2} />
    <Sub text={b.sub} delay={8} />
  </Center>
);

const CounterBeat: React.FC<{ b: Extract<Beat, { type: "counter" }>; dur: number }> = ({ b, dur }) => {
  const frame = useCurrentFrame();
  const end = Math.max(12, Math.min(dur * 0.7, 45));
  const v = interpolate(frame, [3, end], [b.from, b.to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const done = frame >= end;
  const s = done ? 1 + 0.08 * Math.max(0, 1 - (frame - end) / 8) : 1;
  return (
    <Center>
      <Kicker text={b.kicker} />
      <div style={{ transform: `scale(${s})` }}>
        <BigValue value={`${b.prefix ?? ""}${fmt(v, b.decimals ?? 0)}${b.suffix ?? ""}`} color={colorOf(b.color)} delay={0} />
      </div>
      <Sub text={b.sub} delay={Math.round(end) - 4} />
    </Center>
  );
};

const TextBeat: React.FC<{ b: Extract<Beat, { type: "text" }> }> = ({ b }) => (
  <Center>
    {b.lines.map((l, i) => {
      const parts = b.highlight ? l.split(b.highlight) : [l];
      return <TextLine key={i} i={i} parts={parts} hl={b.highlight} color={colorOf(b.color)} />;
    })}
  </Center>
);
const TextLine: React.FC<{ i: number; parts: string[]; hl?: string; color: string }> = ({ i, parts, hl, color }) => {
  const p = usePop(i * 5);
  return (
    <div style={{ fontFamily: NUM, fontWeight: 900, fontSize: 112, lineHeight: 1.08, color: C.text, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 50}px)`, letterSpacing: "-0.02em" }}>
      {parts.map((pt, k) => (
        <React.Fragment key={k}>
          {pt}
          {hl && k < parts.length - 1 ? <span style={{ color }}>{hl}</span> : null}
        </React.Fragment>
      ))}
    </div>
  );
};

const CalcBeat: React.FC<{ b: Extract<Beat, { type: "calc" }>; dur: number }> = ({ b, dur }) => {
  const frame = useCurrentFrame();
  const n = b.rows.length + (b.total ? 1 : 0);
  const step = Math.max(6, Math.min(18, (dur * 0.75) / n));
  return (
    <Center>
      {b.title ? <Kicker text={b.title} /> : null}
      <div style={{ width: 960, background: "#FFF8EC", borderRadius: 40, padding: "44px 60px", boxShadow: "0 24px 0 #00000055", transform: `rotate(-1.5deg)` }}>
        {b.rows.map((r, i) => {
          const d = r.at !== undefined ? Math.round((r.at - b.at) * 30) : i * step;
          return <CalcRow key={i} show={frame >= d} label={r.label} value={r.value} delay={d} />;
        })}
        {b.total && frame >= (b.total.at !== undefined ? Math.round((b.total.at - b.at) * 30) : b.rows.length * step) ? (
          <div style={{ borderTop: "6px dashed #3A2618", marginTop: 16, paddingTop: 18 }}>
            <CalcRow show label={b.total.label} value={b.total.value} delay={b.total.at !== undefined ? Math.round((b.total.at - b.at) * 30) : b.rows.length * step} big color={colorOf(b.total.color ?? "#C8473A")} />
          </div>
        ) : null}
      </div>
    </Center>
  );
};
const CalcRow: React.FC<{ show: boolean; label: string; value: string; delay: number; big?: boolean; color?: string }> = ({ show, label, value, delay, big, color }) => {
  const p = usePop(delay);
  if (!show) return null;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: NUM, color: "#3A2618", fontSize: big ? 96 : 76, fontWeight: big ? 1000 : 800, padding: "12px 0", opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
      <span style={{ maxWidth: 560 }}>{label}</span>
      <span style={{ color: color ?? "#3A2618", whiteSpace: "nowrap" }}>{value}</span>
    </div>
  );
};

const DuelBeat: React.FC<{ b: Extract<Beat, { type: "duel" }>; dur: number }> = ({ b, dur }) => {
  const frame = useCurrentFrame();
  const max = Math.max(b.a.amount, b.b.amount) || 1;
  const grow = (amt: number) => interpolate(frame, [6, Math.min(dur * 0.55, 30)], [0, amt / max], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const stampAt = Math.min(dur * 0.6, 34);
  const stamp = spring({ frame: frame - stampAt, fps: 30, config: { damping: 9 } });
  const side = (s: { label: string; value: string; amount: number }, key: "a" | "b", col: string) => {
    const win = b.winner === key;
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: BRAND, fontWeight: 700, fontSize: 60, color: C.text, textAlign: "center", lineHeight: 1.05, height: 140, display: "flex", alignItems: "flex-end" }}>{s.label}</div>
        <div style={{ height: 400, width: 260, display: "flex", alignItems: "flex-end", background: "#FFFFFF10", borderRadius: 28 }}>
          <div style={{ width: "100%", height: `${grow(s.amount) * 100}%`, background: col, borderRadius: 28 }} />
        </div>
        <div style={{ fontFamily: NUM, fontWeight: 1000, fontSize: 84, color: col }}>{s.value}</div>
        {win && frame >= stampAt ? (
          <div style={{ fontFamily: BRAND, fontWeight: 700, fontSize: 54, color: C.bg1, background: C.yellow, padding: "6px 26px", borderRadius: 18, transform: `scale(${stamp}) rotate(-6deg)` }}>GEWINNT</div>
        ) : (
          <div style={{ height: 76 }} />
        )}
      </div>
    );
  };
  return (
    <Center>
      {b.title ? <Kicker text={b.title} /> : null}
      <div style={{ display: "flex", width: 940, gap: 40, alignItems: "flex-end" }}>
        {side(b.a, "a", b.winner === "a" ? C.green : C.red)}
        <div style={{ fontFamily: NUM, fontWeight: 1000, fontSize: 90, color: C.muted, alignSelf: "center" }}>vs</div>
        {side(b.b, "b", b.winner === "b" ? C.green : C.red)}
      </div>
    </Center>
  );
};

const BarsBeat: React.FC<{ b: Extract<Beat, { type: "bars" }>; dur: number }> = ({ b, dur }) => {
  const frame = useCurrentFrame();
  const max = Math.max(...b.items.map((i) => i.value)) || 1;
  return (
    <Center>
      {b.title ? <Kicker text={b.title} /> : null}
      <div style={{ width: 920, display: "flex", flexDirection: "column", gap: 34 }}>
        {b.items.map((it, i) => {
          const d = 4 + i * 6;
          const w = interpolate(frame, [d, d + Math.min(24, dur * 0.4)], [0, it.value / max], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
          return (
            <div key={i}>
              <div style={{ fontFamily: BRAND, fontWeight: 600, fontSize: 52, color: C.text, marginBottom: 10 }}>{it.label}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ height: 86, width: `${Math.max(0.04, w) * 70}%`, background: colorOf(it.color ?? (i === 0 ? "yellow" : "muted")), borderRadius: 20 }} />
                <div style={{ fontFamily: NUM, fontWeight: 1000, fontSize: 64, color: C.text, opacity: w > 0.05 ? 1 : 0 }}>
                  {fmt(it.value * Math.min(1, w / (it.value / max)))}
                  {b.unit ?? ""}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Center>
  );
};

const ListBeat: React.FC<{ b: Extract<Beat, { type: "list" }> }> = ({ b }) => {
  const p = usePop(0, 8);
  return (
    <Center>
      <div style={{ fontFamily: NUM, fontWeight: 1000, fontSize: 360, lineHeight: 0.9, color: colorOf(b.color), transform: `scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 2), textShadow: "0 14px 0 #00000055" }}>
        {b.n}
        {b.of ? <span style={{ fontSize: 140, color: C.muted }}>/{b.of}</span> : null}
      </div>
      <TextLine i={1} parts={[b.title]} color={C.yellow} />
      <Sub text={b.sub} delay={10} color={C.muted} />
    </Center>
  );
};

const CtaBeat: React.FC<{ b: Extract<Beat, { type: "cta" }> }> = ({ b }) => {
  const frame = useCurrentFrame();
  const p = usePop(0);
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  return (
    <Center>
      <TextLine i={0} parts={[b.title]} color={C.yellow} />
      {b.keyword ? (
        <div style={{ marginTop: 40, transform: `scale(${p * pulse})`, background: C.yellow, color: C.bg1, fontFamily: NUM, fontWeight: 1000, fontSize: 120, padding: "14px 54px", borderRadius: 34, boxShadow: "0 14px 0 #00000055" }}>
          {b.keyword}
        </div>
      ) : null}
      <Sub text={b.sub} delay={8} color={C.muted} />
    </Center>
  );
};

const BeatView: React.FC<{ b: Beat; dur: number }> = ({ b, dur }) => {
  switch (b.type) {
    case "big":
      return <BigBeat b={b} />;
    case "counter":
      return <CounterBeat b={b} dur={dur} />;
    case "text":
      return <TextBeat b={b} />;
    case "calc":
      return <CalcBeat b={b} dur={dur} />;
    case "duel":
      return <DuelBeat b={b} dur={dur} />;
    case "bars":
      return <BarsBeat b={b} dur={dur} />;
    case "list":
      return <ListBeat b={b} />;
    case "cta":
      return <CtaBeat b={b} />;
  }
};

// Bühne mit ständiger leichter Kamerabewegung (Zoom 1.00 -> 1.05 je Beat)
const Stage: React.FC<{ b: Beat; dur: number }> = ({ b, dur }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, Math.max(1, dur)], [1.0, 1.05], { extrapolateRight: "clamp" });
  const flash = interpolate(frame, [0, 4], [0.35, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <BeatView b={b} dur={dur} />
      <AbsoluteFill style={{ background: "#FFFFFF", opacity: flash }} />
    </AbsoluteFill>
  );
};

// ---------- Maskottchen: kleiner Reaktions-Hamster unten rechts ----------
const MascotSticker: React.FC<{ mood: Mascot; talking: boolean }> = ({ mood, talking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (mood === "none") return null;
  const jump = spring({ frame, fps, config: { damping: 8 } });
  const y = mood === "shock" ? (1 - jump) * 80 - Math.max(0, Math.sin(Math.min(frame, 12) / 12 * Math.PI)) * 40 : (1 - jump) * 80;
  const blink = frame % 90 > 84;
  return (
    <div style={{ position: "absolute", right: 30, top: 1010, transform: `translateY(${y}px) rotate(${mood === "think" ? -8 : 0}deg)` }}>
      {mood === "shock" ? (
        <div style={{ position: "absolute", left: -40, top: -10, fontFamily: NUM, fontWeight: 1000, fontSize: 120, color: C.red, transform: `scale(${jump})` }}>!</div>
      ) : null}
      {mood === "happy" ? (
        <div style={{ position: "absolute", left: -50, top: 0, fontFamily: NUM, fontWeight: 1000, fontSize: 90, color: C.green, transform: `scale(${jump})` }}>✓</div>
      ) : null}
      {mood === "think" ? (
        <div style={{ position: "absolute", left: -40, top: -10, fontFamily: NUM, fontWeight: 1000, fontSize: 110, color: C.yellow, transform: `scale(${jump})` }}>?</div>
      ) : null}
      <Hamster size={240} talking={talking} blink={blink} pointerAngle={mood === "happy" ? -30 : 10} />
    </div>
  );
};

// ---------- Untertitel: fett, mittig, Wort-Highlight ----------
type Chunk = { words: Word[]; start: number; end: number };
const buildChunks = (words: Word[]): Chunk[] => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    cur.push(w);
    if (cur.length >= 3 || /[.,!?:;]$/.test(w.text)) {
      out.push({ words: cur, start: cur[0].start, end: w.end });
      cur = [];
    }
  });
  if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
  return out.map((c, i) => ({ ...c, end: i < out.length - 1 ? Math.min(out[i + 1].start, c.end + 0.6) : c.end + 1.2 }));
};

const Captions: React.FC<{ words: Word[]; map: Record<string, string> }> = ({ words, map }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const chunks = React.useMemo(() => buildChunks(words.filter((w) => (w.type ?? "word") === "word" && !/^\[.*\]$/.test(w.text))), [words]);
  const chunk = chunks.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!chunk) return null;
  const local = (t - chunk.start) * 30;
  const p = spring({ frame: local, fps: 30, config: { damping: 14, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", left: 50, right: 300, top: 1250, height: 280, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: "0 22px", transform: `scale(${0.85 + 0.15 * p})` }}>
      {chunk.words.map((w, i) => {
        const raw = w.text.replace(/[„“"]/g, "");
        const key = raw.replace(/[.,!?:;]$/, "").toLowerCase();
        if (key in map && map[key] === "") return null; // Teil einer zusammengefassten Zahl
        const label = key in map ? map[key] + (raw.match(/[.,!?:;]$/)?.[0] ?? "") : raw;
        const active = t >= w.start && t < w.end + 0.05;
        return (
          <span
            key={i}
            style={{
              fontFamily: NUM,
              fontWeight: 1000,
              fontSize: label.length > 12 ? 70 : 88,
              lineHeight: 1.1,
              color: active ? C.yellow : C.text,
              WebkitTextStroke: "10px #0B1220",
              paintOrder: "stroke fill",
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
};

// ---------- Komposition ----------
export const Reel: React.FC<ReelProps> = (props) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const total = Math.round(props.totalSeconds * fps);
  const beats = [...props.beats].sort((a, b) => a.at - b.at);
  const t = frame / fps;
  const talking = props.words.some((w) => t >= w.start && t < w.end) && frame % 6 < 3;
  const current = beats.filter((b) => b.at <= t + 1e-6).pop() ?? beats[0];
  const musicVol = props.musicVolume ?? 0.07;

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg1 }}>
      <Background />
      {beats.map((b, i) => {
        const from = Math.round(b.at * fps);
        const to = i < beats.length - 1 ? Math.round(beats[i + 1].at * fps) : total;
        const dur = Math.max(1, to - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Stage b={b} dur={dur} />
          </Sequence>
        );
      })}
      {beats.map((b, i) => (
        <Sequence key={`s${i}`} from={Math.round(b.at * fps)} durationInFrames={30}>
          <Audio src={staticFile(`sfx/${b.sfx ?? (i === 0 ? "slam" : b.type === "counter" ? "tick" : b.type === "cta" ? "ping" : "whoosh")}.wav`)} volume={0.35} />
        </Sequence>
      ))}
      {beats.map((b, i) => {
        const from = Math.round(b.at * fps);
        const to = i < beats.length - 1 ? Math.round(beats[i + 1].at * fps) : total;
        return (
          <Sequence key={`m${i}`} from={from} durationInFrames={Math.max(1, to - from)}>
            <MascotSticker mood={b.type === "duel" || b.type === "cta" ? "none" : b.mascot ?? "none"} talking={talking} />
          </Sequence>
        );
      })}
      <Captions words={props.words} map={props.captionMap ?? {}} />
      {props.series ? (
        <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: BRAND, fontWeight: 700, fontSize: 40, color: C.muted, letterSpacing: "0.08em" }}>{props.series}</div>
      ) : null}
      {props.werbung ? (
        <div style={{ position: "absolute", top: 120, left: 50, fontFamily: BRAND, fontWeight: 700, fontSize: 34, color: C.bg1, background: C.text, padding: "4px 16px", borderRadius: 10 }}>Werbung</div>
      ) : null}
      <Audio src={staticFile(props.audio)} />
      <Audio src={staticFile(props.music ?? "music/bett01.mp3")} volume={(f) => interpolate(f, [0, 15, total - 20, total], [0, musicVol, musicVol, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {current ? null : null}
    </AbsoluteFill>
  );
};
