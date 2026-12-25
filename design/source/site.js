{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=document.body,calm=matchMedia('(prefers-reduced-motion: reduce)'),ART=await (await fetch("../assets/art.json")).json();
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ico=(id,c='i')=>`<svg class="${c}" aria-hidden="true"><use href="#${id}"/></svg>`;
const mac=/Mac|iPhone|iPad/.test(navigator.platform);
const src={};for(const k in ART)src[k]='data:image/svg+xml,'+encodeURIComponent(ART[k]);

/* ---------- Springs ----------
   Everything that moves uses one of these. Damping 1 never overshoots; response is
   how quickly it gets there, in seconds. A spring can be redirected at any time and
   keeps its speed, so no animation ever has to finish before you can act. */
const live=new Set();let last=0;
class Spring{
  constructor(x,draw,damp=1,resp=.34){Object.assign(this,{x,t:x,v:0,draw,damp,resp})}
  to(t,o={}){this.t=t;if(o.v!=null)this.v=o.v;this.damp=o.damp??this.damp;this.resp=o.resp??this.resp;this.done=o.done;this.wait=o.wait||0;
    if(calm.matches)return this.set(t);live.add(this);if(!last){last=performance.now();requestAnimationFrame(tick)}return this}
  kick(v){this.v+=v;return this.to(this.t)}
  set(x){this.x=this.t=x;this.v=0;live.delete(this);this.draw(x);const d=this.done;this.done=0;d&&d();return this}
  step(dt){if(this.wait>0){this.wait-=dt;return}const w=2*Math.PI/this.resp;for(let n=Math.ceil(dt/.004),h=dt/n;n--;){this.v+=(-w*w*(this.x-this.t)-2*this.damp*w*this.v)*h;this.x+=this.v*h}
    const e=Math.max(.0005,Math.abs(this.t)*.0004);if(Math.abs(this.x-this.t)<e&&Math.abs(this.v)<e*12){this.set(this.t)}else this.draw(this.x)}
}
function tick(now){const dt=clamp((now-last)/1000,.001,.04);last=now;for(const s of [...live])s.step(dt);if(live.size)requestAnimationFrame(tick);else last=0}

/* One-off moves that never need to be interrupted. SPRING is a sampled spring curve. */
const SPRING='linear(0,.09,.3,.54,.76,.92,1.02,1.07,1.08,1.06,1.03,1.01,1,.995,1)',SOFT='cubic-bezier(.2,.9,.25,1)';
const anim=(el,kf,o={})=>calm.matches||!el?null:el.animate(kf,{duration:420,easing:SPRING,fill:'backwards',...o});
function num(el,n){ // numbers roll like a counter, in the direction they changed
  const old=el.dataset.n;if(old===String(n))return;el.dataset.n=n;el.textContent=n;if(old==null||calm.matches)return;const d=n>+old?1:-1,g=document.createElement('i');g.textContent=old;el.append(g);
  el.animate([{clipPath:'inset(0 -4px)'},{clipPath:'inset(0 -4px)'}],420);const t=document.createElement('span');t.textContent=n;el.firstChild.replaceWith(t);
  anim(t,[{transform:`translateY(${d*100}%)`},{transform:'none'}]);const a=anim(g,[{transform:'none'},{transform:`translateY(${-d*110}%)`}],{duration:260,easing:SOFT,fill:'both'});a.onfinish=()=>{g.remove()}}
function burst(x,y){ // saved for one moment only: every video is ready
  if(calm.matches)return;for(let i=0;i<34;i++){const b=document.createElement('i'),a=-Math.PI/2+(Math.random()-.5)*2.4,v=180+Math.random()*300,h=12+Math.random()*30,r=Math.random()*720-360,k=[];b.className='bit';b.style.cssText=`left:${x}px;top:${y}px;height:${h}px;background:${['#1F4BFF','#FFD23F','#FF7A59','#8FE0C0'][i%4]}`;app.append(b);
    for(let s=0;s<=12;s++){const t=s/12*1.5;k.push({transform:`translate(${Math.cos(a)*v*t}px,${Math.sin(a)*v*t+420*t*t}px) rotate(${r*t}deg)`,opacity:s>9?(12-s)/3:1})}b.animate(k,{duration:1500,fill:'forwards'}).onfinish=()=>b.remove()}}

/* ---------- The character ----------
   Blip is the playhead. It only reacts to things that happen: typing, finding,
   not finding, working and waiting. */
const all=[];
function blip(host){
  host.innerHTML=`<svg class="blip" viewBox="0 0 100 112" width="100%" height="100%" data-mood="idle" aria-hidden="true"><path d="M18 6h64a14 14 0 0 1 14 14v42a14 14 0 0 1-5 10.500L59 103a14 14 0 0 1-18 0L9 72.500A14 14 0 0 1 4 62V20A14 14 0 0 1 18 6z" fill="#FFD23F"/><path d="M96 48v14a14 14 0 0 1-5 10.500L59 103a14 14 0 0 1-18 0L9 72.500A14 14 0 0 1 4 62V48c0 6 2 9 5 12l32 29a14 14 0 0 0 18 0l32-29c3-3 5-6 5-12z" fill="#F0B51F"/>
  <g class="e-open"><g class="lids"><circle cx="33" cy="42" r="13" fill="#fff"/><circle cx="67" cy="42" r="13" fill="#fff"/><g class="pup"><circle cx="33" cy="42" r="7.500" fill="#0C1B4D"/><circle cx="67" cy="42" r="7.500" fill="#0C1B4D"/><circle cx="35.500" cy="39.500" r="2.400" fill="#fff"/><circle cx="69.500" cy="39.500" r="2.400" fill="#fff"/></g></g></g>
  <g class="e-happy" fill="none" stroke="#0C1B4D" stroke-width="6" stroke-linecap="round"><path d="M22 45q11-15 22 0M56 45q11-15 22 0"/></g>
  <g class="e-shut" fill="none" stroke="#0C1B4D" stroke-width="5.500" stroke-linecap="round"><path d="M23 42q10 8 20 0M57 42q10 8 20 0"/></g>
  <g class="m-smile" fill="none" stroke="#0C1B4D" stroke-width="4.500" stroke-linecap="round"><path d="M43 63q7 6 14 0"/></g><g class="m-grin"><path d="M38 60h24c0 18-24 18-24 0z" fill="#0C1B4D"/><path d="M43 69c4-4 10-4 14 0-3 5-11 5-14 0z" fill="#FF7A59"/></g><g class="m-o"><ellipse cx="50" cy="65" rx="4.500" ry="5" fill="#0C1B4D"/></g><g class="m-flat" fill="none" stroke="#0C1B4D" stroke-width="4.500" stroke-linecap="round"><path d="M42 67q8-6 16 0"/></g>
  <g class="z" fill="none" stroke="#1F4BFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M88-6h13L88 9h13"/><path d="M106-28h9l-9 10h9"/></g></svg>`;
  const el=$('svg',host),pup=$('.pup',el),lids=$('.lids',el);let px=0,py=0,y=0,sq=0,rot=0;
  const eyes=()=>pup.setAttribute('transform',`translate(${px} ${py})`),body=()=>el.style.transform=`translateY(${y}px) rotate(${rot}deg) scale(${1+sq*.5},${1-sq})`;
  const X=new Spring(0,v=>{px=v;eyes()},1,.22),Y=new Spring(0,v=>{py=v;eyes()},1,.22),J=new Spring(0,v=>{y=Math.min(0,v);if(v>0&&J.v>60&&!hit){hit=1;S.kick(Math.min(9,J.v/90))}body()},.62,.42),S=new Spring(0,v=>{sq=v;body()},.42,.3),R=new Spring(0,v=>{rot=v;body()},.5,.4);let hit=0;
  const b={el,look(x,yy){const r=el.getBoundingClientRect();if(!r.width)return;const dx=x-r.left-r.width/2,dy=yy-r.top-r.height*.4,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/160)*5.500;X.to(dx/d*k);Y.to(dy/d*k)},
    ahead(){X.to(0);Y.to(0)},mood(m){if(el.dataset.mood===m)return b;el.dataset.mood=m;R.to(m==='lost'?-11:m==='sleep'?5:0);return b},
    hop(p=1){hit=0;S.kick(1.5);J.kick(-520*p);return b},nod(){S.kick(2.600);return b},tilt(d){R.to(d)},R,S,
    blink(){lids.style.transform='scaleY(.08)';setTimeout(()=>lids.style.transform='',110)}};
  all.push(b);return b;
}
setInterval(()=>{if(!calm.matches)for(const b of all)if(b.el.isConnected&&Math.random()<.45)b.blink()},2300);

/* ---------- Sample content. The real app shows the person's own files. ---------- */
const FILES=[
 {id:'call',art:'call',span:2,ar:16/9,name:'Flat viewing call.mp4',len:756,home:138,
  s:[[31,'Okay, I’ve got the listing up. Can you see it?',2],[42,'Yes. So before anything else, the deposit is two months’ rent.',2],[55,'And that’s on top of the first month?',1],[124,'What happens when I move out?',1],[138,'You get the deposit back within 30 days of moving out.',2],[149,'Minus painting, if the walls need it.',2],[163,'Can we put that in writing?',1],[171,'Sure, I’ll add it to the lease draft.',2],[418,'Here’s the full breakdown on screen.',2]],
  x:[[28,'2 BHK, third floor'],[196,'Available from 1 February'],[425,'Security deposit ₹90,000'],[610,'House rules: pets allowed']]},
 {id:'pasta',art:'pasta',ar:1,name:'Pasta basics.mp4',len:612,home:215,s:[[12,'Start with the biggest pan you own.',0],[96,'Save a cup of the pasta water.',0],[215,'Basil goes in right at the end, off the heat.',0],[402,'If the sauce splits, add a splash of water.',0]],x:[[20,'Serves 2'],[330,'Simmer for 8 minutes']]},
 {id:'reel',art:'reel',ar:3/4,full:9/16,name:'Renting checklist.mp4',len:38,home:9,homek:'t',s:[[2,'Three things to do before you rent.',1],[24,'Never pay the deposit in cash.',1]],x:[[3,'Before you rent'],[9,'Photograph every room before you pay a deposit'],[17,'Test every tap']]},
 {id:'standup',art:'standup',ar:16/9,name:'Standup recording.mp4',len:1084,home:666,s:[[18,'Morning. Shall we start with the login bug?',1],[240,'I’m still seeing error 403 on the test server.',3],[666,'Let’s ship the fix on Thursday.',2],[902,'I’ll send notes after this.',4]],x:[[245,'403 Forbidden']]},
 {id:'lease',art:'lease',ar:4/5,name:'Screenshot_lease_p2.png',len:0,home:0,homek:'i',s:[],x:[[0,'Refundable deposit ₹90,000, payable on signing'],[0,'Lease agreement']]},
 {id:'paint',art:'paint',ar:4/3,name:'VID-WA0018.mp4',len:114,home:31,s:[[12,'This wall is nearly done.',0],[20,'One more coat by evening.',0],[31,'He said repainting comes out of the deposit.',0],[44,'Then let’s finish it ourselves.',0]],x:[]},
 {id:'router',art:'router',ar:16/9,name:'Router setup.mp4',len:228,home:52,s:[[8,'First, find the back of the router.',0],[52,'The password is on the sticker at the bottom.',0],[140,'Wait for all four lights.',0]],x:[[56,'Wi-Fi password: on label'],[190,'Connected']]},
 {id:'bank',art:'bank',ar:1,name:'Bank app walkthrough.mp4',len:260,home:192,homek:'t',s:[],x:[[40,'Savings account'],[192,'Fixed deposit ₹2,00,000, matures in March'],[230,'Download statement']]}
];
const KN={s:'Spoken',t:'On screen',i:'Image'},KI={s:'s',t:'t',i:'im'},KC={s:'#1F4BFF',t:'#FF7A59',i:'#8FE0C0'};
const kx=f=>f.len?'t':'i';
const hits=(f,q,k='all')=>!q?[]:[...f.s.map(l=>({t:l[0],x:l[1],k:'s'})),...f.x.map(l=>({t:l[0],x:l[1],k:kx(f)}))].filter(m=>m.x.toLowerCase().includes(q)&&(k==='all'||m.k===k)).sort((a,b)=>a.t-b.t);
const lit=(x,q)=>{const i=q?x.toLowerCase().indexOf(q):-1;return i<0?esc(x):esc(x.slice(0,i))+'<mark>'+esc(x.slice(i,i+q.length))+'</mark>'+esc(x.slice(i+q.length))};
const level=(f,j)=>.16+.7*Math.abs(Math.sin(j*1.7+f.len)*Math.cos(j*.43))*(.55+.45*Math.sin(j*.11+f.len)**2);
function fit(c){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h]}
function bar(g,x,mid,h,w,c){g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x-w/2,mid-h/2,w,h,w/2):g.rect(x-w/2,mid-h/2,w,h);g.fill()}
let uid=0;const inline=a=>{const p='u'+(++uid)+'-';return ART[a].replace(/\bid="/g,'id="'+p).replace(/url\(#/g,'url(#'+p).replace(/href="#/g,'href="#'+p)}; // own ids, so pictures never borrow each other's colours
const F=id=>FILES.find(f=>f.id===id);
F('lease').name='Photo of the lease.jpg';
const tag=(f,t)=>f.len?fmt(t):'Photo';
/* Photos are read, not played: a line passes over, then the picture moves in on the words. */
function readPhoto(box,pic,o='46% 46%',z=1.1){if(calm.matches)return;const l=document.createElement('i');l.className='scan';box.append(l);l.animate([{top:'0%'},{top:'100%'}],{duration:850,delay:250,easing:'ease-in-out',fill:'both'}).onfinish=()=>l.remove();pic.style.transformOrigin=o;pic.animate([{transform:'none'},{transform:`scale(${z})`}],{duration:700,delay:1050,easing:SPRING,fill:'forwards'})}
const wrapW=h=>h.split(/(<[^>]+>|\s+)/).map(w=>!w||/^[<\s]/.test(w)?w:`<span class="w">${w}</span>`).join('');
const seen=(el,on,off,o={threshold:.2})=>new IntersectionObserver(([e])=>e.isIntersecting?on(e):off&&off(e),o).observe(el);

/* ---------- Links ---------- */
const DL={windows:['Download for Windows','lapi','Windows'],mac:['Download for Mac','lapi','Mac'],play:['Get it on Google Play','phi','Google Play']},andr=/Android/.test(navigator.userAgent);
let nt;const tell=t=>{const n=$('#note');n.textContent=t;n.classList.add('on');clearTimeout(nt);nt=setTimeout(()=>n.classList.remove('on'),3200)};
for(const a of $$('[data-dl]')){const k=a.dataset.dl,test=k==='play'&&!PEEKIT.play&&PEEKIT.testers,u=PEEKIT[k]||(test?PEEKIT.testers:''),[label,ic,nm]=DL[k];
  if(!a.hasAttribute('data-plain'))a.innerHTML=ico(ic)+`<span>${test?'Join the Android test':label}</span>`;if(a.closest('#dock'))a.lastChild.textContent=test?'Android test':nm;
  if(u&&a.tagName==='A')a.href=u;else if(a.tagName==='A'){a.setAttribute('role','button');a.tabIndex=0}
  const go=e=>{const r=a.getBoundingClientRect();if(u){if(a.tagName!=='A')location.href=u}else{e.preventDefault();tell(`Peekit for ${nm} isn’t out yet. It’s coming soon.`)}spray(r.left+r.width/2,r.top+4);H&&H.mood('happy').hop(.5)};
  a.addEventListener('click',go);a.addEventListener('keydown',e=>{if(!u&&a.tagName==='A'&&(e.key==='Enter'||e.key===' '))go(e)});
  a.addEventListener('pointerenter',()=>anim($('.i',a),[{transform:'none'},{transform:'translateY(-7px) rotate(-8deg)',offset:.35},{transform:'none'}],{duration:460,easing:'ease-out'}))}
function spray(x,y,n=22){if(calm.matches)return;for(let i=0;i<n;i++){const b=document.createElement('i'),a=-Math.PI/2+(Math.random()-.5)*2.3,v=170+Math.random()*300,h=12+Math.random()*26,r=Math.random()*720-360,k=[];b.style.cssText=`position:fixed;z-index:55;pointer-events:none;width:8px;border-radius:4px;margin:-10px 0 0 -4px;left:${x}px;top:${y}px;height:${h}px;background:${['#FFD23F','#FF7A59','#8FE0C0','#fff'][i%4]}`;document.body.append(b);
  for(let s=0;s<=12;s++){const t=s/12*1.3;k.push({transform:`translate(${Math.cos(a)*v*t}px,${Math.sin(a)*v*t+430*t*t}px) rotate(${r*t}deg)`,opacity:s>8?(12-s)/4:1})}b.animate(k,{duration:1300,fill:'forwards'}).onfinish=()=>b.remove()}}

/* ---------- First screen: download buttons, with someone sitting on them ---------- */
const hero=$('#top'),duo=$('#duo'),sit=$('#sit'),H=blip($('#sit>div')),fist=$('#fist'),dls=$$('.btn',duo);let on_=0,hp=0,hx=0,hy=0;
const seat=()=>{const b=dls[on_];hx=b.offsetLeft+b.offsetWidth/2;hy=b.offsetTop;sitDraw()};
function sitDraw(){sit.style.transform=`translate(${hx}px,${hy}px)`;H.el.parentNode.style.transform=`translateY(${(1-hp)*70}px)`;fist.style.transform=`translate(${hx}px,${hy}px) scale(${clamp(hp*3,0,1)})`}
const Hp=new Spring(0,v=>{hp=v;sitDraw()},.45,.42);
function sitOn(i){if(on_===i||innerWidth<=820)return;on_=i;H.mood('look');Hp.to(0,{damp:1,resp:.16,done(){seat();const r=dls[on_].getBoundingClientRect();H.look(r.left+r.width/2,r.top+200);Hp.to(1,{damp:.45,resp:.4});setTimeout(()=>H.mood('happy'),160);setTimeout(()=>H.mood('idle').ahead(),1100)}})}
dls.forEach((b,i)=>{b.addEventListener('pointerenter',()=>sitOn(i));b.addEventListener('focus',()=>sitOn(i))});

/* A laptop and a phone running Peekit: the laptop finds it, the phone plays it. */
const SC=[['deposit','call',138],['refundable','lease',0],['password','router',52],['basil','pasta',215],['error','standup',240]],stage=$('#stage'),lap=$('#lap'),mob=$('#mob'),MB=blip($('#mbar i')),MP=blip($('#mpip')),mtext=$('#mbar b');
const minis=['call','router','pasta','lease','reel','standup','bank','paint'].map((id,i)=>{const f=F(id),el=document.createElement('div');el.className='mini';el.innerHTML=`<div class="p"><img src="${src[f.art]}" alt=""></div><span></span>`;$('#mwall').append(el);const m={f,el,i};
  const d=()=>{el.style.transform=`translate(${m.X.x}px,${m.Y.x}px) rotate(${clamp(m.X.v*.004,-6,6)}deg)`};m.X=new Spring(0,()=>m.Y&&d(),.76,.5);m.Y=new Spring(0,()=>d(),.76,.5);m.W=new Spring(200,v=>{el.style.width=v+'px'},.8,.45);m.H=new Spring(125,v=>{el.firstChild.style.height=v+'px'},.8,.45);return m});
function mlay(w,now){const hit=w?minis.filter(m=>hits(m.f,w).length):minis,n=hit.length;minis.forEach(m=>{const k=hit.indexOf(m);let x,y,W,h;m.el.classList.toggle('hit',!!w&&k>=0);
    if(k<0){x=m.X.t;y=640;W=m.W.t;h=m.H.t}else if(!w){x=20+(k%4)*210;y=100+Math.floor(k/4)*230;W=196;h=210}
    else{const c=Math.min(n,3),g=18;if(k>=3){x=m.X.t;y=640;W=m.W.t;h=m.H.t}else{W=n===1?470:(836-g*(c-1))/c;h=n===1?265:200;x=n===1?203:20+k*(W+g);y=104;const b=hits(m.f,w)[0];$('span',m.el).innerHTML=`<b>${tag(m.f,b.t)}</b>${lit(b.x,w)}`}}
    const o={wait:now?0:Math.max(0,k)*.04};for(const[s,t]of[[m.X,x],[m.Y,y],[m.W,W],[m.H,h]])now?s.set(t):s.to(t,o)})}
let mf=F('call'),mq='deposit',mw=[];
const Mt=new Spring(0,t=>{const c=$('#mwave canvas'),[g,w,h]=fit(c),n=Math.floor(w/6.500),px=clamp(t/mf.len*w,0,w);for(let j=0;j<n;j++){const x=(j+.5)*w/n,near=Math.exp(-(((x-px)/26)**2));bar(g,x,h/2,Math.max(4,Math.min(1,level(mf,j)*.62+near*.4)*h),3.500,x<px?'#fff':'#3A4D92')}for(const m of hits(mf,mq))bar(g,m.t/mf.len*w,h/2,h*.95,6,m.k==='s'?'#8FA9FF':KC.t);
  const T=Mt?.goal||1,k=clamp(t/T,0,1),y=Mt?.fly?-4*k*(1-k)*46:0;$('#mpip').style.transform=`translate(${px}px,${y}px) rotate(${Mt?.fly?360*k:0}deg)`;$('#mtime').textContent=fmt(t)},1,.8);
function mplay(id,w,t){mf=F(id);mq=w;const old=$('#mpic').lastChild,el=document.createElement('div');el.innerHTML=inline(mf.art);$('#mpic').append(el);const l=mf.s.find(l=>l[0]===t)||mf.x.find(l=>l[1].toLowerCase().includes(w));$('svg',el).setAttribute('preserveAspectRatio','xMidYMid slice');mob.classList.toggle('photo',!mf.len);
  anim(el,[{transform:'translateY(100%) scale(.7)'},{transform:'none'}],{duration:560});setTimeout(()=>old&&old.remove(),calm.matches?0:520);
  $('#mline').innerHTML=wrapW(lit(l[1],w));mw=$$('#mline .w');if(!mf.len){Mt.goal=1;Mt.fly=false;$('#mtime').textContent='Found in a photo';readPhoto(el,$('svg',el));mw.forEach((s,i)=>later(()=>s.classList.add('on'),1300+i*110));return}Mt.set(0);Mt.goal=t;Mt.fly=!calm.matches;MP.mood('look');Mt.to(t,{wait:.35,resp:.75,done(){Mt.fly=false;Mt.draw(Mt.x);MP.mood('happy').nod();el.className='playing talk'+(l[2]||'');mw.forEach((s,i)=>later(()=>s.classList.add('on'),200+i*190))}})}
let q8=[],run=true,sc=0,vis=true;const later=(f,ms)=>calm.matches?f():q8.push(setTimeout(f,ms));
function scene(){q8.forEach(clearTimeout);q8=[];const[w,id,t]=SC[sc++%SC.length];MB.mood('look');mtext.textContent='';mlay('');
  [...w].forEach((_,i)=>later(()=>{mtext.textContent=w.slice(0,i+1);MB.nod();if(i===2||i===w.length-1)mlay(w)},700+i*110));const z=700+w.length*110;
  later(()=>MB.mood('happy').hop(.35),z+250);later(()=>mplay(id,w,t),z+500);if(!calm.matches)later(scene,z+5600)}
const halt=$('#halt');halt.onclick=()=>{run=!run;halt.setAttribute('aria-label',run?'Pause the animation':'Play the animation');$('use',halt).setAttribute('href',run?'#pa':'#pl');if(run)scene();else{q8.forEach(clearTimeout);q8=[]}};if(calm.matches)halt.hidden=true;
let up=0,sx=0,sy=0,sc8=1;const place8=()=>{const s=clamp(scrollY,0,1100),k=calm.matches?0:1;lap.style.transform=`translate(${-sx*10*k}px,${(1-up)*560+s*.10*k-sy*6*k}px) rotate(${(1-up)*-7}deg)`;mob.style.transform=`translate(${sx*20*k}px,${(1-Up2.x)*620-s*.16*k+sy*12*k}px) rotate(${(1-Up2.x)*14}deg)`};
const Up2=new Spring(1,()=>{},.62,.7),Up=new Spring(1,v=>{up=v;place8()},.7,.7),Sx=new Spring(0,v=>{sx=v;place8()},1,.5),Sy=new Spring(0,v=>{sy=v;place8()},1,.5);Up2.draw=place8;up=1;
hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;Sx.to(e.clientX/innerWidth*2-1);Sy.to(e.clientY/innerHeight*2-1);if(H.el.dataset.mood==='idle')H.look(e.clientX,e.clientY)},{passive:true});
function sizeHero(){const ph=innerWidth<=820;if(ph)on_=1;seat();const t=$('#top .note').offsetTop+$('#top .note').offsetHeight+$('#top .wrap').offsetTop+(ph?22:26);sc8=ph?Math.min(.92,innerWidth/640):Math.min(1.12,(innerWidth-40)/1180,Math.max(.8,(innerHeight-t)/345));stage.style.transform=`scale(${sc8})`;stage.style.top=t+'px';if(ph){lap.style.left=590-innerWidth/2/sc8+16+'px';lap.style.width=''}else lap.style.left='';mob.style.right=ph?590-innerWidth/2/sc8+16+'px':''}
mlay('',1);mf=F('pasta');mq='basil';$('#mpic').innerHTML=`<div>${inline('pasta')}</div>`;$('#mline').innerHTML=wrapW(lit(mf.s[2][1],mq));Mt.goal=215;Mt.set(215);
document.fonts.ready.then(()=>{sizeHero();if(calm.matches){Hp.set(1);sc=0;const[w,id,t]=SC[0];mtext.textContent=w;mlay(w,1);mplay(id,w,t);return}
  $$('#top h1 .hw').forEach((w,i)=>anim(w,[{transform:'translateY(70px) rotate(6deg)',opacity:0},{transform:'none',opacity:1}],{duration:620,delay:60+i*75}));dls.forEach((b,i)=>anim(b,[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:560,delay:380+i*90}));
  Up.set(0);Up2.set(0);Up.to(1,{wait:.35});Up2.to(1,{wait:.55});Hp.set(0);H.mood('look');Hp.to(.5,{wait:.8,damp:.8});setTimeout(()=>H.look(-500,300),1100);setTimeout(()=>H.look(3000,300),1400);setTimeout(()=>{H.ahead();H.mood('happy');Hp.to(1,{damp:.42,resp:.42})},1750);setTimeout(()=>H.mood('idle'),2600);
  setTimeout(()=>{if(run&&vis)scene()},1500);
  new IntersectionObserver(([e])=>{const was=vis;vis=e.isIntersecting;if(!vis){q8.forEach(clearTimeout);q8=[]}else if(!was&&run)scene()}).observe(hero)});

/* ---------- Edges between sections are sound waves that swell as you scroll ---------- */
const edges=$$('.edge');let amp=0,mx=-999,my=0,ly=scrollY;
function drawEdges(){for(const c of edges){const r=c.getBoundingClientRect();if(r.bottom<-20||r.top>innerHeight+20||!r.width)continue;const[g,w,h]=fit(c),gap=w<820?11:17,n=Math.ceil(w/gap),up=c.classList.contains('up'),nearY=Math.exp(-(((my-(r.top+h/2))/110)**2));g.fillStyle=c.dataset.c;
  for(let j=0;j<n;j++){const x=(j+.5)*w/n,l=.18+.5*Math.abs(Math.sin(j*1.7+w)*Math.cos(j*.43)),hh=Math.min(1,l*(.5+amp*1.4)+.55*nearY*Math.exp(-(((x-mx)/90)**2)))*h;g.beginPath();g.roundRect(x-gap*.32,up?h-hh:-20,gap*.64,up?hh+20:hh+20,gap*.32);g.fill()}}}
const Am=new Spring(0,v=>{amp=Math.max(0,v);drawEdges()},.7,.7);
function ride2(){const d=scrollY-ly;ly=scrollY;if(!calm.matches&&Math.abs(d)>1){Am.v=Math.min(9,Math.abs(Am.v)+Math.abs(d)*.07);Am.to(0)}else drawEdges();place8();dockit();words();pairs()}
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||calm.matches)return;mx=e.clientX;my=e.clientY;drawEdges()},{passive:true});

/* ---------- Downloads follow you once the first screen is gone ---------- */
const dock=$('#dock'),DB=blip($('#dock i')),Dk=new Spring(0,v=>{dock.style.transform=`translateY(${(1-v)*110}px)`;dock.style.visibility=v>.02?'visible':'hidden'},.68,.42);let docked=0;Dk.set(0);
function dockit(){const e=$('#end').getBoundingClientRect(),g=$('#ways').getBoundingClientRect(),rr=ride.getBoundingClientRect(),want=+(!(focus&&innerWidth<=820)&&!(rr.top<innerHeight*.3&&rr.bottom>innerHeight*.75)&&hero.getBoundingClientRect().bottom<80&&e.top>innerHeight*.7&&!(g.top<innerHeight&&g.bottom>80));if(want!==docked){docked=want;Dk.to(want);if(want)setTimeout(()=>{DB.mood('happy').hop(.3);setTimeout(()=>DB.mood('idle'),900)},250)}}

/* ---------- Headlines, lyrics and devices ---------- */
for(const h of $$('main h2,#end h2')){if(h.id==='h-ride')continue;h.innerHTML=h.innerHTML.split(/(<br>|\s+)/).map(w=>!w.trim()||w==='<br>'?w:`<span class="hw">${w}</span>`).join('');if(calm.matches)continue;const W=$$('.hw',h);W.forEach(w=>w.style.opacity=0);let d=0;seen(h,()=>{if(d)return;d=1;W.forEach((w,i)=>{w.style.opacity='';anim(w,[{transform:`translateY(60px) rotate(${i%2?7:-7}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:600,delay:i*55})})},null,{threshold:.35})}
const lt=$('#lit');lt.innerHTML=wrapW(lt.innerHTML);const lw=$$('.w',lt);
function words(){const r=lt.getBoundingClientRect(),k=calm.matches?2:clamp((innerHeight*.86-r.top)/(innerHeight*.42),0,1.01);lw.forEach((w,i)=>w.classList.toggle('on',i<k*lw.length))}
const pr=$('#pair'),pm=$('#pair .m'),pd=$('#pair .d'),Pp=new Spring(0,v=>{pm.style.transform=`translateY(${(1-v)*46}%) rotate(${(1-v)*9}deg)`;pd.style.transform=`translateX(${(1-v)*-5}%) rotate(${(1-v)*-2.500}deg)`},.75,.4);
function pairs(){const r=pr.getBoundingClientRect(),t=calm.matches?1:clamp((innerHeight-r.top)/(innerHeight*.75),0,1);if(Math.abs(t-Pp.t)>.002)Pp.to(t)}
for(const e of $$('[data-price]'))e.textContent=PEEKIT.price+' once';
for(const e of $$('[data-mail]')){if(PEEKIT.email.includes('@'))e.href='mailto:'+PEEKIT.email;else e.textContent='Contact: '+PEEKIT.email}

/* ---------- Top: a real search over eight sample files ---------- */
const top_=$('#try'),wall=$('#wall'),q=$('#q'),B=blip($('#peek>div')),land=$('#land'),LP=blip($('.pip',land)),form=$('#ask');
let term='',focus=null,self=true,W=0;
const ORDER=['bank','router','paint','pasta','call','reel','standup','lease'];
const shots=ORDER.map(id=>{const f=F(id),el=document.createElement('button');el.className='shot';el.innerHTML=`<span class="p"><img src="${src[f.art]}" alt=""></span><span class="c"></span>`;el.setAttribute('aria-label','Play '+f.name);wall.append(el);
  const s={f,el,x:0,y:0,r:0,w:200};const d=()=>{el.style.transform=`translate(${s.x}px,${s.y}px) rotate(${s.r+clamp(s.X?s.X.v*.003:0,-7,7)}deg)`};
  s.X=new Spring(0,v=>{s.x=v;d()},.76,.52);s.Y=new Spring(900,v=>{s.y=v;d()},.76,.52);s.R=new Spring(0,v=>{s.r=v;d()},.7,.5);
  s.Z=new Spring(200,v=>{s.w=v;el.style.width=v+'px';el.firstChild.style.height=v/s.ar+'px'},.8,.5);
  el.onclick=()=>{stopSelf();if(focus===s){focus=null;arrange()}else open(s)};return s});
function arrange(now){
  W=top_.clientWidth;const H=top_.clientHeight-60,ph=W<=820,tb=top_.getBoundingClientRect().top,tries=$('#tries'),base=(focus?tries.getBoundingClientRect().top-tb+(ph?6:8):form.getBoundingClientRect().bottom-tb+(ph?14:26)),room=H-base;
  wall.style.top='0';wall.style.bottom='auto';$('#miss').style.top=base+30+'px';
  const go=(s,x,y,w,r,i=0)=>{const o={wait:now?0:i*.035};if(now){s.X.set(x);s.Y.set(y);s.R.set(r);s.Z.set(w)}else{s.X.to(x,o);s.Y.to(y,o);s.R.to(r,o);s.Z.to(w,o)}};
  const found=term?shots.map(s=>({s,m:hits(s.f,term)})).filter(o=>o.m.length).sort((a,b)=>(b.s.f.len?b.m.length:3.500)-(a.s.f.len?a.m.length:3.500)):[],n=shots.length;
  tries.style.visibility=focus?'hidden':'';dockit();land.hidden=!focus;$('#miss').classList.toggle('on',!!term&&!found.length);
  shots.forEach((s,i)=>{const f=s.f;s.el.classList.remove('hit');s.el.style.zIndex=1;s.ar=f.id==='reel'?3/4:f.id==='pasta'||f.id==='bank'?1:f.id==='lease'&&focus!==s?4/5:16/10.500;s.el.tabIndex=term&&!found.some(o=>o.s===s)?-1:0;
    if(term){if(!found.some(o=>o.s===s)||(focus&&focus!==s))go(s,s.X.t,H+140,s.Z.t,(i%2?1:-1)*14);return}
    // at rest they fan out along the bottom edge
    const step=ph?W/3.300:W/(n-1.600),k=i-(n-1)/2,w=ph?W*.33:Math.min(W/6.300,250);s.el.style.zIndex=10-Math.abs(k);
    go(s,W/2+k*step-w/2,base+18+Math.abs(k)**1.700*(ph?13:12)+(i%2?22:0),w,k*3.400,Math.abs(k))});
  if(focus){const w=Math.min(ph?W-40:560,(room-136)*focus.ar);focus.el.classList.remove('hit');go(focus,W/2-w/2,base,w,0);land.style.top=base+w/focus.ar+28+'px';return found.length}
  const max=ph?2:5,show=found.slice(0,max),gap=ph?14:24,tot=Math.min(W-(ph?40:80),show.length*(ph?230:270)),cw=(tot-gap*(show.length-1))/Math.max(1,show.length),hh=Math.min(ph?150:210,room-110);
  show.forEach(({s,m},i)=>{s.ar=cw/hh;const b=m[0],w=cw;s.el.classList.add('hit');s.best=b;$('.c',s.el).innerHTML=`<b>${tag(s.f,b.t)}</b>${lit(b.x,term)}`;s.el.style.zIndex=5;go(s,W/2-tot/2+i*(cw+gap),base+8,w,0,i)});
  found.slice(max).forEach(({s},i)=>go(s,s.X.t,H+140,s.Z.t,10));return found.length}
const waveOf=(c,f,t,ms,c1='#0C1B4D',c2='#A3B4EC')=>{const[g,w,h]=fit(c),n=Math.floor(w/7),px=t/f.len*w;for(let j=0;j<n;j++){const x=(j+.5)*w/n,near=Math.exp(-(((x-px)/34)**2));bar(g,x,h/2,Math.max(4,Math.min(1,level(f,j)*.65+near*.4)*h),3.500,x<px?c1:c2)}for(const m of ms)bar(g,m.t/f.len*w,h/2,h*.95,6,KC[m.k]);return px};
const Lt=new Spring(0,t=>{if(!focus||!focus.f.len)return;const c=$('canvas',land),px=waveOf(c,focus.f,t,hits(focus.f,term));$('.pip',land).style.transform=`translateX(${px}px)`},1,.9);
function open(s){ // land on the second
  if(!term){q.value=term={call:'deposit',router:'password',pasta:'basil',standup:'error',paint:'repainting',reel:'photograph',bank:'fixed deposit',lease:'deposit'}[s.f.id];$('#wipe').hidden=false}
  const m=hits(s.f,term)[0];if(!m)return;focus=s;arrange();const im=s.f.id==='call'&&m.t>=415?'costs':s.f.art;$('img',s.el).src=src[im];$('canvas',land).style.display=$('.pip',land).style.display=s.f.len?'':'none';
  $('p',land).innerHTML=lit(m.x,term);anim(land,[{opacity:0},{opacity:1}],{duration:260,easing:'ease-out',delay:120});$('#say').textContent=`${m.k==='s'?'Said':'Shown'} at ${fmt(m.t)}: ${m.x}`;
  if(!s.f.len){readPhoto($('.p',s.el),$('img',s.el),m.x.startsWith('Lease')?'44% 4%':'50% 45%',1.35);$('#say').textContent='Found in a photo: '+m.x;B.mood('happy').hop(.3);return}LP.mood('look');Lt.set(0);Lt.to(m.t,{wait:.25,done(){LP.mood('happy').hop(.35);B.mood('happy')}})}
function find(v,typed){term=v.trim().toLowerCase();for(const s of shots)$('img',s.el).getAnimations().forEach(a=>a.cancel());focus=null;$('#wipe').hidden=!v;const n=arrange();
  if(!term){B.mood('idle').ahead();return}if(typed)B.S.kick(.7);const r=form.getBoundingClientRect();B.look(r.left+90+v.length*12,r.top+40);
  B.mood(n?'look':'lost');clearTimeout(find.t);find.t=setTimeout(()=>{$('#say').textContent=n?`${n} files match`:'No match in the samples';if(n&&term)B.mood('happy').hop(.3)},420)}
let st=[];function stopSelf(){if(!self)return;self=false;st.forEach(clearTimeout)}
q.addEventListener('input',()=>{stopSelf();find(q.value,1)});q.addEventListener('focus',stopSelf);
q.addEventListener('keydown',e=>{if(e.key==='Enter'){const s=shots.filter(s=>s.el.classList.contains('hit')).sort((a,b)=>a.X.t-b.X.t)[0];s&&open(s)}if(e.key==='Escape'){if(focus){focus=null;arrange()}else{q.value='';find('')}}});
$('#wipe').onclick=()=>{stopSelf();q.value='';find('');q.focus()};
for(const b of $$('#tries button'))b.onclick=()=>{stopSelf();q.value=b.textContent;find(q.value,1)};
const Pk=new Spring(1,v=>{$('#peek').style.transform=`translateY(${(1-v)*0}px)`;B.el.parentNode.style.transform=`translateY(${(1-v)*98}px)`},.42,.42);
const peekaboo=()=>{if(calm.matches)return;Pk.set(0);B.mood('look');const r=()=>form.getBoundingClientRect(),eye=s=>B.look(r().left+r().width/2+s*600,r().top-30);Pk.to(.55,{damp:.8,resp:.4,wait:.2});setTimeout(()=>eye(-1),480);setTimeout(()=>eye(1),820);setTimeout(()=>{B.ahead();Pk.to(1,{damp:.42,resp:.42});if(!term)B.mood('happy');setTimeout(()=>!term&&B.mood('idle'),700)},1150)};
$('#peek').onclick=()=>{Pk.to(0,{damp:1,resp:.22,done:peekaboo})};
addEventListener('pointermove',e=>{if(!term&&e.pointerType==='mouse'&&B.el.dataset.mood==='idle')B.look(e.clientX,e.clientY)},{passive:true});
document.fonts.ready.then(()=>{arrange(1);if(calm.matches){self=false;return}for(const s of shots){s.home=s.Y.t;s.Y.set(s.home+520)}Pk.set(0);let went=0;seen(form,()=>{if(went)return;went=1;if(!term)for(const s of shots)s.Y.to(s.home,{wait:Math.abs(s.X.t+100-W/2)/W*.5});peekaboo();
  // shows itself once, and stops the moment anyone touches the search
  const word='deposit';[...word].forEach((_,i)=>st.push(setTimeout(()=>{if(self){q.value=word.slice(0,i+1);find(q.value,1)}},2600+i*110)))},null,{threshold:.6})});

/* ---------- Scrolling is scrubbing ---------- */
const ride=$('#ride'),call=F('call'),R=blip($('#rider')),tape=$('#tape canvas'),lyr=$('#lyr'),ST=[[0,0],[.1,0],[.2,42],[.33,42],[.45,138],[.57,138],[.72,425],[1,425]];
const LINES=[{t:-1,k:'n',h:'While your device charges, Peekit listens to every video.',x:'Keep scrolling'},{t:42,k:'s'},{t:138,k:'s'},{t:425,k:'t'},{t:0,k:'i'}];
$('#screen .g').innerHTML=inline('call');let art='',stop=-2,rt=0;
const Tp=new Spring(0,v=>{rt=v;ridew()},1,.16);
const plain=calm.matches;
function show(i){if(stop===i)return;stop=i;const L=LINES[i],m=L.k==='n'?null:hits(L.k==='i'?F('lease'):call,'deposit').find(m=>m.t===L.t);
  lyr.innerHTML=m?`<small class="${L.k}">${ico(KI[L.k])}${L.k==='i'?'And in your photos':(L.k==='s'?'Heard':'Seen on screen')+' at '+fmt(m.t)}</small><div>${lit(m.x,'deposit')}</div>`:`<small class="n">${L.x}</small><div>${L.h}</div>`;
  anim(lyr.lastChild,[{transform:'translateY(26px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:SOFT});if(m){R.mood('happy').hop(.75);setTimeout(()=>R.mood('look'),800)}else R.mood('listen');ridew()}
function ridew(){const a=stop===4?'lease':rt>=300?'costs':'call';if(a!==art){const was=art;art=a;const v=$('#screen .v');v.innerHTML=inline(a);if(a==='lease'){anim(v.firstChild,[{transform:'translateY(100%) rotate(6deg)'},{transform:'none'}],{duration:560});readPhoto(v,v.firstChild,'50% 45%',1.35)}else if(was==='lease')anim(v.firstChild,[{transform:'translateY(-100%)'},{transform:'none'}],{duration:480,easing:SOFT})}
  const p=prog();$('#screen .v').style.clipPath=plain?'none':`inset(0 ${(1-clamp((p+.02)/.12,0,1))*100}% 0 0)`;
  const[g,w,h]=fit(tape),mid=h*.66,gap=11,pps=w<820?5.200:7,x0=w/2-rt*pps,hs=hits(call,'deposit'),H=h*.56;
  for(let j=Math.max(0,Math.floor(-x0/gap));j<call.len*pps/gap;j++){const x=x0+j*gap;if(x>w+10)break;const near=Math.exp(-(((x-w/2)/70)**2));bar(g,x,mid,Math.max(6,Math.min(1,level(call,j)*.72+near*.35)*H),5.500,x<w/2?'#fff':'#3A4D92')}
  for(const m of hs){const x=x0+m.t*pps;if(x>-20&&x<w+20)bar(g,x,mid,H,10,m.k==='s'?'#8FA9FF':KC.t)}
  bar(g,w/2,mid-6,h*.66,5,'#FFD23F');$('#clk').textContent=fmt(rt)}
const prog=()=>{const r=ride.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight),0,1)};
function scrub(){if(plain)return;const p=prog();let i=1;while(i<ST.length-1&&p>ST[i][0])i++;const[a,b]=[ST[i-1],ST[i]],k=clamp((p-a[0])/(b[0]-a[0]||1),0,1),e=k*k*(3-2*k),t=lerp(a[1],b[1],e);if(Math.abs(t-Tp.t)>.01){R.R.kick(clamp((t-Tp.t)*8,-90,90));Tp.to(t)}else if(p<.14)ridew();
  show(p<.18?0:p<.43?1:p<.7?2:p<.85?3:4)}
if(plain){show(3);rt=425;$('#screen .v').innerHTML=inline('costs')}

/* ---------- Things people look for ---------- */
const Q=[['What was the Wi-Fi password?','router','password'],['How much did the landlord say?','call','deposit'],['When does the basil go in?','pasta','basil'],['Which error did she see?','standup','error 403'],['Where’s that photo of the lease?','lease','lease'],['What did the painter charge for?','paint','repainting']];
Q[5][0]='Who pays for repainting?';
let touched=0,round=0;const deck=$('#deck'),figs=Q.map(([t,id,w],i)=>{const f=F(id),m=hits(f,w)[0],li=document.createElement('li');li.innerHTML=`<button aria-pressed="false">${t}</button>`;$('#asks ol').append(li);
  const el=document.createElement('figure');el.innerHTML=`<div class="p"><img src="${src[f.art]}" alt=""></div><figcaption><b>${tag(f,m.t)}</b>${lit(m.x,w)}<small>${f.name}</small></figcaption>`;deck.append(el);
  const o={el,b:li.firstChild};o.S=new Spring(1,v=>{el.style.transform=`translate(${v*34}%,${Math.abs(v)*10}%) rotate(${v*9}deg) scale(${1-Math.abs(v)*.12})`;el.style.opacity=clamp(1.150-Math.abs(v)*1.150,0,1)},.74,.46);
  const mine=()=>{touched=1;pick(i)};li.firstChild.onclick=mine;li.firstChild.onpointerenter=e=>e.pointerType==='mouse'&&mine();li.firstChild.onfocus=mine;return o});let cur=-1;
function pick(i){if(cur===i)return;const d=i>cur?1:-1;figs.forEach((o,j)=>{o.b.setAttribute('aria-pressed',j===i);o.el.setAttribute('aria-hidden',j!==i);if(j===i){if(Math.abs(o.S.x)>.9)o.S.set(d);o.el.style.zIndex=2;o.S.to(0)}else{o.el.style.zIndex=1;if(j===cur)o.S.to(-d);else if(j!==cur&&Math.abs(o.S.t)<1)o.S.to(-d);else if(cur<0)o.S.set(1)}});cur=i}
pick(0);let tk;seen($('#asks .two'),()=>{clearInterval(tk);tk=setInterval(()=>{if(touched||calm.matches||++round>Q.length)return clearInterval(tk);pick((cur+1)%Q.length)},2300)},()=>clearInterval(tk),{threshold:.5});

/* ---------- Airplane mode ---------- */
const fly=$('#fly'),kn=new Spring(0,v=>$('#fly b').style.transform=`translateX(${v*36}px) scaleX(${1+Math.min(.25,Math.abs(kn?.v||0)*.03)})`,.7,.3);let turn=0;
const FO=[['router','password','Online'],['lease','refundable','Offline, and nothing changed'],['pasta','basil','Back online. Same answer']];
function foundIt(k){const[id,w,s]=FO[k],f=F(id),m=hits(f,w)[0],im=$('#found img');im.src=src[f.art];$('#found div').innerHTML=`${lit(m.x,w)}<small>${f.len?'Found at '+fmt(m.t):'Found in a photo'}. ${s}.</small>`;if(turn)anim($('#found'),[{transform:'scale(.95)'},{transform:'none'}])}
foundIt(0);
fly.onclick=()=>{turn++;const on=fly.getAttribute('aria-checked')!=='true';fly.setAttribute('aria-checked',on);kn.to(on?1:0);foundIt(on?1:2);
  if(on)anim($('#plane'),[{transform:'translate(-160px,60px) rotate(-8deg)',opacity:1},{transform:`translate(${innerWidth+60}px,-10px) rotate(-8deg)`,opacity:1}],{duration:2100,easing:'cubic-bezier(.4,0,.7,.6)',fill:'none'})};

/* ---------- The moving window of 20 ---------- */
const roll=$('#roll'),A=['pasta','standup','paint','router','call','reel','bank'],tiles=[];let made=0;
function tile(){const el=document.createElement('i');el.innerHTML=`<img src="${src[A[made++%A.length]]}" alt=""><span class="lk">${ico('lock')}</span>`;roll.append(el);const o={el,x:0};o.X=new Spring(0,v=>{el.style.transform=`translateX(${v}px) scale(${o.s??1})`;o.x=v},.8,.45);o.P=new Spring(1,v=>{o.s=v;el.style.transform=`translateX(${o.x}px) scale(${v})`},.5,.4);tiles.unshift(o);return o}
function rolls(now){const small=innerWidth<=820,w=$('#roll').clientWidth,tw=small?68:84,over=Math.max(4,Math.min(tw+8,(w-tw)/22.500));tiles.forEach((o,i)=>{const x=i*over;o.el.style.zIndex=60-i;o.el.classList.toggle('old',i>=20);now?o.X.set(x):o.X.to(x,{wait:i*.012})})}
for(let i=0;i<24;i++)tile();
let dealt=0;seen(roll,()=>{if(dealt||calm.matches)return;dealt=1;tiles.forEach((o,i)=>{const x=o.X.t;o.X.set(-120);o.X.to(x,{wait:(23-i)*.03,resp:.6});o.P.set(.4);o.P.to(1,{wait:(23-i)*.03})})},null,{threshold:.6});
$('#rec button').onclick=()=>{const n=tile();n.X.set(-110);n.P.set(.6);n.P.to(1,{wait:.1});if(tiles.length>24)tiles.pop().el.remove();rolls();$('#rec span').textContent='New one in. The oldest of the 20 just locked.'};

/* ---------- End ---------- */
const E=blip($('#big>div')),Ep=new Spring(1,v=>{E.el.parentNode.style.transform=`translateY(${v*105}%)`},.5,.6);
new IntersectionObserver(([e])=>{if(e.isIntersecting){Ep.to(.04);E.mood('look');if(!Ep.did){Ep.did=1;const r=$('#big').getBoundingClientRect();setTimeout(()=>spray(r.left+r.width/2,Math.min(innerHeight-60,r.top+80),40),500)}setTimeout(()=>E.mood('happy'),900);setTimeout(()=>E.mood('idle'),1900)}else if(e.boundingClientRect.top>0)Ep.set(calm.matches?0:1)},{threshold:.2}).observe($('#big'));
$('#big').onclick=()=>E.mood('happy').hop(.8);
let rq=0;addEventListener('scroll',()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;scrub();ride2()})},{passive:true});
let ow=0;new ResizeObserver(()=>{if(innerWidth!==ow){ow=innerWidth;arrange(1);rolls(1)}scrub();sizeHero();ride2();drawEdges();if(plain||!Tp.x)ridew();if(focus)Lt.draw(Lt.x)}).observe(document.documentElement);
}
