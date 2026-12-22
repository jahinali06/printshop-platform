# New studio backgrounds (not live yet)

Flyer and leaflet product photos with the marble table replaced by plain studio backdrops
(a different colour for each product). The live site still uses the originals in
`public/images/photos/`. Special Finishing and Special Material Flyers were left out on purpose.

To use them, copy the `.webp` files you want into `public/images/photos/` (same file names).
`preview.jpg` shows all 16 side by side.

`cut.mjs` / `place.mjs` / `final.json` are the scripts and settings used to make them
(background removal with @imgly/background-removal-node, then placed on the backdrop with a soft shadow).
