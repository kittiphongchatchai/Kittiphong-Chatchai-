---
name: team-ui
description: Anime-style UI guide for TOEIC Demon Slayer. Use whenever adding or changing any screen, component, zone, boss, character art, animation or color in this game (index.html, css/style.css, js/art.js, js/game.js), so new work matches the existing look — e.g. building phase 2 Listening zones, a new mini-game, a new boss, or restyling a screen.
---

# TOEIC Demon Slayer — Anime UI style

The game is a mobile-first, night-time anime RPG: deep indigo sky, sakura-pink energy, cyan magic, gold rewards. Every new screen must feel like part of the same game. Read `css/style.css` and `js/art.js` before adding anything; reuse existing classes before writing new ones.

## 1. Color tokens (defined in `:root`, never hard-code new hues)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#120b2e` | App background (night indigo) |
| `--bg2` / `--panel` | `#1d1250` / `#22175c` | Cards, tiles, option buttons |
| `--line` | `#3b2d86` | 2px borders on cards/buttons |
| `--ink` / `--mute` | `#f5f1ff` / `#b9addf` | Text / secondary text |
| `--pink` | `#ff4f9a` | Primary action, hero scarf, selection energy |
| `--cyan` | `#38e1ff` | Magic, hints, Thai helper text, timer, MP |
| `--gold` | `#ffcf3f` | Stars, level, rewards, crowns |
| `--ok` / `--bad` | `#4ee59a` / `#ff4d6d` | Correct / wrong, player HP / enemy HP, hearts |

- Theme is always dark (`color-scheme: dark`); there is no light mode.
- Difficulty colors: easy = `--ok`, normal = `--gold`, hard = `--bad` (classes `.d1 .d2 .d3`).
- Each zone gets its own gradient class `.z-<theme>` (e.g. `.z-forest` teal-green, `.z-crypt` purple). A new zone adds one `.z-*` rule for the map card and one `.play.z-*` background color; keep it dark with a soft radial glow at the top.

## 2. Typography

- `--font`: **Kanit** (400/500/700/800, italic 800) for all Thai and English text.
- `--pop`: **Bangers** for anime "shout" text only: logo, Lv, damage numbers, CRITICAL / COMBO / LEVEL UP, result titles, spelling letters. Never for sentences or Thai.
- Zone titles: Kanit 800 italic. Questions: 20px, line-height 1.45. Nothing below 12px.

## 3. Layout rules

- App column `max-width: 520px`, centered; screens are `.scr` (flex column, gap 14px, safe-area padding).
- Overlays (`.modal`, `.fb`, `.cutin`) are appended to `#app`, not to `.scr`, and use `position: fixed; max-width: 520px; margin: 0 auto` (`.scr > *` forces `position: relative`, and `.shake` transforms break fixed children).
- Tap targets ≥ 44px; primary buttons 54px tall. Bottom sheets slide up (`@keyframes up`).
- Play screen order, top to bottom: `.top` nav → `.arena` (hero left, VS/combo center, enemy right) → `.timer` → `.skills` (boss only) → `#q` question area.

## 4. Components (reuse these classes)

- `.cta`: pink gradient pill with a 4px darker "press" shadow; moves down 3px on `:active`.
- `.ghost`: transparent with a 2px `--line` border. `.danger`: red-tinted.
- `.card`: purple gradient, 2px border, 20px radius, deep shadow.
- `.opt`: answer button with an A–D badge; gets `.ok`, `.bad` (+shake) or `.gone` (removed by 50/50).
- `.tile` (match), `.key` (spelling letters, Bangers, raised), `.chip-w` (word chips).
- `.bar` + `<i>`: HP/EXP/MP bars; the fill colour depends on the bar's class (`.exp`, `.hp.foe`, `.hp.me`, `.mp`).
- `.chip`: small rounded label; `.orb`: map stage node (pink → gold when cleared, pulses when current).
- Stars: `★` in `.st` / `.bigstars`, gold with glow when earned.

## 5. Character art (`js/art.js`)

All characters are inline SVG functions in `ART` — no image files, no emoji as characters.

- **Style:** chibi anime. Big head (~45% of height), huge eyes with a gradient iris, dark pupil and **two white highlights** (one large upper-left, one small lower-right), thick upper lash line, pink blush ovals, tiny mouth.
- **Hero:** navy spiky hair, pink headband and scarf, glowing blue sword. Keep this design; don't redraw the hero. It is customizable: always draw it with `hero(look)` / `ART.hero(look)` (look = `{hair, eyes, scarf, acc, weapon}`), colour sets in `ART.parts`, unlockable items in `AVATAR_ITEMS` (`js/data.js`). A new avatar item adds its drawing to `ART.hero` (back or front layer), an entry in `AVATAR_ITEMS` with a `how` unlock rule, and names in Thai and English. Gradient ids are numbered per call (`hI${n}`), so many heroes can be on one screen.
- **Enemies:** cute-menacing. Angry slanted brows, red or glowing eyes with a highlight, small white fangs, horns or crown. Minor enemies reuse `ART.imp(color)` with the zone color. Bosses are 140×140 viewBox with a radial **aura** gradient behind them in the zone's color, and one signature prop (crown, runes, mirror…).
- Use a unique gradient `id` prefix per character (`hIris`, `gAura`, `rAura`…) to avoid SVG id clashes.
- Shapes: flat fills + one highlight shape; outlines only where needed (`stroke-width` 1–2.6).

## 6. Motion & effects

- Hit: `slash()` (cyan streak) + hero `.lunge` + enemy `.struck` + `popup('HIT!')`.
- Crit (answer in first 40% of time): gold `popup` + `cutin('CRITICAL!!','crit')` — a diagonal (-8°) striped pink banner that slides across.
- Hurt: `.shake` on the screen + red flash + enemy `.rage`.
- Boss intro: `cutin(..., 'intro', 1300)` dark banner with red border, gold subtitle.
- Idle: characters `bob`; sakura `.petals` fall on title, play and result screens.
- Everything must stop under `prefers-reduced-motion` (already handled globally — keep new animations as CSS keyframes so it applies).

## 7. Voice

- Speak words through `speak(text, manual)` only. It uses the Claude AI voice (`tts` capability) and falls back to the device voice when the AI voice is not offered; it never speaks after the viewer turned reading aloud off (`not_granted`).
- Pass `manual = true` for 🔊 buttons; automatic reading respects the "auto read" setting. Every 🔊 uses the `.say` class so it hides when reading aloud is off.

## 8. Text & language

- All UI strings go in both `TX.th` and `TX.en` in `game.js`, read via `t(key)`. No hard-coded UI text.
- Thai helper content (meanings, translations, explanations) shows only when `S.thai` is on; when it is off, show the English definition/explanation instead. Never show Thai as the only way to understand a question.
- Feedback tone: short and encouraging ("Not quite", "ยังไม่ถูก"), never scolding.

## 9. Checklist before finishing a UI change

1. Uses existing tokens/classes; no new hex colors except a zone theme color.
2. Strings added to both languages; Thai toggle respected.
3. Looks right at 390×844 (iPhone) — take a Playwright screenshot of the new screen, including the feedback sheet and a modal if touched.
4. No console errors; overlays appear above the play screen.
5. Escaped any data inserted into HTML with `esc()`.
