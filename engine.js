'use strict';
const Maze = (() => {
  const shapes = ['Rectangle','Octagon','Hexagon','Steps','Trapezoid','Cross','Kite','Arrow','Diamond','Shield'];
  const sizes = [[14,9],[15,10],[17,11],[18,12],[20,13]];
  function specification(index) {
    const round = Math.floor(index/10), kind = index%10;
    let [w,h] = sizes[round];
    if (kind===2 || kind===8 || kind===7) h+=h%2;
    if (kind===8) w=h+2;
    if (kind===6 || kind===9) w=h+3;
    if (kind===5) w=h+3;
    return {w,h,round,kind,name:shapes[kind]};
  }

  // A row has two independent boundaries, given at both ends of its height.
  function rowBounds({w,h,kind}, y) {
    const step=Math.max(2,Math.floor(h*.28)), mid=h/2;
    const indent=y<step || y>=h-step;
    function bounds(v) {
      const d=Math.abs(v-mid);
      switch(kind) {
        case 1: { const i=Math.max(0,step+1+d-mid); return [i,w-i]; }
        case 2: return [d,w-d];
        case 3: { const i=y<step?0:y<h-step?step:step*2; return [i,w-step*2+i]; }
        case 4: { const i=Math.max(0,Math.floor((h-1)/2)-v); return [i,w-i]; }
        case 5: return indent ? [step+1,w-step-1] : [0,w];
        case 6: { const i=Math.max(Math.floor(mid)-1-v,0,v-Math.ceil(mid)); return [i,w-i]; }
        case 8: return [d,w-d];
        case 9: { const i=Math.max(0,v-Math.ceil(h*.52)); return [i,w-i]; }
        default: return [0,w];
      }
    }
    if(kind===7) {
      const head = w-mid-2;
      const edge = v=> w-Math.abs(mid-v);
      return [indent?head:0,edge(y),indent?head:0,edge(y+1)];
    }
    return [...bounds(y),...bounds(y+1)];
  }
  function grid(spec) {
    const {w,h}=spec,cells=[], byPos=new Map(), outline=[], walls=[], edges=[];
    const at=(x,y)=>byPos.get(y*w+x);
    for(let y=0;y<h;y++) {
      const [l,r,b,t]=rowBounds(spec,y);
      const start=Math.max(l,b), end=Math.min(r,t);
      for(let x=start;x<end;x++){
        const lt=x===start?l:x, lb=x===start?b:x, rt=x===end-1?r:x+1, rb=x===end-1?t:x+1;
        const cell={id:cells.length,x,y,lt,lb,rt,rb,links:[],poly:[[lt,y],[rt,y],[rb,y+1],[lb,y+1]]};
        cells.push(cell); byPos.set(y*w+x,cell);
        if(x>start)edges.push([at(x-1,y).id,cell.id]);
        if(y && at(x,y-1))edges.push([at(x,y-1).id,cell.id]);
      }
    }
    const last=cells.length-1;
    for(const a of cells){
      const {id,x,y,lt,lb,rt,rb}=a;
      const left=x>0&&at(x-1,y),right=x<w-1&&at(x+1,y);
      if(!left) {
        outline.push([lt,y,lb,y+1]);
        if(id!==0)walls.push([lt,y,lb,y+1]);
      }
      if(!right) {
        outline.push([rt,y,rb,y+1]);
        if(id!==last)walls.push([rt,y,rb,y+1]);
      }
      for(const [l,r,v,other] of [[lt,rt,y,y-1],[lb,rb,y+1,y+1]]){
        const adjacent=at(x,other);
        if(!adjacent) walls.push([x,v,x+1,v]);
        if(l!==x) walls.push([l,v,x,v]);
        if(r!==x+1) walls.push([x+1,v,r,v]);
        for(let u=l;u<r;u++){
          const side=rowBounds(spec,Math.max(0,Math.min(other,h-1)));
          const s=other>y?0:2;
          if(other<0||other>=h||u<side[s]||u>=side[s+1])outline.push([u,v,u+1,v]);
        }
      }
    }
    return {cells,edges,outline,walls,last};
  }

  function random(seed) {
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296;};
  }
  function carve(base,seed) {
    const {cells,edges,last}=base;
    const rng=random(seed), parents=cells.map(c=>c.id), links=cells.map(()=>[]), walls=[];
    function root(x){while(parents[x]!==x){parents[x]=parents[parents[x]];x=parents[x];}return x;}
    const order=edges.map(([a,b])=>{
      const end=(a===0||b===last);
      return [a,b,end?(cells[a].y===cells[b].y?-1:2):rng()];
    }).sort((a,b)=>a[2]-b[2]);
    for(const [a,b,weight] of order) {
      const p=root(a), q=root(b);
      if(p!==q && weight!==2){
        parents[p]=q;
        links[a].push(b);links[b].push(a);
      } else {
        const {x,y}=cells[b];
        walls.push(cells[a].y===y?[x,y,x,y+1]:[x,y,x+1,y]);
      }
    }
    const prev=[-1], q=[0];
    for(let i=0;i<q.length;i++){
      for(const next of links[q[i]])if(prev[next]===undefined){prev[next]=q[i];q.push(next);}
    }
    if(q.length!==cells.length) return null;
    const solution=[];
    for(let id=last;id!==-1;id=prev[id])solution.unshift(id);
    let turns=0;
    for(let i=2;i<solution.length;i++){
      const a=cells[solution[i]], b=cells[solution[i-2]];
      if(a.x!==b.x&&a.y!==b.y)turns++;
    }
    return {links,walls,solution,turns};
  }
  const cache=new Map();
  function create(index){
    if(cache.has(index))return cache.get(index);
    const spec=specification(index), base=grid(spec);
    const {cells,last,outline}=base;
    const minLen=spec.h+cells[last].x-cells[0].x;
    const target=Math.max(minLen+4,Math.round(Math.sqrt(cells.length)*(2.5+.43*spec.round+spec.kind*.035)));
    let chosen, quality=Infinity;
    for(let trial=1;trial<=60;trial++){
      const option=carve(base,0x7f7e+index*20371+trial*6011);
      if(!option)continue;
      const firstStraight=option.solution.slice(0,3).every(id=>cells[id].y===0);
      const loss=Math.abs(option.solution.length-target)+.5*Math.abs(option.turns-target*.49)+(firstStraight?0:4);
      if(loss<quality){chosen=option;quality=loss;}
      if(quality<.6)break;
    }
    if(!chosen)throw Error('Unreachable exit in level '+(index+1));
    cells.forEach((cell,id)=>{cell.links=chosen.links[id]});
    const result={...spec,cells,last,outline,walls:base.walls.concat(chosen.walls),solution:chosen.solution};
    cache.set(index,result);
    return result;
  }

  class Run {
    constructor(maze,saved){
      this.maze=maze;this.path=[0];this.back=0;this.partial=null;
      if(!saved)return;
      const {path,back,partial}=saved;
      if(!Array.isArray(path)||!path.length||path[0]!==0||path.includes(maze.last)||path.length>maze.cells.length||
         new Set(path).size!==path.length||!path.every((id,k)=>k===0||maze.cells[path[k-1]].links.includes(id)))return;
      this.path=path.slice();
      this.back=Number.isSafeInteger(back)&&back>=0?back:0;
      if(partial&&this.head.links.includes(partial.id)&&partial.t>0&&partial.t<.65)this.partial={...partial};
    }
    get head(){return this.maze.cells[this.path[this.path.length-1]];}
    get won(){return this.head.id===this.maze.last;}
    get score(){return Math.max(100,1000-this.back*10);}
    get state(){return {path:this.path.slice(),back:this.back,partial:this.partial};}
    get point(){
      let {x,y}=this.head;
      if(this.partial){
        const b=this.maze.cells[this.partial.id], t=this.partial.t;
        x+=(b.x-x)*t;y+=(b.y-y)*t;
      }
      return [x+.5,y+.5];
    }
    step(id){
      if(this.won||!this.head.links.includes(id))return false;
      this.partial=null;
      if(id===this.path[this.path.length-2]){this.path.pop();this.back++;}
      else this.path.push(id);
      return true;
    }
    direction(dx,dy){
      const {x,y,links}=this.head;
      const id=links.find(i=>{const b=this.maze.cells[i];return b.x===x+dx&&b.y===y+dy;});
      return this.step(id);
    }
    // Project onto open corridors only. Two different crossing thresholds
    // prevent a shaky finger near a boundary from repeatedly adding a penalty.
    aim(x,y) {
      if(this.won)return;
      const a=this.head, vx=x-a.x-.5,vy=y-a.y-.5;
      let best=.075, id=-1;
      for(const n of a.links){
        const b=this.maze.cells[n], dx=b.x-a.x,dy=b.y-a.y;
        const along=vx*dx+vy*dy, side=Math.abs(vx*dy-vy*dx);
        if(along>best && along<1.28 && side<.66 && side<along+.17){best=along;id=n;}
      }
      if(id<0){
        if(Math.max(Math.abs(vx),Math.abs(vy))<.75)this.partial=null;
        return;
      }
      if(best>=.60){
        this.step(id);
        if(best<.94&&!this.won)this.partial={id:a.id,t:1-best};
      }else this.partial={id,t:best};
    }
    line(a,b){
      const x=b[0]-a[0],y=b[1]-a[1],n=Math.min(320,Math.max(1,Math.ceil(Math.hypot(x,y)*9)));
      for(let k=1;k<=n&&!this.won;k++)this.aim(a[0]+x*k/n,a[1]+y*k/n);
    }
  }
  return {create,Run,shapes,specification,grid};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Maze;
