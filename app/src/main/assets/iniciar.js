// Menu, laço principal e câmera
let current=null,dwell=0,dwellOn=null;
function resize(){
  if(c.width===innerWidth&&c.height===innerHeight)return;
  W=c.width=innerWidth;H=c.height=innerHeight;U=Math.min(H/10,W/16);
  if(current)open_(current);
}
function open_(g){current=g;parts=[];msg='';dwell=0;dwellOn=null;for(const h of hands){h.item=null;h.was=true}g.start();say(g.help,6)}
function back(){if(!current)return false;current=null;dwell=0;dwellOn=null;parts=[];msg='';return true}
function card(i){const w=W/4,h=(H-U*1.6)/3;return{x:(i%4)*w+6,y:U*1.6+Math.floor(i/4)*h+4,w:w-12,h:h-8}}
// parar a mão (ou tocar) em cima de um botão escolhe
function hover(){
  let on=null,tap=false;
  for(const h of hands){
    let t=null;
    if(!current)GAMES.forEach((g,i)=>{const r=card(i);if(h.x>r.x&&h.x<r.x+r.w&&h.y>r.y&&h.y<r.y+r.h)t=g});
    else if(dist(h.x,h.y,U,U)<U*.9)t='back';
    if(t){on=t;if(h.pinch&&!h.was&&!h.fresh||h.id[0]==='t'&&h.pinch&&h.fresh)tap=true;break}
  }
  dwell=on&&on===dwellOn?dwell+1:0;dwellOn=on;
  if(on&&(tap||dwell>80)){if(on==='back')back();else open_(on)}
}
function step(){
  hands=Object.values(state);
  hover();
  if(current)current.step();
  for(const h of hands){h.was=h.pinch;h.px=h.x;h.py=h.y;h.fresh=false}
  for(const id in touches)if(touches[id].gone){touches[id].pinch=false;if(touches[id].left){delete state[id];delete touches[id]}else touches[id].left=true}
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=U*.004;p.life-=.02}
  parts=parts.filter(p=>p.life>0);
}
function draw(){
  rect(0,0,W,H,'#0d1320');
  if(video.videoWidth){const v=cover();x.save();x.translate(W,0);x.scale(-1,1);x.globalAlpha=.35;x.drawImage(video,v.l,v.t,v.w,v.h);x.restore()}
  if(current){
    current.draw();
    circle(U,U,U*.7,'#ffffff33');text('⬅',U,U,U*.7);
  }else{
    text('ESCOLHA UM JOGO',W/2,U*.8,U*.7,'#ffe9a8');
    GAMES.forEach((g,i)=>{const r=card(i);x.globalAlpha=dwellOn===g?1:.82;rect(r.x,r.y,r.w,r.h,g.color);x.globalAlpha=1;
      text(g.icon,r.x+r.w/2,r.y+r.h*.38,r.h*.4);text(g.name,r.x+r.w/2,r.y+r.h*.78,Math.min(r.h*.18,r.w*.11))});
  }
  for(const p of parts){x.globalAlpha=Math.max(p.life,0);circle(p.x,p.y,U*.1,p.color)}
  x.globalAlpha=1;
  drawHands();
  if(dwell>5){const h=hands[0];if(h){x.strokeStyle='#ffe066';x.lineWidth=U*.15;x.beginPath();x.arc(h.x,h.y,U*.5,0,dwell/80*6.28);x.stroke()}}
  if(now<msgT)text(msg,W/2,current?U*1.5:H-U*.4,Math.min(U*.42,W/40),'#ffe9a8');
}
let last=0,acc=0;
function loop(t){
  now=t;resize();
  try{track()}catch(e){tracker=null;say('O rastreador parou. Dá pra jogar no toque.',8)}
  acc+=Math.min(t-last,100);last=t;
  while(acc>=16){step();acc-=16}
  draw();requestAnimationFrame(loop);
}
async function start(){
  try{
    video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480},audio:false});
    await video.play();
    say('Carregando o rastreador de mãos...',60);
    const m=await import('./mp/vision_bundle.mjs');
    const files=await m.FilesetResolver.forVisionTasks('https://app.local/mp/wasm');
    const opt=d=>({baseOptions:{modelAssetPath:'https://app.local/mp/hand_landmarker.task',delegate:d},runningMode:'VIDEO',numHands:2});
    try{tracker=await m.HandLandmarker.createFromOptions(files,opt('GPU'))}
    catch(e){tracker=await m.HandLandmarker.createFromOptions(files,opt('CPU'))}
    say('Pare o dedo em cima de um jogo para escolher.',8);
  }catch(e){say('Sem câmera. Dá pra jogar no toque!',8)}
}
resize();start();requestAnimationFrame(loop);
