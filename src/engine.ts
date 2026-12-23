export const lengthSec = 30;
export const tracks = ["Light", "Sound", "Video"] as const;
export type Cue = {
  name: string;
  track: (typeof tracks)[number];
  start: number;
  duration: number;
  fade: number;
  level: number;
  color: string;
};
export function validate(input: unknown): Cue[] {
  if (!Array.isArray(input) || !input.length || input.length > 60)
    throw Error("Expected 1–60 cues");
  return input.map((c, i) => {
    if (
      !c ||
      typeof c.name !== "string" ||
      !c.name.trim() ||
      c.name.length > 32 ||
      !tracks.includes(c.track) ||
      typeof c.color !== "string" ||
      !/^#[a-f0-9]{6}$/i.test(c.color) ||
      ![c.start, c.duration, c.fade, c.level].every(Number.isFinite) ||
      c.start < 0 ||
      c.duration < 1 ||
      c.start + c.duration > lengthSec + 1e-8 ||
      c.fade < 0 ||
      c.fade > c.duration / 2 ||
      c.level < 0 ||
      c.level > 1
    )
      throw Error("Invalid cue " + (i + 1));
    const { name, track, start, duration, fade, level, color } = c;
    return { name, track, start, duration, fade, level, color };
  });
}
export function gain(c: Cue, t: number) {
  const pos = t - c.start;
  if (pos < 0 || pos >= c.duration) return 0;
  return (
    c.level *
    (c.fade === 0 ? 1 : Math.min(1, pos / c.fade, (c.duration - pos) / c.fade))
  );
}
export function move(c: Cue, start: number) {
  c.start = Math.max(
    0,
    Math.min(lengthSec - c.duration, Math.round(start * 10) / 10),
  );
}
export function active(cues: Cue[], track: Cue["track"], t: number) {
  return cues
    .filter((c) => c.track === track && gain(c, t) > 0)
    .sort((a, b) => b.start - a.start)[0];
}
