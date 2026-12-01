# Integration

## Source and package modes

Recommended initial workflow: run the local installer and own the copied source. It is readable TypeScript with plain CSS, no registry lookups and no code generation at install time. `aether.config.json` documents paths; it does not currently drive configurable destinations. Destinations are deliberately fixed.

The root package also builds ESM plus declarations under `dist/`. `npm pack` can create a local tarball for testing. Its exports are `aether-ui-local`, `aether-ui-local/styles.css`, and `aether-ui-local/animation`. This is a private placeholder identity, not a public dependency recommendation. Build before packing. The installer needs the included `src/`, `skills/`, `LICENSE`, and `bin/` files, so preserve those when making an archive.

## React and SSR

Components use React 19 hooks and native elements. The source carries `'use client'` where hooks are used; it can be rendered by React SSR and hydrated in a client bundle. `useId()` connects labels and tab panels across instances. Supply stable unique item IDs. Don't use array positions as IDs when items can reorder.

No browser globals run during the core module's initialization. Clipboard access occurs only in a click handler. Optional animations set up within effects, except Motion's module import. Content is visible before JavaScript initializes; no essential copy starts hidden.

`NewsletterForm` needs a real asynchronous callback in production. Resolve only after the intended operation succeeds; reject on failure. Applications own consent, validation on the server, throttling and storage. The preview intentionally rejects requests and clearly labels this behavior.

The style variables are scoped by their `--ae-` prefix but defined at `:root`. Components do not impose a body reset; the gallery's reset is separate. Define a page background/text/font in the target app or override them in a containing theme. HTML targets can use the design skills and tokens, but these React components require React.

## Optional animation caveats

The gallery imports Lenis's recommended CSS and enables it only with an explicit checkbox. Engine modules are dependencies of the development preview. GSAP and Lenis are dynamically imported by helpers; Motion is imported by the animation entry. An app using only core components does not need any engine. Dynamic import failures fall back to static content/native scroll.

Avoid mounting `useSmoothScroll` multiple times. It is intentionally a page-shell hook, not a global singleton. It destroys its instance on preference changes and unmount. Do not mix its internal RAF with a GSAP ticker loop. The baseline helpers are small examples, not a universal animation engine or a visual animation editor.
