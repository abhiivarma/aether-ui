# Package and project identity checks

Checked on 2026-12-01. Registry lookups are point-in-time observations, not reservations or trademark clearance.

| Check | Observed result | Decision |
| --- | --- | --- |
| `npm view aether-ui name version license repository --json` | Existing package, version 1.0.1, MIT, repository `jtcarlos/jt-aether-ui` | Do not publish to or instruct users to execute this name |
| `npm view aether-ui-local name version --json` | Registry E404 | Private local placeholder only; no claim of ownership |
| `npm view @aether-local/ui name version --json` | Registry E404 | Not adopted; scope ownership unverified |
| Public project search | `aether-lang-dev/aether-ui` already exists | Aether UI is not a unique public project identity |

Sources: [npm package metadata](https://registry.npmjs.org/aether-ui), [existing package repository](https://github.com/jtcarlos/jt-aether-ui), [existing Aether UI project](https://github.com/aether-lang-dev/aether-ui).

The repository keeps the user's requested working title. `private: true` blocks normal npm publication. The binary is named `aether-local`; documentation uses `node bin/aether.mjs` so the local source is unambiguous. The user created the public source repository [abhiivarma/aether-ui](https://github.com/abhiivarma/aether-ui), and authorized uploading the missing source folders. No npm package, domain, registry scope or trademark has been reserved or cleared. Choose and recheck a package release identity before npm publication; obtain explicit authorization then.
