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

AI agents can already generate handwritten PDFs,

but achieving a realistic match often requires

repeated prompting and manual corrections.

noted packages that refinement process into

a reusable skill, producing more natural

handwriting from the first attempt.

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
<summary><b>Does it use a handwriting font?</b></summary>

No. It generates new ink that follows the shapes and rhythm of your sample, so repeated letters and words do not look stamped from a font.
</details>

<details>
<summary><b>Can it handle equations?</b></summary>

Yes. Equations are supported and checked during generation and export.
</details>

<details>
<summary><b>Which agents does it work with?</b></summary>

Codex, Claude Code, and compatible agents with access to reference-based image editing.
</details>

<details>
<summary><b>What do I need to provide?</b></summary>

A handwriting sample, the content you want written, and Node.js 20+ for the renderer.
</details>

## License

[MIT](LICENSE)