'use strict';
// Pure lexical ranking for short English computing lectures. No network or dependencies.
const ignored = new Set(('a an and are as at be by can could did do does for from had has have how i if in into is it its me of on or our should that the their there these they this to was we what when where which who why will with would you your').split(' '));
const families = [
  'newest latest recent', 'oldest earliest', 'modify change alter', 'conceal hide hiding private',
  'internal inside', 'protect restrict guard', 'ram memory', 'consecutive contiguous adjacent',
  'position index slot', 'bucket bin', 'bigger larger greater', 'smaller lesser lower',
  'identifier key', 'serve process', 'undo revert reverse', 'line queue', 'edit history',
  'remove delete', 'insert add', 'lookup access read', 'arrival arrive', 'object instance'
];
function stem(word) {
  if (word.length > 5 && word.endsWith('ies')) return word.slice(0,-3)+'y';
  if (word.length > 3 && word.endsWith('s') && !/(ss|us|is)$/.test(word)) return word.slice(0,-1);
  return word;
}
const aliases = new Map();
for (const family of families) {
  const group = family.split(' ').map(stem);
  for (const term of group) aliases.set(term,group);
}
function tokens(text) {
  return new Set((String(text).toLowerCase().match(/[a-z0-9]+/g) || [])
    .filter(w=>w.length>1 && !ignored.has(w)).map(stem));
}
function rank(query, passages) {
  const terms = [...tokens(query)];
  const documents = passages.map(tokens);
  const weights = terms.map(t=>{
    const df = documents.reduce((n,d)=>n+Number(d.has(t)),0);
    return 1+Math.log((documents.length+1)/(df+1));
  });
  const total = weights.reduce((a,b)=>a+b,0) || 1;
  return documents.map((doc,index)=>{
    const matches = [];
    let value = 0;
    terms.forEach((term,i)=>{
      const match = doc.has(term) ? term : aliases.get(term)?.find(x=>doc.has(x));
      if (!match) return;
      matches.push({term,match});
      value += weights[i] * (term === match ? 1 : 0.65);
    });
    return {index,score:value/total,matches};
  }).sort((a,b)=>b.score-a.score);
}
function decision(ranked) {
  const [best,second] = ranked;
  if (!best || best.score<=0 || best.score===second?.score) return null;
  return best.index;
}
module.exports = {rank,decision};
if(require.main===module) {
  const [query,file] = process.argv.slice(2);
  const input = file ? require('node:fs').readFileSync(file,'utf8').split(/\r?\n\s*\r?\n/).filter(s=>s.trim()) :
    ['A stack removes the latest item first. Undo history follows LIFO order.',
     'A queue serves the oldest item first. A printer uses FIFO order.',
     'An array stores elements in contiguous memory.'];
  const ranked = rank(query || 'Which item is the newest?', input);
  const selected = decision(ranked);
  console.log(selected===null ? 'No unique match' : input[selected]);
  console.log(JSON.stringify(ranked,null,2));
}
