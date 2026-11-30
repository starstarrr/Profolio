# DESIGN.md

## Brief

- Subject: Xingran Ma, Computer Science at UBC, graduating December 2028.
- Audience: technical recruiters and engineering hiring managers (backend, full-stack, AI teams).
- Job: in three seconds a recruiter knows the name, the role (backend and AI engineering), the
  school, that she is looking for internships, and where the four projects are. Engineers who
  dig deeper find architecture and real code.
- Content: the repository audit in `docs/audit-report.md`. Projects only; no section about AI
  coding tools. Every claim must be backed by a file in a public repo.
- Assets: BeagleDocs Today screenshot and mascot banner, PetalPal website frame. No images for
  ReviewLens or the Cassandra lab, so their heroes are architecture figures, never fake screenshots.

## Concepts

| | Idea | Anchor | Signature | O/F/Fe/P |
|---|---|---|---|---|
| A. Material: the evidence contract | The portfolio follows the rule its own projects enforce: no claim without its source. Every claim carries a citation, and the cited file opens beside it with the exact lines marked. | BeagleDocs stores a deadline only if `evidence.locate` finds its quote; ReviewLens keeps an AI finding only if its evidence is inside the cited lines; PetalPal rejects a quote that is not a whole clause of the entry. | A source pane that pages to the cited file as each claim crosses the reading line; a highlighter sweeps the matched lines. | 4 / 5 / 4 / 2 |
| B. Material: a request trace | The site is a span waterfall; each project is a span and its architecture is a request propagating through services. | OpenTelemetry in BeagleDocs, job queues in PetalPal. | Spans extend as you scroll; clicking one expands it into the case study. | 3 / 4 / 4 / 3 |
| C. Name | Xing (星) means star, the handle is starstarrr: projects as constellations of components. | The name. | Components light up as stars and connect. | 2 / 3 / 3 / 4 |

Pick **A**: it is the one idea all four projects share, it shows real code to engineers, and it
cannot be moved to someone whose work does not check model output against a source. Steal from
B for the architecture figures in case studies: the request path drawn through the components.

## Concept card

```
Idea:        A portfolio with sources: every claim links to the code that proves it.
Metaphor:    A reviewed document with citations, and the source file open beside it.
Signature:   The source pane. As a claim reaches the reading line (or its [n] is hovered or
             focused), the pane pages to that file, scrolls to the lines and a highlighter
             sweeps across the matched span. On phones each claim has "Show the code", which
             opens the same pane inline with the same sweep.
Emotion:     "She can back it up." Calm, precise, confident.
Motion verb: locate and mark. Things travel to their position, then a marker sweeps left to right.
Screenshot:  The hero: the name in wide heavy type, the line "I build AI features that check
             the model's work." with citation marks, and the pane open on extraction/service.py
             with line 179 marked in yellow.
```

## System

- Palette (from a code editor at night with a highlighter on the printout):
  - `ground` #0E1A28, navy ink of an editor at night (not black)
  - `pane` #142436, the source pane and figure surfaces
  - `ink` #EAEEF3
  - `muted` #97A5B6 (AA on ground: 6.9:1)
  - `line` rgb(234 238 243 / 0.14)
  - `mark` #FFD84D, the highlighter. It has one meaning: something was located in a source.
    It is used on matched lines, citation hover, the active nav underline, the page transition
    and the verifying step in each architecture figure. Text on mark is `ground`.
  - Why not the "near-black + one accent" default: the accent is the concept's evidence mark,
    not decoration, and the ground is a blue editor ink.
- Type: Archivo (Google, variable width 62 to 125 and weight 100 to 900) carries display and
  text: display at width 125, weight 800, tracking -0.035em, leading 0.9; text at width 100,
  weight 400 and 600. JetBrains Mono only where the content is code: the pane, file paths and
  citation marks.
- Grid: 12 columns, fluid gutter. Text column 7/12, pane 5/12 on desktop. Left aligned.
- Shape: radius 6px on surfaces (pane, figures, buttons); 0 on rules and marks.
- Motion: engine eases. Reveals: lines rise inside masks. The pane swap: outgoing source fades in
  0.2s, incoming lines rise 12px in 0.45s, then the mark sweeps (scaleX from the left) in 0.6s.
  Page transition: a yellow band sweeps across the screen left to right (0.6s), then leaves to the
  right (0.7s). No loader: it pushed the throttled-phone wait past 4 s, and recruiters open links on
  phones. The hero name rises letter by letter, then the hero mark sweeps.
- Type scale (owner feedback): display type stays modest. Name at most 60px, section titles at most
  40px, project titles at most 36px. The wide face and the mark carry the identity, not size.
- Idle: a caret blinks at the end of the active marked span (the cursor sits where the match
  ended). Everything else is still at rest; the hovers and the pane carry the life.

## Composition

Home
```
[Xingran Ma]                                   [Projects  Skills  About  Email me]
XINGRAN                                       ┌ extraction/service.py ─────────┐
MA                                            │177  for i, item in ...         │
Backend and AI engineering student, UBC 2028  │179 ███ span = ev.locate(...) ██│
I build AI features that check the model's    │181      stats.rejected += 1    │
work.[1]                                      └────────────────────────────────┘
[Email me]  LinkedIn  GitHub          Looking for internships
───────────────────────────────────────────────────────────────────────────────
Projects (a reference list)
[1] BeagleDocs     one line                 stack                        2026  ↗
[2] PetalPal       ...
[3] ReviewLens AI  ...
[4] Cassandra lab  ...
───────────────────────────────────────────────────────────────────────────────
Skills, with sources (matrix: skill rows × project columns, cells cite)
───────────────────────────────────────────────────────────────────────────────
Read the code (claims left, sticky source pane right)
───────────────────────────────────────────────────────────────────────────────
About + big "Email me" footer
```
Case page: title mega, summary, facts row, hero media or architecture figure, problem (prose),
architecture (request path figure, vertical on phones), decisions (claims + pane), numbers
(table, BeagleDocs only), not done yet (list), next project (full-width link).
404: "No source found for this page." with `stats.rejected_evidence += 1` marked.

## Genericness test

- First pass put the pane only in one section and kept a light paper ground; that is the look the
  owner already rejected as plain. Changed: dark editor ground, wide heavy display type, and the
  pane in the hero so the concept is the first frame.
- Projects as "cards" would be the default; changed to a reference list numbered like citations,
  because the numbers are the citation keys used across the site (a real sequence of references).
- The skills section would usually be a logo wall; it is a matrix whose cells link to evidence.
