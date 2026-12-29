# Noēsis · Lecture search

**Which passage should a tutor read before answering?** Type a question, compare all six results and see which terms contributed to each score.

[Download the offline demo](https://github.com/malakalamir/malakalamir/raw/refs/heads/main/projects/noesis/search/Noesis-Search.html) · [Read the ranking code](lecture-search.cjs) · [Inspect the comparison](compare.cjs)

Open the downloaded HTML file in a browser. It works without a server, account or model key. Try **Undo an edit** and **Known miss**. The second example illustrates how a misleading word can outweigh the one that matters.

## What changed

The old fallback could reward a short word inside a longer one. For example, “ram” occurs in “diagram”. The revised search compares whole terms, handles common plurals, removes frequent English function words and gives more weight to terms that occur in fewer passages.

For each distinct query term, the weight is `1 + ln((N + 1) / (df + 1))`, where N counts the passages and df counts those containing the term. An exact match earns its full weight. A related word from a small, explicit vocabulary earns 65%. The score divides earned weight by the total query weight. The weights are design choices. The scores are not probabilities.

The app uses this module when ordinary English tutor retrieval falls back to keywords without explicit focus or exclusion terms. Vector ranking and other feature paths keep their existing logic. The app can pass several candidates to the tutor. This demo isolates the ranking step and reports a top tie or zero score as unresolved.

## Results on the six sample passages

| Questions | Previous correct first results | Revised correct first results |
| --- | ---: | ---: |
| Original 12 used during development | 7/12 | 12/12 |
| Additional 12 on the same passages | 7/12 | 9/12 |

Both sets are small, hand-written diagnostics. I reviewed the earlier results before implementing the changes. The additional questions are not a blind benchmark. Four more questions concerned unrelated topics. The earlier ranking produced three unique matches for those questions. The revised ranking produced none.

**One miss and two unresolved questions remain.** “I need to take the newest arrival out first” ranks the queue above the stack. The word “arrival” pulls the result toward the queue even though “newest” reverses the rule. A lookup by key ties, and a question about picking a branch has no matching terms. This is why the interface exposes the matching words.

## Run the code

With Node.js, save [lecture-search.cjs](lecture-search.cjs) and run it directly. For your own material, put a blank line between paragraphs in a UTF-8 text file.

```sh
node lecture-search.cjs "Which item is the newest?"
node lecture-search.cjs "How is memory organized?" lecture.txt
```

To reproduce the table, put [compare.cjs](compare.cjs), [original.json](original.json) and [baseline.json](baseline.json) beside the module and run `node compare.cjs`. It reads the earlier rankings, reruns the new code on the same passages and counts a hit only when the correct first result has a unique positive score. The measurements concern passage selection. They do not measure AI answer quality or speed.
