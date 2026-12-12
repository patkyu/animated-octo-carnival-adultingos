# "POV: sweldo day + 13th month pay" (21 s, 1080×1920, 30 fps)

Output: `../adultingos-13th-month-pov.mp4` (H.264 + AAC, −14 LUFS) and `../adultingos-13th-month-pov-cover.jpg`.

Story: salary + 13th month land (₱45,000) → 10 Christmas-season expenses drain it in 5 seconds → ₱37.50 left → rent, electricity and fiber reminders arrive → "Next sweldo, plan muna with AdultingOS" (real Bills/Home screenshots, Piso/Tiki/Adu) → end card with "Comment ADU to join the beta".

Everything is original: brand SVG mascots, logo and app screenshots from this repo, animated in Chromium; music and SFX synthesised in numpy (`audio.py`). No voice-over, so a trending TikTok sound can be layered on top.

## Rebuild
Needs `@expo-google-fonts/plus-jakarta-sans` and `@expo-google-fonts/inter` (repo `node_modules`, or set `FONTS_DIR`), Playwright, numpy + soundfile, ffmpeg.
```bash
python3 audio.py && node build-html.cjs && node render.cjs
```
```bash
ffmpeg -framerate 30 -i frames/%04d.jpg -i mix.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -shortest ../adultingos-13th-month-pov.mp4
```
Timing lives in `timeline.json`; amounts and expense labels in `build-html.cjs` (`EXP`).
