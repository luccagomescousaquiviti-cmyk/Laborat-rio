// Motor: tela, desenho, mãos (câmera ou toque)
const c=document.getElementById('c'),x=c.getContext('2d'),video=document.getElementById('v');
let W=0,H=0,U=1,hands=[],now=0,msg='',msgT=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
const dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
const hsl=()=>'hsl('+Math.floor(rnd(0,360))+',85%,60%)';
function say(t,s=4){msg=t;msgT=now+s*1000}
function circle(px,py,r,color){x.fillStyle=color;x.beginPath();x.arc(px,py,Math.max(r,0),0,7);x.fill()}
function rect(px,py,w,h,color){x.fillStyle=color;x.fillRect(px,py,w,h)}
function text(t,px,py,s,color='#fff'){x.fillStyle=color;x.font='bold '+s+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,px,py)}
function load(k){try{return +localStorage.getItem(k)||0}catch(e){return 0}}
function save(k,v){try{localStorage.setItem(k,v)}catch(e){}}

let parts=[];
function burst(px,py,color,n){for(let i=0;i<n&&parts.length<500;i++){const a=rnd(0,7),s=rnd(0,U*.18);
  parts.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s-U*.06,life:1,color})}}

// Cada mão: x,y (ponta do indicador), px,py (antes), gx,gy (pinça), cx,cy (palma), pinch, fist, open
const state={};
function hand(id,data){
  let h=state[id];
  if(!h)h=state[id]={id,px:data.x,py:data.y,fresh:true};
  Object.assign(h,data);
  return h;
}
const touches={};
function touch(e,isDown){
  const h=hand('t'+e.pointerId,{x:e.clientX,y:e.clientY,gx:e.clientX,gy:e.clientY,cx:e.clientX,cy:e.clientY,pinch:isDown,fist:false,open:false,pts:null});
  touches[h.id]=h;
}
c.addEventListener('pointerdown',e=>touch(e,true));
c.addEventListener('pointermove',e=>{if(touches['t'+e.pointerId])touch(e,true)});
for(const n of['pointerup','pointercancel'])c.addEventListener(n,e=>{const id='t'+e.pointerId;if(touches[id])touches[id].gone=true});

let tracker,lastVideo=-1,camHands=[];
function cover(){const s=Math.max(W/video.videoWidth,H/video.videoHeight),w=video.videoWidth*s,h=video.videoHeight*s;return{w,h,l:(W-w)/2,t:(H-h)/2}}
function track(){
  if(!tracker||video.readyState<2||video.currentTime===lastVideo)return;
  lastVideo=video.currentTime;
  const r=tracker.detectForVideo(video,performance.now()),v=cover(),seen={};
  camHands=r.landmarks.map((lm,i)=>{
    let id=r.handedness[i][0].categoryName;if(seen[id])id+='2';seen[id]=1;
    const pts=lm.map(q=>({x:W-(v.l+q.x*v.w),y:v.t+q.y*v.h}));
    const d=(a,b)=>dist(pts[a].x,pts[a].y,pts[b].x,pts[b].y);
    const size=d(0,9)||1,old=state[id],ratio=d(4,8)/size;
    const curled=[8,12,16,20].filter(t=>d(0,t)<d(0,t-2)*1.05).length;
    const fist=curled>=4;
    return hand(id,{pts,x:pts[8].x,y:pts[8].y,gx:(pts[4].x+pts[8].x)/2,gy:(pts[4].y+pts[8].y)/2,
      cx:pts[9].x,cy:pts[9].y,fist,open:curled===0&&ratio>.6,pinch:!fist&&(old&&old.pinch?ratio<.5:ratio<.3)});
  });
  for(const id in state)if(id[0]!=='t'&&!seen[id])delete state[id];
}
const BONES=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
function drawHands(){
  for(const h of hands){
    if(!h.pts){circle(h.x,h.y,U*.25,'#7fe7ff66');continue}
    x.strokeStyle=h.pinch?'#ffe066':'#7fe7ff';x.lineWidth=U*.12;x.lineCap=x.lineJoin='round';
    for(const f of BONES){x.beginPath();f.forEach((i,n)=>x[n?'lineTo':'moveTo'](h.pts[i].x,h.pts[i].y));x.stroke()}
    for(const q of h.pts)circle(q.x,q.y,U*.09,'#fff');
    circle(h.x,h.y,U*.18,'#ffe066');
  }
}
