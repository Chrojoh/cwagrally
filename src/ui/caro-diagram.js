import { headingBetween } from '../core/geometry.js';

export function supportsCaroDiagram(course, pack) {
  return pack.id === 'caro' && course.levelId === 'N' && course.nodes.every(n => n.kind !== 'station' || (+n.signId >= 100 && +n.signId <= 131));
}

// Derived presentation geometry. Never changes saved route anchors. Paths for
// multi-step exercises are illustrative until exact performance geometry is approved.
export function noviceExercise(nodes, index) {
  const n=nodes[index], id=+n.signId;
  const prev=nodes[index-1];
  const heading=prev ? headingBetween(prev,n) : (n.heading||0);
  const a=heading*Math.PI/180;
  const local=(right,forward)=>({x:n.x+right*Math.cos(a)+forward*Math.sin(a),y:n.y+right*Math.sin(a)-forward*Math.cos(a)});
  const cones=[];
  const isCone=id>=126&&id<=129;
  if(isCone) for(let k=0;k<(id<=127?3:4);k++) cones.push(local(5,5*k));
  // Connect the route anchor to the spiral and leave from its actual endpoint.
  const spiralPath=[];
  if(id===126||id===127){
    const side=id===126?1:-1;
    spiralPath.push(local(0,0));
    for(const length of [10,5,0]) {
      for(let k=0;k<=12;k++){const t=Math.PI+k*Math.PI/12;spiralPath.push(local(5+side*2*Math.cos(t),2*Math.sin(t)));}
      for(let k=0;k<=12;k++){const t=k*Math.PI/12;spiralPath.push(local(5+side*2*Math.cos(t),length+2*Math.sin(t)));}
      spiralPath.push(local(5-side*2,0));
    }
  }
  return {spiralPath,id,heading,sign:{x:n.x,y:n.y},entry:local(0,0),
    exit:spiralPath.length ? spiralPath.at(-1) : isCone ? local(0,id===128?15:0) : local(0,0),cones,local,
    schematic:true};
}

export function drawNoviceSymbol(ctx, model, pt, scale, ordinal, opts={}) {
  const p=pt(model.sign), size=opts.print?22:10;
  ctx.save();
  ctx.strokeStyle='#202d37';ctx.fillStyle='#202d37';ctx.lineWidth=opts.print?4:1.6;
  const line=points=>{ctx.beginPath();points.forEach((v,i)=>{const q=pt(v);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});ctx.stroke();};
  const arrow=(from,to)=>{line([from,to]);const a=pt(from),b=pt(to),t=Math.atan2(b.y-a.y,b.x-a.x);ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-size*.6*Math.cos(t-.5),b.y-size*.6*Math.sin(t-.5));ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-size*.6*Math.cos(t+.5),b.y-size*.6*Math.sin(t+.5));ctx.stroke();};
  const id=model.id;
  if(model.cones.length){
    for(const c of model.cones){const q=pt(c);ctx.beginPath();ctx.moveTo(q.x,q.y-size*.5);ctx.lineTo(q.x-size*.45,q.y+size*.4);ctx.lineTo(q.x+size*.45,q.y+size*.4);ctx.closePath();ctx.fill();}
    // Distinct schematic weave / spiral paths; cone coordinates carry the scale.
    const path=[];
    if(id>=128){for(let k=0;k<=24;k++) path.push(model.local(5-2*Math.cos(k/24*3*Math.PI),k/24*15));}
    else path.push(...model.spiralPath);
    ctx.strokeStyle='#617787';line(path);ctx.strokeStyle='#202d37';
    if(model.spiralPath.length) arrow(path[0],path[1]);
    else arrow(model.local(0,-2),model.entry);
    if(id===129){ctx.fillText('×2',p.x+size,p.y-size);}
  } else if(id<=109){
    ctx.fillStyle='#b43137';ctx.beginPath();for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;const x=p.x+size*.6*Math.cos(a),y=p.y+size*.6*Math.sin(a);k?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();
    if(id===106) arrow(model.local(0,1),model.local(2,1));
    if(id===105) arrow(model.local(0,1),model.local(0,4));
    if(id===107||id===108||id===109) arrow(model.local(0,1),model.local(id===108?-2:2,1));
  } else if((id>=110&&id<=117)||id>=130){
    const sweep={110:90,111:-90,112:180,113:-180,114:270,115:-270,116:360,117:-360,130:45,131:-45}[id];
    const path=[];const sign=Math.sign(sweep),r=1.2;
    for(let k=0;k<=32;k++){const t=Math.abs(sweep)*Math.PI/180*k/32;path.push(model.local(sign*r*(1-Math.cos(t)),r*Math.sin(t)));}
    line(path);arrow(path[30],path[32]);
  } else if(id>=118&&id<=120){
    arrow(model.local(0,-1),model.local(0,2));
    ctx.font=(opts.print?'24':'10')+'px Arial';ctx.fillText({118:'SLOW',119:'FAST',120:'NORMAL'}[id],p.x+size,p.y);
  } else {ctx.beginPath();ctx.arc(p.x,p.y,size*.5,0,Math.PI*2);ctx.fill();}
  if(opts.selectedStationId===opts.stationId||opts.highlightStationIds?.has(opts.stationId)){
    ctx.strokeStyle=opts.selectedStationId===opts.stationId?'#b77c0a':'#cc3030';ctx.beginPath();ctx.arc(p.x,p.y,size*1.3,0,Math.PI*2);ctx.stroke();
  }
  const lx=Math.max(opts.bounds.x+size,Math.min(opts.bounds.x+opts.bounds.w-size,p.x-size*1.6));
  const ly=Math.max(opts.bounds.y+size,Math.min(opts.bounds.y+opts.bounds.h-size,p.y+size*1.6));
  ctx.fillStyle='#fff';ctx.fillRect(lx-size*.65,ly-size*.65,size*1.3,size*1.3);
  ctx.strokeStyle='#65717a';ctx.strokeRect(lx-size*.65,ly-size*.65,size*1.3,size*1.3);
  ctx.fillStyle='#18232c';ctx.font='bold '+(opts.print?24:11)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(ordinal),lx,ly);
  ctx.restore();
  return {center:{x:lx,y:ly},bbox:{left:Math.min(p.x-size,lx-size*.65),right:Math.max(p.x+size,lx+size*.65),top:Math.min(p.y-size,ly-size*.65),bottom:Math.max(p.y+size,ly+size*.65)}};
}

export function diagramWarnings(course,pack) {
  if(course.mapView!=='diagram'||!supportsCaroDiagram(course,pack)) return [];
  const details=[];
  course.nodes.forEach((n,i)=>{
    if(n.kind!=='station')return;
    const m=noviceExercise(course.nodes,i);
    if(!m.cones.length)return;
    if(m.cones.some(p=>Math.min(p.x,p.y,course.ring.width-p.x,course.ring.height-p.y)<5))details.push({stationId:n.stationId,reason:'Review illustrated cones: allow 5 ft to the ring edge (course-approval feedback; geometry is provisional)'});
    if(m.cones.some(p=>p.x<0||p.y<0||p.x>course.ring.width||p.y>course.ring.height))details.push({stationId:n.stationId,reason:'Illustrated cone positions extend outside the ring'});
    if(m.cones.some(p=>course.nodes.some((other,j)=>j!==i && other.kind!=='waypoint' && Math.hypot(other.x-p.x,other.y-p.y)<5)))details.push({stationId:n.stationId,reason:'Illustrated cones are within 5 ft of another route anchor; review the actual working path'});
  });
  return [{code:'diagram-review',ok:false,severity:'warning',message:'Diagram prototype: cone orientation and exercise paths need setup review; these graphics do not establish course approval.',details},
    ...(details.length?[{code:'diagram-equipment',ok:false,severity:'warning',message:details.length+' diagram equipment placement concern(s)',details}]:[])];
}

// Only spirals currently have a complete connected presentation path.
export function diagramRouteSegment(nodes,index) {
  const from=nodes[index],to=nodes[index+1];
  const spiral=n=>n.kind==='station' && (+n.signId===126||+n.signId===127);
  return {from:spiral(from)?noviceExercise(nodes,index).exit:from,
    to:spiral(to)?noviceExercise(nodes,index+1).entry:to};
}
