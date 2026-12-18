# Design snapshot

The design as it was when this run started. lp-build writes it once, at the start of Stage A, from the Figma file; nobody reads the live file again during the run. Its sha256 goes in the checklist header and in every memory entry. If it changes, the work goes back to `INTAKE`.

- figma file: <url>
- version: <the version name or id the human saved, or "unversioned">
- read: <ISO time> · by lp-build, with <tool name, for example the Figma MCP server>
- confirmed by the human: <pending | yes, in memory entry #nnn>

## Frames

One row per top-level frame. Screenshots live next to this file, in `frames/`.

| Frame | Node id | Viewport | Theme | Language | Screenshot |
| --- | --- | --- | --- | --- | --- |
| page-desktop-dark | 12:3 | 1440 | dark | pt-BR | frames/page-desktop-dark.png |

## Not drawn

Every combination the checklist will need that has no frame, and where its values come from.

| Missing | Values come from | How gate 3 checks it |
| --- | --- | --- |
| light theme, all viewports | the light column of the tokens below | against tokens only, no frame |

## Tokens

Values by role, read from the frames. Name each role by what it does, not by its color. The source is the node the value was read from.

### Color

| Role | Dark | Light | Source |
| --- | --- | --- | --- |
| background | `#000000` | `#FAFAFA` | 12:3 fill |
| text-primary | | | |
| text-secondary | | | |
| border | | | |
| accent | | | |

### Type

| Role | Family | Size desktop / mobile | Weight | Line height | Tracking | Source |
| --- | --- | --- | --- | --- | --- | --- |
| h1 | | | | | | |
| body | | | | | | |

### Space and shape

| Token | Value | Source |
| --- | --- | --- |
| content max width | | |
| side margin desktop / mobile | | |
| section spacing | | |
| radius | | |
| border width | | |

## Layers

How the layer names map to the page, and anything the names say beyond the structure.

- Layer names are kebab-case and name the role (`hero-title`, `tier-nav-item`, `card-meta`), so they can become class names directly.
- `decor-*` layers are decoration: they become `aria-hidden` in the page.
- `*-highlight` marks the accent.

## Could not read

Anything the tool didn't return or returned unclearly (an effect, a variable, a font that isn't installed). Each one is also an open question in the checklist.

- none
