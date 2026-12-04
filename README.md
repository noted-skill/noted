<p align="center">
  <img src="assets/logo.svg" alt="noted" width="105">
</p>

<h1 align="center">noted</h1>

<p align="center">
  More realistic handwritten PDFs, with fewer prompts.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/MIT-262626?style=flat-square" alt="MIT"></a>
  <img src="https://img.shields.io/badge/Codex-262626?style=flat-square" alt="Codex">
  <img src="https://img.shields.io/badge/Claude%20Code-262626?style=flat-square" alt="Claude Code">
</p>

<p align="center">
  <a href="#install">Installation</a> ·
  <a href="#demo">Demo</a> ·
  <a href="#examples">Examples</a>
</p>

## Why?

AI agents can already generate handwritten PDFs, but achieving a realistic match often requires repeated prompting and manual corrections.

noted packages that refinement process into a reusable skill, producing more natural handwriting from the first attempt.

## Install

In Codex:

```text
$skill-installer install https://github.com/valleysonata/noted/tree/main/skills/noted
```

For Claude Code or another compatible agent, copy the complete [`skills/noted`](skills/noted) folder into its skills directory.

Handwriting generation requires an image editor that accepts references. The bundled PDF renderer uses Node.js 20+.

## Use

Attach a handwriting sample and point to the content you want written:

> Use noted to turn the content above into a handwritten PDF in the style of this sample.

`noted` generates new ink and follows the sample's letter shapes, pen weight, spacing, and page layout.

[Renderer guide](skills/noted/references/usage.md)

## FAQ

<details>
<summary><b>Why not just use an AI agent directly?</b></summary>

You can. noted packages the generation, refinement, and PDF rendering process into a reusable workflow, reducing the need for repeated manual prompting.

</details>

<details>
<summary><b>How is this different from handwriting fonts?</b></summary>

Rather than assembling predefined characters, noted generates handwriting in the context of your original sample to better preserve natural variation, spacing, and writing flow.

</details>

<details>
<summary><b>Does it require a separate API key?</b></summary>

No. noted uses your agent's existing image generation capabilities and a local PDF renderer.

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