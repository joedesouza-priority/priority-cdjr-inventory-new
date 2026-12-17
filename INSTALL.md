# PRIORITY CDJR | New inventory page
**Build 1.0 — inventory snapshot dated December 17, 2026**

## What is included
- `index.html` — standalone inventory page containing the editable inventory data, responsive styles, filters and inquiry behavior. The page works when opened locally; no frameworks, API keys, downloads or external fonts are required.
- `images/` — 151 optimized, VIN-named WebP photographs extracted from the supplied inventory PDFs. Keep this folder beside the HTML file.
- `priority-cdjr-host.js` — optional parent-page integration for a true in-page inquiry popup and automatic iframe sizing when inventory assets are hosted on a different domain.

Inventory verified: **151 unique VINs (all pass VIN checksum validation)**. Chrysler 6, Dodge 10, Jeep 76, RAM 59. Source order retained. Status: 54 In Transit, 31 Being Built; 66 have no explicit build/transit status in the snapshot. The original vehicle data was transcribed from supplied PDF listings; only fields relevant to the inquiry are included. Engine descriptions were shortened for mobile readability. The vehicle photos include the original manufacturer representations and dealer lot photographs from the PDFs.

## Quick start
1. Extract the ZIP. Keep `index.html` and `images/` together.
2. Open `index.html` to preview locally. Copy/open form fallback is expected in a local preview because the live form restricts embedding.
3. Upload the folder to your web host so it is publicly reachable over HTTPS. The best setup is to host it **on the exact same origin as the form: `https://prioritycdjr.com`**. Set the site's static path as appropriate.
4. Add the following to the dealership page. Replace the example URL with your actual uploaded index URL. The iframe is full width and defaults to its own viewport-height scroll area.

```html
<iframe
  data-priority-inventory
  src="https://prioritycdjr.com/path-to-inventory/index.html"
  title="Priority CDJR New Inventory"
  style="width:100%;height:100vh;height:100dvh;min-height:520px;border:0;display:block"
  loading="eager"
></iframe>
```

## Recommended: host the inquiry popup on the dealership page
The live inquiry form at https://prioritycdjr.com/priority-cdjr-new-inventory-form was inspected on December 17, 2026. It has a Comments textarea with ID `131030-FormTextArea`. Its Content-Security-Policy limits framing to the dealership origin and a short allowlist. An inventory iframe hosted on another domain (including GitHub Pages) generally cannot embed this form directly, even if the top-level page is the dealership site.

Install `priority-cdjr-host.js` on the **actual Priority CDJR parent page** containing the inventory iframe. This allows that page, rather than the embedded inventory page, to display the form in its own same-origin popup. Choose an HTTPS location controlled by your dealership for the JS file. Set the iframe's `data-priority-inventory` attribute as shown above. Add this script tag after the iframe, using your real hosted script URL:

```html
<script src="https://prioritycdjr.com/path-to-inventory/priority-cdjr-host.js" defer></script>
```

If your CMS requires inline custom JS instead, paste the contents of `priority-cdjr-host.js` into its custom JavaScript field. The bridge validates the exact inventory iframe window and its configured source origin before accepting vehicle details. It creates a native dialog on the dealership parent page and fills only the Comments textarea; it does not submit leads, change form routing, collect contact information, or bypass security rules.

For a single integrated page scrollbar instead of an internal iframe scrollbar, add `data-auto-height="true"` to the iframe. The parent script then receives the inventory content height on load, after filtering and on responsive layout changes. Leave this off if you want the inventory iframe to retain its own scroll area.

If the host bridge is not installed and the inventory is hosted on the exact form origin, its own popup embeds the real form and attempts to prefill the Comments input. Use an ordinary unsandboxed iframe; a sandboxed iframe needs permissions compatible with the form and popup. If the inventory is hosted elsewhere or the form provider changes its restrictions, the popup offers Copy vehicle details and Open inquiry form. No lead submission is simulated.

## Before going live
- Verify your published iframe is loading the index and all images; check two columns on phone widths.
- Select a brand and verify the visible count.
- Click a CTA for at least two different VINs and confirm Comments changes to the selected vehicle, including the VIN.
- Confirm the form displays correctly, all required fields are visible, and the lead reaches the intended CRM using a dealership-approved test lead.
- If Comments fails to prefill, confirm the page hosting the form and bridge is exactly `https://prioritycdjr.com`, the textarea ID still matches, and any CMS sandbox/CSP allows the frame and script. The manual copy/open fallback remains available.
- The inventory is a **static snapshot, not a live feed**. Confirm availability before publication and refresh or remove units as they sell. The processing fee is $999.

## Updating inventory
Inside `index.html`, search for the `inventory-data` script near the bottom. Each JSON object holds one vehicle: year, make, modelTrim, VIN, engine, local image path, and optional color, mileage and status. Remove a sold vehicle's complete object (and optionally its photo). Add future objects using the same keys. The counts and brand filters update automatically. Keep VINs unique and image filenames matched to the VIN. Do not insert pricing/incentive/stock data. Back up the file before editing JSON. Never embed base64 photos into the HTML.

## Integration validation
The supplied live form markup and framing policy were examined without submitting any lead. The included comments population logic and parent bridge passed automated browser tests against a mock form with the identified textarea ID. Responsive column counts, equal-height cards, mobile overflow, brand filtering, and vehicle-specific messages were also checked at viewport widths from 320 to 1920 pixels. The final dealership CMS environment and live CRM delivery must be verified before launch.
