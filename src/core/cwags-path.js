import {exerciseScript,sampleExercise,exerciseWorldPose} from './exercise-motion.js';
// Schematic paths and a 3 ft working buffer, not official minimum distances.
export function cwagsExercisePath(course,pack,index){
 const node=course.nodes[index];
 if(pack.id!=='cwags'||node?.kind!=='station')return null;
 const script=exerciseScript(pack.id,node.signId);
 let previous=index-1;
 while(previous>=0&&Math.hypot(node.x-course.nodes[previous].x,node.y-course.nodes[previous].y)<.001)previous--;
 if(!script||previous<0)return null;
 const prev=course.nodes[previous],origin={...node,heading:Math.atan2(node.y-prev.y,node.x-prev.x)};
 const points=Array.from({length:81},(_,i)=>exerciseWorldPose(origin,sampleExercise(script,script.duration*i/80)));
 return {points,entry:points[0],exit:points.at(-1)};
}
export function cwagsFenceWarnings(course,pack){
 if(pack.id!=='cwags')return [];
 return course.nodes.flatMap((node,i)=>{
  if(node.kind!=='station')return [];
  const path=cwagsExercisePath(course,pack,i),points=path?.points||[node];
  const clearance=Math.min(...points.map(p=>Math.min(p.x,p.y,course.ring.width-p.x,course.ring.height-p.y)));
  if(clearance>=3)return [];
  return [{code:'cwags-fence-working-room',ok:false,severity:'warning',message:`${node.signId}: allow more room to the fence for the dog to work (provisional 3 ft buffer).`,details:{stationId:node.stationId,clearance,buffer:3,basis:path?'illustrative movement path':'station only; exercise path not yet modeled'}}];
 });
}
