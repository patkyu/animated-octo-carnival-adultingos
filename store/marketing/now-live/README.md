# "Now live on Google Play" pubmat

- `now-live-google-play-1080x1350.png`: feed post (Facebook / Instagram 4:5)
- `now-live-google-play-story-1080x1920.png`: story / reel cover (9:16)
- `caption.md`: ready-to-paste captions with the Play Store link

The QR code (`qr.svg`, error correction H, logo in the centre) opens https://play.google.com/store/apps/details?id=com.adultingos.app. It was checked by decoding the finished PNGs, also scaled down to 30–35%.

Rebuild: `node store/marketing/now-live/build.cjs` from the repo root. To change the link, regenerate `qr.svg` with the `qrcode` npm package (`errorCorrectionLevel: 'H'`, dark `#174B49`).
No Google Play logo or badge is used; the text just names the store.
