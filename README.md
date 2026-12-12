# La Tortuga Verde · Static launch edition

Twenty-four of the 27 photographs are drawn from section 1 of the supplied ledger, including the property listing images. Three more photographs come from the archived hotel website. A hatchling at sunset opens the site. The 18 photos flagged in section 2 of the handoff are excluded. Keep the underlying permission records with the hotel.

## Sanctuary and community

The home page opens with the hotel’s own hatchling photograph. Share #santuario for the scheduled 4:30 PM window and #comunidad for the beach cleanup inquiry. The November 2026 cleanup is a past gathering. No future date or space is promised. Confirm permission for all people pictured, especially children, before publication.

## Start here

Open index.html for the hotel, go.html for the mobile link page and social-templates.html for the post editor. No installation, build, environment variables, external font service, API key or database is needed. Keep the folder structure intact.

For Vercel, use a static project with no build command and the folder containing index.html as the output root. For Cloudflare Pages, use that same folder as the static asset root. The index and both companion pages are at the archive root. The short links are /go and /social-templates. A local static preview also works with the .html filenames. Canonical URLs, the sitemap and social preview metadata assume https://latortugaverde.com/.

## Mobile and service integration

The guest site is static by default. The room finder, bilingual quotes and WhatsApp drafts require no account. The phone preview and the service simulator are separate engineering tools. Do not publish the engineering folder.

The optional portal is disabled with a blank apiRoot in scripts/i18n.js. scripts/portal.js expects the four same-origin endpoints in the engineering guide and openapi.json. Only set apiRoot to /api/v1 when the server is ready on staging. Verify inventory, price rules and permissions before publication. Rates on screen are examples from the handoff.

Use #reservar for a room estimate, #cotizar-pasadia for a pass, #bar for the bar menu, or a catalog room ID such as #canaleta-2. Short codes such as ?ref=ig-bio carry through the bio page into the inquiry. These are referral labels only. No tracking service is activated.

## What reception should know

- Spanish is the default. The ES and EN controls retain the visitor's choice. A shared link with ?lang=es or ?lang=en overrides the saved language.
- The room rows expand to show details. The estimate uses USD, counts calendar nights and respects the occupancy of the selected unit. The guest chooses A/C, one dog and breakfast. For Canaleta 2 and 3, the $60 breakfast package replaces the nightly base and the à la carte breakfast charge. The $2.50 per-person alternative adds to the normal base. Check these two source offers with reception before promoting them.
- Room estimates are reference values. The final rate, availability, extra beds, restaurant service and any holiday exception need written confirmation. Restaurant service is disclosed separately from lodging.
- The Day Pass has its own visit date. Weekdays show a holiday-only condition. Nobody is charged by this site. WhatsApp opens with a draft to +503 7338-9646. The visitor reviews and sends it, and the hotel replies with the exact price and terms.
- The countdown uses El Salvador time. It switches at 4:30 PM and 5:30 PM. It indicates the usual release window only. A gold dot marks a scheduled time. Guests check with the hotel on WhatsApp. Only a current dated staff report from the optional API turns the dot green. A cancellation hides the countdown.
- The map is an illustrated route overview. Use the linked Google Maps and Waze destinations for turn-by-turn directions. The hotel pin uses the GPS supplied in the handoff. Shuttle times and prices are estimates. The 2027 Pacific Airport is described as planned. References for future updates include https://www.cepa.gob.sv/avanza-construccion-del-aeropuerto-internacional-del-pacifico/ and https://www.elsalvador.com/dinero-y-negocios/entorno-economico/aeropuerto-del-pacifico-avances-fotos-/1297725/2026/.

## Editing

- index.html, go.html and social-templates.html contain the page markup and paired language strings. scripts/i18n.js holds the original room and menu data. scripts/app.js handles the gallery, labels, travel notes, tabs and room display. scripts/booking.js contains the live estimate and WhatsApp draft. scripts/base.js supplies translation, contact links, the clock and the custom icons.
- The gallery order and captions are in scripts/photos.js. Do not change a filename without checking all references. Asset provenance is listed in CREDITS-AND-ASSETS.md.
- scripts/studio.js controls campaign copy, layouts and exports. scripts/offline-art.js embeds just the studio sources for local browser downloads. It loads only when the editor is opened directly from disk. If replacing studio assets, update that file as well as the image files.
- The editor is intentionally unlisted in the sitemap and marked noindex. It is a client-side tool, not a password-protected area. No drafts are uploaded or posted.
