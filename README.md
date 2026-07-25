# FurGlow — Shopify Theme

Custom Shopify (Online Store 2.0, Liquid) theme for **FurGlow**, selling the
Steamy Pet Brush 3-in-1. Built mobile-first for social traffic (TikTok /
Instagram / YouTube Shorts).

## Stack

Shopify Liquid theme — no build step, no external framework. Plain CSS +
vanilla JS (`assets/theme.css`, `assets/animations.css`, `assets/theme.js`).

## Folder structure

```
layout/theme.liquid        Global HTML shell, fonts, tracking scripts
config/                    Theme settings (colors, fonts, tracking IDs)
locales/                   en.default.json (source) + es.json (Spanish UI strings)
sections/                  One file per page section (see below)
snippets/icon.liquid       All SVG icons (usage: {% render 'icon', name: 'truck' %})
snippets/sticky-add-to-cart.liquid
templates/                 index.json (home), product.json, page.*.json, 404.json
assets/theme.css           Design tokens + all component styles
assets/animations.css      Scroll fade-in + 3D tilt hover
assets/theme.js            Nav, popup, variant picker, sticky cart, animations
```

## Deploying

### Option A — Shopify CLI (recommended)
```bash
npm install -g @shopify/cli
shopify theme dev --store your-store.myshopify.com     # live preview
shopify theme push --store your-store.myshopify.com    # publish
```

### Option B — GitHub integration
In Shopify admin: **Online Store → Themes → Add theme → Connect from GitHub**,
point it at this repo/branch. Shopify auto-deploys on every push.

## First-time setup checklist

1. **Products** — create two real products in Shopify Admin:
   - "FurGlow Steamy Pet Brush" — price **$27.99**, compare-at price **$39.99**
   - "FurGlow Complete Kit" (brush + grooming glove + towel) — price **$44.99**, compare-at price **$59.99**

   Setting a real compare-at price is what makes the strikethrough pricing on
   the bundle section and product page honest — it's pulled live from these
   products, never hardcoded.

2. **Wire the bundle section** — in the homepage customizer, open the
   "Bundle pricing" section and pick each product for its two blocks.

3. **Menus** — create a `main-menu` navigation and a `footer` navigation in
   **Online Store → Navigation** (the header/footer sections default to these
   handles).

4. **Theme settings** (Online Store → Themes → Customize → Theme settings):
   - Upload your logo + favicon
   - Paste your **TikTok Pixel ID**, **GA4 Measurement ID**, **GTM Container ID** — each script only loads if its ID is filled in
   - Paste your **Klaviyo Public API Key** (loads `klaviyo.js` for onsite popups/flows)
   - Confirm the free shipping threshold ($35 by default)

5. **Newsletter popup / footer signup** — these use Shopify's native customer
   form (no API keys in theme code). Install the official **Klaviyo** app
   from the Shopify App Store; it auto-syncs subscribers created this way —
   that's how the real Klaviyo-Shopify integration works, so no custom API
   calls were hardcoded into the theme.

6. **Chat** — install the free **Shopify Inbox** app. It injects its own
   widget automatically; no theme code needed.

7. **Reviews section** — currently shows sample reviews clearly flagged as
   demo content (`show_demo_flag` setting). Replace with real customer
   feedback once you have it, or install **Judge.me**/**Loox** and swap this
   section for their embed.

8. **Track my order page** — create a Page named "Track order" in
   **Online Store → Pages**, and set its theme template to `page.track-order`.
   It shows a logged-in customer's real orders + carrier tracking links
   (Shopify doesn't support order lookup by number+email without a private
   app, so this intentionally requires login rather than faking a lookup).
   Do the same for "About" (`page.about`) and "Contact" (`page.contact`).

9. **Spanish (es) translation** — `locales/es.json` covers all fixed UI
   strings (buttons, cart, search, forms). Section content (headlines, FAQ,
   features, reviews) lives in section settings so merchants can edit it in
   the customizer — translate it into Spanish via Shopify's free
   **Translate & Adapt** app under Settings → Languages, which detects
   theme content automatically. This avoids maintaining a duplicate
   hardcoded Spanish copy of every section that would drift out of sync.

## Design tokens

| Token | Value |
|---|---|
| Primary (brand mint) | `#2F9E6E` |
| Primary dark | `#1B5E42` |
| Mint light (bg) | `#E8F5EC` |
| Accent coral | `#FF7A59` |
| Accent gold | `#FFC94D` |
| Heading font | Fraunces |
| Body font | DM Sans |
| Accent/UI font | Poppins |

All editable in **Customize → Theme settings**.

## Image prompts (for AI image generation or a photographer brief)

Use these with any image-gen tool, or as a shot list for real product photography:

1. **Hero** — "Professional e-commerce product photo of a mint-green and white handheld pet grooming brush with a small steam vent, held gently over a happy golden retriever's back on a light neutral background, soft studio lighting, shallow depth of field, warm and clean aesthetic"
2. **Problem section** — "Cozy living room sofa covered in visible dog fur and pet hair, warm natural light, relatable candid photography style, not staged"
3. **Solution section** — "Close-up of a 3-in-1 steam pet brush releasing a fine mist of steam while brushing a calm cat's fur, cinematic soft lighting, mint green and white color palette"
4. **Before/after** — "Split comparison photo: left side a dog with slightly matted, dull fur; right side the same dog with smooth, shiny, brushed fur, same pose and lighting on both sides"
5. **Ideal-for grid** — individual pet portraits: "Studio portrait of a [short-haired dog / long-haired dog / double-coat husky / short-haired cat], soft mint-green backdrop, friendly expression, warm lighting"
6. **Social feed placeholders** — "Vertical UGC-style phone photo of a person brushing their dog with a handheld grooming tool, casual bright home setting, TikTok aesthetic"

## Known limitations / next steps

- No product photos yet — all image settings are optional and degrade
  gracefully to a styled placeholder block.
- Reviews are placeholder/demo content, clearly flagged — swap for real
  feedback or a reviews app before launch.
- Cart is Shopify's default cart page (no custom AJAX drawer) to keep the
  theme dependency-free and fast; can be added later if needed.
