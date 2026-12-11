import assert from 'node:assert/strict';
import caro from '../src/orgs/caro-2025.js';
import {validateCourse} from '../src/core/validator.js';
const course=(ids,levelId='VX')=>({levelId,ring:{width:60,height:50},nodes:ids.map((signId,i)=>({kind:'station',signId,stationId:String(i),x:10+i*6,y:20}))});
const check=(c,code)=>validateCourse(c,caro).find(r=>r.code===code);
for(const pair of [['201','223'],['527','539'],['500','223']]) for(const gap of [4.9,5,6,7,7.1]) {
 const c=course(pair);c.nodes[1].x=c.nodes[0].x+gap;
 assert.equal(check(c,'caro:call-dog-distance').ok,gap>=5&&gap<=7);
 assert.equal(check(c,'caro:call-dog-distance').severity,'error');
}
assert.equal(check(course(['100','101']),'caro:call-dog-distance').ok,true);
assert.equal(check(course(['200','202','505']),'quota:advanced').ok,true);
assert.equal(check(course(['200','202']),'quota:advanced').ok,false);
assert.equal(check(course(['300','302','523','525','541']),'quota:excellent').ok,true);
assert.equal(check(course(['300','302','523','525']),'quota:excellent').ok,false);
assert.equal(check(course(['100','101','102','103','104','105']),'quota:halts').ok,false);
assert.equal(check(course(['100','101','102','103','104']),'quota:halts').ok,true);
const c=course(['406'],'V');c.nodes[0].y=4;
assert.equal(check(c,'caro:review-boundary').severity,'warning');
c.nodes[0].y=5;assert.equal(check(c,'caro:review-boundary'),undefined);
c.nodes[0].y=4;c.nodes[0].signId='100';assert.equal(check(c,'caro:review-boundary'),undefined);
console.log('CARO review: paired distance boundaries, mixed-side quotas, halt cap, and scoped boundary warnings pass.');
