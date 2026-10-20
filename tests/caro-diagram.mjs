import assert from 'node:assert/strict';
import { noviceExercise,supportsCaroDiagram,drawNoviceSymbol } from '../src/ui/caro-diagram.js';
const nodes=[{kind:'start',x:10,y:30},{kind:'station',signId:'128',x:10,y:20}];
const before=JSON.stringify(nodes), m=noviceExercise(nodes,1);
assert.equal(m.cones.length,4);assert.equal(Math.hypot(m.cones[0].x-m.sign.x,m.cones[0].y-m.sign.y),5);
for(let i=1;i<4;i++)assert.equal(Math.hypot(m.cones[i].x-m.cones[i-1].x,m.cones[i].y-m.cones[i-1].y),5);
assert.equal(JSON.stringify(nodes),before);
assert.equal(supportsCaroDiagram({levelId:'N',nodes},{id:'caro'}),true);
assert.equal(supportsCaroDiagram({levelId:'A',nodes},{id:'caro'}),false);
assert.equal(supportsCaroDiagram({levelId:'N',nodes},{id:'ckc'}),false);
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
for(let id=100;id<=131;id++)for(const print of [false,true]){const n=[nodes[0],{...nodes[1],signId:String(id)}];drawNoviceSymbol(ctx,noviceExercise(n,1),p=>p,1,id,{print,bounds:{x:0,y:0,w:100,h:100}});}
console.log('Novice diagram: cone dimensions, immutable model, view scope, and all 32 symbols pass.');

// Screen number hit targets survive a differently scaled PDF render.
const {drawCourseToContext,findNodeAt}=await import('../src/ui/canvas.js');
const {diagramWarnings}=await import('../src/ui/caro-diagram.js');
const course={levelId:'N',mapView:'diagram',ring:{width:50,height:50},nodes:[nodes[0],{...nodes[1],signId:'100',stationId:'one'}]};
const pack={id:'caro',signs:{100:{id:'100'}}};
const saved=JSON.stringify(course);
const canvas={width:500,height:500,getBoundingClientRect:()=>({left:0,top:0,width:500,height:500})};
drawCourseToContext(ctx,course,pack,{x:0,y:0,w:500,h:500});
const label={x:42+10*8.32-16,y:42+20*8.32+16};
assert.equal(findNodeAt(canvas,course,label.x,label.y),1);
drawCourseToContext(ctx,course,pack,{x:0,y:0,w:2000,h:2000},undefined,{print:true});
assert.equal(findNodeAt(canvas,course,label.x,label.y),1);
assert.equal(JSON.stringify(course),saved);
const crowded={...course,nodes:[nodes[0],{...nodes[1],x:49,stationId:'cone'}]};
assert.ok(diagramWarnings(crowded,pack).some(w=>w.code==='diagram-equipment'));
assert.deepEqual(diagramWarnings({...crowded,mapView:'thumbnails'},pack),[]);
console.log('Diagram renderer: clickable numbers, PDF isolation, immutable course, and equipment warnings pass.');

const {diagramRouteSegment}=await import('../src/ui/caro-diagram.js');
for(const id of ['126','127']) for(const approach of [{x:20,y:35},{x:5,y:20},{x:35,y:8}]) {
  const route=[{kind:'start',...approach},{kind:'station',signId:id,x:20,y:20},{kind:'finish',x:35,y:35}];
  const original=JSON.stringify(route),spiral=noviceExercise(route,1);
  assert.deepEqual(diagramRouteSegment(route,0).to,spiral.spiralPath[0]);
  assert.deepEqual(diagramRouteSegment(route,1).from,spiral.spiralPath.at(-1));
  assert.notDeepEqual(spiral.exit,spiral.sign,'Outgoing route must leave the spiral, not bypass it at the sign');
  // Each closed pass returns to its starting point before the next smaller pass.
  for(let pass=0;pass<3;pass++) {
    const start=spiral.spiralPath[1+27*pass],end=spiral.spiralPath[27+27*pass];
    assert.ok(Math.hypot(start.x-end.x,start.y-end.y)<1e-9);
  }
  assert.equal(JSON.stringify(route),original);
}
console.log('Both spiral directions connect to incoming/outgoing routes across three approach angles.');
