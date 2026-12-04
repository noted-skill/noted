---
name: noted
description: Generate realistic handwritten pages from supplied text, equations, or notes, using a handwriting sample as the visual reference. Export the result as a downloadable PDF.
---

# noted

Generate the ink with a reference-capable image editor. Use the text, equations, or notes the user points to in the current chat or an attachment as the content. Reproduce that content as written and focus on the visual match.

1. **Prepare the source.** Identify the headings, answer lines, figures, and order to transcribe. Keep the equations, numbers, units, and wording from the finished answers. Create fresh handwriting unless the user explicitly asks to reuse or edit existing ink.
2. **Match the hand.** Render PDF references to images when needed. If visual access fails, ask for a clear screenshot. Follow the [visual proof workflow](references/workflow.md). When the sample has blank space, continue the handwriting directly beneath the existing ink. Check that the hand carries over to a different block. Export only the new ink.
3. **Write the complete set.** Reuse the accepted proof settings. Generate short batches and read them back against the source. Redo sections that change or omit content or drift from the reference. Preserve diagram labels and keep tall expressions together.
4. **Export.** Create a PDF only when all requested text, equations, and figures have been handwritten and faithfully transcribed. If anything is missing, report what remains and show any proof as an image. Use the [bundled renderer](references/usage.md) for ordinary text and equations when the host can run it. Use image assembly for layouts that need it or when the renderer is unavailable. Match the source pen weight and check the resulting PDF at the same rule spacing as the reference. Open or render the PDF and confirm that it is readable, complete, and downloadable.
