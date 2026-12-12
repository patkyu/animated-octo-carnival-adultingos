# Launch reel (24 s, 1080×1920, 30 fps)

Output: `../adultingos-launch-reel.mp4` (H.264 + AAC, −14 LUFS) and `../adultingos-launch-reel-cover.jpg`.

Motion-graphics app launch promo: kinetic hook ("Bills. Deadlines. Paperwork."), logo reveal, 3D phone showcasing real app screens with floating UI cards, the six buddies, end card "Coming soon to Google Play". No voice-over.

Everything is original and licence-free:
- **Visuals**: real screens of the app (`shots/`, captured from the web build in demo mode by `capture.cjs`; Ask Adu is a real answer from `store/screenshots/raw/6.png`), brand SVG mascots and logo, Material Community Icons (Apache-2.0). Provider/agency circles are text monograms, not company logos.
- **Music & SFX**: a 120 BPM pop/EDM track synthesised in numpy/scipy (`audio.py`): drums, bass, chord stabs, plucks, bells, whooshes, risers, impacts, pops, synced to the scene timings.

## Rebuild
```bash
node build-html.cjs && node render.cjs
```
```bash
python3 audio.py
```
```bash
ffmpeg -framerate 30 -i frames/%04d.jpg -i mix.wav -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -shortest adultingos-launch-reel.mp4
```
(`audio.py` needs numpy, scipy, soundfile.) Scene times: hook 0–2 s, logo 2–4 s, phone 4–16 s (six 2 s segments), buddies 16–20 s, end card 20–24 s.
