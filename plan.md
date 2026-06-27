# VIVELLA ATLAS Rebrand Plan

## Goal
Complete product rebrand from "Luminall PropertyInsight" to "VIVELLA ATLAS" across all HTML, JS, and Markdown files in `C:\ROOFING APP`.

## Brand Identity — VIVELLA ATLAS

### Name Usage Rules
- **Logo / Navigation / Titles:** `VIVELLA ATLAS` (all caps, spaced)
- **Body text / inline:** `Vivella Atlas` (title case)
- **Never use:** "Luminall", "PropertyInsight", "Luminall PropertyInsight" anywhere

### Color Palette (update all files)
| Role | Old Hex | Old Name | New Hex | New Name | Notes |
|------|---------|----------|---------|----------|-------|
| Primary | `#1e293b` | Deep Slate Blue | `#0f172a` | Deep Midnight Navy | Keep `.slate-blue` class name |
| Accent | `#b45309` | Warm Copper | `#c9a227` | Warm Gold | Keep `.copper-accent` / `.copper-bg` class names |
| Secondary | `#6b7280` | Soft Sage | `#64748b` | Steel Gray | Keep `.sage-green` class name |
| Success | `#059669` | — | `#059669` | — | No change |
| Warning | `#d97706` | — | `#d97706` | — | No change |
| Error | `#dc2626` | — | `#dc2626` | — | No change |

**CSS classes must be kept as-is** (`.copper-accent`, `.copper-bg`, `.slate-blue`, `.sage-green`) — only update their hex values in the `<style>` blocks. Do NOT rename CSS classes.

### Text Replacement Map (applies to ALL files)
1. `Luminall PropertyInsight` → `VIVELLA ATLAS` (headings, nav, logo, titles, footer)
2. `Luminall` → `Vivella` (standalone references)
3. `PropertyInsight` → `Atlas` (standalone references)
4. `Damage Probability Engine™` → `Atlas Intelligence Engine™`
5. `&copy; 2024 Luminall PropertyInsight` → `&copy; 2024 VIVELLA ATLAS`

### Logo
- Keep `src="resources/logo.png"` unchanged (asset swap is out of scope for this code rebrand)
- Update ALL `alt="Luminall PropertyInsight"` → `alt="VIVELLA ATLAS"`

### JavaScript Specific
- `// Luminall PropertyInsight - Main JavaScript` → `// VIVELLA ATLAS - Main JavaScript`
- `window.LuminallApp` → `window.VivellaAtlasApp`
- All comments referencing old brand name

## Task Slices

### Worker A: html-core
- **Worktree:** `C:\ROOFING APP\.worktrees\html-core`
- **Branch:** `agent/html-core`
- **Files:** `index.html`, `projects.html`, `customers.html`
- **Task:** Apply all text replacements and color hex updates to the `<style>` blocks in all 3 files. Update `<title>` tags, nav brand text, logo alt text, footer copyright, hero text, and body copy. Ensure every instance of old brand is replaced.
- **Validation:** Search for any remaining "Luminall" or "PropertyInsight" in your files.

### Worker B: html-analytics
- **Worktree:** `C:\ROOFING APP\.worktrees\html-analytics`
- **Branch:** `agent/html-analytics`
- **Files:** `analytics.html`, `annuity-analytics.html`
- **Task:** Apply all text replacements and color hex updates to the `<style>` blocks in both files. Update `<title>` tags, nav brand text, logo alt text, footer copyright, hero text, and body copy. Ensure every instance of old brand is replaced.
- **Validation:** Search for any remaining "Luminall" or "PropertyInsight" in your files.

### Worker C: js-core
- **Worktree:** `C:\ROOFING APP\.worktrees\js-core`
- **Branch:** `agent/js-core`
- **Files:** `main.js`, `annuity-analytics.js`
- **Task:** Apply all text replacements. Update file header comments, inline comments, string literals, and the global namespace variable. Do NOT change hex colors in JS unless they appear as string literals referencing the old brand palette.
- **Validation:** Search for any remaining "Luminall" or "PropertyInsight" in your files.

### Worker D: md-docs
- **Worktree:** `C:\ROOFING APP\.worktrees\md-docs`
- **Branch:** `agent/md-docs`
- **Files:** `design.md`, `interaction.md`, `outline.md`
- **Task:** Rewrite brand identity, color names, and all references throughout. Update the design philosophy to reflect the VIVELLA ATLAS premium brand identity (deep navy + warm gold + steel gray). Update outline.md file references and brand names. Update interaction.md user flow descriptions.
- **Validation:** Search for any remaining "Luminall" or "PropertyInsight" in your files.

## Merge Order
1. html-core
2. html-analytics
3. js-core
4. md-docs

## Final Verification
- Confirm zero occurrences of "Luminall" or "PropertyInsight" across all files in main branch.
- Confirm color hex values are updated in all `<style>` blocks.
- Confirm all titles, nav, footers, and alt text use new brand name.
