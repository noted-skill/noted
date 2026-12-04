---
name: noted
description: Generate realistic handwritten pages from supplied text, equations, or notes, using a handwriting sample as the visual reference. Export the result as a downloadable PDF.
---

# noted

Generate the ink with a reference-capable image editor. Use the text, equations, or notes the user points to in the current chat or an attachment as the content. Reproduce that content as written and focus on the visual match.

1. **Prepare the source.** Identify the headings, answer lines, figures, and order to transcribe. Keep the equations, numbers, units, and wording from the finished answers. Create fresh handwriting unless the user explicitly asks to reuse or edit existing ink.
2. **Match the hand.** Render PDF references to images when needed. If visual access fails, ask for a clear screenshot. Follow the [visual proof workflow](references/workflow.md). Compare the draft with the reference, edit the specific region where the hand differs, and check that the accepted style carries over to a new block before generating full pages.
3. **Write the complete set.** Reuse the accepted proof settings. Generate short batches and read them back against the source. Redo sections that change or omit content or drift from the reference. Preserve diagram labels and keep tall expressions together.
4. **Export.** Create a PDF only when all requested text, equations, and figures have been handwritten and faithfully transcribed. If anything is missing, report what remains and show any proof as an image. Follow the [renderer guide](references/usage.md) or assemble whole pages when needed to preserve their layout. Open or render the PDF and confirm that it is readable, complete, and downloadable.
