'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const palette=[['Aqua','#38cfff'],['Mint','#49e5a0'],['Grape','#a884ff'],['Pink','#ff78ab'],['Orange','#ffad48']];
  const ns='http://www.w3.org/2000/svg', key='ma-ze.play.1';
  const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let data={level:0,sound:true,color:0,best:{},saved:{}};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved&&saved.best&&saved.saved&&Number.isInteger(saved.level)&&saved.level>=0&&saved.level<50&&palette[saved.color])data=saved;
  }catch{}
  let maze,run,unit,portrait,drag=null,winTimeout,saveTimeout,audio,previousSound=0,canvasFrame;
  const board=document.querySelector('.board'),field=$('maze'), sound=$('sound');
  const stick=$('joystick'),knob=$('knob');
  const zoo=$('zoo'),animalList=$('animalChoices');
  const hebrew=/^(he|iw)(-|$)/i.test(navigator.language);
  const petName=pet=>hebrew?pet.he:pet.name;
  const currentPet=()=>Animals.find(pet=>pet.id===data.animal)||Animals[0];
  function describePlayer(){
    const name=currentPet().name.toLowerCase();
    field.setAttribute('aria-label',maze.name+' maze, level '+(data.level+1)+'. Use the joystick, drag the '+name+' or use the arrow keys to reach the flag.');
  }
  function showAnimal(pet){
    data.animal=pet.id;
    document.querySelectorAll('[data-avatar]').forEach(icon=>icon.setAttribute('href','#'+pet.id));
    for(const button of animalList.children){
      button.setAttribute('aria-pressed',button.dataset.animal===pet.id);
    }
    const label=hebrew?'בחירת חיה, כרגע '+pet.he:'Choose an animal, currently '+pet.name;
    $('animals').title=label;
    $('animals').setAttribute('aria-label',label);
  }
  function chooseAnimal(pet){
    showAnimal(pet);
    describePlayer();
    save();
    zoo.close();
    $('live').textContent=hebrew?'בחרת '+pet.he:pet.name+' selected.';
    field.classList.remove('hint');
    void field.getBoundingClientRect();
    field.classList.add('hint');
    wake();note(659);note(988,.09);
  }
  function prepareAnimals(){
    if(hebrew){
      zoo.lang='he';zoo.dir='rtl';
      $('zooTitle').textContent='איזו חיה נבחר?';
      zoo.querySelector('.close').setAttribute('aria-label','סגירה');
      $('surprise').querySelector('span').textContent='הפתעה!';
      $('animals').querySelector('span').textContent='חיות';
    }
    const defs=document.querySelector('svg.defs defs');
    defs.insertAdjacentHTML('beforeend',Animals.map(pet=>pet.symbol||'').join(''));
    for(const pet of Animals){
      const button=document.createElement('button');
      button.className='pet';
      button.dataset.animal=pet.id;
      button.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#'+pet.id+'"/></svg><span>'+petName(pet)+'</span>';
      button.onclick=()=>chooseAnimal(pet);
      animalList.append(button);
    }
    showAnimal(currentPet());
    $('animals').onclick=()=>{
      if(run.won)return;
      dialog('zoo');
      const selected=animalList.querySelector('[aria-pressed=true]');
      selected.focus({preventScroll:true});
      selected.scrollIntoView?.({block:'nearest'});
    };
    $('surprise').onclick=()=>{
      const other=Animals.filter(pet=>pet.id!==data.animal);
      chooseAnimal(other[Math.floor(Math.random()*other.length)]);
    };
  }
  let grip=null;
  const serialize=()=>{
    if(!run)return;
    if(run.won||(!run.partial&&run.path.length===1&&!run.back))delete data.saved[data.level];
    else data.saved[data.level]=run.state;
  };
  function save(){
    clearTimeout(saveTimeout);saveTimeout=0;
    serialize();
    try{localStorage.setItem(key,JSON.stringify(data));}catch{}
  }
  function wake(){
    if(!data.sound)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function note(hz,delay=0,duration=.17,loud=.04){
    if(!audio||!data.sound)return;
    const tone=audio.createOscillator(), gain=audio.createGain(), time=audio.currentTime+delay;
    tone.type='sine';
    tone.frequency.setValueAtTime(hz,time);
    tone.frequency.exponentialRampToValueAtTime(hz*1.03,time+duration*.7);
    gain.gain.setValueAtTime(.00001,time);
    gain.gain.exponentialRampToValueAtTime(loud,time+.014);
    gain.gain.exponentialRampToValueAtTime(.00001,time+duration);
    tone.connect(gain);gain.connect(audio.destination);
    tone.start(time);tone.stop(time+duration+.02);
  }
  function soundIcon(){
    sound.querySelector('use').setAttribute('href',data.sound?'#soundIcon':'#muteIcon');
    sound.title=data.sound?'Mute sound':'Turn on sound';
    sound.setAttribute('aria-label',sound.title);
    sound.setAttribute('aria-pressed',data.sound);
  }
  sound.onclick=()=>{
    data.sound=!data.sound;
    soundIcon();wake();if(!data.sound)audio?.suspend().catch(()=>{});
    note(660);note(880,.09);save();
  };
  function translate(el,x,y,rotate=false){
    el.setAttribute('transform','translate('+(portrait?y:x)+' '+(portrait?x:y)+')'+(rotate&&portrait?' rotate(90)':''));
  }
  function svgPath(segments) {
    return segments.map(([x,y,u,v])=>'M'+x+' '+y+'L'+u+' '+v).join('');
  }
  function layout(){
    const styles=getComputedStyle($('game'));
    const expanded=document.body.classList.contains('immersive');
    // The board follows the header when visible, and occupies the first track otherwise.
    const track=template=>{
      const sizes=template.split(' ');
      return parseFloat(sizes[sizes.length===3?1:0]);
    };
    const maxH=track(styles.gridTemplateRows),maxW=track(styles.gridTemplateColumns);
    const frame=getComputedStyle(board), line=parseFloat(frame.borderLeftWidth)*2;
    const header=document.querySelector('.stats').getBoundingClientRect().height;
    const extra=header+parseFloat(getComputedStyle(document.querySelector('.play')).marginBottom)+line;
    const spaceX=maxW-line,spaceY=maxH-extra;
    const inset=expanded ? .20 : .37;
    const span=maze.w+1.82, height=maze.h+inset*2;
    const wide=Math.min(spaceX/span,spaceY/height),tall=Math.min(spaceX/height,spaceY/span);
    portrait=tall>wide;
    unit=Math.max(1,wide,tall);
    if(!expanded)unit=Math.min(88,unit);
    const ww=portrait?height:span,hh=portrait?span:height;
    const boardW=Math.min(maxW,Math.max(expanded?0:290,ww*unit+line));
    board.style.width=boardW+'px';
    board.style.height=(hh*unit+extra)+'px';
    const [left,top]=portrait?[-inset,-.91]:[-.91,-inset];
    field.setAttribute('viewBox',[left,top,ww,hh].join(' '));
    $('world').setAttribute('transform',portrait?'matrix(0 1 1 0 0 0)':'');
    $('walls').setAttribute('stroke-width',Math.max(.102,Math.min(.14,2.4/unit)));
    const s=maze.cells[0],f=maze.cells[maze.last];
    translate($('entry'),s.lt-.4,.5,true);
    translate($('exit'),f.rb+.5,f.y+.5,true);
    translate($('goal'),f.x+.5,f.y+.5);
    showPlayer();
  }
  function showPlayer(){translate($('player'),...run.point);}
  function tile(cell) {
    return 'M'+cell.poly.map(v=>v.join(' ')).join('L')+'Z';
  }
  const fill=document.createElementNS(ns,'path');
  const piece=document.createElementNS(ns,'path');
  $('trail').append(fill,piece);
  let cached='';
  function render(){
    const {path,partial,head}=run;
    let limit=path.length;
    let fraction=partial?.t;
    let near=head,far=partial?maze.cells[partial.id]:null;
    if(partial&&partial.id===path[path.length-2]){
      limit--;
      near=far;far=head;fraction=1-fraction;
    }
    const identity=path.length===1&&!partial?'':path.slice(0,limit).join(',');
    if(cached!==identity){
      fill.setAttribute('d',identity?path.slice(0,limit).map(i=>tile(maze.cells[i])).join(''):'');
      cached=identity;
    }
    let chunk='';
    if(far) {
      const dx=far.x-near.x,dy=far.y-near.y;
      const cut=(a,b)=>a+(b-a)*fraction;
      const corners=far.poly.map(([x,y],i,pts)=>{
        const pair=dx!==0?i^1:3-i;
        const outer=dx>0?(i===1||i===2):dx<0?(i===0||i===3):dy>0?i>=2:i<2;
        return outer?[cut(pts[pair][0],x),cut(pts[pair][1],y)]:[x,y];
      });
      chunk=tile({poly:corners});
    }
    piece.setAttribute('d',chunk);
    $('trail').setAttribute('stroke-width','.021');
    showPlayer();
    $('score').textContent=run.score===1000?'1,000':String(run.score);
  }
  function paint(){
    const color=palette[data.color][1];
    $('trail').setAttribute('fill',color);$('trail').setAttribute('stroke',color);
    document.querySelectorAll('.swatch').forEach((b,i)=>b.setAttribute('aria-pressed',data.color===i));
  }
  palette.forEach(([name,color],i)=>{
    const btn=document.createElement('button');
    btn.className='swatch';btn.title=name;btn.setAttribute('aria-label',name+' trail');
    btn.style.setProperty('--paint',color);btn.innerHTML='<svg><use href="#tick"/></svg>';
    btn.onclick=()=>{data.color=i;paint();wake();note([523,587,659,784,880][i]);save();};
    document.querySelector('.palette').append(btn);
  });
  function start(index,fresh=false) {
    stopInput();clearTimeout(winTimeout);stopConfetti();
    if(run)save();
    data.level=index;
    maze=Maze.create(index);
    run=new Maze.Run(maze,fresh?null:data.saved[index]);
    cached='';fill.setAttribute('d','');
    $('number').textContent=index+1;
    $('scoreBox').classList.remove('lost');
    $('walls').setAttribute('d',svgPath(maze.walls));
    $('goal').style.display='';
    field.classList.remove('done');
    $('live').textContent='Level '+(index+1)+'. '+maze.name+'. Guide the '+currentPet().name.toLowerCase()+' to the flag.';
    describePlayer();
    layout();render();save();
  }
  function change(previous,back){
    if(run.won){render();finish();return;}
    if(run.back!==back){
      const loss=Math.max(100,1000-10*back)-run.score;
      $('scoreBox').dataset.loss=loss?'−'+loss:'';
      $('scoreBox').classList.remove('lost');
      void $('scoreBox').offsetWidth;
      $('scoreBox').classList.add('lost');
      note(339,0,.12,.026);
      $('live').textContent=run.score+' points.';
    }else if(previous!==run.head.id && performance.now()-previousSound>80){
      note([523,587,659,784,880,1046][Math.floor((run.path.length-1)/2)%6],0,.115,.023);
      previousSound=performance.now();
    }
    render();
    if(!saveTimeout)saveTimeout=setTimeout(save,250);
  }
  function local(e,inv){
    const p=field.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    const q=p.matrixTransform(inv);
    return portrait?[q.y,q.x]:[q.x,q.y];
  }
  function stopInput() {
    if(grip){
      const {pointer,timer}=grip;
      grip=null;
      clearTimeout(timer);
      if(stick.hasPointerCapture(pointer))stick.releasePointerCapture(pointer);
      stick.classList.remove('held');
      stick.querySelector('.pushed')?.classList.remove('pushed');
      knob.style.transform='';
      save();
    }
    if(!drag)return;
    const {pointer}=drag;
    drag=null;
    if(field.hasPointerCapture(pointer))field.releasePointerCapture(pointer);
    field.classList.remove('dragging');field.style.cursor='';
    save();
  }
  field.addEventListener('pointerdown',e=>{
    if(drag||grip||run.won||!e.isPrimary||e.button!==0)return;
    e.preventDefault();
    const inv=field.getScreenCTM().inverse(), raw=local(e,inv), start=run.point;
    const delta=[raw[0]-start[0],raw[1]-start[1]];
    const touch=e.pointerType!=='mouse';
    const reach=touch?Math.max(.62,Math.min(.93,21/unit)):.57;
    const onArrow=run.path.length===1&&!run.partial&&Math.abs(raw[0]-maze.cells[0].lt+.4)<.44&&Math.abs(raw[1]-.5)<.46;
    if(!onArrow&&Math.hypot(...delta)>reach){
      field.classList.remove('hint');void field.getBoundingClientRect();field.classList.add('hint');
      $('live').textContent='Start dragging from the '+currentPet().name.toLowerCase()+'.';
      return;
    }
    wake();
    field.classList.remove('hint');
    field.setPointerCapture(e.pointerId);
    drag={pointer:e.pointerId,last:start,inv,from:raw,delta};
    field.classList.add('dragging');
    note(698,0,.09,.018);
  });
  function move(e){
    if(!drag||e.pointerId!==drag.pointer||run.won)return;
    const previous=run.head.id,back=run.back;
    const events=e.getCoalescedEvents?.();
    for(const sample of events?.length?events:[e]){
      const raw=local(sample,drag.inv);
      const distance=Math.hypot(raw[0]-drag.from[0],raw[1]-drag.from[1]);
      const damp=Math.max(0,1-distance/1.05);
      const next=[raw[0]-damp*drag.delta[0],raw[1]-damp*drag.delta[1]];
      run.line(drag.last,next);
      drag.last=next;
    }
    change(previous,back);
  }
  field.addEventListener('pointermove',move);
  field.addEventListener('pointerup',e=>{if(e.pointerId===drag?.pointer){move(e);stopInput();}});
  for(const type of ['pointercancel','lostpointercapture'])field.addEventListener(type,e=>{if(e.pointerId===drag?.pointer)stopInput();});
  field.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',stopInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopInput();save();}});
  window.addEventListener('pagehide',()=>{stopInput();save();});
  const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  function step(key){
    const previous=run.head.id,back=run.back;
    const [x,y]=keys[key];
    if(!run.direction(portrait?y:x,portrait?x:y))return false;
    change(previous,back);
    return true;
  }
  function advanceStick(initial=false){
    if(!grip?.key||run.won)return;
    if(!step(grip.key)||!grip)return;
    const delay=initial?330:run.head.links.length>2?260:170;
    grip.timer=setTimeout(advanceStick,delay);
  }
  function steer(e){
    if(grip?.pointer!==e.pointerId)return;
    const {x,y,size,key}=grip;
    const dx=e.clientX-x,dy=e.clientY-y,dist=Math.hypot(dx,dy);
    const scale=Math.min(1,size*.245/Math.max(1,dist));
    knob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';
    let next=null;
    if(dist>size*(key ? .075 : .115)){
      const horizontal=dx>0?'ArrowRight':'ArrowLeft',vertical=dy>0?'ArrowDown':'ArrowUp';
      const ax=Math.abs(dx),ay=Math.abs(dy);
      // Keep a steady direction around diagonals while the thumb turns.
      if(key===horizontal&&ax*1.22>=ay)next=horizontal;
      else if(key===vertical&&ay*1.22>=ax)next=vertical;
      else next=ax>ay?horizontal:vertical;
    }
    if(key===next)return;
    clearTimeout(grip.timer);
    grip.key=next;
    stick.querySelector('.pushed')?.classList.remove('pushed');
    if(next){
      stick.querySelector('[data-dir="'+next+'"]').classList.add('pushed');
      advanceStick(true);
    }
  }
  stick.addEventListener('pointerdown',e=>{
    if(grip||drag||run.won||!e.isPrimary||e.button!==0)return;
    e.preventDefault();wake();
    const box=stick.getBoundingClientRect();
    const cx=box.left+box.width/2,cy=box.top+box.height/2;
    const centered=Math.hypot(e.clientX-cx,e.clientY-cy)<box.width*.235;
    grip={pointer:e.pointerId,x:centered?e.clientX:cx,y:centered?e.clientY:cy,size:box.width,key:null};
    stick.setPointerCapture(e.pointerId);
    stick.classList.add('held');
    steer(e);
  });
  stick.addEventListener('pointermove',steer);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    stick.addEventListener(type,e=>{if(e.pointerId===grip?.pointer)stopInput();});
  }
  stick.addEventListener('contextmenu',e=>e.preventDefault());
  stick.addEventListener('click',e=>{
    if(e.detail===0&&!grip&&!drag&&!run.won&&e.target.dataset.dir){
      wake();step(e.target.dataset.dir);
    }
  });
  function setImmersive(expanded){
    stopInput();
    document.body.classList.toggle('immersive',expanded);
    layout();
    $(expanded?'restore':'expand').focus({preventScroll:true});
  }
  $('expand').onclick=()=>setImmersive(true);
  $('restore').onclick=()=>setImmersive(false);
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'&&document.body.classList.contains('immersive')){
      e.preventDefault();setImmersive(false);return;
    }
    if(grip||drag||run.won||!Object.hasOwn(keys,e.key))return;
    e.preventDefault();wake();step(e.key);
  });
  $('reset').onclick=()=>{
    wake();note(620);note(420,.08);
    start(data.level,true);
    field.classList.remove('hint');void field.getBoundingClientRect();field.classList.add('hint');
  };
  function dialog(id){
    stopInput();
    document.querySelector('dialog[open]')?.close();
    $(id).showModal();
  }
  $('help').onclick=()=>dialog('instructions');
  document.querySelectorAll('.close,.closeAction').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  for(const panel of [$('instructions'),$('picker'),zoo])panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
  });
  function levels(){
    if(run.won&&!$('victory').open)return;
    if(run.won){$('victory').close();start(data.level,true);}
    save();
    const done=Object.values(data.best);
    $('progress').textContent=done.length+' of 50 complete  ·  '+done.reduce((a,b)=>a+b,0).toLocaleString('en-US')+' points';
    const list=$('choices');list.replaceChildren();
    for(let i=0;i<50;i++){
      const b=document.createElement('button'),spec=Maze.specification(i);
      b.className='levelButton'+(data.best[i]?' solved':'')+(data.saved[i]?' started':'');
      if(i===data.level)b.setAttribute('aria-current','true');
      b.setAttribute('aria-label','Level '+(i+1)+', '+spec.name+(data.best[i]?', best '+data.best[i]:'')+(data.saved[i]?', in progress':''));
      b.innerHTML='<svg viewBox="0 0 '+spec.w+' '+spec.h+'"><path d="'+svgPath(Maze.grid(spec).outline)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><span>'+(i+1)+'</span>'+(data.best[i]?'<small>'+data.best[i]+' pts</small>':'');
      b.onclick=()=>{$('picker').close();wake();note(620);start(i);};
      list.append(b);
    }
    dialog('picker');
    const here=list.children[data.level];
    list.scrollTop=Math.max(0,here.offsetTop-list.offsetTop-list.clientHeight*.4);
  }
  $('levels').onclick=levels;
  $('allLevels').onclick=levels;
  function stopConfetti(){
    cancelAnimationFrame(canvasFrame);
    const canvas=$('confetti');
    canvas.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height);
  }
  function celebrate(){
    if(lowMotion.matches)return;
    const canvas=$('confetti'),ctx=canvas.getContext('2d');
    const w=canvas.width=innerWidth,h=canvas.height=innerHeight;
    const pieces=Array.from({length:140},(_,i)=>{
      const side=i%2;
      return {x:side*w,y:h*(.42+Math.random()*.35),vx:(side?-1:1)*w*(.09+Math.random()*.62),vy:-h*(.48+Math.random()*.94),spin:Math.random()*9+3,size:Math.random()*8+5,color:['#ff6699','#ffda38','#18ce9b','#27c3ff','#8551ed','#fff'][i%6]};
    });
    const begin=performance.now();
    function frame(time){
      const t=(time-begin)*.001;
      ctx.clearRect(0,0,w,h);
      if(t>2.7)return;
      for(const p of pieces){
        ctx.save();ctx.translate(p.x+t*p.vx,p.y+t*p.vy+h*.73*t*t);ctx.rotate(t*p.spin);
        ctx.fillStyle=p.color;ctx.fillRect(-p.size/2,-p.size/2,p.size*Math.cos(t*p.spin),p.size*1.45);ctx.restore();
      }
      canvasFrame=requestAnimationFrame(frame);
    }
    canvasFrame=requestAnimationFrame(frame);
  }
  function finish(){
    stopInput();save();
    field.classList.add('done');$('goal').style.display='none';
    const previous=data.best[data.level]||0;
    data.best[data.level]=Math.max(run.score,previous);save();
    const all=Object.keys(data.best).length===50;
    $('winTitle').textContent=all&&!previous?'All 50 complete!':run.back===0?'Perfect!':run.score>previous&&previous?'New best!':'You did it!';
    $('result').textContent='Level '+(data.level+1)+'  ·  '+(run.back===0?'No steps back!':run.back+' step'+(run.back===1?'':'s')+' back');
    document.querySelector('.wonScore').textContent=run.score.toLocaleString('en-US')+' points';
    $('best').textContent='Your best: '+data.best[data.level].toLocaleString('en-US');
    const count=run.score===1000?3:run.score>=800?2:1;
    document.querySelectorAll('.awards svg').forEach((el,i)=>el.classList.toggle('empty',i>=count));
    $('next').textContent=data.level===49?'Play level 1':'Next level';
    [523,659,784,1047,1319,1568].forEach((f,i)=>note(f,i*.09,.4,.062));
    celebrate();
    winTimeout=setTimeout(()=>dialog('victory'),lowMotion.matches?10:560);
  }
  $('replay').onclick=()=>{$('victory').close();start(data.level,true);};
  $('next').onclick=()=>{$('victory').close();wake();note(880);start((data.level+1)%50);};
  $('victory').addEventListener('cancel',e=>{e.preventDefault();$('replay').click();});
  prepareAnimals();paint();soundIcon();start(data.level);
  let lastBounds;
  new ResizeObserver(()=>{
    const bounds=[innerWidth,innerHeight,$('game').clientHeight].join('/');
    if(bounds===lastBounds)return;
    lastBounds=bounds;stopInput();layout();
  }).observe($('game'));
})();
