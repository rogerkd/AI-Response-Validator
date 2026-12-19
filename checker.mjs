#!/usr/bin/env node
// A tiny lexical baseline, not a semantic entailment model.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const STOP_WORDS = new Set(`a an and are as at be by for from in is it of on or that the their this to we will with you your`.split(' '));
const NEGATIONS = new Set(['not', 'never', 'no', 'cannot', "can't", "won't", "don't", "doesn't", "isn't", "aren't"]);

function tokenize(text) {
  return (text.toLowerCase().match(/[a-z0-9']+/g) ?? []);
}

function contentWords(text) {
  return new Set(tokenize(text).filter(word => !STOP_WORDS.has(word) && !NEGATIONS.has(word)));
}

function hasNegation(text) {
  return tokenize(text).some(word => NEGATIONS.has(word));
}

function splitClaims(answer) {
  return answer.trim()
    .split(/(?<=[.!?])\s+/)
    .flatMap(sentence => sentence.split(/,\s*(?:and|but)\s+|\s+but\s+/i))
    .map(claim => claim.trim().replace(/^[,;\s]+|[,;\s]+$/g, ''))
    .filter(Boolean);
}

function matchEvidence(reference, claim) {
  const terms = contentWords(claim);
  let best = { ratio: 0, evidence: null, supportedTerms: [], unsupportedTerms: [...terms].sort(), contradicted: false };
  for (const sentence of reference.split(/(?<=[.!?])\s+/).filter(Boolean)) {
    const refTerms = contentWords(sentence);
    const supportedTerms = [...terms].filter(word => refTerms.has(word)).sort();
    const ratio = terms.size ? supportedTerms.length / terms.size : 0;
    const contradicted = ratio >= 0.5 && hasNegation(sentence) !== hasNegation(claim);
    if (ratio > best.ratio || (ratio === best.ratio && contradicted && !best.contradicted)) {
      best = {
        ratio,
        evidence: ratio >= 0.5 ? sentence.trim() : null,
        supportedTerms,
        unsupportedTerms: [...terms].filter(word => !refTerms.has(word)).sort(),
        contradicted,
      };
    }
  }
  return best;
}

function verdictFor(match) {
  if (match.contradicted) return 'contradicted';
  if (match.ratio >= 0.8) return 'supported';
  if (match.ratio >= 0.5) return 'partially_supported';
  return 'unsupported';
}

export function checkAnswer(reference, answer) {
  return splitClaims(answer).map(claim => {
    const match = matchEvidence(reference, claim);
    return {
      claim,
      verdict: verdictFor(match),
      evidence: match.evidence,
      supported_terms: match.supportedTerms,
      unsupported_terms: match.unsupportedTerms,
    };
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
