# Metropolitan School website

Next.js App Router website with TypeScript, Tailwind CSS, GSAP, Framer Motion and Lenis.

## Run locally

Use Node.js 20.9 or newer. From this directory:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To use a different port, run `npm run dev -- --port 3030`.

## Validate and deploy

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

Deploy with a Node.js host that supports Next.js, using `npm run build` as the build command and `npm start` as the start command. For Vercel, import the project and use the Next.js preset. Set `NEXT_PUBLIC_SITE_URL` to the deployed site's canonical URL; `.env.example` shows the expected value.

## Files

- `src/app/`: routes, page metadata and global styles.
- `src/components/`: navigation, intro, motion, gallery and enquiry UI.
- `src/lib/site.ts`: shared content, branch details, links and asset paths.
- `public/images/`: the optimized crest and school photographs used by the site.
- `public/media/`: web videos and posters used by the site.
- `assets/source/`: the original photograph ZIP, uploaded crest and retained alternate campus footage. These are not served by Next.js.
- `docs/`: original image inventories and asset download notes. The inventories describe the supplied collection, including unused photographs preserved in the ZIP.

The unused one-time Swift encoder, generated Swift cache, abandoned video export and unused extracted assets have been removed. Original supplied photographs remain in `assets/source/metropolitan_school_images.zip`. Keep `node_modules/` and `.next/` as generated development/build directories; both are ignored by version control.

## Admissions enquiries

The form validates required fields and opens the parent's email app with a prepared enquiry. The parent must send it from their email app; the website does not claim a server-side submission. To receive enquiries directly on the website, connect the form to a server-side email or form service, keep service credentials in server environment variables, and show confirmation only after the service accepts the message.
