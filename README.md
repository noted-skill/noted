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

## FAQ

<details>
<summary><b>Isn't this just a glorified prompt?</b></summary>

Partially. noted does not introduce a new handwriting model. It combines tested prompting techniques, reference handling, iterative verification, and a custom vector PDF renderer into a reusable workflow.

The goal is not to achieve something an agent cannot already do, but to make the process more reliable and require less manual intervention.

</details>

<details>
<summary><b>How is this different from handwriting fonts?</b></summary>

Rather than assembling predefined characters, noted generates handwriting in the context of your original sample to better preserve natural variation, spacing, and writing flow.

</details>

<details>
<summary><b>Does it require a separate API key?</b></summary>

The Codex skill uses your session’s image tools and a local PDF renderer. The standalone CLI requires your own OpenAI API key.

</details>

<details>
<summary><b>Is the output always accurate?</b></summary>

No. Image generation can introduce text or mathematical errors. noted includes verification and correction steps to reduce these errors.

</details>

<details>
<summary><b>Does it work with every agent?</b></summary>

The full workflow requires an agent with reference-based image generation and local code execution.

</details>

## License

[MIT](LICENSE)
