# Releasing Aveltar

The package and the static demo are separate artifacts. Neither is uploaded by the check scripts.

## Preflight

Use Node.js 22 or 24 with npm in the project root.

```sh
npm ci
npm run check
npm pack --dry-run
npm publish --dry-run --access public
```

Inspect the tarball list. It should contain only the manifest, README, MIT license, preview SVG and eight dist files for the core and React entry points. The browser page, tests, build scripts and font stay out of the package.

Preserve the v1 implementation and the reference digest in `test/version.test.mjs`. Introduce new catalogs or drawing rules under a new generator version. Update the default and its separate test when shipping a new generator. Document the change for users who omit `version`.

Check that the package name and version are still available. For the first release a registry 404 may simply mean the name is unregistered. Verify the npm account, package author and license before publishing.

```sh
npm config get registry
npm whoami
npm view aveltar version
```

If needed, use `npm login` interactively. Keep credentials out of this repository.

## Public release

Only run the following command when ready to publish publicly. Complete the npm authentication prompt using the publishing account. This runs the full prepublish checks again.

```sh
npm publish --access public
```

Verify the published version with `npm view aveltar version` and install it in a clean example project. For later releases, bump the package version first and regenerate the site.

## Static site

The [live site](https://aveltar.pages.dev/) uses Cloudflare Pages Direct Upload. Deploy separately from Git pushes. Check that `public/` contains only `index.html`, `og.png` and `preview.svg` before uploading.

```sh
npm run build:site
wrangler pages deploy public --project-name aveltar --branch main
```

The page embeds its JavaScript, CSS and licensed font. The demo saves favorites only in the current browser and origin. Keep the 1200 × 630 sharing image in `site/og.png` in sync with the branding.

See [npm publish](https://docs.npmjs.com/cli/v10/commands/npm-publish/) for CLI options.
