import {
  Cue,
  active,
  gain,
  lengthSec,
  move,
  tracks,
  validate,
} from "./engine.js";
const el = (id: string) => document.getElementById(id)!;
const field = (id: string) => el(id) as HTMLInputElement;
const lanes = document.querySelectorAll<HTMLElement>(".lane");
const video = document.querySelector("video")!;
const ctx = document.querySelector("canvas")!.getContext("2d")!;
let cues: Cue[] = [
  {
    track: "Light",
    name: "Violet haze",
    start: 0,
    duration: 11,
    fade: 2,
    color: "#ac97ff",
    level: 0.93,
  },
  {
    track: "Light",
    name: "Amber wash",
    start: 11,
    duration: 10,
    fade: 1,
    color: "#ffaf73",
    level: 0.85,
  },
  {
    track: "Light",
    name: "Blue hour",
    start: 21,
    duration: 9,
    fade: 2,
    color: "#7ecaff",
    level: 0.94,
  },
  {
    track: "Sound",
    name: "Low pulse",
    start: 2,
    duration: 12,
    fade: 2,
    color: "#83dfc1",
    level: 0.55,
  },
  {
    track: "Sound",
    name: "Return",
    start: 16,
    duration: 13,
    fade: 2,
    color: "#83dfc1",
    level: 0.48,
  },
  {
    track: "Video",
    name: "Solar drift",
    start: 0,
    duration: 18,
    fade: 2,
    color: "#ffa483",
    level: 1,
  },
  {
    track: "Video",
    name: "Moonrise",
    start: 19,
    duration: 11,
    fade: 3,
    color: "#b3d9ff",
    level: 1,
  },
];
let selected = cues[0],
  time = 5,
  playing = false,
  epoch = 0;
let audio: AudioContext | undefined, volume: GainNode | undefined;
function sound() {
  if (!audio) {
    audio = new AudioContext();
    volume = audio.createGain();
    volume.gain.value = 0;
    volume.connect(audio.destination);
    for (const hz of [110, 111, 165]) {
      const tone = audio.createOscillator();
      tone.frequency.value = hz;
      tone.connect(volume);
      tone.start();
    }
  }
  void audio.resume();
}
function preview() {
  const g = ctx;
  g.fillStyle = "#090911";
  g.fillRect(0, 0, 1440, 720);
  const backdrop = active(cues, "Video", time);
  if (backdrop) {
    g.save();
    g.globalAlpha = gain(backdrop, time);
    if (video.readyState >= 2) {
      const target = (time - backdrop.start) % video.duration;
      if (
        Number.isFinite(target) &&
        !video.seeking &&
        Math.abs(video.currentTime - target) > (playing ? 0.15 : 0.02)
      )
        video.currentTime = target;
      if (playing && video.paused) void video.play().catch(() => {});
      const w = Math.min(1240, (560 * video.videoWidth) / video.videoHeight);
      const h = (w * video.videoHeight) / video.videoWidth;
      g.drawImage(video, 720 - w / 2, 300 - h / 2, w, h);
    } else {
      const y = 360 - 90 * Math.sin(time * 0.16);
      const halo = g.createRadialGradient(720, y, 95, 720, y, 465);
      halo.addColorStop(0, backdrop.color + "a0");
      halo.addColorStop(1, backdrop.color + "00");
      g.fillStyle = halo;
      g.fillRect(0, 0, 1440, 580);
      g.fillStyle = backdrop.color;
      g.beginPath();
      g.arc(720, y, 142, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 11; i++)
        g.fillRect(260, 385 + i * 14, 920, 2 + i * 0.4);
    }
    g.restore();
  } else video.pause();
  g.fillStyle = "#10101b";
  g.fillRect(0, 570, 1440, 150);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = "#19192a";
    g.fillRect(490 - i * 50, 460 + i * 25, 460 + i * 100, 26);
    g.fillStyle = "#555372";
    g.fillRect(490 - i * 50, 460 + i * 25, 460 + i * 100, 3);
  }
  for (const c of cues.filter(
    (c) => c.track === "Light" && gain(c, time) > 0,
  )) {
    g.save();
    g.globalCompositeOperation = "screen";
    g.globalAlpha = gain(c, time);
    const beam = g.createLinearGradient(0, 0, 0, 590);
    beam.addColorStop(0, c.color + "a0");
    beam.addColorStop(1, c.color + "18");
    for (const x of [165, 380, 1060, 1275]) {
      const end = x + (720 - x) * (0.38 + 0.14 * Math.sin(0.48 * time));
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(x - 8, 0);
      g.lineTo(x + 8, 0);
      g.lineTo(end + 138, 590);
      g.lineTo(end - 138, 590);
      g.fill();
      g.save();
      g.translate(end, 590);
      g.scale(1, 0.19);
      const spot = g.createRadialGradient(0, 0, 0, 0, 0, 190);
      spot.addColorStop(0, c.color + "ce");
      spot.addColorStop(1, c.color + "00");
      g.fillStyle = spot;
      g.fillRect(-190, -190, 380, 380);
      g.restore();
    }
    g.restore();
  }
  if (volume && audio) {
    const pulse = active(cues, "Sound", time);
    volume.gain.setTargetAtTime(
      playing && pulse ? gain(pulse, time) * 0.06 : 0,
      audio.currentTime,
      0.02,
    );
  }
  el("clock").textContent = time.toFixed(1) + " s";
  const ruler = el("ruler");
  el("needle").style.left =
    ruler.offsetLeft + (ruler.clientWidth * time) / lengthSec + "px";
}
function seek(t: number) {
  time = Math.min(lengthSec, Math.max(0, t));
  epoch = performance.now() - time * 1000;
  preview();
}
function pause() {
  playing = false;
  video.pause();
  el("play").textContent = "▶ Play";
  preview();
}
let frame = 0;
function tick() {
  if (!playing) return;
  time = Math.min(lengthSec, (performance.now() - epoch) / 1000);
  if (time >= lengthSec) return pause();
  preview();
  frame = requestAnimationFrame(tick);
}
function toggle() {
  if (playing) return pause();
  sound();
  playing = true;
  el("play").textContent = "Ⅱ Pause";
  seek(time >= lengthSec ? 0 : time);
  cancelAnimationFrame(frame);
  tick();
}
function editor() {
  for (const key of Object.keys(selected) as (keyof Cue)[])
    field(key).value = String(selected[key]);
  el("remove").toggleAttribute("disabled", cues.length === 1);
}
function draw() {
  editor();
  document.querySelectorAll(".block").forEach((b) => b.remove());
  for (const cue of cues) {
    const lane = lanes[tracks.indexOf(cue.track)];
    const block = document.createElement("button");
    block.className = "block" + (cue === selected ? " selected" : "");
    block.textContent = cue.name;
    block.style.background = cue.color;
    block.style.color =
      parseInt(cue.color.slice(3, 5), 16) > 130 ? "#151421" : "white";
    block.style.left = (cue.start / lengthSec) * 100 + "%";
    block.style.width = (cue.duration / lengthSec) * 100 + "%";
    block.onclick = () => {
      selected = cue;
      draw();
    };
    block.onpointerdown = (e) => {
      selected = cue;
      editor();
      document.querySelector(".selected")?.classList.remove("selected");
      block.classList.add("selected");
      const start = cue.start;
      block.setPointerCapture(e.pointerId);
      block.onpointermove = (p) => {
        move(
          cue,
          start + ((p.clientX - e.clientX) * lengthSec) / lane.clientWidth,
        );
        block.style.left = (cue.start / lengthSec) * 100 + "%";
        field("start").value = String(cue.start);
        preview();
      };
      block.onlostpointercapture = () => {
        block.onpointermove = null;
      };
    };
    lane.append(block);
  }
  preview();
}
function message(s = "") {
  el("message").textContent = s + " ";
}
for (const key of Object.keys(selected) as (keyof Cue)[]) {
  field(key).addEventListener(
    ["color", "level"].includes(key) ? "input" : "change",
    () => {
      const input = field(key);
      const value = ["name", "track", "color"].includes(key)
        ? input.value
        : input.valueAsNumber;
      const candidate = { ...selected, [key]: value };
      if (key === "duration")
        candidate.fade = Math.min(candidate.duration / 2, candidate.fade);
      try {
        validate([candidate]);
        Object.assign(selected, candidate);
        message();
      } catch {
        message("Check name, 30 s limit and fade ≤ half the cue length.");
      }
      draw();
    },
  );
}
for (let i = 0; i <= 30; i += 5)
  el("ruler").append(
    Object.assign(document.createElement("span"), { textContent: String(i) }),
  );
el("ruler").onclick = (e) =>
  seek(
    ((e.clientX - el("ruler").getBoundingClientRect().left) /
      el("ruler").clientWidth) *
      lengthSec,
  );
el("play").onclick = toggle;
el("reset").onclick = () => {
  pause();
  seek(0);
};
window.onkeydown = (e) => {
  if (e.code === "Space" && e.target === document.body) {
    e.preventDefault();
    toggle();
  }
};
el("add").onclick = () => {
  if (cues.length >= 60) return message("60 cue limit.");
  selected = { ...selected, name: "New cue", duration: 3, fade: 0.5 };
  move(selected, time);
  cues.push(selected);
  draw();
};
el("remove").onclick = () => {
  if (cues.length <= 1) return;
  cues = cues.filter((c) => c !== selected);
  selected = cues[0];
  draw();
};
el("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(cues, null, 2)], { type: "application/json" }),
  );
  a.download = "afterglow.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
field("load").onchange = async () => {
  const file = field("load").files?.[0];
  if (!file) return;
  try {
    if (file.size > 100000) throw Error();
    const data = validate(JSON.parse(await file.text()));
    pause();
    cues = data;
    selected = cues[0];
    seek(0);
    draw();
    message("Loaded.");
  } catch {
    message("Invalid file. Kept the current show.");
  }
  field("load").value = "";
};
field("movie").onchange = () => {
  const file = field("movie").files?.[0];
  if (!file) return;
  if (video.src) URL.revokeObjectURL(video.src);
  video.src = URL.createObjectURL(file);
  video.onloadeddata = preview;
  video.onseeked = () => {
    if (!playing) preview();
  };
  video.onerror = () => message("Cannot decode clip.");
};
window.onresize = preview;
draw();
