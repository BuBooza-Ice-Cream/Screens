/* BuBooza Christmas wall: one 5760x1080 world shown through three 1920x1080 windows.
   60-second loop driven by the clock, so every screen is always on the same frame. */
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
 night:{sky:['#5c0c17','#96192a','#c93a48'],star:CR,moon:'#FBE9C6',moonEdge:'#E4C48C',sil:'#1c0307',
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

/* ---------- reindeer, facing right ---------- */
function deer(c,P,o){
  const ph=o.ph,far=P.isSil?P.sil:P.deerSh;
  const leg=(x,y,a,front,col)=>{const s=sin(a),k=cos(a);const th=s*.75+(front?.1:-.1),L1=74,L2=78;
    const kx=x+sin(th)*L1,ky=y+cos(th)*L1,b=th+(front?-1:1)*(.35+.55*Math.max(0,front?k:-k))*(front?1:-1)*(front?1:1);
    const b2=front?th-(.25+.9*Math.max(0,k)):th-(.35+.7*Math.max(0,k));
    const fx=kx+sin(b2)*L2,fy=ky+cos(b2)*L2;
    limb(c,[x,y,kx,ky],40,col);limb(c,[kx,ky,fx,fy],25,col);
    limb(c,[fx,fy,fx+sin(b2)*14,fy+cos(b2)*14],29,P.isSil?col:P.ink)};
  leg(-92,20,ph+.7,false,far);leg(98,24,ph+3.6,true,far);
  // tail
  c.save();c.translate(-148,-46);c.rotate(-.6+sin(ph*2)*.25);ell(c,-20,0,34,17,P.belly);c.restore();
  // body
  shape(c,'M-158 -20 C-168 -92 -80 -100 20 -88 C70 -84 112 -110 142 -70 C168 -34 158 44 110 58 C60 70 20 44 -30 48 C-80 54 -148 62 -158 -20Z',P.deer);
  if(!P.isSil){shape(c,'M-100 44 C-60 26 40 24 110 58 C60 70 20 46 -30 48 C-60 50 -84 52 -100 44Z',P.belly);
    for(const q of[[-108,-58,11],[-76,-74,8],[-64,-48,9],[-30,-70,8]])ell(c,q[0],q[1],q[2],q[2]*.8,P.belly)}
  leg(-112,14,ph,false,P.deer);leg(112,18,ph+2.9,true,P.deer);
  // neck + head, turning with o.look
  c.save();c.translate(112,-52);c.rotate((o.look||0)*.45);
  shape(c,'M-46 26 C-30 -50 10 -110 36 -160 L104 -130 C84 -80 66 -20 48 44 Z',P.deer);
  if(!P.isSil){curve(c,'M-34 2 C-8 26 26 34 52 26',26,P.red);for(const q of[[-26,12],[2,26],[32,32]])ell(c,q[0],q[1]+8,11,11,P.gold)}
  c.translate(70,-150);c.rotate((o.look||0)*.7+sin(ph)*.04);
  // antlers
  curve(c,'M0 -34 C-6 -80 -50 -96 -46 -150 M-22 -84 C-50 -84 -72 -96 -76 -120 M-44 -118 C-30 -128 -22 -140 -20 -158',15,P.isSil?P.sil:P.horn);
  curve(c,'M26 -36 C34 -78 12 -104 36 -150 M27 -84 C48 -92 62 -106 62 -128 M24 -108 C8 -116 0 -130 0 -146',15,P.isSil?P.sil:P.horn);
  // ears
  c.save();c.translate(-34,-24);c.rotate(-.35+sin(ph*2)*.12);ell(c,-28,0,36,16,P.deer);if(!P.isSil)ell(c,-28,2,24,8,P.belly);c.restore();
  const m=0,sp=o.wow||0;
  ell(c,8,0,62,50,P.deer);ell(c,72,12-m*6,52,36,P.isSil?P.sil:P.belly,-.05-m*.2);
  ell(c,114,-4-m*14,o.lead?25:18,o.lead?23:15,o.lead?(P.isSil?P.sil:'#E0293C'):P.ink);
  if(!P.isSil){if(o.lead)ell(c,107,-12-m*14,7,5,'#FFD9CF');
    ell(c,30,-16,17,20,'#fff');ell(c,35+(o.look||0)*3,-16+clamp((o.look||0)*9,-9,9),9,12,P.ink);ell(c,38,-21+clamp((o.look||0)*9,-9,9),3.4,4,'#fff');
    if(sp>.3)ell(c,84,30,9,11,P.ink);else curve(c,'M62 30 C76 40 92 38 102 28',5,P.ink)}
  c.restore();
}

/* ---------- Santa in the sleigh ---------- */
function handAt(o){const l=o.lick||0,s=o.shock||0;return[lerp(lerp(214,196,l),250,s),lerp(lerp(-96,-34,l),-330+sin((o.t||0)*13)*18,s)]}
function santa(c,P,o){
  const t=o.t,l=o.lick||0,s=o.shock||0,S=P.isSil;
  // runner
  curve(c,'M-300 186 L230 186 C350 186 408 130 372 78',22,S?P.sil:P.line||P.gold);
  curve(c,'M-190 90 L-206 182 M150 90 L166 182',20,S?P.sil:P.line||P.gold);
  // sack with cones in it
  c.save();c.translate(-205,-120);c.rotate(sin(t*3)*.02);
  if(!S){c.save();c.translate(-30,-120);c.rotate(-.35);c.scale(.6,.6);booza(c,P);c.restore();c.save();c.translate(34,-132);c.rotate(.2);c.scale(.52,.52);booza(c,P);c.restore()}
  shape(c,'M-92 60 C-130 -40 -90 -110 -40 -128 L44 -128 C100 -100 120 -20 90 70Z',S?P.sil:P.creamSh);
  if(!S){curve(c,'M-50 -112 C-20 -100 20 -100 52 -112',14,P.red);curve(c,'M-62 -40 C-70 -10 -66 20 -58 40 M52 -50 C64 -20 62 10 56 30',7,P.gold)}
  else ell(c,0,-140,60,34,P.sil);
  c.restore();
  // rein arm
  limb(c,[40,-170,130,-120,236,-96],50,P.redSh);ell(c,246,-94,27,25,P.dk);
  // body
  const b=sin(t*3.2)*4;
  c.save();c.translate(0,b);
  shape(c,'M-150 60 C-160 -90 -110 -230 10 -232 C120 -230 158 -90 150 60Z',P.red);
  if(!S){shape(c,'M36 -230 C70 -150 78 -40 72 60 L112 60 C116 -50 104 -160 70 -222Z',P.cream)}
  // head
  c.save();c.translate(20,-250);c.rotate(l*.13-s*.1+sin(t*3.2)*.015);c.translate(l*12,0);
  const g=o.gust||0,fl=sin(t*(7+g*16))*(10+g*20)-g*55;
  c.fillStyle=P.red;c.beginPath();c.moveTo(-72,-92);c.bezierCurveTo(-60,-190,40,-200,30,-196);c.bezierCurveTo(-40,-240,-120,-220+fl,-196,-150+fl);c.bezierCurveTo(-150,-160+fl,-110,-150,-84,-96);c.lineTo(92,-92);c.bezierCurveTo(92,-150,70,-190,20,-200);c.lineTo(-60,-170);c.closePath();c.fill();
  ell(c,-202,-142+fl,30,30,P.cream);if(P.line){c.strokeStyle=P.line;c.lineWidth=6;c.stroke()}
  ell(c,14,-40,86,80,P.skin);
  if(!S){ell(c,-66,-36,16,20,P.skin)}
  // beard
  c.fillStyle=P.cream;c.beginPath();c.moveTo(-70,-46);
  for(let i=0;i<=8;i++){const a=Math.PI-i/8*Math.PI,ax=14+cos(a)*92,ay=-26+sin(a)*(112+(i%2)*8);const pa=Math.PI-(i-.5)/8*Math.PI;if(i)c.quadraticCurveTo(14+cos(pa)*122,-26+sin(pa)*146,ax,ay);else c.lineTo(ax,ay)}
  c.bezierCurveTo(100,-36,96,-20,84,-14);c.bezierCurveTo(50,6,-20,6,-46,-20);c.closePath();c.fill();
  if(P.line){c.strokeStyle=P.line;c.lineWidth=6;c.stroke()}
  if(!S){
    // mouth and tongue
    if(s>.3)ell(c,40,22,17,24*s,P.ink);
    else if(l>.3||o.chew){const q=o.chew?sin(t*13)*3:0;c.strokeStyle=P.ink;c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(42,4+q,19,.35,Math.PI-.35);c.stroke()}
    else{c.fillStyle=P.ink;c.beginPath();c.arc(40,8,20,.1,Math.PI-.1);c.fill()}
    ell(c,-22,-22,19,14,P.cheek);ell(c,84,-24,12,13,P.cheek);
    // moustache, nose
    ell(c,8,-2,42,17,P.creamSh,-.22);ell(c,70,-2,34,16,P.creamSh,.25);
    ell(c,46,-24,24,21,P.cheek);if(o.messy){ell(c,92,-6,11,9,'#fff');ell(c,80,4,7,6,P.pist)}ell(c,40,-31,7,5,'rgba(255,255,255,.55)');
    // eyes
    const ex=(o.lookx||0)*6,ey=(o.looky||0)*6;
    for(const x of[8,64]){if(s>.3){ell(c,x,-58,17,21,'#fff');ell(c,x+ex,-58+ey,7,8,P.ink)}
      else if(l>.6||o.chew){c.strokeStyle=P.ink;c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(x,-48,13,Math.PI+.25,-.25);c.stroke()}
      else{const bl=(t%3.7)<.12?.15:1;ell(c,x+2,-56,8.5,12*bl,P.ink);ell(c,x+5,-60,2.8,3.4*bl,'#fff')}}
    limb(c,[-8,-84-s*12,14,-90-s*12],12,P.cream);limb(c,[56,-90-s*12,78,-84-s*12],12,P.cream);
  }
  // brim
  limb(c,[-70,-100,90,-104],44,P.cream);if(P.line)curve(c,'M-70 -78 L90 -82',5,P.creamSh);
  c.restore();c.restore();
  // sleigh body
  const body='M-352 -176 C-404 -186 -414 -134 -374 -118 C-338 -100 -350 30 -262 92 C-220 122 160 122 226 92 C312 52 322 -24 384 -34 C432 -44 424 -104 374 -100 C322 -96 296 -60 270 -26 C246 4 190 6 130 -4 C20 -20 -170 6 -226 -64 C-262 -108 -276 -166 -352 -176Z';
  shape(c,body,P.sleigh);
  if(!S){curve(c,'M-350 -156 C-292 -150 -282 -92 -240 -46 C-178 22 20 -2 130 16 C196 24 252 22 284 -14 C308 -46 330 -78 374 -80',11,P.gold);
    curve(c,'M-300 40 C-280 70 -262 84 -240 92 C-200 104 150 104 214 78',7,P.gold);
    c.fillStyle=P.cream;c.font='76px BBGumners';c.textAlign='center';c.textBaseline='alphabetic';c.fillText('BuBooza',-26,72)}
  // cone arm
  const h=handAt(o),el=[lerp(130,140,s),lerp(-60,-210,s)];
  c.save();c.translate(0,b*.6);
  limb(c,[52,-150,el[0],el[1],h[0]-6,h[1]+4],58,S?P.sil:P.red);
  if(!S&&!P.line)curve(c,'M62 -124 L'+Math.round(el[0]-6)+' '+Math.round(el[1]+22),6,P.redSh);
  if(o.cone){c.save();c.translate(h[0]+10,h[1]);c.rotate(.1-l*.16+(o.shake||0));booza(c,P,{jig:l*sin(t*9)*.5+(o.shake||0)*12,tip:o.tip,empty:o.empty});c.restore()}
  const dx=h[0]-el[0],dy=h[1]-el[1],q=Math.hypot(dx,dy);
  limb(c,[h[0]-dx/q*42-dy/q*16,h[1]-dy/q*42+dx/q*16,h[0]-dx/q*42+dy/q*16,h[1]-dy/q*42-dx/q*16],40,P.cream);
  ell(c,h[0],h[1],31,29,P.dk);
  if(o.cone){limb(c,[h[0]-8,h[1]-14,h[0]+30,h[1]-16],17,P.dk);limb(c,[h[0]-8,h[1]+6,h[0]+32,h[1]+4],17,P.dk)}
  else for(let i=-1;i<2;i++)limb(c,[h[0]+i*12,h[1]-10,h[0]+i*22,h[1]-42],15,P.dk);
  c.restore();
}

/* ---------- flight paths ---------- */
const MOON=[2880,365];
const passA=s=>[s-200,470-150*sin(clamp(s/5960,0,1)*Math.PI)+34*sin(s/330)];             // left to right
const LOOPR=290,passL=s=>{const a=5960-MOON[0];if(s<a)return[5960-s,MOON[1]+LOOPR+26*sin((a-s)/300)*Math.min(1,(a-s)/300)];  // right to left, looping the moon
  const c=TAU*LOOPR;if(s<a+c){const q=(s-a)/LOOPR;return[MOON[0]-sin(q)*LOOPR,MOON[1]+cos(q)*LOOPR]}s-=a+c;return[MOON[0]-s,MOON[1]+LOOPR-s*.13]};
const passE=s=>[s-200,176+14*sin(s/300)];
function team(c,P,path,s,k,dir,t,o,view){ // whole team follows the path, element by element
  const at=d=>{const a=path(d),b=path(d+6);return[a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])]};
  const off=[0,640,1090,1540,1990],pos=off.map(q=>at(s+q*k)); // sleigh is at s
  c.strokeStyle=P.isSil?P.sil:P.gold;c.lineWidth=5;c.beginPath();
  for(let i=0;i<pos.length;i++){const a=pos[i][2],X=pos[i][0]+sin(a)*60*k*dir,Y=pos[i][1]-cos(a)*60*k*dir;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke();
  for(let i=pos.length-1;i>=0;i--){const p=pos[i];if(p[0]<view[0]-420||p[0]>view[1]+420)continue;
    c.save();c.translate(p[0],p[1]);c.rotate(p[2]);c.scale(k,k*dir);
    if(i)deer(c,P,{ph:t*11-i*.9,lead:i===4});else santa(c,P,Object.assign({t:t},o));c.restore()}
}

/* ---------- renderer for one window onto the world ---------- */
function Wall(canvas,style,x0,w){this.cv=canvas;this.c=canvas.getContext('2d',{alpha:false});this.style=style;this.P=STYLES[style];this.S=silOf(this.P);this.x0=x0;this.w=w;this.build()}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
Wall.prototype.build=function(){
  const k=this.k=this.cv.width/this.w,P=this.P,x0=this.x0,w=this.w,night=this.style==='night';
  // sky
  let cv=this.sky=mk(w*k,H*k),c=cv.getContext('2d');c.scale(k,k);c.translate(-x0,0);
  const g=c.createLinearGradient(0,0,0,H);P.sky.forEach((q,i)=>g.addColorStop(i/2,q));c.fillStyle=g;c.fillRect(x0,0,w,H);
  for(let i=0;i<(night?210:70);i++){const x=rnd(i)*W,y=rnd(i+500)*760,r=night?1.5+rnd(i+900)*3.2:0;
    if(night){c.globalAlpha=.35+rnd(i+70)*.6;ell(c,x,y,r,r,P.star)}else star8(c,x,y,8+rnd(i+90)*16,P.star)}
  c.globalAlpha=1;
  // hills: far row, village, near snow. 520 tall
  cv=this.far=mk(w*k,800*k);c=cv.getContext('2d');c.scale(k,k);c.translate(-x0,180);
  // giant scoop mountains in the flavours, each with a dripping snow cap
  const FL=[P.mulb,'#7f9150','#D9A25F','#B5475F'];
  for(let i=0;i<15;i++)mound(c,P,-60+i*420+rnd(i+4)*90,330,230+rnd(i+15)*90,FL[(i*3+(i>>2))%4],i);
  cv=this.near=mk(w*k,800*k);c=cv.getContext('2d');c.scale(k,k);c.translate(-x0,180);
  for(let i=0;i<26;i++){const x=110+i*226+rnd(i+5)*46,k2=.92+rnd(i)*.3;
    [house,tree,cone,house,snowman,tree,house,cane][i%8](c,P,x,340,k2,i,true)}
  // near snow
  cv=this.snow=mk(w*k,800*k);c=cv.getContext('2d');c.scale(k,k);c.translate(-x0,180);
  c.fillStyle=P.snowSh;hill(c,372);c.fillStyle=P.snow;hill(c,392);
  // mountains that roll past under the sleigh
  this.mounds=FL.map((f,i)=>{const m=mk(760*k,640*k),g=m.getContext('2d');g.scale(k,k);mound(g,P,380,360,340,f,i+30);return m});
  // moon
  const R=190;cv=this.moon=mk((R*2+80)*k,(R*2+80)*k);c=cv.getContext('2d');c.scale(k,k);c.translate(R+40,R+40);
  scoop(c,0,0,R,P.moon,null,null,4);
  c.save();c.globalAlpha=.55;for(const q of[[-90,-60,40],[60,-110,26],[96,30,46],[-40,80,34],[-140,40,20],[20,-10,18]])ell(c,q[0],q[1],q[2],q[2]*.8,P.moonEdge);c.restore();
  c.save();for(let i=0;i<60;i++){const a=rnd(i+1)*TAU,q=R*(.35+.6*Math.sqrt(rnd(i+200)));c.save();c.translate(cos(a)*q,sin(a)*q*.92);c.rotate(i);c.fillStyle=night?(i%3?P.pistSh:P.pist):CR;c.fillRect(-8,-5,16,10);c.restore()}c.restore();
  this.layoutText();
};
function hill(c,y){c.beginPath();c.moveTo(0,600);for(let x=0;x<=W;x+=40)c.lineTo(x,y+18*sin(x/W*TAU*7)+12*sin(x/W*TAU*17+1));c.lineTo(W,600);c.closePath();c.fill()}
function star8(c,x,y,r,col){c.save();c.translate(x,y);c.fillStyle=col;for(let i=0;i<2;i++){c.rotate(Math.PI/4);c.fillRect(-r*.7,-r*.7,r*1.4,r*1.4)}c.restore()}
function mound(c,P,x,y,R,col,n){ // scoop mountain
  const e=()=>{c.beginPath();c.ellipse(x,y,R,R*.95,0,Math.PI,0);c.lineTo(x+R,y+260);c.lineTo(x-R,y+260);c.closePath()};
  c.save();e();c.fillStyle=col;c.fill();c.clip();
  c.fillStyle='rgba(43,4,9,.16)';c.beginPath();c.ellipse(x+R*.35,y+R*.2,R*.95,R*1.05,0,0,TAU);c.rect(x-R*2,y-R*2,R*4,R*4);c.fill('evenodd');
  const drip=(dy,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(x-R,y-R*1.1);c.lineTo(x-R,y-R*.45+dy);const m=9,wd=2*R/m;for(let i=0;i<m;i++){const X=x-R+i*wd,d=R*(.12+rnd(n*9+i)*.34);c.lineTo(X,y-R*.5+dy);c.lineTo(X,y-R*.5+dy+d);c.arc(X+wd*.3,y-R*.5+dy+d,wd*.3,Math.PI,0,true);c.lineTo(X+wd*.6,y-R*.5+dy);c.arc(X+wd*.8,y-R*.5+dy,wd*.2,Math.PI,0)}c.lineTo(x+R,y-R*1.1);c.closePath();c.fill()};
  drip(12,P.snowSh);drip(0,P.snow);
  for(let i=0;i<16;i++){c.save();c.translate(x-R*.6+rnd(n*17+i)*R*1.2,y-R*.88+rnd(n*5+i)*R*.34);c.rotate(i);c.fillStyle=i%3?P.pistSh:RED;c.fillRect(-8,-4.5,16,9);c.restore()}
  c.restore()}
function house(c,P,x,y,k,i){c.save();c.translate(x,y);c.scale(k,k);const hh=112+rnd(i+31)*46,ww=136+rnd(i+77)*40;
  c.fillStyle='#5a0c15';c.fillRect(-ww/2,-hh,ww,hh+80);
  // scoop roof with a cream swirl of snow and a star
  const f=[P.pist,P.mulb,P.snow,'#E3AE6B'][(i*7>>1)%4];scoop(c,0,-hh-6,ww*.62,f,null,null,i);
  if(f!==P.snow){c.save();c.beginPath();c.rect(-ww,-hh-ww,ww*2,ww*.72);c.clip();scoop(c,0,-hh-10,ww*.58,P.snow,null,null,i+2);c.restore();for(let q=-1;q<2;q++)ell(c,q*ww*.27,-hh-ww*.27,ww*.13,ww*.13,P.snow)}
  star8(c,0,-hh-ww*.6-14,13,P.win);
  c.fillStyle=P.win;const arch=(ax,ay,aw,ah)=>{c.beginPath();c.moveTo(ax-aw/2,ay);c.lineTo(ax-aw/2,ay-ah);c.arc(ax,ay-ah,aw/2,Math.PI,0);c.lineTo(ax+aw/2,ay);c.fill()};
  arch(-ww*.27,-22,30,24);arch(ww*.27,-22,30,24);arch(0,20,34,46);c.restore()}
function cone(c,P,x,y,k){c.save();c.translate(x,y-30);c.scale(k*.92,k*.92);c.rotate(sin(x)*.07);booza(c,P);star8(c,2,-326,14,P.win);c.restore()}
function snowman(c,P,x,y,k){c.save();c.translate(x,y);c.scale(k,k);
  limb(c,[-50,-104,-104,-146],8,'#5a2c18');limb(c,[50,-104,104,-150],8,'#5a2c18');
  scoop(c,0,0,82,P.snow,P.snowSh,null,1);scoop(c,0,-98,60,P.snow,P.snowSh,null,2);
  limb(c,[-40,-146,40,-146],18,P.red);limb(c,[26,-142,34,-100],16,P.red);
  scoop(c,0,-182,44,P.snow,P.snowSh,null,3);
  ell(c,-10,-190,5,6.5,P.ink);ell(c,18,-190,5,6.5,P.ink);c.fillStyle='#E58A3C';c.beginPath();c.moveTo(4,-182);c.lineTo(46,-174);c.lineTo(4,-168);c.fill();
  for(const q of[-118,-92,-20])ell(c,6,q,6,6,P.ink);
  // wafer cone hat
  c.save();c.translate(0,-214);c.rotate(-.12);c.fillStyle=P.cone;c.beginPath();c.moveTo(-34,4);c.lineTo(-13,-74);c.lineTo(13,-74);c.lineTo(34,4);c.closePath();c.fill();curve(c,'M-27 -20 L27 -20 M-20 -46 L20 -46',4,P.coneSh);ell(c,0,-80,17,16,P.red);c.restore();c.restore()}
function cane(c,P,x,y,k){c.save();c.translate(x,y);c.scale(k,k);const d='M0 40 L0 -170 C0 -250 96 -250 96 -176';curve(c,d,30,P.snow);c.setLineDash([22,24]);c.lineCap='butt';c.strokeStyle=P.red;c.lineWidth=30;c.stroke(P2(d));c.setLineDash([]);c.restore()}
function tree(c,P,x,y,k){c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=P.coneSh;c.fillRect(-14,-30,28,100);
  for(const q of[[-54,78],[-128,62],[-190,45],[-236,28]]){scoop(c,0,q[0],q[1],q[0]%4?'#869b55':'#738744',null,null,q[1]);
    c.save();c.beginPath();c.rect(-90,q[0]-q[1]*1.2,180,q[1]*.75);c.clip();scoop(c,0,q[0],q[1]*.95,P.snow,null,null,2);c.restore();for(let n=-1;n<2;n++)ell(c,n*q[1]*.42,q[0]-q[1]*.46,q[1]*.19,q[1]*.17,P.snow)}
  star8(c,0,-276,17,P.win);c.restore()}

/* wind: curling streaks sweeping left to right behind a moving front */
function wind(c,front,v,y0,y1,a){c.lineCap='round';c.strokeStyle='#FFF3DA';for(let i=0;i<9;i++){const y=lerp(y0,y1,(i+.5)/9),x=front-rnd(i+60)*900,L=420+rnd(i+80)*520,r=26+rnd(i+90)*34,up=i%2?1:-1;if(x+80<v[0]||x-L>v[1])continue;
  c.globalAlpha=a*(.45+rnd(i+20)*.45);c.lineWidth=6+rnd(i+33)*6;c.beginPath();for(let q=0;q<=12;q++){const X=x-L+L*q/12,Y=y+sin(q/12*TAU+i)*14;q?c.lineTo(X,Y):c.moveTo(X,Y)}const Y=y+sin(TAU+i)*14;c.arc(x,Y-up*r,r,up*Math.PI/2,up*(Math.PI/2-4.6),up>0);c.stroke()}c.globalAlpha=1}

/* ---------- lettering ---------- */
Wall.prototype.layoutText=function(){
  const c=this.c,P=this.P,k=this.k,night=this.style==='night',L=this.letters=[];
  const add=(txt,cx,y,size,maxw,hang)=>{c.font=size+'px BBGumners';const ink=()=>{const m=c.measureText(txt);return[m.actualBoundingBoxLeft,m.actualBoundingBoxRight]};c.textAlign='left';let b=ink();if(b[0]+b[1]>maxw){size*=maxw/(b[0]+b[1]);c.font=size+'px BBGumners';b=ink()}
    const x=cx-(b[1]-b[0])/2;for(let i=0;i<txt.length;i++){const ax=c.measureText(txt.slice(0,i)).width,aw=c.measureText(txt[i]).width;if(txt[i]!==' ')L.push({ch:txt[i],x:x+ax+aw/2,y:y,size:size,w:aw,hang:hang})}return size};
  const save=c.getTransform();c.setTransform(1,0,0,1,0,0);
  if(night){ // one line running across all three screens; no letter sits on a join
    const size=Math.min.apply(0,['Merry','Chri','stmas'].map(q=>{c.font='100px BBGumners';c.textAlign='left';const m=c.measureText(q);return 1560/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)*100}));
    const sz=Math.min(size,560);add('Merry',960,655,sz,9999);add('Chri',2880,655,sz,9999);add('stmas',4800,655,sz,9999);
  }else{add('Merry',960,760,560,1660,1);add('Christmas',2880,720,560,1780,1);add('from the',4800,262,150,1500);add('BuBooza',4800,590,310,1700);add('Family',4800,850,210,1500)}
  c.setTransform(save);
  for(const q of L){const pad=q.size*.5,cw=q.w+pad*2,ch=q.size*2;if(q.x+cw/2<this.x0-60||q.x-cw/2>this.x0+this.w+60)continue;
    const cv=mk(cw*k,ch*k),g=cv.getContext('2d');g.scale(k,k);g.font=q.size+'px BBGumners';g.textAlign='center';g.textBaseline='alphabetic';const X=cw/2,Y=q.size*1.4;
    g.fillStyle=P.letterSh;for(let i=Math.round(q.size*.045);i>0;i-=2)g.fillText(q.ch,X+i,Y+i);
    g.fillStyle=P.letter;g.fillText(q.ch,X,Y);
    if(night||q.hang||q.size>300){const o=mk(cw*k,ch*k),h=o.getContext('2d');h.scale(k,k);h.font=g.font;h.textAlign='center';h.fillText(q.ch,X,Y);h.globalCompositeOperation='source-in';
      const m=mk(cw*k,ch*k),e=m.getContext('2d');e.scale(k,k);const n=Math.round(q.w/6);
      for(let i=0;i<n;i++){const z=rnd(i+q.x);e.save();e.translate(X-q.w/2+rnd(i*3+q.x)*q.w,Y-q.size*.72+z*z*q.size*.62);e.rotate(i*1.7);e.fillStyle=night?(i%4===0?RED:i%2?P.pistSh:P.pist):CR;e.fillRect(-9,-5,18,10);e.restore()}
      h.drawImage(m,0,0,cw,ch);g.drawImage(o,0,0,cw,ch)}
    q.cv=cv;q.cw=cw;q.chh=ch}
};

/* ---------- one frame ---------- */
Wall.prototype.draw=function(time){
  const c=this.c,P=this.P,S=this.S,k=this.k,x0=this.x0,w=this.w,t=((time%LOOP)+LOOP)%LOOP,night=this.style==='night',v=[x0,x0+w];
  c.setTransform(1,0,0,1,0,0);c.drawImage(this.sky,0,0);
  c.setTransform(k,0,0,k,-x0*k,0);
  // camera: rises for the close-up, comes back down
  const up=io(p01(t,12.2,15))-io(p01(t,32,35)),dip=io(p01(t,33,35.5))-io(p01(t,42,44)),msg=io(p01(t,42.6,44.6))-io(p01(t,58.6,60));
  // moon
  const mx=night?MOON[0]:lerp(MOON[0],985,up),my=MOON[1]+(night?up*90:up*10)-msg*820,ms=1+(night?0:up*.95);
  const im=(cv,x,y,W2,H2)=>{if(x<v[1]&&x+W2>v[0])c.drawImage(cv,x,y,W2,H2)};
  if(my>-300)im(this.moon,mx-230*ms,my-230*ms,460*ms,460*ms);
  // clouds stream past while the camera is up
  if(up>.01){c.globalAlpha=up*(night?.28:.6);const sp=(t-12)*900;for(let i=0;i<9;i++){const cs=.7+rnd(i+8)*.9,x=6200-((sp*(.6+cs*.4)+i*760)%6900),y=130+rnd(i+20)*820;if(x>v[0]-420&&x<v[1]+420)cloud(c,x,y,cs,night?CR:'#fff')}c.globalAlpha=1}
  if(up>.01){const sp=(t-12)*620;for(let i=0;i<9;i++){const x=6100-((sp+i*760)%6840);if(x>v[0]-420&&x<v[1]+420)im(this.mounds[i%4],x-380,H-300+(1-up)*420+rnd(i+2)*60,760,640)}}
  // hills
  const lay=(cv,y)=>{if(y-180<H)c.drawImage(cv,x0,y-180,w,800)};
  lay(this.far,540+up*620+dip*50+msg*230);
  // silhouettes: first flight
  if(t>.5&&t<13){const s=(t-1)*640-760;team(c,S,passA,s,.37,1,t,{cone:true},v)}
  // silhouettes: the chase, right to left, round the moon
  lay(this.near,560+up*620+dip*60+msg*200);const sy=560+up*620+dip*60-msg*50;lay(this.snow,sy);this.plop(c,P,t,sy,v);
  if(t>34.5&&t<44.5){const s=(t-35.4)*1130;team(c,S,passL,s-1500,.3,-1,t,{shock:1},v);
  }
  // close-up
  if(t>12.6&&t<33.5)this.close(c,P,t,v);
  // message
  if(t>43.5||t<.05){this.message(c,P,t,v,msg)}
  flakes(c,P,t,v,night);
};
function cloud(c,x,y,k,col){c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=col;c.beginPath();c.arc(-120,0,50,0,TAU);c.arc(-50,-34,70,0,TAU);c.arc(50,-26,62,0,TAU);c.arc(126,4,46,0,TAU);c.rect(-120,0,246,50);c.fill();c.restore()}
function flakes(c,P,t,v,night){for(let i=0;i<190;i++){const n=1+Math.floor(rnd(i)*4)+3,z=rnd(i+11),x=((rnd(i+300)*W+60*sin(t/LOOP*TAU*(2+i%4)+i))%W+W)%W,y=((rnd(i+600)*1140+t/LOOP*1140*n)%1140)-30;if(x<v[0]-20||x>v[1]+20)continue;
  if(i%5===0){c.save();c.translate(x,y);c.rotate(t*TAU/LOOP*(6+i%7)+i);c.fillStyle=night?P.pist:DK;c.fillRect(-8,-4.5,16,9);c.restore()}
  else{c.globalAlpha=night?.55+z*.45:.5+z*.4;ell(c,x,y,3+z*6,3+z*6,P.flake);c.globalAlpha=1}}}

const DX=[2390,3310,4240,5160],FLY=22.7,TIP=1.25,HOPS=[[1.25,2330],[1.1,3250],[1.1,4180],[1.1,5100],[1.15,5640]];
Wall.prototype.close=function(c,P,t,v){
  const inK=out(p01(t,12.8,16.2)),outK=inn(p01(t,30.2,33.4)),shift=-4700*(1-inK)+6400*outK,k=1.2;
  const bite=t<21?Math.max(0,sin(p01(t,16.6,18)*Math.PI),sin(p01(t,19,20.4)*Math.PI)):0,L=io(clamp(bite*1.6,0,1)),chew=(t>17.6&&t<18.8)||(t>20&&t<21);
  const gust=io(p01(t,21,21.6))*(1-io(p01(t,28,29.5))),shock=io(p01(t,FLY+.1,FLY+.5)),shake=t>21.2&&t<FLY?sin(t*46)*.05:0,tip=TIP*inn(p01(t,21.5,FLY));
  const sx=930+shift,sy=765+sin(t*2.1)*14;
  // where each scoop is: tips off the cone, then bounces along the reindeer and drops into the snow below
  const balls=[2,1,0].map((b,j)=>{let u=t-FLY-j*.13;const d=[34,112,184][b],x0=sx+k*(224+sin(TIP)*d),y0=sy+k*(-96-78-cos(TIP)*d);if(u<0)return{b:b,on:t<FLY,x:x0,y:y0,held:true};
    let X=x0,Y=y0;for(let i=0;i<HOPS.length;i++){const h=HOPS[i],lx=h[1]-j*34,ly=i<4?600:1250;if(u<=h[0]){const q=u/h[0],hh=i===4?330:i?400:200;return{b:b,x:lerp(X,lx,q),y:lerp(Y,ly,q)-4*hh*q*(1-q),r:(t-FLY)*7,sq:i&&q<.12?1-q/.12:0}}u-=h[0];X=lx;Y=ly}return null});
  const lead=balls[0]&&!balls[0].held?balls[0]:null;
  c.strokeStyle=P.gold;c.lineWidth=8;c.beginPath();c.moveTo(sx+250*k,sy-94*k);for(let i=0;i<4;i++){const X=DX[i]+shift,Y=770+sin(t*2.1-i-1)*16;c.quadraticCurveTo(X-330,Y+10,X+90*k,Y-46*k)}c.stroke();
  let T=FLY;const hit=HOPS.map(h=>T+=h[0]);
  for(let i=3;i>=0;i--){const e=t-hit[i],dipY=e>0&&e<1.2?Math.exp(-e*4)*sin(e*13)*44:0,wow=e>-.35&&e<1.3?1:0,X=DX[i]+shift,Y=780+sin(t*2.1-i-1)*16+dipY;if(X<v[0]-420||X>v[1]+420)continue;
    c.save();c.translate(X,Y);c.scale(k,k);deer(c,P,{ph:t*(t>30?15:9)-i*1.1,look:-wow*.55*io(clamp((e+.35)*4,0,1)),wow:wow,lead:i===3});c.restore()}
  if(sx>v[0]-640&&sx<v[1]+640){c.save();c.translate(sx,sy);c.rotate(sin(t*2.1+.6)*.018-outK*.12);c.scale(k,k);
    const f=lead||{x:6000,y:700},dx=f.x-sx,dy=f.y-(sy-370),q=Math.hypot(dx,dy)||1;
    santa(c,P,{t:t,lick:L,chew:chew,messy:t>17.4&&t<30,shock:shock,gust:gust,cone:true,empty:t>=FLY,tip:tip,shake:shake,lookx:dx/q,looky:dy/q});c.restore()}
  for(const b of balls){if(!b||b.held&&t<FLY||b.x<v[0]-90||b.x>v[1]+90)continue;c.save();c.translate(b.x,b.y);c.scale(k*(1+(b.sq||0)*.22),k*(1-(b.sq||0)*.25));c.rotate(b.r||TIP);ball(c,P,b.b,0,0);c.restore()}
  if(t>20.9&&t<29.2)for(let i=0;i<5;i++)wind(c,-300+(t-20.9-i*1.05)*3100,v,120,940,.85);
  bubble(c,P,1550,235,'Mmm… booza!',t,17.5,20.6,v);
  bubble(c,P,1560,300,'My booza!',t,24,26.4,v);
  bubble(c,P,1560,300,'Come back!',t,26.8,29.4,v);
};
// the three scoops drop out of the sky and land in the snow, one per screen
Wall.prototype.plop=function(c,P,t,snowY,v){[[1640,35.6,2],[3560,36.3,1],[4440,37,0]].forEach(q=>{const u=t-q[1],x=q[0],land=snowY+385;if(u<0||t>59.6)return;
  const f=p01(u,0,.9),e=u-.9,sq=e>0?Math.exp(-e*5)*cos(e*16)*.3:0,sink=io(p01(t,58.6,59.6))*170;if(x<v[0]-200||x>v[1]+200)return;
  c.save();c.translate(x-(1-f)*420,lerp(-120,land,f*f)+sink);c.scale(1.15*(1+sq),1.15*(1-sq));c.rotate(e<0?u*6:0);ball(c,P,q[2],0,0);c.restore();
  if(sink>0||e>0)this.snowLip(c,P,x,land+52+0*sink);
  if(e>0&&e<.7)for(let i=0;i<12;i++){const a=Math.PI+(i+.5)/12*Math.PI,d=e*330;ell(c,x+cos(a)*d*1.2,land+30+sin(a)*d+e*e*460,13*(1-e/.7),13*(1-e/.7),P.snow)}})};
Wall.prototype.snowLip=function(c,P,x,y){c.fillStyle=P.snow;c.beginPath();c.ellipse(x,y+26,150,34,0,0,TAU);c.fill();c.fillRect(x-60,y+26,120,120)};
function bubble(c,P,x,y,txt,t,a,b,v){if(t<a||t>b||x<v[0]-500||x>v[1]+500)return;const s=back(p01(t,a,a+.35))*(1-inn(p01(t,b-.25,b)));if(s<=0)return;
  c.save();c.translate(x-210,y+70);c.scale(s,s);c.rotate(sin(t*3)*.015);c.translate(210,-70);c.font='68px BBKollektif';const w=c.measureText(txt).width/2+52,h=68,r=60;
  c.beginPath();c.moveTo(-w+r,-h);c.lineTo(w-r,-h);c.arcTo(w,-h,w,0,r);c.arcTo(w,h,w-r,h,r);c.lineTo(-w+130,h);c.lineTo(-w+30,h+62);c.lineTo(-w+66,h);c.arcTo(-w,h,-w,0,r);c.arcTo(-w,-h,-w+r,-h,r);c.closePath();
  c.fillStyle='#FFF7E6';c.fill();c.strokeStyle=RED;c.lineWidth=8;c.stroke();c.fillStyle=RED;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,0,4);c.restore()}

Wall.prototype.message=function(c,P,t,v){
  const front=-300+(t-43.8)*1500,born=x=>43.8+(x+300)/1500;
  this.letters.forEach((q,i)=>{if(!q.cv)return;const b=born(q.x)+.05,a=p01(t,b,b+.6);if(a<=0)return;
    const g=p01(t,57.9+(i%5)*.07,58.5+(i%5)*.07),s=Math.min(1.06,back(a))*(1-inn(g));if(s<=0)return;
    c.save();c.translate(q.x,q.y-q.size*.3+sin(t*2.2+i*.8)*8);c.rotate(sin(t*2.2+i*.8)*.018+(1-a)*-.5);c.scale(s,s);c.drawImage(q.cv,-q.cw/2,-q.size*1.1,q.cw,q.chh);c.restore();
    const e=t-b;if(e<.7)for(let n=0;n<9;n++){const z=n/9*TAU+i,d=60+e*300;ell(c,q.x+cos(z)*d,q.y-q.size*.3+sin(z)*d,11*(1-e/.7),11*(1-e/.7),P.snow)}});
  const line=(txt,x,y,sz,a,f)=>{if(x<v[0]-900||x>v[1]+900)return;const s=Math.min(1.03,back(p01(t,a,a+.5)))*(1-inn(p01(t,57.5,58.2)));if(s<=0)return;c.save();c.translate(x,y);c.scale(s,s);c.font=sz+'px '+(f||'BBGumners');c.fillStyle=P.sub;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(txt,0,0);c.restore()};
  line('Kel sene w ento bkheir',960,1018,72,48.4,'BBKollektif');line('from the BuBooza Family',2880,1022,96,48.8);line('See you on 26 December',4800,1018,72,49.2,'BBKollektif');
  if(t<50)for(let i=0;i<2;i++)wind(c,front-i*700,v,150,820,.8);
  // Santa comes back past with a fresh one
  if(t>50.2)team(c,P,passE,(t-50.4)*860-700,.26,1,t,{cone:true},v);
};
window.XmasWall={Wall:Wall,LOOP:LOOP,
  fonts:()=>document.fonts?Promise.all([document.fonts.load('80px BBGumners','Merry'),document.fonts.load('80px BBKollektif','Hey')]).catch(()=>{}):Promise.resolve()};
})();
