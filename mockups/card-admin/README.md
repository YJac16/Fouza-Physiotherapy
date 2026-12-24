# Fouza Physiotherapy – card / admin mockups

Static HTML + CSS only (mockups, not app code). Pages carry no visible mockup labels; all notes live here. Every page has `<meta name="robots" content="noindex">`. Open any file directly in a browser.

## Files
| File | What |
|---|---|
| `card.html` | Digital card at `/card`: logo panel, contact panel, WhatsApp primary, Call\|Email, Save to contacts, Share, Directions\|Website. No QR. Buttons 52px tall. |
| `card-mobile.html` | Frames `card.html` in fluid iframes (max 390px / 360px wide, shrink to the viewport) (card is responsive; no horizontal overflow at 360/390/1280, checked with Playwright). |
| `footer.html` | Current footer (Explore / Care / Legal, contact, newsletter, "Sign in" left in Care) plus proposed "Admin login" in the bottom bar (highlighted, 44px tap area). |
| `admin-login.html` | Admin sign in: logo, email, password with 44×44 eye `<button type="button">` (`aria-label`, `aria-pressed`), full-width Sign in. No Forgot password / Create account. |
| `loader.html` | Branded loader: aqua track ring + rotating teal arc + gently pulsing mark. 1.2s loop, transform/opacity only, loops indefinitely (static under reduced motion). "Replay" is a plain link that reloads the page (no JS). |
| `loader-reduced.html` | Forces the static fallback (logo + "Loading…" + state label). `loader.html` does the same under `prefers-reduced-motion: reduce`. |
| `pwa/` | Admin PWA pack: `manifest.webmanifest`, `icon-192/512.png`, `icon-maskable-192/512.png`, `apple-touch-icon.png`, `admin-login.html` (links manifest + meta tags), self-contained: its own `brand.css` and logo, no `../` paths, so `pwa/` can be served as web root. **No service worker**, deliberately (private data must not be cached on devices). |
| `assets/` | `brand.css`, `loader.css`, copies of the public logo PNGs. |

## Brand tokens
- Fonts: DM Sans (body), Fraunces (headings), as the site loads them via `next/font`; no font files exist in the repo, so mockups use them only if installed and fall back to `system-ui` / Georgia. Nothing loaded from a CDN.
- Aqua `#58C9D5`, teal `#309AA6` (decorative), background `#FBFDFD`, secondary `#F2F7F7`, text `#606062`.
- Added `#1B6670` (deep teal) for text links and buttons: `#309AA6` on white is only 3.3:1, `#1B6670` is 6.4:1 (AA). Ink `#2F3436` for headings.
- PWA: `theme_color` `#58C9D5`, `background_color` `#FBFDFD`. Maskable icons: white mark on solid aqua inside the central safe zone. Other icons are the existing `public/` icons.

## Placeholders / decisions for Yaseen
- Admin URL `https://admin.fouzaphysiotherapy.co.za/` is a placeholder (footer link only; the manifest uses same-origin `start_url` "/" and `scope` "/").
- PWA name "Fouza Physiotherapy Admin" / short name "Fouza Admin" are placeholders.
- Unconfirmed card fields beyond public details (e.g. the "call & WhatsApp" label) are flagged as unconfirmed; Share uses a WhatsApp share link in the mockup (the real build can use the Web Share API); Save to contacts is a data-URI vCard with public details only.
- Footer small text is 14px (site uses 12px) to meet readability; "Sign in" in the Care column is left as today.
- Newsletter copy and form are placeholders and non-functional. No patient or booking data anywhere.
- The only JavaScript is the password eye toggle.
