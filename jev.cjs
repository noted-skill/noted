const { randomUUID } = require('node:crypto');

const maxImageBytes = 16 * 1024 * 1024;
const maxRequestBytes = 32 * 1024 * 1024;
const endpoint = 'https://api.typesafe.ai/v1/systemone';

const checks = {
  similarity: {
    question: 'Does the handwriting in `generated` resemble the writer in `reference` in letter and digit shapes, slant, scale, and stroke weight? Ignore differences in the words themselves and in the background.',
    correction: 'Match the original reference’s letter and digit shapes, slant, relative size, and pen weight more closely.',
  },
  naturalVariation: {
    question: 'Does the handwriting in `generated` have the same degree and kind of natural variation as `reference`, including letter height, word gaps, baseline, and pen pressure? A naturally neat writer can still match.',
    correction: 'Match the original writer’s variation in word gaps, letter heights, baselines, and pressure. Where the writing is too uniform, make only those traits slightly less regular.',
  },
  legibility: {
    question: 'Can the visible handwriting in `generated` be read clearly, including small digits, exponents, and subscripts?',
    correction: 'Make ambiguous or merged glyphs legible while preserving the original writer’s pen weight, size, and shapes.',
  },
  math: {
    question: 'Does `generated` preserve every numerical value and mathematical symbol in `expected`, including signs, units, subscript and superscript positions, and grouping? If `expected` contains no numbers or math, answer yes when none was added.',
    correction: 'Correct any numbers, units, signs, subscripts, superscripts, and grouping against the exact source. Keep all correct text and math.',
  },
  artifacts: {
    question: 'Is `generated` free of obvious image artifacts such as duplicate or stray strokes, smudges, broken or warped rules, and clipped characters? Allow the writer’s natural irregularities.',
    correction: 'Remove stray or duplicated strokes and visible artifacts. Restore clipped characters without moving the lines, margins, or ruling.',
  },
};

function validateImage(image, label) {
  if (!['png', 'jpg'].includes(image.format)) throw Error(`Jev requires a PNG or JPEG ${label}.`);
  if (image.width < 280 || image.width > 1568 || image.height < 280 || image.height > 1568 || image.bytes.length > maxImageBytes) {
    throw Error(`Jev requires each side of the ${label} to be 280–1568 pixels and the file to be at most 16 MiB.`);
  }
}

async function evaluateHandwriting({ reference, generated, source, key, request }) {
  validateImage(reference, 'handwriting reference');
  validateImage(generated, 'generated page');
  const referenceId = randomUUID();
  const generatedId = randomUUID();
  const asset = image => ({ type: 'image', format: image.format, data_base64: image.bytes.toString('base64') });
  const body = JSON.stringify({
    model: 'jev-1.14.0',
    state: { reference: referenceId, generated: generatedId, expected: source },
    assets: { [referenceId]: asset(reference), [generatedId]: asset(generated) },
    questions: Object.fromEntries(Object.entries(checks).map(([id, check]) => [id, {
      type: 'noul', instructions: check.question,
    }])),
  });
  if (Buffer.byteLength(body) > maxRequestBytes) throw Error('The Jev request exceeds 32 MiB. Use a smaller reference crop.');

  let response;
  try {
    response = await request(endpoint, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'TypeSafe-Danger-Zone-Images': 'true' },
      body, redirect: 'error', signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw Error('Could not reach the Jev evaluator. No PDF written.');
  }
  if (!response.ok) throw Error(`Jev returned HTTP ${response.status}. No PDF written.`);
  const result = await response.json().catch(() => null);
  const corrections = [];
  const uncertain = [];
  for (const [id, check] of Object.entries(checks)) {
    const answer = result?.answers?.[id];
    const score = answer?.noul;
    if (answer?.type !== 'noul' || !Number.isFinite(score) || score < 0 || score > 1) {
      throw Error('Jev returned an incomplete or invalid evaluation. No PDF written.');
    }
    if (score <= 0.2) corrections.push(check.correction);
    else if (score < 0.8) uncertain.push(id);
  }
  return { corrections, uncertain };
}

module.exports = { evaluateHandwriting, validateImage };
