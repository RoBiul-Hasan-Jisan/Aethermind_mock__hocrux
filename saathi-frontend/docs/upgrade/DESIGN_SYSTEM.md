# Design system summary

Tokens live in `src/styles.css` (Tailwind CSS v4 `@theme`). Use the semantic tokens, not raw colours.

## Colour (light theme)

| Token | Value | Use |
| --- | --- | --- |
| `--primary` / `--teal` | `oklch(0.49 0.13 178)` | Actions, selected states, care-loop lines |
| `--background` | `oklch(0.985 0.004 220)` | Page |
| `--card` | `oklch(1 0 0)` | Panels |
| `--foreground` | `oklch(0.2 0.025 245)` | Text |
| `--muted-foreground` | `oklch(0.48 0.02 245)` | Secondary text |
| `--warning` | `oklch(0.55 0.14 70)` | "Illustrative" and "not implemented" notices |
| `--destructive` | `oklch(0.55 0.21 25)` | Errors |
| Forest `#103B35` / mint `#8FE3C6` | Hero, intro and patient node | Dark storytelling surfaces |

A dark theme maps the same tokens.

## Type

- Display: Plus Jakarta Sans, falling back to Noto Sans Bengali for Bangla.
- Body: Inter, with Noto Sans Bengali.
- Radius: `--radius` 0.75 rem.

## Rules

- Status is never shown by colour alone; every badge has text.
- Anything AI-related carries a visible "illustrative" or "not implemented" label.
- Add `data-no-bn` to text that must stay in English (brand name, Bangla-already lines).
