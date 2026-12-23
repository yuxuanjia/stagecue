# StageCue

Sketch a 30-second lighting, sound and projection sequence in a browser. The included score, *Afterglow*, takes a virtual stage from violet haze through amber to blue.

![Afterglow with the cue editor and three tracks](docs/stage.png)

## Try it

Use Node.js 20+ and npm.

```sh
npm ci
npm test
open dist/StageCue.html
```

On other platforms, open the generated HTML in a modern browser. It runs offline.

1. Press Play. Click the time ruler to jump to the amber wash at 14 seconds.
2. Drag a block to shift it in tenths of a second. Select a light and change its colour or fade time.
3. Add a cue at the playhead. Choose its track and set the length before adjusting the fade.
4. Load a local video to replace the moving sun. Export JSON to keep your edits before closing the tab.

## Timing model

[The engine](src/engine.ts) evaluates cues on a half-open interval. Each fade applies at both ends and may occupy up to half the duration. Light beams blend with screen compositing. Overlapping sound or video cues use the latest active start, with array order breaking ties.

[The player](src/app.ts) derives elapsed time from a monotonic clock and redraws the Canvas scene on animation frames. Sound controls the level of a synthesized chord. Video uses one muted clip shared by all projection cues. Seeking depends on browser decoding and can lag. This rehearsal simulator has no physical output to lighting or audio consoles.

## File format

Import a JSON array containing 1–60 cues under 100 KB. Time fields are seconds and level ranges from zero to one. Media stays local and must be reselected after reopening the page. A successful import replaces the score.

```json
[{"name":"First light","track":"Light","start":0,"duration":10,"fade":2,"level":0.8,"color":"#ac97ff"}]
```

The dependency-free runtime is bundled into one HTML file after TypeScript compilation. The Node tests cover envelope boundaries, dragging, overlap priority and file validation.
