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

## 4a. Answer explanations

- Every multiple-choice item is `[q, opts, answer, th, en, tags]`; `tags` gives one code per option (`'v|n|adj|adv'`) from `TAG` in `js/explain.js`, or a custom note `=Thai~English`. Never add an MC question without tags.
- `mcItem()` shuffles options (with their tags). The feedback sheet (`showFeedback`) shows the answer, "why this is right", and a `.why` list: ✓/✗, the option, its label and rule; the player's wrong pick gets a red "คุณเลือก" badge. Vocabulary options show their meaning instead.
- It also opens after correct answers when `S.explainOk` is on (setting).

## 4b. Dojo (lessons)

- Tab "ฝึกวิชา" (`dojo()`), content in `js/dojo.js` (`DOJO`: `pages` with `h/p` in th+en and English `ex` lines where `**word**` becomes a lime highlight `.hl`; `trial` items `[q, opts, answer, th, en]`).
- Lesson screen: progress `.dots`, `.lcard` with the Grimoire owl header (`.fbhead`), example list `.lex` with `.say.sm` buttons, `.row2` back/next. Trial reuses `.qtext` + `.opt`, explanation in `.texp` card under the options.
- Scrolls open one by one (`dojoOpen`); a pass (3/4) stores stars in `S.dojo` and adds +2 ATK via `learned()`.

## 5. Characters (`js/characters.js` + `js/art.js`)

All characters are original inline SVG in `ART` (never copy an existing game's or artist's character). Data lives in `CHARACTERS` (`js/characters.js`), one object per character with the Character Design Template fields: `id, name, type (hero|ally|boss), art, title, role, element, color, symbol, lv, hp, mp, atk, def, weapon, skill, personality` (text fields are `{th, en}`). `CHAR[id]` looks one up.

- Depth (required for every character): start the drawing with `const k = ART.kit()`, put `${k.defs()}` first in the `<svg>`, fill parts with `k.g(color)` (linear, light top → shaded bottom) or `k.r(color)` (radial ball), add `${k.SH}` (cel-shade filter: shadow bottom-right, rim light top-left) to big parts, wrap the character in `<g ${k.OL}>` (dark anime outline) and keep auras/sparkles outside it. Heroes also get `ART.ground()` shadow. Register a new drawing function in the list at the bottom of `art.js` so its defs get filled in.
- Chibi anime style: big head, huge eyes (`ART.eye()` — gradient iris, dark pupil, two white highlights, lash line), pink blush, tiny mouth. Flat fills + one highlight shape.
- Hero (TOEIC Slayer): full-body chibi knight, viewBox 140×170, cape behind. Draw with `hero(look)` — it adds the level form from `heroForm(S.lv)`: `novice` Lv 1–10 (cream tunic, plain sword), `elite` 11–30 (blue armor, glowing blade, pauldrons), `legend` 31–50 (black + blue lines, blue flame aura). Colours per form in `ART.forms`; avatar colour sets in `ART.parts` (`scarf` = cape colour). New avatar item = drawing in `ART.hero` + `AVATAR_ITEMS` entry with a `how` rule + both names.
- Grimoire Spirit: owl helper (`ART.grimoire()`, 120×120) with graduation cap and book; shown in the feedback sheet and on the title banner.
- Bosses: 140×140, radial aura in the boss colour + one signature prop from the table below. Boss battle stats come from `CHAR[zone.boss.art]` (hp, atk, def) — add the row there, not in the zone.

| Boss | Colour | Prop | Part |
|---|---|---|---|
| Goblin King | green | crown | Vocabulary |
| Grammar Golem | grey + orange | letters | Part 5 |
| Mirror Demon | silver + purple | mirror | Part 1 |
| Echo Wraith | dark blue | sound waves | Part 2 |
| Twin Liches | green + purple | twin books | Part 3 |
| Herald Demon | gold + white | trumpet | Part 4 |
| Scroll Witch | purple | scroll | Part 6 |
| Demon Lord | black + red | flame crown | Part 7 |

- Animation states (`ANIMS`): `idle · attack · hit · victory · defeat`, as CSS classes `.anim-<state>` on the character's wrapper, set with `anim(el, state)`. Battle: correct answer → hero attack + enemy hit; wrong → enemy attack + hero hit; the end of a fight plays victory/defeat (`finale()`) before the result screen.
- Exported transparent PNGs (512×512) live in `assets/characters/`; re-export after changing a drawing.
- On the light UI, characters sit on white cards with a pale tinted floor and a soft drop shadow. Unknown characters in the character book are black silhouettes named `???`.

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
