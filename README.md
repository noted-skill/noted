<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <img src="assets/logo.svg" alt="noted" width="340">
  </picture>
</p>

<h3 align="center">Text in. Handwriting out.</h3>

<p align="center">
  An agent skill that turns notes, equations, and worked solutions into a realistic
  handwritten PDF — in the style of a handwriting sample you provide.
</p>

<p align="center">
  <a href="https://github.com/valleysonata/noted/stargazers">
    <img alt="GitHub stars" src="https://img.shields.io/github/stars/valleysonata/noted?style=flat-square&color=3B5BDB">
  </a>
  <img alt="Node.js 20 or newer" src="https://img.shields.io/badge/node-%E2%89%A520-3B5BDB?style=flat-square">
  <img alt="Works with Codex and Claude Code" src="https://img.shields.io/badge/works%20with-Codex%20%2B%20Claude%20Code-16161A?style=flat-square">
  <img alt="Pull requests welcome" src="https://img.shields.io/badge/PRs-welcome-16161A?style=flat-square">
</p>

<!--
  Hero demo comes back here once assets/demo.gif exists.
  Uncomment, point the link at the full video, and delete this comment.

  <p align="center">
    <img src="assets/demo.gif" alt="A prompt in Codex produces a handwritten PDF in the style of the attached sample" width="860">
  </p>

  <p align="center">
    <a href="TODO_DEMO_URL"><b>▶ Watch the 30-second demo</b></a>
  </p>
-->

---

## Why noted

Typed notes are fast to make and easy to read — but they lose the handwritten feel. `noted` keeps it:

- **Matches the sample** — letter shapes, slant, pen weight, spacing, and page layout.
- **Preserves the content** — you supply the text, equations, or answers; it only changes how they look.
- **Checks its work** — the bundled renderer lays out pages and verifies the content survived before exporting.
- **Runs inside your agent** — no separate app, no copy-paste workflow.

## Install

### Codex

```text
$skill-installer install https://github.com/valleysonata/noted/tree/main/skills/noted
```

### Claude Code and other agents

Copy the complete [`skills/noted`](skills/noted) folder into your agent's skills directory.

### Requirements

| Requirement | Notes |
| --- | --- |
| Node.js 20+ | Used by the bundled PDF renderer |
| An image editor that accepts reference images | Used to generate and tune the ink |
| A handwriting sample | A clear photo or scan of real handwriting |

## Use

Attach a handwriting sample and point the agent at the content you want written:

> Use noted to turn the answers above into a handwritten PDF in the style of this sample.

`noted` generates new ink that follows the sample, composes the page, and exports a print-ready PDF. The supplied content is kept exactly as written — equations included.

[Renderer guide →](skills/noted/references/usage.md)

## How it works

1. **Read the sample** — measures letter shapes, slant, stroke weight, spacing, and margins.
2. **Generate the ink** — writes the new content in that style instead of pasting a font.
3. **Render and check** — lays out the pages, compares against the source content, and exports the PDF.

## Before / after

| Input | Output |
| --- | --- |
| Text, equations, or worked answers | Handwritten pages that match your sample |

<!-- Drop a before/after image here once you have one:
<p align="center">
  <img src="assets/before-after.png" alt="Typed content beside the generated handwritten page" width="900">
</p>
-->

## FAQ

<details>
<summary><b>Does it use a handwriting font?</b></summary>

No. It generates new ink that follows the shapes and rhythm of your sample, so repeated letters and words do not look stamped from a font.
</details>

<details>
<summary><b>Can I use it for equations?</b></summary>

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

## Contributing

Issues and pull requests are welcome. If you are changing the renderer, run the checks in [`test/`](test) first.

## License

See the repository for license details.
