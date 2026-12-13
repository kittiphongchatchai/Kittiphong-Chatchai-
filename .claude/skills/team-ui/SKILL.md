---
name: team-ui
description: UI style guide for TOEIC Demon Slayer — clean light app UI (navy + lime, Plus Jakarta Sans + Anuphan) with anime SVG characters. Use whenever adding or changing any screen, component, zone, boss, character art, avatar item, animation, color or font in this game (index.html, css/style.css, js/art.js, js/game.js), so new work matches the existing look — e.g. building phase 2 Listening zones, a new mini-game, a new boss, or restyling a screen.
---

# TOEIC Demon Slayer — UI style

The UI looks like a polished modern shopping/finance app: light grey-white background, white rounded cards with soft shadows, deep **navy** as the main colour and **lime** as the accent. The game feel comes from the anime SVG characters, battle effects and rewards, not from a dark theme. Read `css/style.css` and `js/art.js` before adding anything; reuse existing classes before writing new ones.

## 1. Color tokens (`:root` in `css/style.css`; never hard-code new hues in UI)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#f4f6fa` | Screen background |
| `--card` / `--soft` / `--line` | `#fff` / `#eef2f7` / `#e5eaf1` | Cards; soft fills (chips, icon tiles, empty bars); hairlines |
| `--navy` / `--navy2` | `#13294b` / `#1e3d6e` | Primary buttons, headings, selected chips/tabs, banners, player card |
| `--ink` / `--mute` / `--faint` | `#13294b` / `#6b7891` / `#a5afc0` | Text / secondary / disabled & inactive tab |
| `--lime` / `--lime-d` / `--lime-soft` | `#c6ef3a` / `#8cc21a` / `#eefad2` | Accent: arrow circle on buttons, badges, cleared nodes, EXP bar, success circle, rewards |
| `--ok` / `--bad` (+ `-soft`) | `#22b26b` / `#ef4462` | Correct / wrong, HP bars, hearts |
| `--gold` | `#ffb627` | Stars only |
| `--blue` | `#2463eb` | MP, focus ring |

- Light theme only (`color-scheme: light`).
- Difficulty chips: `.d1` lime-soft, `.d2` warm yellow, `.d3` red-soft.
- Each zone tints its map card top and arena floor: `.z-<theme>` (forest = pale lime, crypt = pale lavender). A new zone adds both rules with a very pale tint.

## 2. Typography

- One family stack: `--font: 'Plus Jakarta Sans', 'Anuphan', system-ui` (Latin in Plus Jakarta Sans, Thai falls to Anuphan). Loaded from Google Fonts in `index.html`.
- Weights: 800 for big titles/numbers (Lv, greeting name, result title, CRITICAL), 700 for headings and buttons, 600 for labels/chips, 400–500 body.
- Sizes: screen title 19px (centered) or 24px (left, map), greeting 32px, question 20px, body 16px, labels 13px, nothing below 12px.
- No comic/display fonts.

## 3. Layout

- App column `max-width: 520px`. Screens are `.scr` (flex column, gap 14px, 18px side padding). A soft lime glow sits in the top-left corner (`.scr::before`).
- Header: `.top` — round white back button (`.ibtn` with `ic('back')`), centered title with optional small subtitle, right action or an invisible spacer. Use `header(title, sub)` in `game.js`.
- Main screens (home, map, avatar, book) end with `tabbar(active)`: fixed white bottom bar, outline icons, active item navy with a lime underline.
- Overlays (`.modal`, `.fb`, `.cutin`) are appended to `#app` and are `position: fixed; max-width: 520px; margin: 0 auto`. Sheets are white, top corners 26px, slide up.
- Tap targets ≥ 44px; primary buttons 56px.

## 4. Components

- `.cta` navy pill; add `.go` for the lime circle arrow on the right (forward actions: start, next, back to map). Plain `.cta` for close/confirm.
- `.ghost` white pill with navy outline (secondary). `.danger` red-soft pill.
- Cards: white, radius 18–24px, `--shadow` (`0 6px 22px rgba(19,41,75,.07)`), no visible border unless selected (selected = 1.5px `--lime-d` border + `#fbfef3` fill).
- Option list rows with radio (`.dbtn`): icon tile left, title + small text, radio right (selected radio = lime ring around navy dot).
- `.chip` / `.tabs button` / `.seg button`: pills; selected = navy fill + white text.
- `.badge`: lime pill with navy text ("Best price" style) — boss label, equipped, etc.
- `.opt`: answer card with a round letter badge; `.ok` green-soft, `.bad` red-soft (+shake), `.gone` faded.
- Navy banner (`.banner`, `.pcard`): navy gradient card with a darker circle shape, white text, lime highlight word and a lime circle arrow.
- Icons: inline SVG via `ic(name)` from the `IC` set in `game.js` (24px grid, 2px stroke, round caps, `currentColor`). Add new icons there. No emoji as icons.

## 5. Character art (`js/art.js`)

All characters are inline SVG in `ART` — no image files.

- Chibi anime style: big head, huge eyes with gradient iris, dark pupil and two white highlights, lash line, pink blush, tiny mouth.
- Hero: always draw with `hero(look)` / `ART.hero(look)` (`look = {hair, eyes, scarf, acc, weapon}`); colour sets in `ART.parts`, unlockable items in `AVATAR_ITEMS` (`js/data.js`). A new avatar item = drawing in `ART.hero` (back or front layer) + `AVATAR_ITEMS` entry with a `how` rule + Thai/English names. Gradient ids are numbered per call (`hI${n}`).
- Enemies: cute-menacing (slanted brows, glowing eyes, small fangs, horns/crown). Minor enemies reuse `ART.imp(color)`; bosses are 140×140 with a radial aura in the zone colour and one signature prop.
- On the light UI, characters sit on white cards with a pale tinted floor and a soft drop shadow.

## 6. Motion & effects

- Hit: `slash()` (lime→navy streak) + hero `.lunge` + enemy `.struck` + `popup('HIT!')` (navy text).
- Crit: lime pill `popup` + `cutin('CRITICAL!!','crit')` — navy band with lime italic text and lime outline, rotated -6°.
- Hurt: `.shake` + enemy `.rage`; damage numbers in `--bad`.
- Boss intro: `cutin(..., 'intro', 1300)` navy band with red outline.
- Win result: lime-soft circle with navy check and two lime rays (`.burst`), gold stars, lime "+EXP" pill.
- Idle `bob` on characters. All motion must stop under `prefers-reduced-motion` (handled globally — use CSS keyframes).

## 7. Voice

- Speak words only through `speak(text, manual)`: Claude AI voice (`tts` capability) first, device voice as fallback; never speaks after the viewer turned reading aloud off.
- `manual = true` for speaker buttons; automatic reading respects the auto-read setting. Speaker buttons use `.say` with `ic('sound')` so they hide when reading aloud is off.

## 8. Text & language

- All UI strings live in both `TX.th` and `TX.en` in `game.js`, read via `t(key)`.
- Thai helper content shows only when `S.thai` is on; otherwise show the English definition/explanation. Never make Thai the only way to understand a question.
- Feedback tone: short and encouraging ("Not quite", "ยังไม่ถูก").

## 9. Checklist before finishing a UI change

1. Uses tokens/classes above; no new UI colours or fonts.
2. Strings added in both languages; Thai toggle respected.
3. Screenshot at 390×844 (Playwright, iPhone 13) of every touched screen, including sheets/modals; text must not wrap awkwardly inside pills/buttons.
4. No console errors; overlays sit above the screen and the tab bar.
5. Data inserted into HTML goes through `esc()`.
