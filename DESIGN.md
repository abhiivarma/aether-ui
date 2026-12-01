# Aether UI preview direction

Audience: developers and designers evaluating a local component/Agent Skill starter. Primary task: understand the pieces, inspect their behavior, then install source and skills into an existing project.

Visual thesis: an editorial design workspace with a calm charcoal canvas and a decisive lime action color. Mint is a supporting accent, and the single hero gradient connects the two. This is the preview's identity, not a mandatory style for generated customer projects.

The type system uses installed system sans-serif fonts, with monospace for commands and small metadata. Display headings use a fluid scale, tight tracking and modest weight. Body text stays comfortable for instructions. No external font or image downloads are required.

The desktop hero pairs a large title with an original CSS composition. A bounded three-column component grid and two-column skill index keep the rest of the page readable. Below 760px, sections become one column and navigation wraps visibly. Document order remains meaningful without CSS.

Tokens are defined in src/styles.css. Card borders are decorative; the input boundary uses a separate higher-contrast token. Focus indicators use the lime accent. The consuming application can override the tokens after checking contrast.

Animation is limited to the examples. The hero does not depend on motion. Optional smooth scrolling requires an explicit checkbox and stops when reduced motion is selected. All adapters clean up their own instances/effects.

Demo content is labeled. The quotation is editorial example copy, and the newsletter deliberately exercises an error state without sending or storing data. Links navigate to real page sections, code copying reports permission failures, and disabled buttons are visibly disabled.

Validation is recorded in docs/VERIFICATION.md. Automated accessibility scans supplement keyboard and screenshot inspection; they do not establish complete WCAG conformance.
