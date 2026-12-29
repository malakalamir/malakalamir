'use strict';
// Recalculate metrics from the recorded run with Node.js. No package installation.
const assert = require('node:assert/strict');
const data = require('./study.json');
const { events, intervals, saved, wrong, passages, rankings } = data;
assert.deepEqual(intervals, [[3,1,1],[3,3,2],[1,0.042,0]]);
assert.deepEqual(events.map(e=>e.status),[200,200,200,200,200,409,200,200,409]);
assert.deepEqual(events.filter(e=>e.status===409).map(e=>e.error),
  ['answer_already_submitted','attempt_already_finished']);
assert.equal(saved,50);
assert.equal(wrong,1);
console.log('Review intervals, duplicate requests and persisted score match the reference session.');
assert.equal(rankings.length,12);
const labels = Object.keys(passages).sort();
assert.equal(labels.length,6);
for (const [group, rows] of [['Direct',rankings.slice(0,6)],['Paraphrased',rankings.slice(6)]]) {
  let hits = 0, ties = 0, misses = 0;
  assert.deepEqual(rows.map(r=>r.expected).sort(),labels);
  for(const {query, expected, ranked} of rows) {
    assert.deepEqual(ranked.map(r=>r.label).sort(),labels);
    ranked.forEach(({score},i)=>{
      assert(Number.isFinite(score));
      if(i) assert(score<=ranked[i-1].score);
    });
    const [first, second] = ranked;
    const ambiguous = first.score <= 0 || first.score === second.score;
    if(ambiguous) ties++;
    else if(first.label === expected) hits++;
    else misses++;
    console.log(ambiguous ? 'unresolved' : first.label === expected ? 'hit' : 'miss', query);
  }
  console.log(group,{hits,unresolved:ties,misses,total:rows.length});
}
