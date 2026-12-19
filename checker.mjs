#!/usr/bin/env node
// A tiny lexical baseline, not a semantic entailment model.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const STOP_WORDS = new Set(`a an and are as at be by for from in is it of on or that the their this to we will with you your`.split(' '));

function words(text) {
  return new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(word => !STOP_WORDS.has(word)));
}

export function checkAnswer(reference, answer) {
  const referenceWords = words(reference);
  const claims = answer.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
  return claims.map(claim => {
    const terms = words(claim);
    const supportedTerms = [...terms].filter(word => referenceWords.has(word)).sort();
    const unsupportedTerms = [...terms].filter(word => !referenceWords.has(word)).sort();
    const ratio = terms.size ? supportedTerms.length / terms.size : 0;
    const verdict = ratio === 1 && terms.size ? 'supported' : ratio >= 0.5 ? 'partially_supported' : 'unsupported';
    return { claim, verdict, supported_terms: supportedTerms, unsupported_terms: unsupportedTerms };
  });
}

function argumentValue(value) {
  if (value.startsWith('@')) return readFileSync(value.slice(1), 'utf8');
  return value;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const referenceIndex = args.indexOf('--reference');
  const answerIndex = args.indexOf('--answer');
  if (referenceIndex < 0 || answerIndex < 0 || !args[referenceIndex + 1] || !args[answerIndex + 1]) {
    console.error('Usage: node checker.mjs --reference <text|@file> --answer <text|@file>');
    process.exit(2);
  }
  console.log(JSON.stringify(checkAnswer(argumentValue(args[referenceIndex + 1]), argumentValue(args[answerIndex + 1])), null, 2));
}
