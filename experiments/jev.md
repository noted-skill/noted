# Jev verification experiment

The standalone CLI sends the original handwriting reference and generated page to the TypeSafe evaluator only with `--jev`. The Codex skill and vector renderer retain their existing paths. Use a Node.js 20+ terminal with `OPENAI_API_KEY` and `TYPESAFE_API_KEY` configured in its environment.

```sh
node noted.cjs --jev --sample reference.jpg --text notes.txt --out reviewed.pdf
```

## API and limits

- The experiment pins `jev-1.14.0` and sends bearer-authenticated JSON to `/v1/systemone` with the experimental images header. Two image assets in shared state let all five questions compare the same source and generated ink. [TypeSafe API](https://docs.typesafe.ai/api/system-one) · [Image format and limits](https://docs.typesafe.ai/images)
- Jev accepts upright PNG and JPEG images with each side between 280 and 1568 pixels. The limit is 16 MiB per image and 32 MiB per request. The service does not resize out-of-range images or apply EXIF rotation. Its image support is experimental. [TypeSafe image guide](https://docs.typesafe.ai/images)
- TypeSafe lists $0.042 per million input tokens, including image tokens. Output is free. Live use requires a console API key and a funded account. There are no trial credits. The benchmark records reported token usage and keeps OpenAI generation and readback calls separate. [Models and pricing](https://docs.typesafe.ai/models) · [Billing](https://help.typesafe.ai/articles/5187202169-how-much-does-jev-cost)
- Jev gives a probability for each typed judgment. Its math check looks for discrepancies against the supplied text. Noted still transcribes the image and compares that readback with the exact source before export. This workflow checks transcription fidelity. The supplied source determines the mathematical answer. [TypeSafe decision primitives](https://docs.typesafe.ai/primitives)

The five checks cover handwriting similarity, variation, legibility, mathematical transcription, and artifacts. A probability at or below `0.2` triggers a correction for that check. A probability at or above `0.8` passes. If only uncertain checks remain, stop for manual review. These cutoffs are provisional and need calibration on labeled handwriting. The CLI makes at most two targeted image edits, always with the original reference, and retains the existing readback before PDF export. Service errors stop the opted-in run.

## Paired benchmark

Create a private manifest with paths relative to the manifest. Use a short text with prose and equations, and include reference samples from different writers or styles.

```json
[
  { "sample": "writer-a.jpg", "source": "passage-a.txt" },
  { "sample": "writer-b.png", "source": "passage-b.txt" }
]
```

```sh
node experiments/benchmark-jev.cjs cases.json output/jev-benchmark
```

Use a new output directory whose parent exists. Both arms start from one generated draft. The report records the original draft timing in both arms and marks the replay so it is counted only once for billing. It records generation and total pipeline time, each API call, the Jev probabilities, reported tokens when available, and export status. An unattended run uses zero manual reprompts by design. A failed export still counts as a failure.

Review the two saved images labeled A and B with the original reference and exact source before revealing the arm assignments in `report.json`. Score handwriting fidelity from 1 to 5 based on letter shapes, relative pen weight, spacing, and baselines. Count changed, missing, or illegible words and math tokens, including signs and indexes. Record whether the result was usable without a manual reprompt. Compare scores and failures before drawing conclusions about Jev’s value. The benchmark keeps images and its report local. The two providers receive the data needed by their respective API calls.

The automated test uses mocked provider responses to verify paired replay, request counts, refinement, and the export gate. Live accuracy, latency, and cost require the two API keys and fresh cases.
