# Santhosh V P — Portfolio

A single-page portfolio built with Next.js, TypeScript, Tailwind CSS, GSAP, Motion, and Lenis.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run lint` and `npm run build` before deploying.

## Deploy to Vercel

Import the repository into Vercel and deploy using the default Next.js settings. No environment variables are required. Set `metadataBase` in `app/layout.tsx` to your production URL before sharing social links.

## Make it yours

- Replace `public/images/avatar-illustration.svg` with your illustrated avatar.
- Replace `public/images/me2.png` (full-body photo) and `public/images/me.png` (portrait) to update the photos.
- Optionally add a paper texture at `public/textures/paper.jpg`; the built-in SVG noise and grid are the current fallback.
- Replace `public/doodles/arrow.svg` and customize `app/opengraph-image.tsx` if desired.
- Update the LinkedIn and GitHub URLs in `data/content.ts`; the current URLs are placeholders.
- Update the remaining text and project details in `data/content.ts`.


