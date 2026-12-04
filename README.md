<p align="center">
  <img src="assets/logo.svg" alt="noted" width="105">
</p>

<h1 align="center">noted</h1>

<p align="center">
  Turn text and equations into handwritten PDFs using a handwriting sample.
</p>

<p align="center">
  <a href="#install">Installation</a> ·
  <a href="https://github.com/valleysonata/noted/blob/main/examples/README.md">Examples</a>
</p>

## Install

### Codex skill

Run in Codex.

```text
$skill-installer install https://github.com/valleysonata/noted/tree/main/skills/noted
```

Attach a handwriting sample and point `$noted` to the text or equations you want in the PDF. See the [renderer guide](skills/noted/references/usage.md) for local rendering.

### Standalone CLI (preview)

Requires Node.js 20+ and `OPENAI_API_KEY`. Run from GitHub.

```sh
npx --package=git+https://github.com/valleysonata/noted.git -- noted --sample my-handwriting.jpg --text notes.txt
```

The CLI sends the sample and text to OpenAI and bills your API account. It writes a one-page `notes.pdf` after checking the generated text against your source.

## License

[MIT](LICENSE)
