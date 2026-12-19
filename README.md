# Policy answer checker

A small, dependency-free JavaScript checker that labels each sentence in an AI answer as `supported`, `partially_supported`, or `unsupported` against a policy text.

## Run

Pass text directly:

```sh
node checker.mjs --reference "Unused items may be returned within 30 days." --answer "Unused items may be returned within 30 days."
```

Or use `@path` to read either argument from a UTF-8 text file:

```sh
node checker.mjs --reference @policy.txt --answer @answer.txt
```

Output is JSON, one verdict for each answer sentence, including the words found and missing from the reference. Run the three authored examples as tests with:

```sh
node --test
```

## How the checker works

It lowercases and tokenizes text, drops a short list of common grammatical words, and compares distinct content words in each answer sentence with the reference. All terms found means `supported`; at least half means `partially_supported`; less than half means `unsupported`.

This is intentionally a transparent baseline, not a semantic fact checker. It can mistake a contradiction such as “returns are not allowed” for support when the same words occur in the policy. It also misses paraphrases and does not check whether required policy facts were omitted. A useful next change would be adding negation and contradiction handling, then testing it with adversarial examples.
