'use strict';
const {rank,decision}=require('./lecture-search.cjs');
const assert=require('node:assert/strict');
const original=require('./original.json');
const extra=require('./baseline.json');
for (const [name,set] of [['Development',original],['Additional',extra]]) {
  const labels=Object.keys(set.passages);
  const summary={};
  for(const {query,expected,ranked} of set.rankings) {
    const newer=rank(query,Object.values(set.passages));
    for(const [version,rows] of [['prior',ranked],['current',newer]]) {
      assert.equal(rows.length,labels.length);
      const best=decision(rows.map((x,i)=>({...x,index:i})));
      const selected=best===null?null:(rows[best].label??labels[rows[best].index]);
      const result=expected===null?(selected===null?'no unique match':'unrelated match'):
        selected===null?'unresolved':selected===expected?'hit':'miss';
      summary[version]??={};
      summary[version][result]=(summary[version][result]||0)+1;
      if(version==='current' && expected!==selected)console.log(query,{expected,selected});
    }
  }
  console.log(name,summary);
}
