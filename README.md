# Snap Booth

A pure monochrome editorial online photo booth built with Vite: landing page with scroll-driven wordmark and draggable strip gallery, camera/upload studio with countdown, multi-shot capture, crop/zoom, templates, paper tones, film filters, backdrops, free HD (3×) strip export, GIF/video 5s export, flipbook recorder, LDR room preview flow, and bilingual ID/EN support.

## Build & serve

```bash
npm install
npm run dev
```

For production build:

```bash
npm run build
npm run preview
```

Camera access (`getUserMedia`) requires a secure context (`https://` or `http://localhost`). Upload works everywhere.

## Notes

- Photos are processed 100% locally in the browser; nothing is uploaded to any server.
- HD (3×) PNG download and the LDR demo room flow are open with no paywall.
