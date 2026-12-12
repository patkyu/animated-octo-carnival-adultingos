# "Thank you, beta testers" (20 s, 1080×1920, 30 fps)

Output: `../adultingos-thank-you-testers.mp4` (H.264 + AAC, −14 LUFS) and `../adultingos-thank-you-testers-cover.jpg`.

Story: "To all our beta testers…" → THANK YOU! / Maraming salamat → what testers did (bugs, their phones, feedback, helped Adu grow) → "Want to be part of it too? Not to worry!" → 100% FREE on Google Play; once testing is complete, download it at no cost → end card.

Original visuals (repo mascots + logo, animated in Chromium) and synthesised music/SFX (`audio.py`). No voice-over.

## Rebuild
Same toolchain as `../13th-month-video` (fonts via repo `node_modules` or `FONTS_DIR`, Playwright, numpy + soundfile, ffmpeg):
```bash
python3 audio.py && node build-html.cjs && node render.cjs
```
```bash
ffmpeg -framerate 30 -i frames/%04d.jpg -i mix.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -shortest ../adultingos-thank-you-testers.mp4
```
