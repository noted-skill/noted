<p align="center">
  <img src="assets/logo.svg" alt="noted" width="200">
</p>

<h1 align="center"><strong><ins>noted</ins></strong></h1>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2447E8?style=for-the-badge"></a>
</p>

An agent skill for students to improve the accuracy of handwritten PDF generation using a handwriting sample, with fewer prompts.

## Install

In Codex:

```text
$skill-installer install https://github.com/valleysonata/noted/tree/main/skills/noted
```

For Claude Code or another compatible agent, copy the complete [`skills/noted`](skills/noted) folder into its skills directory. Handwriting generation requires an image editor that accepts references. The bundled PDF renderer uses Node.js 20+.

## Use

Attach a handwriting sample and point to the content you want written:

> Use noted to turn the answers above into a handwritten PDF in the style of this sample.

`noted` generates new ink and follows the sample's letter shapes, pen weight, spacing, and page layout. It preserves the supplied content.

[Renderer guide](skills/noted/references/usage.md)

## FAQ

<details>
<summary><b>Does it use a handwriting font?</b></summary>

No. It generates new ink that follows the shapes and rhythm of your sample, so repeated letters and words do not look stamped from a font.
</details>

<details>
<summary><b>Can it handle equations?</b></summary>

Yes. Equations are part of the supplied content and are preserved through layout and export.
</details>

<details>
<summary><b>Which agents does it work with?</b></summary>

Codex via the skill installer, and Claude Code or any compatible agent by copying the `skills/noted` folder.
</details>

<details>
<summary><b>What do I need to provide?</b></summary>

A handwriting sample, the content you want written, and Node.js 20+ for the renderer.
</details>

## License

MIT — see [LICENSE](LICENSE).
