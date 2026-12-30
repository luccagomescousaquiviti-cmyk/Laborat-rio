// Cada jogo: start() prepara, step() roda 60x por segundo, draw() desenha.
const GAMES=[];
function game(g){GAMES.push(g)}
// marca pontos com tempo limitado e guarda o recorde
function timed(key,secs){return{key,t:secs*60,score:0,best:load(key),
  tick(){if(this.t>0&&--this.t===0){if(this.score>this.best){this.best=this.score;save(this.key,this.score)}}return this.t>0},
  hud(){text('Pontos: '+this.score+'   Recorde: '+this.best,W/2,U*.7,U*.5);
    if(this.t>0)text(Math.ceil(this.t/60)+'s',W-U,U*.7,U*.55,'#ffe9a8');
    else{text('FIM! '+this.score+' pontos',W/2,H*.45,U);text('Volte ao menu para jogar de novo',W/2,H*.6,U*.45)}}}}
// quem está pinçando pega o objeto mais perto e arrasta
function grab(list,onDrop){
  for(const h of hands){
    if(h.pinch&&!h.was&&!h.item){for(let i=list.length-1;i>=0;i--){const b=list[i];
      if(!b.held&&Math.abs(h.gx-b.x)<b.w/2+U*.4&&Math.abs(h.gy-b.y)<b.h/2+U*.4){b.held=h;h.item=b;break}}}
  }
  for(const b of list){const h=b.held;if(!h)continue;
    if(h.pinch&&!h.gone&&state[h.id]===h){b.vx=(b.vx||0)*.5+(h.gx-b.x)*.5;b.vy=(b.vy||0)*.5+(h.gy-b.y)*.5;b.x=h.gx;b.y=h.gy}
    else{b.held=null;h.item=null;if(onDrop)onDrop(b)}}
}

/* 1. Laboratório */
game({name:'Laboratório',icon:'🧪',color:'#4fd1c5',help:'Pince para pegar. Leve 2 frascos ao caldeirão!',
  start(){this.b=[];this.mix=[];this.low=false;const C=['#ff4d5e','#3d8bff','#ffd23d'];
    for(let i=0;i<3;i++){this.add('box',W*.1+i*U*1.6,H-U,U*1.3,'#c98b4a');
      const f=this.add('flask',W*.65+i*U*1.5,H-U,U,C[i]);f.h=U*1.6;f.home=f.x}
    this.add('ball',W*.5,H*.4,U,'#6fe08a')},
  add(type,px,py,s,color){const b={type,x:px,y:py,w:s,h:s,color,vx:0,vy:0};this.b.push(b);return b},
  buttons(){return[['BOLA','#ff5d73',W*.25],['CAIXA','#ffa53d',W*.4],['GRAVIDADE','#7b6cff',W*.6],['LIMPAR','#2bb3a3',W*.75]]},
  step(){
    for(const h of hands)if(h.pinch&&!h.was)for(const[t,,bx]of this.buttons())if(dist(h.gx,h.gy,bx,U*2.2)<U*.8){
      if(t==='BOLA'&&this.b.length<30)this.add('ball',rnd(W*.3,W*.7),U*3,U,hsl());
      if(t==='CAIXA'&&this.b.length<30)this.add('box',rnd(W*.3,W*.7),U*3,rnd(.9,1.6)*U,'#c98b4a');
      if(t==='GRAVIDADE'){this.low=!this.low;say(this.low?'Gravidade da Lua!':'Gravidade normal')}
      if(t==='LIMPAR')this.start()}
    const k={x:W*.47,y:H-U*1.1};
    grab(this.b,f=>{if(f.type!=='flask'||dist(f.x,f.y,k.x,k.y)>U*2)return;
      this.mix.push(f.color);burst(k.x,k.y-U,f.color,25);f.x=f.home;f.y=H-U*3;f.vx=f.vy=0;
      if(this.mix.length<2)return say('Falta mais um!');
      const m=[...new Set(this.mix)].sort().join();this.mix=[];
      if(m==='#3d8bff,#ff4d5e'){say('ROXO: chuva de bolhas!');for(let i=0;i<8;i++)this.add('ball',k.x+(i-4)*U*.3,U*3,U*.6,'#b66bff')}
      else if(m==='#ff4d5e,#ffd23d'){say('LARANJA: EXPLOSÃO!');burst(k.x,k.y-U,'#ff8a1e',150);for(const b of this.b){b.vy=-rnd(.2,.4)*U;b.vx=rnd(-.25,.25)*U}}
      else if(m==='#3d8bff,#ffd23d'){say('VERDE: gosma gigante!');this.add('ball',k.x,U*3,U*2.5,'#5cff6a')}
      else say('Mesma cor, nada aconteceu!')});
    const g=U*(this.low?.0025:.014),L=this.b;
    for(const b of L){if(b.held)continue;b.vy+=g;b.x+=b.vx;b.y+=b.vy;const e=b.type==='ball'?.78:.2;
      if(b.y+b.h/2>H){b.y=H-b.h/2;b.vy=b.vy>g*3?-b.vy*e:0;b.vx*=b.type==='ball'?.98:.8}
      if(b.y-b.h/2<0){b.y=b.h/2;b.vy=Math.abs(b.vy)*.4}
      if(b.x<b.w/2){b.x=b.w/2;b.vx=Math.abs(b.vx)*e}
      if(b.x>W-b.w/2){b.x=W-b.w/2;b.vx=-Math.abs(b.vx)*e}}
    for(let n=0;n<3;n++)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],
      ox=(a.w+b.w)/2-Math.abs(a.x-b.x),oy=(a.h+b.h)/2-Math.abs(a.y-b.y);if(ox<=0||oy<=0)continue;
      if(ox<oy){const s=(a.x<b.x?1:-1)*ox/2;if(!a.held)a.x-=s;if(!b.held)b.x+=s}
      else{const top=a.y<b.y?a:b,low=top===a?b:a;if(!top.held){top.y-=oy;if(top.vy>0)top.vy=Math.min(low.vy,0)}else low.y+=oy}}
  },
  draw(){
    circle(W*.47,H-U*1.1,U*1.1,'#2b3447');text('MISTURA',W*.47,H-U,U*.35);
    if(this.mix.length)circle(W*.47,H-U*1.9,U*.4,this.mix[0]);
    for(const[t,col,bx]of this.buttons()){circle(bx,U*2.2,U*.7,col);text(t,bx,U*3.15,U*.3)}
    for(const b of this.b){
      if(b.type==='box'){rect(b.x-b.w/2,b.y-b.h/2,b.w,b.h,b.color);rect(b.x-b.w*.35,b.y-b.h*.08,b.w*.7,b.h*.16,'#6b4220')}
      else if(b.type==='flask'){rect(b.x-b.w*.18,b.y-b.h/2,b.w*.36,b.h*.5,'#ffffff55');circle(b.x,b.y+b.h*.15,b.w/2,'#ffffff44');circle(b.x,b.y+b.h*.17,b.w*.4,b.color)}
      else circle(b.x,b.y,b.w/2,b.color)}
  }});

/* 2. Cortar frutas */
game({name:'Cortar Frutas',icon:'🍉',color:'#ff5d73',help:'Passe o dedo rápido nas frutas. Fuja das bombas!',
  start(){this.f=[];this.s=timed('frutas',45);this.wait=0},
  step(){
    if(!this.s.tick())return;
    if(--this.wait<=0){this.wait=rnd(25,60);const bomb=Math.random()<.18,px=rnd(W*.15,W*.85);
      this.f.push({x:px,y:H+U,vx:(W/2-px)/120+rnd(-2,2),vy:-Math.sqrt(2*U*.012*H*rnd(.65,.85)),bomb,
        e:bomb?'💣':['🍉','🍎','🍊','🍌','🍓','🍍'][Math.floor(rnd(0,6))]})}
    for(const f of this.f){f.vy+=U*.012;f.x+=f.vx;f.y+=f.vy;
      for(const h of hands){const dx=h.x-h.px,dy=h.y-h.py,len=dx*dx+dy*dy;if(h.fresh||len<(U*.15)**2)continue;
        const t=Math.max(0,Math.min(1,((f.x-h.px)*dx+(f.y-h.py)*dy)/len));
        if(!f.cut&&dist(f.x,f.y,h.px+dx*t,h.py+dy*t)<U*.8){f.cut=true;
          if(f.bomb){this.s.score=Math.max(0,this.s.score-5);burst(f.x,f.y,'#888',60);say('BOOM! -5',1)}
          else{this.s.score++;burst(f.x,f.y,'#ff5d73',25)}}}}
    this.f=this.f.filter(f=>!f.cut&&(f.y<H+U*2||f.vy<0));
  },
  draw(){for(const f of this.f)text(f.e,f.x,f.y,U*1.3);this.s.hud()}});

/* 3. Pintar no ar */
game({name:'Pintar no Ar',icon:'🎨',color:'#7b6cff',help:'Junte polegar e indicador para pintar.',
  colors:['#ff4d5e','#ff9f1c','#ffe14d','#4ee06a','#3d8bff','#b66bff','#ffffff'],
  start(){this.art=document.createElement('canvas');this.art.width=W;this.art.height=H;this.col='#ff4d5e';this.size=1},
  step(){
    const a=this.art.getContext('2d'),n=this.colors.length;
    for(const h of hands){
      const i=Math.floor(h.gx/(W/(n+2)));
      if(h.gy>H-U*1.4){if(h.pinch&&!h.was){if(i<n)this.col=this.colors[i];else if(i===n)this.size=this.size%3+1;else a.clearRect(0,0,W,H)}h.lx=null;continue}
      if(h.pinch){if(h.lx!=null){a.strokeStyle=this.col;a.lineWidth=U*.12*this.size*this.size;a.lineCap='round';a.beginPath();a.moveTo(h.lx,h.ly);a.lineTo(h.gx,h.gy);a.stroke()}h.lx=h.gx;h.ly=h.gy}
      else h.lx=null}
  },
  draw(){x.drawImage(this.art,0,0);const w=W/(this.colors.length+2);
    this.colors.forEach((col,i)=>circle(w*(i+.5),H-U*.7,U*(col===this.col?.6:.45),col));
    text('●'.repeat(this.size),w*(this.colors.length+.5),H-U*.7,U*.35);text('LIMPAR',w*(this.colors.length+1.5),H-U*.7,U*.35)}});

/* 4. Poderes */
game({name:'Poderes',icon:'🔥',color:'#ff8a1e',help:'Punho: fogo. Mão aberta: empurra. Duas pinças juntas: energia!',
  start(){this.o=[];this.charge=0;this.score=0;for(let i=0;i<7;i++)this.spawn()},
  spawn(){this.o.push({x:rnd(U,W-U),y:rnd(U*2,H-U),vx:rnd(-2,2),vy:rnd(-2,2)})},
  step(){
    for(const h of hands){
      if(h.fist||(!h.pts&&h.pinch)){burst(h.cx,h.cy-U*.5,Math.random()<.5?'#ff8a1e':'#ffd23d',4);
        for(const o of this.o)if(dist(o.x,o.y,h.cx,h.cy)<U*1.5)o.dead=true}
      if(h.open)for(const o of this.o){const d=dist(o.x,o.y,h.cx,h.cy);if(d<U*4&&d>1){o.vx+=(o.x-h.cx)/d*.8;o.vy+=(o.y-h.cy)/d*.8}}
    }
    const p=hands.filter(h=>h.pinch);
    if(p.length>1&&dist(p[0].gx,p[0].gy,p[1].gx,p[1].gy)<U*5){this.charge=Math.min(100,this.charge+1.5);this.at={x:(p[0].gx+p[1].gx)/2,y:(p[0].gy+p[1].gy)/2}}
    else{if(this.charge>40){const r=this.charge*U*.06;burst(this.at.x,this.at.y,'#7fe7ff',200);for(const o of this.o)if(dist(o.x,o.y,this.at.x,this.at.y)<r)o.dead=true}this.charge=0}
    for(const o of this.o){o.x+=o.vx;o.y+=o.vy;o.vx*=.99;o.vy*=.99;if(o.x<U*.5||o.x>W-U*.5){o.vx*=-1;o.x=Math.max(U*.5,Math.min(W-U*.5,o.x))}
      if(o.y<U*.5||o.y>H-U*.5){o.vy*=-1;o.y=Math.max(U*.5,Math.min(H-U*.5,o.y))}
      if(o.dead){this.score++;burst(o.x,o.y,'#b66bff',20)}}
    const n=this.o.length;this.o=this.o.filter(o=>!o.dead);for(let i=this.o.length;i<n;i++)this.spawn();
  },
  draw(){for(const o of this.o)text('👾',o.x,o.y,U);if(this.charge){circle(this.at.x,this.at.y,this.charge*U*.015,'#7fe7ffaa');circle(this.at.x,this.at.y,this.charge*U*.007,'#fff')}
    text('Monstros: '+this.score,W/2,U*.7,U*.5)}});

/* 5. Estourar bolhas */
game({name:'Bolhas',icon:'🫧',color:'#3d8bff',help:'Encoste o dedo para estourar.',
  start(){this.b=[];this.s=timed('bolhas',40)},
  step(){if(!this.s.tick())return;
    if(this.b.length<9&&Math.random()<.06)this.b.push({x:rnd(U,W-U),y:H+U,r:rnd(.4,.9)*U,v:rnd(.02,.05)*U,c:hsl()});
    for(const b of this.b){b.y-=b.v;for(const h of hands)if(!b.pop&&dist(h.x,h.y,b.x,b.y)<b.r){b.pop=true;this.s.score++;burst(b.x,b.y,b.c,15)}}
    this.b=this.b.filter(b=>!b.pop&&b.y>-U)},
  draw(){for(const b of this.b){x.globalAlpha=.7;circle(b.x,b.y,b.r,b.c);x.globalAlpha=1;circle(b.x-b.r*.35,b.y-b.r*.35,b.r*.2,'#fff')}this.s.hud()}});

/* 6. Goleiro */
game({name:'Goleiro',icon:'🧤',color:'#2fbf71',help:'Defenda as bolas com a mão antes que cresçam demais.',
  start(){this.b=null;this.score=0;this.lives=5},
  step(){if(this.lives<=0)return;
    if(!this.b)this.b={x:rnd(W*.15,W*.85),y:rnd(H*.25,H*.85),t:0,v:1/Math.max(55,130-this.score*4)};
    const b=this.b;b.t+=b.v;
    if(b.t>.5&&hands.some(h=>dist(h.cx,h.cy,b.x,b.y)<U*1.5)){this.score++;burst(b.x,b.y,'#4ee06a',40);this.b=null}
    else if(b.t>=1){this.lives--;say('GOL!',1);this.b=null;if(!this.lives&&this.score>load('goleiro'))save('goleiro',this.score)}},
  draw(){x.strokeStyle='#fff';x.lineWidth=U*.2;x.strokeRect(W*.08,H*.15,W*.84,H*.85);
    if(this.b){x.globalAlpha=.4+this.b.t*.6;text('⚽',this.b.x,this.b.y,U*(.4+this.b.t*2));x.globalAlpha=1}
    text('Defesas: '+this.score+'   Recorde: '+load('goleiro')+'   '+'❤'.repeat(Math.max(0,this.lives)),W/2,U*.7,U*.5);
    if(this.lives<=0)text('FIM DE JOGO',W/2,H/2,U)}});

/* 7. Toupeira */
game({name:'Toupeira',icon:'🐹',color:'#b8763a',help:'Pince em cima da toupeira.',
  start(){this.s=timed('toupeira',40);this.up=0;this.wait=0},
  hole(i){return{x:W*(.25+(i%3)*.25),y:H*(.35+Math.floor(i/3)*.25)}},
  step(){if(!this.s.tick())return;
    if(--this.wait<=0){let n;do n=Math.floor(rnd(0,9));while(n===this.up);this.up=n;this.wait=rnd(45,80)}
    const p=this.hole(this.up);
    for(const h of hands)if(h.pinch&&!h.was&&dist(h.gx,h.gy,p.x,p.y)<U*1.1&&this.wait>0){this.s.score++;burst(p.x,p.y,'#ffd23d',25);this.wait=0}},
  draw(){for(let i=0;i<9;i++){const p=this.hole(i);circle(p.x,p.y,U*.9,'#3a2a1c');if(i===this.up&&this.s.t>0)text('🐹',p.x,p.y,U*1.2)}this.s.hud()}});

/* 8. Pong */
game({name:'Pong',icon:'🏓',color:'#8a93a8',help:'Sua mão move a raquete da esquerda.',
  start(){this.me=H/2;this.cpu=H/2;this.a=0;this.z=0;this.serve(1)},
  serve(d){this.b={x:W/2,y:H/2,vx:d*W/150,vy:rnd(-.06,.06)*U}},
  step(){const b=this.b,half=U*1.3;if(hands[0])this.me+=(hands[0].cy-this.me)*.4;
    this.cpu+=Math.max(-U*.09,Math.min(U*.09,b.y-this.cpu));b.x+=b.vx;b.y+=b.vy;
    if(b.y<U*.3||b.y>H-U*.3){b.vy*=-1;b.y=Math.max(U*.3,Math.min(H-U*.3,b.y))}
    for(const[px,py,dir]of[[U,this.me,1],[W-U,this.cpu,-1]])if(b.vx*dir<0&&Math.abs(b.x-px)<Math.abs(b.vx)+U*.3&&Math.abs(b.y-py)<half+U*.3){b.vx*=-1.05;b.vy=(b.y-py)*.12}
    b.vx=Math.max(-W/60,Math.min(W/60,b.vx));
    if(b.x<0){this.z++;this.serve(1)}if(b.x>W){this.a++;this.serve(-1)}},
  draw(){rect(U*.8,this.me-U*1.3,U*.4,U*2.6,'#7fe7ff');rect(W-U*1.2,this.cpu-U*1.3,U*.4,U*2.6,'#ff5d73');
    circle(this.b.x,this.b.y,U*.3,'#fff');text(this.a+'  x  '+this.z,W/2,U,U*.8)}});

/* 9. Piano */
game({name:'Piano no Ar',icon:'🎹',color:'#d65db1',help:'Abaixe os dedos nas teclas.',
  notes:['Dó','Ré','Mi','Fá','Sol','Lá','Si','Dó'],freq:[262,294,330,349,392,440,494,523],
  start(){this.on={};this.lit=[]},
  play(i){try{const A=this.audio||(this.audio=new AudioContext());A.resume();const o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.value=this.freq[i];
    g.gain.setValueAtTime(.3,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+.8);o.connect(g);g.connect(A.destination);o.start();o.stop(A.currentTime+.8)}catch(e){}this.lit[i]=12},
  step(){const seen={};
    for(const h of hands){(h.pts?[4,8,12,16,20].map(i=>h.pts[i]):[h]).forEach((q,n)=>{if(q.y<H*.6)return;const i=Math.max(0,Math.min(7,Math.floor(q.x/(W/8)))),id=h.id+n+'-'+i;seen[id]=1;if(!this.on[id])this.play(i)})}
    this.on=seen;this.lit=this.lit.map(v=>v-1)},
  draw(){const w=W/8;for(let i=0;i<8;i++){rect(i*w+3,H*.6,w-6,H*.4,this.lit[i]>0?'#ffe066':'#f4f4f4');text(this.notes[i],i*w+w/2,H-U*.6,U*.45,'#222')}}});

/* 10. Desviar */
game({name:'Desviar',icon:'☄️',color:'#e2554a',help:'Mova a nave com a mão e fuja das pedras.',
  start(){this.p={x:W/2,y:H*.75};this.r=[];this.t=0;this.dead=false},
  step(){if(this.dead)return;this.t++;const h=hands[0];if(h){this.p.x+=(h.cx-this.p.x)*.3;this.p.y+=(h.cy-this.p.y)*.3}
    else return void this.t--;
    if(Math.random()<.025+this.t/60000)this.r.push({x:rnd(0,W),y:-U,v:rnd(.05,.09)*U+this.t/900,r:rnd(.35,.8)*U});
    for(const r of this.r){r.y+=r.v;if(dist(r.x,r.y,this.p.x,this.p.y)<r.r+U*.3){this.dead=true;burst(this.p.x,this.p.y,'#ff8a1e',100);if(this.t/60>load('desviar'))save('desviar',Math.floor(this.t/60))}}
    this.r=this.r.filter(r=>r.y<H+U)},
  draw(){for(const r of this.r){circle(r.x,r.y,r.r,'#8a6d5a');circle(r.x-r.r*.3,r.y-r.r*.2,r.r*.25,'#6b5244')}if(!this.dead)text('🚀',this.p.x,this.p.y,U);
    text('Tempo: '+Math.floor(this.t/60)+'s   Recorde: '+load('desviar')+'s',W/2,U*.7,U*.5);if(this.dead)text('BATEU!',W/2,H/2,U)}});

/* 11. Basquete */
game({name:'Basquete',icon:'🏀',color:'#f08a24',help:'Pince a bola, mova e solte para arremessar.',
  start(){this.s=timed('basquete',60);this.reset()},
  reset(){this.b=[{x:W*.18,y:H*.7,w:U*1.3,h:U*1.3,vx:0,vy:0,flying:false,done:false}]},
  step(){if(!this.s.tick())return;const b=this.b[0],hx=W*.8,hy=H*.42;
    if(!b.flying)grab(this.b,o=>{o.flying=true;o.vx=Math.max(-U*.5,Math.min(U*.5,o.vx*1.3));o.vy=Math.max(-U*.5,Math.min(U*.5,o.vy*1.3))});
    else{const py=b.y;b.vy+=U*.012;b.x+=b.vx;b.y+=b.vy;
      if(!b.done&&py<hy&&b.y>=hy&&Math.abs(b.x-hx)<U){b.done=true;this.s.score+=2;burst(hx,hy,'#ffd23d',60);say('CESTA!',1)}
      if(b.x<U*.6||b.x>W-U*.6)b.vx*=-.7,b.x=Math.max(U*.6,Math.min(W-U*.6,b.x));
      if(b.y>H+U)this.reset()}},
  draw(){const hx=W*.8,hy=H*.42;rect(hx+U*1.1,hy-U*2,U*.2,U*2.4,'#fff');rect(hx-U,hy-U*.08,U*2.1,U*.16,'#ff5d3d');
    text('🏀',this.b[0].x,this.b[0].y,U*1.3);this.s.hud()}});

/* 12. Memória */
game({name:'Memória',icon:'🧠',color:'#5a67d8',help:'Pince para virar as cartas e ache os pares.',
  start(){this.k=['🐶','🐱','🦊','🐸','🐵','🦁'].flatMap(e=>[e,e]).sort(()=>Math.random()-.5).map(e=>({e,up:false,ok:false}));this.sel=[];this.wait=0;this.tries=0},
  pos(i){return{x:W*(.2+(i%4)*.2),y:H*(.3+Math.floor(i/4)*.27)}},
  step(){if(this.wait>0){if(--this.wait===0){for(const k of this.sel)k.up=false;this.sel=[]}return}
    for(const h of hands)if(h.pinch&&!h.was)this.k.forEach((k,i)=>{const p=this.pos(i);
      if(this.sel.length<2&&!k.up&&!k.ok&&Math.abs(h.gx-p.x)<U&&Math.abs(h.gy-p.y)<U){k.up=true;this.sel.push(k)}});
    if(this.sel.length===2){this.tries++;const[a,b]=this.sel;if(a.e===b.e){a.ok=b.ok=true;this.sel=[]}else this.wait=50}},
  draw(){this.k.forEach((k,i)=>{const p=this.pos(i);rect(p.x-U,p.y-U,U*2,U*2,k.ok?'#2fbf71':k.up?'#eee':'#5a67d8');text(k.up||k.ok?k.e:'?',p.x,p.y,U)});
    text(this.k.every(k=>k.ok)?'VOCÊ VENCEU em '+this.tries+' tentativas!':'Tentativas: '+this.tries,W/2,U*.7,U*.5)}});
