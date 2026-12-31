<div align="center">

https://github.com/user-attachments/assets/8dc7fcbf-a380-449f-bd40-8a599dd13e08

</div>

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
  <a href="#install">Installation</a> Â·
  <a href="https://github.com/valleysonata/noted/blob/main/examples/README.md">Examples</a>
</p>

## Why?

AI agents can already generate handwritten PDFs, but achieving a realistic match often requires repeated prompting and manual corrections.

noted packages that refinement process into a reusable skill, producing more natural handwriting from the first attempt.

## Install

**Codex skill** Â· Use your Codex session's reference image tools and the bundled vector PDF renderer. Run this in Codex:

```text
$skill-installer install https://github.com/valleysonata/noted/tree/main/skills/noted
```

**[Standalone CLI (preview)](https://www.npmjs.com/package/@valleysonata/noted)** Â· Requires Node.js 20+ and your own OpenAI API key.

```sh
npx @valleysonata/noted --sample my-handwriting.jpg --text notes.txt
```

Set `OPENAI_API_KEY` in your terminal environment or secret manager before running. Never commit your key. The CLI sends the sample and text to OpenAI and uses separately billed API calls. It produces a single image-based page (`notes.pdf`) only if automatic text readback matches, ignoring line wrapping. Start with a short plain-text passage; this preview is not the skill's vector, multi-page workflow.

## Use

In Codex, attach a handwriting sample and point to the content you want written:

> Use noted to turn the content above into a handwritten PDF in the style of this sample.

`noted` generates new ink and follows the sample's letter shapes, pen weight, spacing, and page layout.

[Renderer guide](skills/noted/references/usage.md)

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

The Codex skill uses your sessionâ€™s image tools and a local PDF renderer. The standalone CLI requires your own OpenAI API key.

</details>

<details>
<summary><b>Is the output always accurate?</b></summary>

No. Image generation can introduce text or mathematical errors. noted includes verification and correction steps to reduce these errors.

</details>

<details>
<summary><b>Does it work with every agent?</b></summary>

The full workflow requires an agent with reference-based image generation and local code execution.

</details>

## Contributing

`noted` is actively maintained. Contributions are welcome - see [CONTRIBUTING.md](CONTRIBUTING.md) for setup, testing, and PR guidelines. If you want a place to start, check the [open issues](https://github.com/valleysonata/noted/issues), especially [`good first issue`](https://github.com/valleysonata/noted/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

License - [MIT](LICENSE)
