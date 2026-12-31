/* BuBooza New Year wall: one 5760x1080 ice cream world shown through three 1920x1080 windows.
   For people who came by over New Year: when we're back is on screen the whole time. Keep the wording positive.
   60-second loop driven by the clock, so all three screens stay on the same frame. */
(function(){
'use strict';
const TAU=Math.PI*2, W=5760, H=1080, LOOP=60, sin=Math.sin, cos=Math.cos;
const RED='#A31D2B', DK='#7E141F', CR='#F2DAAC';
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,k)=>a+(b-a)*k;
const p01=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const io=k=>k*k*(3-2*k), out=k=>1-Math.pow(1-k,3), inn=k=>k*k*k;
const back=k=>{const q=k-1;return 1+2.7*q*q*q+1.7*q*q};
const rnd=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};

const STYLES={
 night:{sky:['#23030a','#5c0c17','#A31D2B'],star:CR,moon:'#FBE9C6',moonEdge:'#E4C48C',sil:'#1c0307',
  hill1:'#7a121d',hill2:'#4d0a12',snow:'#FBE9C6',snowSh:'#E6C791',win:'#F7C873',flake:'#FFF3DA',
  red:'#C22334',redSh:RED,dk:'#5a0c15',cream:'#FFF3DA',creamSh:'#EBCF9D',skin:'#F0BF94',cheek:'#DE7F6B',
  deer:'#8a4a2c',deerSh:'#6d3620',belly:'#D9A777',horn:'#F2DAAC',sleigh:RED,sleighHi:'#C93344',gold:'#D9AE68',ink:'#2b0409',
  pist:'#A9BC72',pistSh:'#82964c',mulb:'#8E2450',cone:'#F3D9A6',coneSh:'#D9B374',line:null,
  letter:'#FFF0D0',letterSh:'#4a0711',sub:RED},
};
function silOf(P){const o={};for(const k in P)o[k]=P.sil;o.line=null;o.isSil=true;return o}

/* ---------- small drawing helpers ---------- */
const ell=(c,x,y,rx,ry,col,rot)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,TAU);c.fill()};
const shape=(c,d,col)=>{c.fillStyle=col;c.fill(P2(d))};
const cache={};function P2(d){return cache[d]||(cache[d]=new Path2D(d))}
function limb(c,pts,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()}
function curve(c,d,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(P2(d))}

/* ---------- the ice cream: pale flat-bottomed wafer cone, tall hand-scooped stack ---------- */
function scoop(c,x,y,r,col,sh,line,seed){
  c.beginPath();
  for(let i=0;i<=40;i++){const a=i/40*TAU,under=Math.max(0,sin(a));const q=r*(1+under*.07*sin(a*9+seed));const X=x+cos(a)*q*1.04,Y=y+sin(a)*q*.94;i?c.lineTo(X,Y):c.moveTo(X,Y)}
  c.closePath();c.fillStyle=col;c.fill();
  if(line){c.strokeStyle=line;c.lineWidth=7;c.stroke()}
  if(sh){c.strokeStyle=sh;c.lineWidth=r*.13;c.lineCap='round';c.beginPath();c.arc(x,y,r*.76,.35,1.75);c.stroke()}
}
function booza(c,P,o){ // origin = where a hand grips the cone
  o=o||{};
  // cone
  const cone='M-27 58 L27 58 L33 0 L48 -62 Q50 -78 40 -78 L-40 -78 Q-50 -78 -48 -62 L-33 0 Z';
  shape(c,cone,P.cone);if(P.line){c.strokeStyle=P.line;c.lineWidth=7;c.lineJoin='round';c.stroke(P2(cone))}
  if(!P.isSil){curve(c,'M-43 -44 L43 -44',5,P.coneSh);curve(c,'M-33 2 L33 2',5,P.coneSh);curve(c,'M-14 -40 L-10 -2 M14 -40 L10 -2 M-12 12 L-11 50 M12 12 L11 50',4,P.coneSh)}
  const j=o.jig||0;
  if(o.empty)return;
  c.save();c.translate(0,-78);c.rotate(o.tip||0);c.translate(0,78);
  for(let i=0;i<3;i++)ball(c,P,i,[2+j*2,14+j*5,2+j*9][i],[-112,-190,-262][i]);
  c.restore();
}
const BR=[60,54,47];
function ball(c,P,i,x,y){ // one scoop: 0 mulberry, 1 pistachio, 2 kashta with crushed pistachio
  scoop(c,x,y,BR[i],[P.mulb,P.pist,P.cream][i],P.isSil?null:['rgba(255,255,255,.18)',P.pistSh,P.creamSh][i],P.line,i+1);
  if(i===2&&!P.isSil)for(let n=0;n<13;n++){const a=Math.PI+rnd(n+3)*Math.PI,q=22+rnd(n+40)*20;c.save();c.translate(x+cos(a)*q,y+sin(a)*q);c.rotate(n*2);c.fillStyle=n%3?P.pistSh:P.pist;c.fillRect(-6,-3.5,12,7);c.restore()}
}


// what a visitor needs to know, worded for the day they are standing there (Sydney time)
const DAY1=Date.parse('2027-01-01T00:00:00+11:00')/1000,DAY2=DAY1+86400;
// [big, small] for screens 1, 2 and 3
const lines=now=>[[now<DAY1?'We’ll be back on':'We’ll be back','Thanks for coming by!'],
  [now<DAY1?'Sat 2 Jan 11am':now<DAY2?'Tomorrow 11am':'Today 11am','Normal hours 11am–11pm'],['See you then!','@buboozaicecream']];
// while Happy New Year is up, every screen keeps this one line
const short=now=>now<DAY1?'Back Sat 2 Jan, 11am':now<DAY2?'Back tomorrow, 11am':'Open today, 11am';
// 15 seconds of Happy New Year, 15 seconds of the opening time, and round again
const HALF=15,PAIR=30,opening=time=>((time%PAIR)+PAIR)%PAIR>=HALF;
const GROUND=690,LOWER=170;

/* ---------- the icons, built from ice cream. Each stands on y=0 ---------- */
const WAF='#EBC98B',WAFSH='#C99A55';
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function dollop(c,P,x,y,r,col){scoop(c,x,y,r,col||P.snow,null,null,3)}
function waffle(c,x,y,w,h,g){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle=WAFSH;c.lineWidth=3;c.beginPath();for(let i=-h;i<w+h;i+=g){c.moveTo(x+i,y);c.lineTo(x+i+h,y+h);c.moveTo(x+i,y);c.lineTo(x+i-h,y+h)}c.stroke();c.restore()}
function sydney(c,P){
  const N=14,top=i=>{const q=i/N*2-1;return[q*215,-105-245*(1-q*q)]},low=i=>{const q=i/N*2-1;return[q*215,-60-225*(1-q*q)]};
  c.strokeStyle=WAF;c.lineCap=c.lineJoin='round';
  c.lineWidth=5;c.beginPath();for(let i=1;i<N;i++){const l=low(i);if(l[1]<-120){c.moveTo(l[0],l[1]);c.lineTo(l[0],-108)}}c.stroke();
  c.lineWidth=7;c.beginPath();for(let i=0;i<=N;i++){const a=top(i),b=low(i);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);if(i<N){const d=i<N/2?low(i+1):top(i+1),e=i<N/2?a:b;c.moveTo(e[0],e[1]);c.lineTo(d[0],d[1])}}c.stroke();
  c.lineWidth=17;for(const f of[top,low]){c.beginPath();for(let i=0;i<=N;i++){const a=f(i);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1])}c.stroke()}
  rect(c,-300,-112,600,20,P.cone);rect(c,-300,-96,600,7,WAFSH);
  for(const s of[-1,1]){const x=s*236;rect(c,x-34,-215,68,260,P.cone);rect(c,x-34,-215,68,9,WAFSH);rect(c,x-12,-180,24,56,WAFSH);dollop(c,P,x,-232,42,s<0?P.pist:P.mulb);dollop(c,P,x,-262,26,P.snow)}
  dollop(c,P,0,-364,24,P.red)}
function tokyo(c,P){
  shape(c,'M-190 40 C-90 -60 -10 -250 30 -330 Q70 -352 112 -330 C150 -250 230 -60 330 40Z',P.mulb);
  shape(c,'M-22 -232 C4 -276 16 -304 30 -330 Q70 -352 112 -330 C128 -300 146 -264 166 -228 Q156 -196 140 -222 Q124 -160 104 -214 Q86 -182 72 -218 Q54 -150 34 -216 Q16 -186 4 -222 Q-14 -200 -22 -232Z',P.snow);
  c.save();c.translate(-120,0);for(let i=0;i<5;i++){const y=-i*70,w=118-i*15;rect(c,-w*.5,y-62,w,70,P.cone);rect(c,-w*.13,y-44,w*.26,44,P.redSh);
    c.save();c.translate(0,y-56);c.scale(w/118,1);shape(c,'M-118 12 Q-70 2 -56 -28 L56 -28 Q70 2 118 12 Q60 20 0 20 Q-60 20 -118 12Z',i%2?P.pist:P.red);curve(c,'M-104 10 Q-60 16 0 16 Q60 16 104 10',6,P.snow);c.restore()}
  curve(c,'M0 -364 L0 -432',8,WAF);for(let i=0;i<3;i++)ell(c,0,-378-i*18,14-i*3,6,WAF);dollop(c,P,0,-440,13,P.red);c.restore()}
function dubai(c,P){
  const T=[[170,95],[138,85],[106,85],[78,80],[52,70],[28,60]];let y=30;
  T.forEach((q,i)=>{const w=q[0],h=q[1]+(i?0:30),x=(i%2?6:-6);rect(c,x-w/2,y-h,w,h+4,i%2?P.cone:WAF);rect(c,x+w/2-w*.22,y-h,w*.22,h+4,WAFSH);c.fillStyle=P.win;for(let a=0;a<4;a++)c.fillRect(x-w*.36,y-h+16+a*19,w*.46,5);
    if(i<5){dollop(c,P,x-w/2+9,y-h-2,17,[P.pist,P.mulb,P.snow][i%3]);dollop(c,P,x+w/2-9,y-h-2,17,[P.snow,P.pist,P.red][i%3])}y-=h});
  curve(c,'M0 '+(y+6)+' L0 '+(y-92),9,P.cone);dollop(c,P,0,y-94,12,P.red);
  for(const q of[[-190,88,P.mulb],[190,104,P.pist],[-262,56,'#D9A25F'],[262,60,P.red]]){rect(c,q[0]-30,-q[1],60,q[1]+40,P.cone);rect(c,q[0]-30,-q[1]+10,60,5,WAFSH);dollop(c,P,q[0],-q[1]-10,37,q[2]);curve(c,`M${q[0]} ${-q[1]-44} L${q[0]} ${-q[1]-66}`,5,WAF)}}
function raouche(c,P){
  const big='M-225 60 L-214 -190 Q-206 -250 -130 -266 L30 -276 Q112 -270 122 -196 L138 60 L78 60 C84 -90 44 -186 -22 -190 C-94 -186 -136 -90 -128 60Z',sm='M186 60 L196 -160 Q222 -218 254 -160 L276 60Z';
  shape(c,big,'#D9A25F');shape(c,sm,'#D9A25F');
  c.save();c.clip(P2(big));c.strokeStyle='#B87E3E';c.lineWidth=8;for(const y of[-160,-104,-44]){c.beginPath();c.moveTo(-230,y);c.quadraticCurveTo(-170,y+14,-110,y-4);c.moveTo(60,y+6);c.quadraticCurveTo(96,y+18,140,y);c.stroke()}c.restore();
  shape(c,'M-218 -170 Q-214 -262 -130 -280 L30 -290 Q124 -284 126 -180 Q112 -150 100 -186 Q84 -204 74 -180 Q60 -166 40 -214 Q16 -230 0 -212 Q-16 -200 -36 -218 Q-66 -232 -82 -206 Q-100 -166 -120 -198 Q-146 -210 -162 -172 Q-186 -112 -218 -170Z',P.snow);
  shape(c,'M194 -140 Q200 -226 226 -228 Q254 -222 258 -136 Q246 -110 238 -142 Q226 -160 216 -130 Q204 -108 194 -140Z',P.snow);
  for(let i=0;i<14;i++){c.save();c.translate(-190+rnd(i+2)*290,-268+rnd(i+30)*46);c.rotate(i);rect(c,-8,-4,16,8,i%3?P.pistSh:P.pist);c.restore()}}
function cedar(c,P){
  shape(c,'M-26 60 L-16 -390 L16 -390 L26 60 L60 70 L-60 70Z','#8a4a2c');
  curve(c,'M0 -80 L-150 -168 M0 -110 L150 -226 M0 -200 L-120 -292 M0 -250 L90 -352',17,'#8a4a2c');
  [[-172,-60,190],[-236,56,214],[-300,-44,178],[-360,34,140],[-414,-6,84]].forEach((q,i)=>{const y=q[0],X=q[1],w=q[2],n=6-(i>>1),g=i%2?'#7f9150':'#6d8142';ell(c,X,y+8,w,19,g);
    for(let k=0;k<n;k++){const u=(k*2+1)/n-1,h=30*(1-u*u*.55);ell(c,X+u*w*.9,y-4,w/n*1.15,h,g)}
    for(let k=0;k<n;k++){const u=(k*2+1)/n-1,h=30*(1-u*u*.55);ell(c,X+u*w*.86,y-h*.72,w/n*.86,11,P.snow)}})}
function baalbek(c,P){
  rect(c,-262,-34,524,100,WAF);rect(c,-262,-34,524,9,WAFSH);rect(c,-240,-58,480,26,P.cone);
  for(let i=0;i<6;i++){const x=-200+i*80;rect(c,x-20,-344,40,290,P.cone);rect(c,x+8,-344,12,290,WAF);curve(c,`M${x-8} -332 L${x-8} -66 M${x+3} -332 L${x+3} -66`,3,WAFSH);rect(c,x-28,-72,56,16,WAF);shape(c,`M${x-20} -340 L${x-34} -368 L${x+34} -368 L${x+20} -340Z`,WAF)}
  shape(c,'M-246 -368 L246 -368 L246 -408 L262 -424 L-262 -424 L-246 -408Z',P.cone);rect(c,-246,-400,492,6,WAFSH);
  shape(c,'M-266 -420 L-252 -448 L-130 -442 L-60 -452 L70 -444 L160 -454 L254 -444 L266 -420 Q250 -380 234 -414 Q214 -430 200 -406 Q180 -350 160 -410 Q120 -432 96 -408 Q80 -384 60 -412 Q0 -430 -20 -404 Q-40 -356 -62 -410 Q-110 -430 -130 -406 Q-150 -380 -168 -412 Q-196 -430 -214 -404 Q-240 -366 -266 -420Z',P.snow);
  for(let i=0;i<16;i++){c.save();c.translate(-230+rnd(i+7)*460,-436+rnd(i+50)*16);c.rotate(i);rect(c,-8,-4,16,8,i%3?P.pistSh:P.pist);c.restore()}}
function paris(c,P){
  const o='M-150 50 C-104 -50 -62 -130 -44 -230 C-26 -330 -14 -400 -9 -470 L9 -470 C14 -400 26 -330 44 -230 C62 -130 104 -50 150 50 L84 50 C74 -22 40 -56 0 -56 C-40 -56 -74 -22 -84 50Z';
  shape(c,o,P.cone);c.save();c.clip(P2(o));waffle(c,-170,-480,340,560,27);c.restore();
  c.strokeStyle=WAFSH;c.lineWidth=5;c.lineJoin='round';c.stroke(P2(o));
  rect(c,-88,-122,176,20,WAF);rect(c,-88,-106,176,6,WAFSH);rect(c,-56,-250,112,17,WAF);rect(c,-56,-238,112,5,WAFSH);
  for(let i=0;i<5;i++)dollop(c,P,-64+i*32,-130,17,[P.red,P.snow,P.pist,P.snow,P.mulb][i]);for(let i=0;i<3;i++)dollop(c,P,-30+i*30,-257,15,[P.snow,P.red,P.snow][i]);
  dollop(c,P,0,-480,24,P.mulb);dollop(c,P,0,-508,17,P.snow);curve(c,'M0 -522 L0 -552',6,WAF)}
function london(c,P){
  rect(c,-300,-86,250,140,WAF);for(let i=0;i<6;i++){rect(c,-286+i*38,-62,18,44,P.win);dollop(c,P,-277+i*38,-96,17,i%2?P.snow:P.mulb)}
  rect(c,-62,-330,124,390,P.cone);for(const x of[-62,48])rect(c,x,-330,14,390,WAF);
  curve(c,'M-26 -196 L-26 20 M0 -196 L0 20 M26 -196 L26 20',7,WAFSH);
  rect(c,-74,-352,148,150,WAF);rect(c,-74,-352,148,10,WAFSH);rect(c,-74,-208,148,10,WAFSH);
  ell(c,0,-276,57,57,P.redSh);ell(c,0,-276,49,49,'#FFF3DA');for(let i=0;i<12;i++){const a=i/12*TAU;ell(c,sin(a)*40,-276-cos(a)*40,3.6,3.6,P.ink)}
  this_hands(c,P);
  rect(c,-60,-392,120,42,P.cone);for(let i=0;i<4;i++)rect(c,-46+i*26,-384,14,34,P.redSh);
  shape(c,'M-78 -388 L-40 -462 L40 -462 L78 -388Z',P.mulb);shape(c,'M-30 -462 L0 -532 L30 -462Z',P.mulb);
  shape(c,'M-60 -424 L-40 -464 L40 -464 L60 -424 Q48 -404 36 -428 Q18 -440 8 -420 Q-6 -394 -18 -428 Q-34 -442 -42 -418 Q-54 -404 -60 -424Z',P.snow);dollop(c,P,0,-540,15,P.red)}
function this_hands(c,P){curve(c,'M0 -276 L0 -314 M0 -276 L0 -302',7,P.ink);ell(c,0,-276,6,6,P.ink)}
function newyork(c,P){
  const G='#A9BC72',D='#82964c';
  shape(c,'M-120 60 L-104 -60 L104 -60 L120 60Z',WAF);rect(c,-86,-150,172,94,P.cone);waffle(c,-86,-150,172,94,24);rect(c,-98,-160,196,16,WAF);rect(c,-112,-66,224,14,WAFSH);
  // raised arm with a cone in place of the torch
  limb(c,[34,-352,70,-398,78,-446],30,G);
  c.save();c.translate(80,-478);c.scale(.5,.5);booza(c,P);c.restore();ell(c,78,-456,17,15,G);
  shape(c,'M-62 -156 C-60 -230 -56 -300 -44 -346 Q-20 -374 18 -368 Q48 -360 46 -320 C52 -260 60 -210 66 -156Z',G);
  curve(c,'M-30 -330 C-20 -270 -34 -210 -36 -160 M-4 -340 C10 -280 -4 -210 -4 -160 M26 -330 C34 -260 26 -210 32 -160 M-46 -300 C-10 -270 20 -270 44 -300',7,D);
  c.save();c.translate(-56,-268);c.rotate(-.22);rect(c,-24,-38,44,74,P.snow);rect(c,-24,-38,44,7,WAFSH);c.restore();limb(c,[-38,-336,-74,-286,-48,-246],24,G);
  ell(c,0,-398,31,36,G);ell(c,-11,-400,3.6,4.6,P.ink);ell(c,12,-400,3.6,4.6,P.ink);curve(c,'M-9 -384 Q1 -376 11 -384',4,P.ink);
  c.fillStyle=P.cone;for(let i=0;i<7;i++){const a=-1.2+i*.4;c.save();c.translate(0,-412);c.rotate(a);c.beginPath();c.moveTo(-7,-28);c.lineTo(0,-76);c.lineTo(7,-28);c.fill();c.restore()}
  shape(c,'M-36 -412 Q0 -446 36 -412 L34 -426 Q0 -458 -34 -426Z',WAF)}

/* ---------- fireworks: little boozas go up, sprinkles come down ---------- */
const COL=[['#FFF3DA','#D9AE68'],['#C5D98A','#FFF3DA'],['#FF7C8D','#FFF3DA'],['#F7C873','#FF7C8D'],['#E08AAE','#C5D98A']],WHITE=['#FFFFFF','#FFF3DA'];

// shapes drawn in dots: outlines (every `gap`) and fills (a grid), each part in its own colour. 100 units = the burst's radius
const PINK='#FF8FA6',PIS='#C5D98A',KAS='#FFF3DA',GLD='#F7C873',TRED='#FF4B5C';
const outline=(d,gap)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const L=p.getTotalLength(),n=Math.max(2,Math.round(L/gap)),o=[];for(let i=0;i<=n;i++){const q=p.getPointAtLength(L*i/n);o.push([q.x/100,q.y/100])}return o};
const tc=document.createElement('canvas').getContext('2d');
const fillPts=(d,gap)=>{const p=new Path2D(d),o=[];let n=0;for(let y=-110;y<=110;y+=gap*.87,n++)for(let x=-120+(n%2)*gap/2;x<=120;x+=gap)if(tc.isPointInPath(p,x,y))o.push([x/100,y/100]);return o};
const circ=(x,y,r)=>`M${x-r} ${y} A${r} ${r} 0 1 1 ${x+r} ${y} A${r} ${r} 0 1 1 ${x-r} ${y}Z`;
const TASH='M0 -12 C-18 -42 -58 -38 -76 -6 C-84 10 -98 8 -104 -14 C-116 30 -72 48 -36 34 C-16 26 -6 16 0 8 C6 16 16 26 36 34 C72 48 116 30 104 -14 C98 8 84 10 76 -6 C58 -38 18 -42 0 -12Z';
const SHAPE={
  cone:[[outline('M-31 14 L-12 104 L12 104 L31 14Z',8),GLD],[outline('M-36 14 L36 14',9),GLD],[outline('M-25 42 L25 42 M-19 72 L19 72',10),GLD],[outline(circ(0,-13,28),8).concat(fillPts(circ(0,-13,18),13)),PINK],[outline(circ(2,-52,24),8).concat(fillPts(circ(2,-52,14),12)),PIS],[outline(circ(0,-85,19),7).concat(fillPts(circ(0,-85,9),10)),KAS]],
  cup:[[outline('M-52 12 L-38 92 L38 92 L52 12Z',9),GLD],[outline('M-46 40 L46 40',10),TRED],[outline('M-52 6 A29 29 0 0 1 4 0',8).concat(fillPts(circ(-25,-6,18),13)),PINK],[outline('M-4 0 A29 29 0 0 1 52 6',8).concat(fillPts(circ(25,-6,18),13)),PIS],[outline('M-27 -28 A29 29 0 1 1 27 -28',8).concat(fillPts(circ(0,-46,18),13)),KAS]],
  tarboush:[[outline('M-66 62 L-46 -56 Q0 -74 46 -56 L66 62 Q0 86 -66 62Z',9),TRED],[fillPts('M-56 54 L-39 -48 Q0 -62 39 -48 L56 54 Q0 74 -56 54Z',15),TRED],[outline('M0 -70 Q52 -92 72 -48 L78 14',8),GLD],[outline('M78 14 L68 48 M78 14 L78 52 M78 14 L88 48',9),GLD]],
  tash:[[outline(TASH,8).concat(fillPts(TASH,12)),KAS]]};
const SHOW=[];
(function(){const add=(t,x,y,r,type,col)=>SHOW.push({t:t,x:x,y:y*.76,r:r*.81,type:type||'ball',col:col||COL[SHOW.length%5],s:SHOW.length*37+5}),MID=[960,2880,4800];
  // behind and above the lettering, for the first part of the loop
  const letters=(a,n)=>{for(const X of MID){add(a+.1,X,330,430,'ball',COL[0]);add(a+.45,X-560,300,300);add(a+.7,X+560,280,300)}
    for(let i=0;i<n;i++)add(a+1.4+i*.34,MID[i%3]+(rnd(i+a+3)-.5)*1600,120+rnd(i+a+77)*330,210+rnd(i+9)*120,['ball','sprinkle','willow'][(i>>1)%3])};
  letters(0,36);letters(30,36);
  add(3.6,1690,190,170,'tarboush');add(4.2,2110,200,165,'cone');add(8,230,200,165,'cone');add(8.6,3660,180,165,'tash');
  add(33.6,2110,190,165,'tarboush');add(34.2,3660,200,165,'cone');add(38,1690,190,165,'cup');add(38.6,230,180,165,'tash');
  // with the opening time: on every screen a big shape opens over one icon, a smaller one follows, bursts fill in between
  const order=[['cone','tash','tarboush','cup'],['tarboush','cone','cup','tash'],['tash','tarboush','cone','cup']];
  for(let h=0;h<2;h++)for(let s=0;s<3;s++)for(let i=0;i<4;i++){if(h&&s===1)continue;const t=15.5+h*30+s*.4+i*3.2,O=order[(s+h)%3],ty=O[i],t2=O[(i+2)%4],n=i+h*4,col=(n*2+s)%3,x=MID[s]+(col-1)*600,x2=MID[s]+((col+(i%2?1:2))%3-1)*600;
    add(t,x===5400?5290:x,ty==='tash'?225:ty==='cone'?264:255,ty==='tash'?265:235,ty);
    if(i<3)add(t+1.4,x2===5400?5290:x2,225,160,t2);
    const x3=3*MID[s]-x-x2;add(t+.6,x3,230+rnd(n+s)*110,230,'sprinkle');add(t+1.4,x3+(rnd(n+4)-.5)*260,200+rnd(n+s+40)*140,240);if(i<3)add(t+2.2,x3+(rnd(n+s*5+60)-.5)*300,260,210,'willow')}
  // the middle screen's own set: a tarboush over a moustache, with ice cream either side
  for(const a of[45.8,50.4,54.9]){add(a,2880,175,165,'tarboush');add(a+.4,2880,375,195,'tash');add(a+.2,2290,264,235,'cone');add(a+.6,3470,264,230,'cup');if(a<54){add(a+2.6,2590,230,220);add(a+3,3190,240,210,'sprinkle')}}
})();
function firework(c,W0,e,u){const P=W0.P;
  if(u<0){const q=out(1+u/1.15),y0=GROUND+60,x=e.x-(1-q)*90*(rnd(e.s)-.5)*2,y=lerp(y0,e.y,q);c.save();c.translate(x,y);c.rotate(sin(u*20+e.s)*.06);
    c.fillStyle=P.gold;for(let i=0;i<7;i++){c.globalAlpha=.8*(1-i/7);c.fillRect((rnd(e.s+i)-.5)*12-3,22+i*17,7,12)}c.globalAlpha=1;c.drawImage(W0.mini,-26,-70,52,104);c.restore();return}
  const L=SHAPE[e.type]?3.3:e.type==='willow'?2.7:2.1,q=u/L;if(q>=1)return;const R=e.r,hold=SHAPE[e.type]?.72:.55,fade=q<hold?1:1-(q-hold)/(1-hold);
  if(u<.5){const g=1-u/.5;c.globalAlpha=g*(SHAPE[e.type]?.5:.75);c.drawImage(W0.glow,e.x-R*1.3,e.y-R*1.3,R*2.6,R*2.6);c.globalAlpha=1}
  c.globalAlpha=fade;const sh=SHAPE[e.type];
  if(sh){const d=R*(1-Math.exp(-u*5.5)),gy=46*q*q,r0=(R>190?8.6:6.4)*(1-q*.25);sh.forEach((p,k)=>{c.fillStyle=p[1];c.beginPath();p[0].forEach((z,i)=>{const x=e.x+z[0]*d,y=e.y+z[1]*d+gy,r=r0*(1+.2*sin(u*14+i*1.7+k));c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)});c.fill()});c.globalAlpha=1;return}
  const N=e.type==='willow'?30:e.type==='sprinkle'?44:54,ex=1-Math.exp(-u*(e.type==='willow'?2.6:4)),g=(e.type==='willow'?230:120)*u*u*.5;
  for(let k=0;k<2;k++){c.fillStyle=c.strokeStyle=e.col[k];c.beginPath();
    for(let i=k;i<N;i+=2){const a=i*2.39996+e.s,z=.3+.7*Math.sqrt((i+.5)/N),dx=cos(a)*z*R,dy=sin(a)*z*R,x=e.x+dx*ex,y=e.y+dy*ex+g;
      if(e.type==='willow'){const b=Math.max(0,u-.34),bx=1-Math.exp(-b*2.6);c.moveTo(e.x+dx*bx,e.y+dy*bx+115*b*b);c.lineTo(x,y)}
      else if(e.type==='sprinkle'){const w=a+u*6,l=12*(1-q*.3),C=cos(w)*l,S=sin(w)*l;c.moveTo(x-C,y-S);c.lineTo(x+C,y+S)}
      else{const r=11.5*(1-q*.55);c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}}
    if(e.type==='ball')c.fill();else{c.lineWidth=e.type==='willow'?8*(1-q*.5):13*(1-q*.3);c.lineCap='round';c.stroke()}}
  c.globalAlpha=1}

/* ---------- renderer for one window onto the world ---------- */
function Wall(canvas,style,x0,w){this.cv=canvas;this.c=canvas.getContext('2d',{alpha:false});this.style='night';this.P=STYLES.night;this.x0=x0;this.w=w;this.build()}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
Wall.prototype.build=function(){
  const k=this.k=this.cv.width/this.w,P=this.P,x0=this.x0,w=this.w;
  const layer=(h,oy)=>{const cv=mk(w*k,h*k),c=cv.getContext('2d');c.scale(k,k);c.translate(-x0,oy||0);return[cv,c]};
  const spr=(W2,H2,f)=>{const m=mk(W2*k,H2*k),g=m.getContext('2d');g.scale(k,k);g.translate(W2/2,H2/2);f(g);return m};
  let q=layer(H),c=q[1];this.sky=q[0];
  const g=c.createLinearGradient(0,0,0,H);P.sky.forEach((s,i)=>g.addColorStop(i/2,s));c.fillStyle=g;c.fillRect(x0,0,w,H);
  for(let i=0;i<330;i++){const r=1.4+rnd(i+900)*3;c.globalAlpha=.35+rnd(i+70)*.6;ell(c,rnd(i)*W,rnd(i+500)*800,r,r,P.star)}c.globalAlpha=1;
  // scoop mountains
  const FL=[P.mulb,'#7f9150','#D9A25F','#B5475F'];
  q=layer(700,0);this.far=q[0];for(let i=0;i<15;i++)mound(q[1],P,-60+i*420+rnd(i+4)*90,460,190+rnd(i+15)*90,FL[(i*3+(i>>2))%4],i);
  // icons, baseline at 640 of 760
  q=layer(760,0);this.near=q[0];c=q[1];
  const put=(f,x,s)=>{if(x<x0-420||x>x0+w+420)return;c.save();c.translate(x,640);c.scale(s*.72,s*.72);f(c,P);c.restore()};
  put(sydney,330,1.02);put(tokyo,960,1);put(dubai,1590,1);put(raouche,2300,1.12);put(cedar,2880,1.08);put(baalbek,3460,1.02);put(paris,4170,1.02);put(london,4840,.98);put(newyork,5430,1.08);
  // cream ground
  q=layer(460,0);this.snow=q[0];c=q[1];const hill=(y,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,460);for(let x=0;x<=W;x+=40)c.lineTo(x,y+12*sin(x/W*TAU*9)+7*sin(x/W*TAU*21+1));c.lineTo(W,460);c.closePath();c.fill()};hill(30,P.snowSh);hill(48,P.snow);
  for(let i=0;i<120;i++){c.save();c.translate(rnd(i+3)*W,66+rnd(i+60)*14);c.rotate(i);rect(c,-7,-3.5,14,7,i%3?P.pist:P.pistSh);c.restore()}
  this.mini=spr(52,104,g2=>{g2.translate(0,18);g2.scale(.27,.27);booza(g2,P)});
  this.glow=spr(300,300,g2=>{const r=g2.createRadialGradient(0,0,0,0,0,150);r.addColorStop(0,'rgba(255,236,200,.95)');r.addColorStop(.35,'rgba(247,200,115,.4)');r.addColorStop(1,'rgba(247,200,115,0)');g2.fillStyle=r;g2.fillRect(-150,-150,300,300)});
  this.layoutText();
};
function star8(c,x,y,r,col){c.save();c.translate(x,y);c.fillStyle=col;for(let i=0;i<2;i++){c.rotate(Math.PI/4);c.fillRect(-r*.7,-r*.7,r*1.4,r*1.4)}c.restore()}

function mound(c,P,x,y,R,col,n){ // scoop mountain
  const e=()=>{c.beginPath();c.ellipse(x,y,R,R*.95,0,Math.PI,0);c.lineTo(x+R,y+260);c.lineTo(x-R,y+260);c.closePath()};
  c.save();e();c.fillStyle=col;c.fill();c.clip();
  c.fillStyle='rgba(43,4,9,.16)';c.beginPath();c.ellipse(x+R*.35,y+R*.2,R*.95,R*1.05,0,0,TAU);c.rect(x-R*2,y-R*2,R*4,R*4);c.fill('evenodd');
  const drip=(dy,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(x-R,y-R*1.1);c.lineTo(x-R,y-R*.45+dy);const m=9,wd=2*R/m;for(let i=0;i<m;i++){const X=x-R+i*wd,d=R*(.12+rnd(n*9+i)*.34);c.lineTo(X,y-R*.5+dy);c.lineTo(X,y-R*.5+dy+d);c.arc(X+wd*.3,y-R*.5+dy+d,wd*.3,Math.PI,0,true);c.lineTo(X+wd*.6,y-R*.5+dy);c.arc(X+wd*.8,y-R*.5+dy,wd*.2,Math.PI,0)}c.lineTo(x+R,y-R*1.1);c.closePath();c.fill()};
  drip(12,P.snowSh);drip(0,P.snow);
  for(let i=0;i<16;i++){c.save();c.translate(x-R*.6+rnd(n*17+i)*R*1.2,y-R*.88+rnd(n*5+i)*R*.34);c.rotate(i);c.fillStyle=i%3?P.pistSh:RED;c.fillRect(-8,-4.5,16,9);c.restore()}
  c.restore()}

Wall.prototype.layoutText=function(){
  const c=this.c,P=this.P,k=this.k,night=this.style==='night',L=this.letters=[];
  const add=(txt,cx,y,size,maxw,hang)=>{c.font=size+'px BBGumners';const ink=()=>{const m=c.measureText(txt);return[m.actualBoundingBoxLeft,m.actualBoundingBoxRight]};c.textAlign='left';let b=ink();if(b[0]+b[1]>maxw){size*=maxw/(b[0]+b[1]);c.font=size+'px BBGumners';b=ink()}
    const x=cx-(b[1]-b[0])/2;for(let i=0;i<txt.length;i++){const ax=c.measureText(txt.slice(0,i)).width,aw=c.measureText(txt[i]).width;if(txt[i]!==' ')L.push({ch:txt[i],x:x+ax+aw/2,y:y,size:size,w:aw,hang:hang})}return size};
  const save=c.getTransform();c.setTransform(1,0,0,1,0,0);
  const same=add('Happy',960,665,600,1560);add('New',2880,665,same,1560);add('Year',4800,665,same,1560);
  c.setTransform(save);
  for(const q of L){const pad=q.size*.5,cw=q.w+pad*2,ch=q.size*2;if(q.x+cw/2<this.x0-60||q.x-cw/2>this.x0+this.w+60)continue;
    const cv=mk(cw*k,ch*k),g=cv.getContext('2d');g.scale(k,k);g.font=q.size+'px BBGumners';g.textAlign='center';g.textBaseline='alphabetic';const X=cw/2,Y=q.size*1.4;
    g.fillStyle=P.letterSh;for(let i=Math.round(q.size*.045);i>0;i-=2)g.fillText(q.ch,X+i,Y+i);
    g.fillStyle=P.letter;g.fillText(q.ch,X,Y);
    if(night||q.hang||q.size>300){const o=mk(cw*k,ch*k),h=o.getContext('2d');h.scale(k,k);h.font=g.font;h.textAlign='center';h.fillText(q.ch,X,Y);h.globalCompositeOperation='source-in';
      const m=mk(cw*k,ch*k),e=m.getContext('2d');e.scale(k,k);const n=Math.round(q.w/6);
      for(let i=0;i<n;i++){const z=rnd(i+q.x);e.save();e.translate(X-q.w/2+rnd(i*3+q.x)*q.w,Y-q.size*.72+z*z*q.size*.62);e.rotate(i*1.7);const z2=Math.min(1,q.size/360);e.scale(z2,z2);e.fillStyle=night?(i%4===0?RED:i%2?P.pistSh:P.pist):CR;e.fillRect(-9,-5,18,10);e.restore()}
      h.drawImage(m,0,0,cw,ch);g.drawImage(o,0,0,cw,ch)}
    q.cv=cv;q.cw=cw;q.chh=ch}
};


/* ---------- one frame. time: seconds on the clock, so each loop ends on the minute; now: real time for the countdowns ---------- */
Wall.prototype.draw=function(time,now){
  if(now===undefined)now=time;
  const c=this.c,P=this.P,k=this.k,x0=this.x0,w=this.w,t=((time%LOOP)+LOOP)%LOOP,v=[x0,x0+w];
  c.setTransform(1,0,0,1,0,0);c.drawImage(this.sky,0,0);c.setTransform(k,0,0,k,-x0*k,0);
  const p=t%PAIR,tour=p<13?1-io(p01(p,0,1)):io(p01(p,13.9,15)),low=LOWER*(1-tour);
  c.drawImage(this.far,x0,275+tour*160+low,w,700);
  // fireworks sit behind the icons
  for(const e of SHOW){const u=((t-e.t+LOOP+2)%LOOP)-2;if(u<-1.15||u>3.4||e.x<v[0]-e.r-60||e.x>v[1]+e.r+60)continue;firework(c,this,e,u)}
  if(tour>0)c.drawImage(this.near,x0,GROUND-600+low+(1-tour)*760,w,760);
  c.drawImage(this.snow,x0,GROUND-60+low,w,460);

  this.message(c,P,t,v,now);this.info(c,P,t,v,now);
};
// The opening time. On the TVs newyear.html shows it as plain text above the canvas, so it stays up even if a TV stops drawing.
// strip=true draws the same thing on the canvas (demo only).
Wall.prototype.info=function(c,P,t,v,now){if(!this.strip)return;
  if(!opening(t)){for(const x of[960,2880,4800])if(x>v[0]&&x<v[1]){c.font='140px BBKollektif';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=P.sub;c.fillText(short(now),x,1022)}return}
  lines(now).forEach((q,i)=>{const x=960+i*1920;if(x<v[0]||x>v[1])return;c.textAlign='center';c.textBaseline='alphabetic';
  c.font=BIG+'px BBKollektif';const m=c.measureText(q[0]).width;if(m>1800)c.font=BIG*1800/m+'px BBKollektif';c.fillStyle=P.sub;c.fillText(q[0],x,922);c.font='62px BBKollektif';c.fillStyle=P.dk;c.fillText(q[1],x,1054)})};
const BIG=270;
Wall.prototype.message=function(c,P,t,v,now){
  t%=PAIR;const T0=0,T1=13.4;if(t>T1+1.1)return;
  this.letters.forEach((q,i)=>{if(!q.cv)return;const b=T0+.7+((q.x%1920)/1920)*.7,a=p01(t,b,b+.6);if(a<=0)return;
    const e=T1+(i%5)*.05,g=p01(t,e,e+.6),s=Math.min(1.06,back(a))*(1-inn(g));if(s<=0)return;
    c.save();c.translate(q.x,q.y-q.size*.3+sin(t*2.2+i*.8)*8);c.rotate(sin(t*2.2+i*.8)*.018+(1-a)*-.5);c.scale(s,s);c.drawImage(q.cv,-q.cw/2,-q.size*1.1,q.cw,q.chh);c.restore()})};
window.NewYearWall={Wall:Wall,lines:lines,short:short,opening:opening,BIG:BIG,LOOP:LOOP,
  fonts:()=>Promise.all([document.fonts?document.fonts.load('80px BBGumners','Happy'):0,document.fonts?document.fonts.load('80px BBKollektif','Hey'):0]).catch(()=>{})};
})();
