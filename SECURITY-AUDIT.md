# Garv Education Centre — pre-deployment security audit

This review covers the Vite and React project, its npm lockfile, the prerendered page and production assets, and the Vercel response policy. The site is static. There are no API routes, accounts, database connections or server-side enquiry handlers in this release.

## Findings and changes

| Area | Finding | Resolution |
| --- | --- | --- |
| Student privacy | The original form could fall back to a GET navigation before hydration or if JavaScript failed. This could put identifying fields in the URL and server logs. | The fieldset stays disabled until React mounts. The form declares POST, JavaScript cancels submission and the policy blocks native form actions. The separate WhatsApp contact link works without JavaScript. |
| Enquiry validation | The original handler relied on native control limits and a dropdown. It encoded the message correctly but trusted values read from FormData. | The new validator reads exactly one string per field, normalizes Unicode, checks limits again, rejects controls and markup, validates phone syntax and checks the course against the ten supplied names. |
| WhatsApp data | The page kept a URL containing student information in React state and on a fallback link. | The validated message goes directly to the fixed WhatsApp recipient with one encodeURIComponent call. Only a status flag remains in state. The form button can be used again if pop-ups are blocked. |
| Embed privacy | The iframe explicitly requested a less restrictive cross-origin referrer policy. | The Google Maps iframe now uses strict-origin-when-cross-origin. Its connectivity check omits credentials. Only the Google Maps endpoint is allowed for external frames and page fetches. |
| Browser policy | There was no Vercel configuration. A restrictive CSP would have blocked the old executable inline script and initial inline styles. | Added vercel.json. The startup script is local, base styles are in CSS and Framer Motion applies transforms after hydration. Local preview uses the same header values. |
| Build contents | Three.js included two informational WebGL context log calls. Source maps were off by default. Scratch files and old archives were outside the production directory. | The production build removes console.log and console.debug and explicitly disables source maps. Upload and Git ignore rules cover secrets, local work and archives. The release is packaged from a file allowlist. |
| Site metadata | Open Graph and business metadata pointed to the previous Netlify host. | The server-side build accepts only a DNS hostname from VERCEL_PROJECT_PRODUCTION_URL. Local builds use relative URLs. No private environment values are embedded. |

## Inspection results

- No project credentials, private keys, secret environment files or student records were identified in the project or release. Scans covered source, configuration, public media, styles, HTML, the compiled scripts and the archives. Google-generated map responses in the workspace test area contained Google key strings. Those responses are excluded from the package. Apparent phone numbers in Three.js were decimal constants in colour conversion functions. The business phone, address, coordinates, Instagram link and branding are intentionally public.
- Application code does not use raw HTML insertion, dynamic code execution or URL parameters for external destinations. The shipped React DOM renderer contains internal HTML handling code. Enquiry values do not reach it. External tabs use HTTPS and both noopener and noreferrer. The separate telephone links intentionally use the tel scheme.
- Full and production-only npm audits reported zero known vulnerabilities. All 125 locked packages use HTTPS npm registry sources and integrity hashes. No package upgrades were required. The lockfile remains in place. Results reflect the advisory data available at the time of the check.
- Name, phone, address and course limits are 90, 18, 250 and 64 UTF-16 code units. The phone accepts ten digits, optional spaces and an optional Indian country prefix. A format check cannot verify phone ownership. Anyone can contact the published WhatsApp number independently of this page.
- The production directory contains 15 files. No source maps, environment files, test pages, development bundles, temporary files or debug logs are included. Tests and this report stay outside the served directory.

## Header policy

The all-path rule sets one year of HSTS for the current host, nosniff, DENY, strict-origin-when-cross-origin and a Permissions Policy disabling camera, microphone, geolocation, payment, USB and screen capture. HSTS is scoped to this host because other subdomains have not been verified. The CSP denies resources by default, prevents framing and base URL changes, forbids native form submissions and allows scripts, styles, fonts, images and video from this origin. It has no inline-script or eval exception. JSON-LD remains non-executable business metadata. Normal outbound links do not need script or frame permissions.

## Verification and limits

Run `npm ci`, `npm run build`, `npm test`, `npm audit` and `npm audit --omit=dev` at the project root. The six included tests check all ten selections, encoding, malformed and oversized data, destinations, static HTML and release contents. Run `npm run preview` to serve the production build with the header configuration locally.

The browser checks used headless Chromium and intercepted the WhatsApp opening call. No enquiry was sent. A certificate error in this environment prevented a full live Google Maps render. The app reported no CSP violations or page exceptions during the completed Chromium checks. All three font families, the WebGL scene, local fallback video, scrolling, course selection, invalid input blocking and the WhatsApp URL were checked. The intro watchdog cut playback short under heavy load in some runs. A separate run completed all three seconds. An independent HTTPS request verified the map endpoint, returned HTTP 200 and contained the centre's name and coordinates. Replaying that response in the mobile iframe confirmed the embedding policy allowed it. Google's own scripts still encountered the browser trust error. The browser fallback worked on the live request. External services may change their behavior.

The website does not persist enquiry data to its own server. Opening WhatsApp transfers the four details in a URL to WhatsApp, which may appear in browser history even if the visitor never sends the message. Google receives a request when the embedded map loads. The review does not cover third-party systems or the Vercel account.

After deployment, check the actual HTTPS response headers on the root page and one hashed asset, open the map in a normal browser and confirm the intended domain in business metadata. The local preview can verify policy syntax and application behavior. Only a deployed HTTPS host can verify Vercel's edge configuration and live HSTS enforcement.
