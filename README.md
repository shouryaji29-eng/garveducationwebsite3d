# Garv Education Centre

This folder includes the editable React project and the complete production website in `dist/`.

## Deploy on Vercel

Extract the archive. Use the folder containing `vercel.json`, `index.html` and `package.json` as the project root. Import that directory through your Git repository, or run `vercel` there with the Vercel CLI to create a preview and `vercel --prod` when ready. Choose Vite if asked. Use Node 22.12+ or Node 24.

The root configuration sets `npm ci`, `npm run build`, the `dist` output directory and response headers. Deploying only the contents of `dist` would omit those headers. No API keys or secrets are required. When Vercel supplies its public production hostname, the build puts it in the site metadata. Local builds use site-relative paths. The source configuration allows the Google Maps frame and local assets. Additional third-party scripts such as analytics or a preview toolbar may require their own policy changes.

See `SECURITY-AUDIT.md` for findings, tests and the checks that depend on an actual Vercel domain.

## Run locally

To preview the prebuilt website without installing npm packages, run this command from the project directory with Python 3 installed.

```sh
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080/ in your browser. On Windows, use `py` in place of `python3`. A local web server is required for root-relative assets and JavaScript modules.

For development, install Node.js 22.12 or newer and run the following commands from the directory containing `package.json`.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. After editing, run `npm run build` and then `npm run preview` to serve the production files with the Vercel header values locally. Run `npm test` after building to check form validation, link safety and release contents. Run `npm audit` for the current npm advisory results.

## Content and contact

- Edit the 10 programmes, categories, contact details and sample reviews in `src/data.js`. The official logo and favicon are in `public/`. The three quotations are labelled as samples, as on the previous site. The rating of 4.8 and count of 373+ are supplied figures, not a live Google feed.
- Check the metadata and structured business data in `index.html` when changing the address, telephone, or deployment domain. The prerenderer uses only a validated DNS hostname from VERCEL_PROJECT_PRODUCTION_URL.
- The enquiry form prepares a message for WhatsApp at +91 98262 88882. Visitors review and send it in WhatsApp. The website does not collect or store form submissions. Maps and social links require an internet connection.

## Animation and assets

The intro plays on the first root-page visit in a tab. Open a fresh tab without a section hash to see it again. Skip or Escape exits early. Reduced-motion visitors go directly to the still homepage. The Three.js workstation is built in `src/computer.js`. Camera movement and the power sequence are in `src/scene.js`. The monitor signature is drawn in `src/handwriting.js`.

The bundled `public/boot.mp4` is a 180-frame, 60 fps H.264 render of the same three-second boot sequence for browsers without accelerated WebGL. The fallback poster is `public/desktop.webp`. Both are ready-to-use media files. A normal site build copies them unchanged. After editing the 3D model, update these media separately if you want the fallback to match. The scene's `studio()` API exposes `size`, `boot(seconds)`, `home(time, progress)` and the canvas at `renderer.domElement`.

`src/Effects.jsx` controls scroll, pointer, and motion preferences. Layout and responsive rules live in `src/style.css`. The site serves fonts and media locally. Third-party notices are bundled in `public/THIRD-PARTY.txt`.
