# platform-rules.md

Rules specific to each platform AgriDiag runs on. The design system is unified — tokens are shared — but certain rules and behaviors differ between mobile and web.

---

## Platform Matrix

| System | Mobile App | Web / Landing Page |
|--------|------------|--------------------|
| Display type sizes | ❌ Never | ✅ `display-2xl` to `display-lg` |
| `shadow-2xl` | ❌ Never | ✅ Hero cards, feature panels |
| `radius-2xl` | ❌ Never | ✅ Marketing cards |
| `space-16` and above | ❌ Avoid | ✅ Section spacing |
| Bottom navigation | ✅ Required | ❌ Not applicable |
| Safe area insets | ✅ Always | ❌ Not applicable |
| Hover states | ❌ Not applicable | ✅ Required on interactive elements |
| Keyboard navigation | ❌ Not applicable | ✅ Required — all interactive elements |
| 12-column grid | ❌ Not applicable | ✅ Required |
| 4-column grid | ✅ Required | ❌ Not applicable |

---

## Mobile App Rules

### Layout
- 4-column grid, `16px` gutter, `16px` left and right margin
- Maximum content width: `390px` — content must not exceed this on any device
- Screens scroll vertically — never horizontally
- Bottom navigation is always visible and never hidden behind content

### Touch
- Minimum touch target: `44 × 44px` — non-negotiable
- Preferred touch target for primary actions: `48 × 48px`
- Tap feedback: scale down to `0.97` on press, return on release — `150ms` transition
- Never use hover states — they do not exist on touch devices

### Typography
- Minimum font size in the app: `0.625rem` (10px) — `tag-sm` only
- Do not use `display-2xl`, `display-xl`, or `display-lg` anywhere in the app
- Text must not overflow its container — use ellipsis or truncation with full text on expand

### Images
- Uploaded diagnosis images are displayed at `1:1` (square) ratio in history cards
- Full-screen image viewer uses `object-fit: contain` on a black background
- Image upload accepts: `.jpg`, `.jpeg`, `.png`, `.webp` — display accepted formats clearly if validation fails

### Offline
- Offline banner appears at the top of the screen below the nav bar — `warning-100` background, `warning-700` text, `WifiOff` icon
- All queued actions show a pending indicator on the relevant card or button
- Cached data is accessible and clearly marked as "last updated [timestamp]"
- Never show an empty screen when offline — show cached content with an offline indicator

### Navigation
- iOS: back swipe gesture must be supported
- Android: back button must be handled and must not close the app unexpectedly
- Deep links to diagnosis results must be supported
- Bottom nav tabs maintain their scroll position when switching between tabs

### Performance
- First meaningful paint target: under `2 seconds` on a mid-range Android device on 3G
- Images are lazy-loaded — skeleton shown until loaded
- Diagnosis results animate in progressively — not all at once

---

## Web / Landing Page Rules

### Layout
- 12-column grid, `32px` gutter, `80px` left and right margin
- Maximum content width: `1280px`, centered with `auto` margins
- Sections use `space-16` (64px) to `space-24` (96px) for vertical spacing

### Typography
- `display-2xl` (4rem / 64px) for the hero headline only
- `display-xl` (3.5rem / 56px) for the primary sub-headline
- `display-lg` (3rem / 48px) for section feature headings
- Body copy uses `body-lg` (1rem / 16px) — never smaller on web

### Hover States
- All interactive elements must have a visible hover state
- Buttons: darken by one stop (e.g. `primary-600` → `primary-700` on hover)
- Cards: elevate from `shadow-sm` to `shadow-md` on hover
- Links: `primary-600` color with underline on hover
- Transition duration: `150ms ease-in-out`

### Keyboard Navigation
- All interactive elements are reachable by `Tab`
- Focus ring is always visible — `shadow-brand-glow` on primary elements
- `Escape` closes all modals and overlays
- Logical tab order follows visual reading order

### Responsive Breakpoints

| Name | Width | Grid |
|------|-------|------|
| Mobile | `< 768px` | 4 columns, 16px gutter |
| Tablet | `768px – 1024px` | 8 columns, 24px gutter |
| Desktop | `1024px – 1280px` | 12 columns, 32px gutter |
| Wide | `> 1280px` | 12 columns, 32px gutter, max-width 1280px |

### Landing Page Sections
Every section on the landing page must include:
1. A section label (`tag-md`, `primary-600`)
2. A headline (`display-lg` or `h1`)
3. A supporting paragraph (`body-lg`, `grey-600`)
4. A clear CTA or visual anchor

---

## Shared Rules (Both Platforms)

- The same color token always produces the same hex — no platform-specific overrides to palette values
- The same type token always produces the same font family and weight — size may adapt at breakpoints
- Shadow tokens are consistent across platforms — only `shadow-2xl` and `radius-2xl` are web-only
- Error, success, warning, and info states look and behave identically on both platforms
