# Aether UI

**Make AI-generated websites look human-designed.**

An independent, local-first starter with 15 original React components, eight substantive Agent Skills, semantic design tokens and optional Motion, GSAP and Lenis adapters. The gallery previews every component. Original source and skills are MIT licensed. Claude Code compatibility does not imply affiliation, endorsement or partnership with Anthropic.

**Source is available on [GitHub](https://github.com/abhiivarma/aether-ui); there is no npm release of this project.** The npm name `aether-ui` is already registered to another author. Do not run `npx aether-ui` expecting this project. This checkout uses the private placeholder name `aether-ui-local`; it is neither reserved nor cleared as a release brand. See [name checks](docs/NAME_CHECKS.md).

## Run the repository

Use Node 22.12+ (Node 24 or 26 also works) and npm. From this checkout:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Build the library and gallery with `npm run build`. Library output is `dist/`; the static preview is `site-dist/`. Run a built preview with `npm run preview`. Neither command publishes anything.

## Install into an existing React project

Use the reviewed local CLI from this checkout. Replace the example path with your existing project. Paths with spaces must be quoted.

```sh
node bin/aether.mjs init --cwd ../my-app --dry-run
node bin/aether.mjs init --cwd ../my-app
node bin/aether.mjs skills --all --cwd ../my-app --dry-run
node bin/aether.mjs skills --all --cwd ../my-app
```

`init` copies original source, styles and a license into `src/aether/`, plus `aether.config.json`. It does not install dependencies, execute downloaded code, change package.json or replace CLAUDE.md/AGENTS.md. The target must already exist. React 19 and a TypeScript-capable bundler are required by the copied components. The skills also work independently of React.

In the target app, import the stylesheet once at the application root:

```tsx
import './aether/styles.css';
import { Button, SurfaceCard } from './aether';

export function ReviewCard({ onReview }: { onReview: () => void }) {
  return <SurfaceCard>
    <h2>Ready to review</h2>
    <p>Your draft is ready for a final pass.</p>
    <Button onClick={onReview}>Review draft</Button>
  </SurfaceCard>;
}
```

The example assumes the importing file is directly inside `src/`. Adjust relative paths for your app. In Next.js App Router, put the global CSS import in the root layout, and put event handlers inside a client component. Copied interactive source already has a client boundary. No Tailwind setup or path aliases are required. See [integration details](docs/INTEGRATION.md).

## Use the skills in Claude Code

Start Claude Code in the target project after installing skills. Each folder lives under `.claude/skills/<name>/SKILL.md`, with linked supporting references and a license. Invoke a skill by its name:

```text
/aether-design-director
Build a premium website for my research tool. Establish a distinct design
direction using the existing content, then implement and verify the first page.
```

| Command | Work it performs |
| --- | --- |
| `/aether-design-director` | Audience/task analysis, original visual thesis, DESIGN.md brief and implementation handoff |
| `/aether-color-system` | Semantic palette, original gradients, measured contrast and interaction colors |
| `/aether-typography` | Font roles, fluid scales, reading measure and long-content checks |
| `/aether-layout` | Content order, responsive grids, spacing and overflow checks |
| `/aether-motion` | CSS/Motion/GSAP/Lenis selection, reduced motion, cleanup and validation |
| `/aether-components` | Semantic React composition, state contracts and keyboard behavior |
| `/aether-reference-research` | Selective design research, original synthesis, provenance and license records |
| `/aether-review` | Evidence-based accessibility, responsive, behavior and integration review |

For animation, try: “`/aether-motion` Add a subtle reveal to the feature section. Keep content visible before hydration, respect reduced motion and verify cleanup.” For review: “`/aether-review` Walk the primary flow at mobile and desktop widths, fix defects and report checks actually run.” Skills guide an agent; they do not guarantee a particular result or grant permission to publish.

Install only one skill or list choices:

```sh
node bin/aether.mjs list
node bin/aether.mjs skills aether-motion --cwd ../my-app
```

Repeating an install skips identical files. Edited files cause a conflict before any planned writes. There is deliberately no force option. To update a modified installation, compare source, merge your changes and rerun. To remove it, delete only the Aether folders/config you own after checking local changes; do not remove other project skills. See [installer guarantees](docs/INSTALLER.md).

## Components and tokens

`Button`, `Badge`, `GradientText`, `SurfaceCard`, `BentoGrid`, `SectionHeading`, `Hero`, `FeatureCard`, `StatCard`, `Testimonial`, `Accordion`, `Tabs`, `CodeBlock`, `NewsletterForm`, `SiteFooter`.

All are original implementations. Override `--ae-bg`, `--ae-surface`, `--ae-text`, `--ae-muted`, `--ae-accent`, `--ae-accent-ink`, `--ae-border`, `--ae-control-border`, `--ae-gradient`, `--ae-radius`, `--ae-space` and `--ae-font` in your app's stylesheet. Recheck contrast after overriding colors. [Component contracts](skills/aether-components/references/contracts.md) describe headings, item IDs, callbacks and state behavior.

## Optional animation

The core entry imports no animation engines. Copy `src/animation.tsx` into your app only when needed. Import that file directly, rather than adding it to the core index. The adapters are `MotionReveal`, `GsapReveal` and `useSmoothScroll(false)`.

```sh
# Only if using the optional adapters; run in the consuming project.
npm install motion@14.14.0 gsap@3.15.1 lenis@1.3.29
```

The combined adapter module imports Motion at module load; GSAP and Lenis load dynamically. If copying only one helper, keep its required imports. Import `lenis/dist/lenis.css` once when enabling smooth scrolling. Mount the scrolling hook once at the page shell. GSAP has a separate license with use restrictions; do not describe it as MIT. See [third-party notices](THIRD_PARTY_NOTICES.md) and [motion guidance](skills/aether-motion/references/engines.md).

## Verify

```sh
npm run check
npx playwright install chromium
npm run test:browser
```

The checks cover TypeScript, skill frontmatter/references, interaction tests, baseline text contrast, installer dry runs/idempotence/conflicts/junctions, library/site builds, Chromium keyboard flows, automated accessibility, reduced-motion changes and responsive overflow. [Verification results](docs/VERIFICATION.md) record actual results and limits. Browser binaries are a separate download. CI installs them explicitly.

## Resources, licensing and contributions

The supplied table was filtered for frontend design and animation. [The curated map](docs/RESOURCES.md) records selected links and what was actually reviewed. External galleries are references, not copied code or bundled assets. No third-party skills, icons, fonts or branded screens were copied. Demo quotations are labeled examples; the newsletter demo has no backend and does not send or store email.

Keep the MIT notice with copied Aether code/skills. Dependencies retain their own notices; inspect their installed licenses before distributing a bundled app. See [CONTRIBUTING.md](CONTRIBUTING.md) for local checks. A future release needs a chosen package identity, owner-approved licensing/provenance review and explicit publication authorization.
