# Launch video

The 51-second launch video for the Design Engineer Field Guide, built with [Remotion](https://www.remotion.dev/). It combines real recordings of the site, ElevenLabs narration and a music loop.

See [Launch video](../README.md#launch-video) in the main README for how it is made, how to preview it and every command.

```text
├── src/
│   ├── Root.tsx         Registers the LaunchVideo composition (length in frames)
│   ├── Composition.tsx  Scene order, lengths, footage timings, labels and subtitles
│   ├── scenes.tsx       Opening card, framed shots, end card, narration and music mix
│   ├── theme.ts         Plum Dusk colors and fonts, copied from the site
│   └── vo.json          Narration clip lengths (written by scripts/narration.mjs)
├── scripts/
│   ├── capture.mjs      Records the site footage into public/capture.mp4
│   ├── narration.mjs    ElevenLabs narration into public/vo/
│   └── music.mjs        ElevenLabs music loop into public/music.mp3
├── public/              Narration, music and logo (capture.mp4 is generated, not committed)
└── out/                 Raw recordings and renders (not committed)
```
