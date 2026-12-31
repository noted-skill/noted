# Contributing

Thanks for helping improve `noted`. Small, focused contributions are welcome.

## Prerequisites

- Node.js 20 or newer
- Git

The renderer and tests use only Node.js built-ins. The standalone CLI (`noted.cjs`) makes OpenAI API calls and is billed to the account behind your `OPENAI_API_KEY`; the test suite does not call external APIs.

## Run tests

From the repository root:

```sh
node --test
```

This runs both `noted.test.cjs` and `test/renderer.test.cjs`.

For a quick smoke test of the vector renderer:

```sh
node skills/noted/scripts/render.cjs skills/noted/assets/example.json example.pdf
```

## Test changes under `skills/noted/`

The Codex skill lives in `skills/noted/`. If you change the renderer or tracing code, verify it with the bundled sample and, when possible, a real handwriting sample.

1. Prepare a handwriting sample as a 24-bit BMP (white paper, dark ink). On Windows you can use `skills/noted/scripts/prepare-bmp.ps1`; on other platforms export an uncompressed 24-bit BMP from an image editor.
2. Create a manifest JSON that points at the BMP and lists row centers (see `skills/noted/assets/example.json` and `skills/noted/references/usage.md`).
3. Render it:

   ```sh
   node skills/noted/scripts/render.cjs path/to/manifest.json out.pdf
   ```

4. Inspect the PDF output. For a rasterized visual check, `node skills/noted/scripts/check-pdf.cjs out.pdf fresh-dir [earlier.pdf]` compares rendered pages (requires Poppler's `pdfinfo` and `pdftoppm`).

See [`skills/noted/references/usage.md`](skills/noted/references/usage.md) for the manifest format and renderer options.

## Areas that need help

- Bringing the standalone CLI (`noted.cjs`) closer to the skill's multi-page vector workflow.
- Tricky handwriting edge cases (baseline drift, tight spacing, ruled paper, cursive joins, faint ink).
- Readback/verification checks and safer failure handling.
- More anonymized or synthetic examples and tests.

## Pull request guidelines

- Keep PRs focused and small.
- Add or update tests when behavior changes.
- Do not commit API keys, tokens, or personal documents.
- Use anonymized or synthetic samples for examples and fixtures.
- Describe what you changed and how you verified it (commands run, sample used).

If you are unsure where to start, look for issues labeled [`good first issue`](https://github.com/valleysonata/noted/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).
