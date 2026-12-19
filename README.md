# Policy answer checker

A small, dependency-free JavaScript checker that splits answer sentences into simple claims and labels each as `supported`, `partially_supported`, `unsupported`, or `contradicted` against a policy text.

## Run

Pass text directly:

```sh
node checker.mjs --reference "Unused items may be returned within 30 days." --answer "Unused items may be returned within 30 days."
```

Or use `@path` to read either argument from a UTF-8 text file:

```sh
node checker.mjs --reference @policy.txt --answer @answer.txt
```

Output is JSON, one verdict per claim, including the best matching reference sentence as evidence and the words found and missing. Run the examples and behavior checks with:

```sh
node --test
```

## How the checker works

The implementation separates claim splitting, evidence matching, and verdict assignment. It compares distinct content words in each claim with each reference sentence and returns the sentence with the strongest word overlap as evidence. At least 80% overlap means `supported`; 50–79% means `partially_supported`; less than 50% means `unsupported`. If a matching reference sentence and claim differ in a simple negation marker, it reports `contradicted`.

This remains a transparent lexical baseline, not a semantic fact checker. Claim splitting only handles sentence boundaries and simple comma-plus-conjunction patterns. Negation detection is deliberately basic; it can flag a mismatch without understanding scope, and it does not detect numeric or other semantic contradictions. Paraphrases and omitted required facts are not checked.
