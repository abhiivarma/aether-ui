# Third-party notices and provenance

The MIT license in this repository covers original Aether UI source, adapters, documentation and skills. It does not replace licenses of installed libraries or rights in external linked works. Claude and Claude Code are products of Anthropic; no affiliation, endorsement or partnership is claimed. Reference sites and package owners are not Aether partners.

Runtime libraries installed for the local preview:

| Dependency | License / attribution | Location |
| --- | --- | --- |
| React / React DOM | MIT, Meta Platforms, Inc. and affiliates | Installed `react/LICENSE`, `react-dom/LICENSE` |
| Motion / Framer Motion | MIT, see package author notices | Installed package metadata and license files; [upstream](https://github.com/motiondivision/motion) |
| Lenis | MIT, darkroom.engineering | Installed `lenis/LICENSE`; [upstream](https://github.com/darkroomengineering/lenis) |
| GSAP | Standard No Charge GSAP License; **not MIT** | Installed GSAP license/metadata; [official terms](https://gsap.com/community/standard-license/) |

GSAP's current terms distinguish permitted use in websites/apps from prohibited use in competing visual animation builders without consent. Aether's optional adapter is original code; installing or bundling GSAP retains GSAP's terms. Reassess those terms before changing the product into a visual animation builder.

The npm lockfile pins installed dependency versions and integrity hashes. Development tools include Vite, TypeScript, Vitest, Testing Library, Playwright, axe and jsdom, with their own licenses. No dependencies are copied into the source installer. The build copies installed runtime licenses, the GSAP source notice and license link, and Aether notices into `site-dist/THIRD_PARTY_LICENSES.txt`, `LICENSE` and `THIRD_PARTY_NOTICES.md`. Keep these with a redistributed preview. This notice collection does not constitute legal clearance.

The filtered table links are documented in [docs/RESOURCES.md](docs/RESOURCES.md). They are not bundled works and no license has been inferred for unreviewed resources. If future contributions copy external code/assets, record the exact source revision, license, notices and modifications here and include the required license alongside the material. A link alone is insufficient attribution for copied source.
