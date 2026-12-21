// Drawing code for Sneaky Cat Leader (cozy coloring-book style). All original art, drawn with canvas.
const INK='#3d2a2e', BL='#f7a3b5';
const PI2=Math.PI*2;
const st=(c,lw)=>{c.lineWidth=lw;c.strokeStyle=INK;c.lineJoin='round';c.lineCap='round';c.stroke();};
const fs=(c,f,lw=5)=>{if(f){c.fillStyle=f;c.fill();}if(lw)st(c,lw);};
const ell=(c,x,y,rx,ry,f,lw=5)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI2);fs(c,f,lw);};
const rr=(c,x,y,w,h,r,f,lw=5)=>{c.beginPath();c.roundRect(x,y,w,h,r);fs(c,f,lw);};
const poly=(c,p,f,lw=5)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();fs(c,f,lw);};
const line=(c,p,lw=4,col=INK)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=lw;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke();};
const txt=(c,s,x,y,size,col=INK,al='center',w=600)=>{c.font=`${w} ${size}px Fredoka, sans-serif`;c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y);};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

function sparkles(c,w,h,n,col='#fff'){
  seed=11;
  for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,s=4+rnd()*7;
    if(rnd()<.5){c.beginPath();for(let k=0;k<8;k++){const r=k%2?s*.35:s,a=k*Math.PI/4;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();c.fillStyle=col;c.globalAlpha=.85;c.fill();c.globalAlpha=1;}
    else star(c,x,y,s*.9,'#ffe27a',3);}
}
function star(c,x,y,r,f,lw=4){c.beginPath();for(let k=0;k<10;k++){const rr2=k%2?r*.5:r,a=-Math.PI/2+k*Math.PI/5;c.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2);}c.closePath();fs(c,f,lw);}
function heart(c,x,y,s,f,lw=3){c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.4,y-s*.1,x-s*.6,y-s*1.1,x,y-s*.35);c.bezierCurveTo(x+s*.6,y-s*1.1,x+s*1.4,y-s*.1,x,y+s*.9);fs(c,f,lw);}

/* ---------- characters (front facing, origin at feet) ---------- */
const CATS={
  leader:{fur:'#ffb066',belly:'#fff1dc',ear:'#ff9fb0',stripe:'#f08a3c',band:'#ff5a5f'},
  follower:{fur:'#b9bdd0',belly:'#f3f1fa',ear:'#ff9fb0',stripe:'#8d91aa'},
  stuck:{fur:'#ffffff',belly:'#ffffff',ear:'#ff9fb0',patch:'#4a3a3e'},
  midnight:{fur:'#6b6577',belly:'#a49cb3',ear:'#ff9fb0',stripe:'#544f60'}
};
function cat(c,x,y,s,o,mood='sneak'){
  c.save();c.translate(x,y);c.scale(s,s);
  ell(c,0,1,30,7,'rgba(61,42,46,.18)',0);
  c.beginPath();c.moveTo(16,-16);c.bezierCurveTo(46,-16,48,-46,34,-54);st(c,15);c.strokeStyle=o.fur;c.lineWidth=7;c.stroke();
  ell(c,0,-21,26,21,o.fur,5);
  ell(c,0,-17,13,12,o.belly,0);
  ell(c,-11,-2,9,6,o.fur,4.5);ell(c,11,-2,9,6,o.fur,4.5);
  if(o.band){poly(c,[[-20,-36],[20,-36],[0,-20]],o.band,4.5);ell(c,15,-37,5,4,o.band,3.5);}
  poly(c,[[-30,-58],[-27,-90],[-6,-74]],o.fur,5);poly(c,[[30,-58],[27,-90],[6,-74]],o.fur,5);
  poly(c,[[-25,-66],[-24,-82],[-13,-73]],o.ear,0);poly(c,[[25,-66],[24,-82],[13,-73]],o.ear,0);
  ell(c,0,-58,35,28,o.fur,5);
  if(o.patch){c.save();c.beginPath();c.ellipse(0,-58,35,28,0,0,PI2);c.clip();ell(c,-22,-74,20,16,o.patch,0);ell(c,26,-44,12,10,o.patch,0);c.restore();ell(c,0,-58,35,28,null,5);ell(c,-12,-18,8,6,o.patch,0);}
  if(o.stripe){line(c,[[-8,-84],[-6,-76]],4,o.stripe);line(c,[[0,-86],[0,-77]],4,o.stripe);line(c,[[8,-84],[6,-76]],4,o.stripe);}
  if(mood==='sleep'){line(c,[[-18,-56],[-12,-53],[-6,-56]],3.5);line(c,[[6,-56],[12,-53],[18,-56]],3.5);}
  else if(mood==='sad'){ell(c,-13,-57,4,5,INK,0);ell(c,13,-57,4,5,INK,0);ell(c,-12,-59,1.5,1.5,'#fff',0);ell(c,14,-59,1.5,1.5,'#fff',0);ell(c,-17,-49,3,5,'#8fd3ff',2.5);}
  else {ell(c,-13,-57,5,6.2,INK,0);ell(c,13,-57,5,6.2,INK,0);ell(c,-11.5,-59.5,2,2,'#fff',0);ell(c,14.5,-59.5,2,2,'#fff',0);
  }
  ell(c,-23,-48,6.5,4,BL,0);ell(c,23,-48,6.5,4,BL,0);
  poly(c,[[-3,-52],[3,-52],[0,-49]],'#ff8fa3',2);
  c.beginPath();c.moveTo(-6,-46);c.quadraticCurveTo(-3,-43,0,-47);c.quadraticCurveTo(3,-43,6,-46);st(c,2.8);
  line(c,[[-34,-52],[-46,-54]],2.2);line(c,[[-34,-48],[-45,-46]],2.2);line(c,[[34,-52],[46,-54]],2.2);line(c,[[34,-48],[45,-46]],2.2);
  c.restore();
}
function chibi(c,x,y,s,dir=0,mouth='smile',o={}){
  const HAIR=o.hair||'#b07a5e',SKIN='#ffe3cf',ROBE=o.robe||'#cdbdf0';
  c.save();c.translate(x,y);c.scale(s,s);
  ell(c,0,1,38,8,'rgba(61,42,46,.18)',0);
  ell(c,-15,-6,15,9,'#ffb7c5',5);ell(c,15,-6,15,9,'#ffb7c5',5);ell(c,-15+dir*6,-10,5,4,'#fff',0);ell(c,15+dir*6,-10,5,4,'#fff',0);
  c.beginPath();c.moveTo(-34,-12);c.bezierCurveTo(-37,-42,-26,-68,0,-68);c.bezierCurveTo(26,-68,37,-42,34,-12);c.quadraticCurveTo(0,-4,-34,-12);c.closePath();fs(c,ROBE,5);
  poly(c,[[-15,-66],[0,-46],[15,-66]],'#fff6e6',4);
  rr(c,-34,-38,68,8,4,o.belt||'#b9a6ea',0);line(c,[[-34,-38],[34,-38]],3);line(c,[[-34,-30],[34,-30]],3);
  heart(c,-18+dir*4,-20,5,'#ffb7c5',2.5);
  const mx=dir*12;
  if(!o.noMug){c.beginPath();c.moveTo(mx-6,-60);c.quadraticCurveTo(mx-12,-68,mx-6,-74);c.moveTo(mx+4,-60);c.quadraticCurveTo(mx-2,-70,mx+4,-78);st(c,2.5);
  rr(c,mx-12,-58,24,24,7,'#fff6e6',4.5);heart(c,mx,-46,4,'#ffb7c5',2);}
  ell(c,mx-15,-44,7,7,SKIN,4);ell(c,mx+15,-44,7,7,SKIN,4);
  if(!o.noBun)ell(c,-dir*12,-156,17,15,HAIR,5);
  ell(c,0,-110,46,42,SKIN,5);
  c.beginPath();c.moveTo(-48,-104);c.bezierCurveTo(-52,-164,52,-164,48,-104);
  c.quadraticCurveTo(42,-122,32,-118);c.quadraticCurveTo(24,-132,12,-121);c.quadraticCurveTo(0,-134,-12,-121);c.quadraticCurveTo(-24,-132,-32,-118);c.quadraticCurveTo(-42,-122,-48,-104);c.closePath();fs(c,HAIR,5);
  ell(c,-20,-146,8,4,'rgba(255,255,255,.35)',0);
  const fx=dir*20,sp=dir?12:16;
  if(dir){c.beginPath();c.ellipse(dir*45,-96,6,6,0,0,PI2);c.fillStyle=SKIN;c.fill();c.beginPath();c.arc(dir*45,-96,6,dir>0?-1.4:1.7,dir>0?1.4:4.6);st(c,4);}
  if(o.sleep){[fx-sp,fx+sp].forEach(ex=>{c.beginPath();c.arc(ex,-99,5,.2,Math.PI-.2);st(c,3);});}
  else{ell(c,fx-sp,-98,4.6,5.8,INK,0);ell(c,fx+sp,-98,4.6,5.8,INK,0);ell(c,fx-sp+1,-100,1.7,1.7,'#fff',0);ell(c,fx+sp+1,-100,1.7,1.7,'#fff',0);}
  if(o.glasses){ell(c,fx-sp,-98,10,9,null,2.5);ell(c,fx+sp,-98,10,9,null,2.5);line(c,[[fx-sp+10,-98],[fx+sp-10,-98]],2.5);}
  ell(c,fx-sp-11,-86,7,4.5,BL,0);ell(c,fx+sp+11,-86,7,4.5,BL,0);
  if(mouth==='shout')ell(c,fx,-84,6,6,'#e8697d',3);else{c.beginPath();c.arc(fx,-89,4.5,.25,Math.PI-.25);st(c,3);}
  c.restore();
}
function human(c,x,y,s,look='?'){chibi(c,x,y,s,0,look==='shout'?'shout':'smile');if(look==='?')bubble(c,x+46*s,y-210*s,'?',s);}
function humanSide(c,x,y,s,dir=1){chibi(c,x,y,s,dir);}
function bubble(c,x,y,t,s=1){ell(c,x,y,22*s,20*s,'#fff',4);poly(c,[[x-10*s,y+14*s],[x-18*s,y+30*s],[x+2*s,y+17*s]],'#fff',0);txt(c,t,x,y+1,26*s,INK,'center',700);}
function dog(c,x,y,s,sleep=true){
  c.save();c.translate(x,y);c.scale(s,s);
  ell(c,0,2,62,12,'rgba(61,42,46,.18)',0);
  if(sleep){
    ell(c,0,-26,62,30,'#f3d9b1',5);
    c.beginPath();c.moveTo(46,-30);c.quadraticCurveTo(70,-40,62,-58);st(c,13);c.strokeStyle='#f3d9b1';c.lineWidth=7;c.stroke();
    ell(c,-24,-8,14,8,'#f3d9b1',4.5);ell(c,4,-8,14,8,'#f3d9b1',4.5);
    ell(c,-14,-38,32,26,'#f3d9b1',5);
    ell(c,-44,-34,11,22,'#c58f62',5);ell(c,16,-34,11,22,'#c58f62',5);
    line(c,[[-26,-40],[-20,-37],[-14,-40]],3.5);line(c,[[-6,-40],[0,-37],[6,-40]],3.5);
    ell(c,-10,-28,6,4.5,INK,0);ell(c,-30,-30,6,3.5,BL,0);ell(c,10,-30,6,3.5,BL,0);
    txt(c,'z',40,-82,26);txt(c,'z',58,-104,20);txt(c,'z',72,-122,15);
  }else{
    ell(c,0,-28,36,30,'#f3d9b1',5);ell(c,-16,-4,11,7,'#f3d9b1',4.5);ell(c,16,-4,11,7,'#f3d9b1',4.5);
    c.beginPath();c.moveTo(28,-20);c.quadraticCurveTo(54,-28,50,-50);st(c,13);c.strokeStyle='#f3d9b1';c.lineWidth=7;c.stroke();
    ell(c,0,-74,38,32,'#f3d9b1',5);
    ell(c,-36,-72,12,24,'#c58f62',5);ell(c,36,-72,12,24,'#c58f62',5);
    ell(c,0,-62,15,11,'#fff6e8',0);
    ell(c,-13,-78,4.5,5.5,INK,0);ell(c,13,-78,4.5,5.5,INK,0);ell(c,-12,-80,1.6,1.6,'#fff',0);ell(c,14,-80,1.6,1.6,'#fff',0);
    ell(c,0,-66,6,4.5,INK,0);ell(c,-24,-64,6,3.5,BL,0);ell(c,24,-64,6,3.5,BL,0);
    ell(c,6,-52,5,7,'#ff8fa3',3);
    rr(c,-22,-46,44,8,4,'#7cc6f0',3.5);ell(c,0,-36,5,5,'#ffe27a',3);
  }
  c.restore();
}
function dogBed(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);ell(c,0,-10,92,36,'#ff9fb0',5);ell(c,0,-14,72,24,'#ffd1dc',4);c.restore();}
function roomba(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  ell(c,0,2,40,10,'rgba(61,42,46,.18)',0);
  c.beginPath();c.ellipse(0,-12,40,16,0,0,Math.PI);c.lineTo(-40,-24);c.ellipse(0,-24,40,16,0,Math.PI,0,true);c.closePath();fs(c,'#9aa0b8',5);
  ell(c,0,-24,40,16,'#c9cde0',5);ell(c,0,-25,22,8,'#e8eaf5',3.5);
  ell(c,-9,-12,3,3.6,INK,0);ell(c,9,-12,3,3.6,INK,0);ell(c,-16,-9,4,2.4,BL,0);ell(c,16,-9,4,2.4,BL,0);
  ell(c,0,-30,4,2.5,'#7be0a6',2);
  c.restore();
}
function cucumber(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.15);rr(c,-38,-30,76,24,12,'#8fd18a',5);[[-24,-21],[-8,-15],[10,-22],[24,-15]].forEach(([a,b])=>ell(c,a,b,2,2,'#5aa15a',0));line(c,[[-6,-20],[-2,-18]],2.5);line(c,[[4,-20],[8,-18]],2.5);c.beginPath();c.arc(1,-14,3,.3,Math.PI-.3);st(c,2.5);c.restore();}
function vase(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-10,-60);c.lineTo(10,-60);c.quadraticCurveTo(8,-48,18,-32);c.quadraticCurveTo(26,-6,12,0);c.lineTo(-12,0);c.quadraticCurveTo(-26,-6,-18,-32);c.quadraticCurveTo(-8,-48,-10,-60);c.closePath();fs(c,'#8ec9f5',4.5);heart(c,0,-22,7,'#ff9fb0',2.5);ell(c,-8,-72,8,8,'#ffb3c6',3.5);ell(c,8,-76,8,8,'#ffe27a',3.5);line(c,[[0,-60],[-6,-68]],3,'#5aa15a');c.restore();}
function tp(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);rr(c,-20,-46,40,46,10,'#fff',5);ell(c,0,-46,20,9,'#fff',5);ell(c,0,-46,7,3.5,'#e9e1d6',3);c.beginPath();c.moveTo(18,-20);c.quadraticCurveTo(40,-8,30,0);c.lineTo(48,0);st(c,5);c.restore();}
function spray(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);rr(c,-16,-50,32,50,10,'#8ee0d0',5);rr(c,-8,-68,16,18,4,'#ffb3c6',4.5);poly(c,[[-8,-68],[-28,-70],[-26,-60],[-8,-60]],'#ffb3c6',4.5);rr(c,-4,-56,8,14,3,'#ffb3c6',3);ell(c,-6,-30,3,3,'#fff',0);c.restore();}
function carrier(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);rr(c,-46,-60,92,60,16,'#ffd27a',5);rr(c,-30,-46,60,38,10,'#fff6e0',4);for(let i=-18;i<=18;i+=12)line(c,[[i,-44],[i,-10]],3.5);c.beginPath();c.moveTo(-20,-60);c.quadraticCurveTo(0,-84,20,-60);st(c,6);c.restore();}

/* ---------- furniture ---------- */
function sofa(c,x,y,w){rr(c,x,y-110,w,80,26,'#9ad8c6',5);rr(c,x-14,y-62,w+28,58,22,'#9ad8c6',5);rr(c,x+12,y-74,w/2-16,40,14,'#bfe9db',4.5);rr(c,x+w/2+4,y-74,w/2-16,40,14,'#bfe9db',4.5);rr(c,x-22,y-90,30,82,14,'#7cc6b3',5);rr(c,x+w-8,y-90,30,82,14,'#7cc6b3',5);rr(c,x+40,y-104,44,34,12,'#ffb3c6',4);heart(c,x+62,y-88,7,'#fff',2.5);}
function lamp(c,x,y){line(c,[[x,y],[x,y-150]],7);ell(c,x,y,24,8,'#c9b6f2',4.5);poly(c,[[x-34,y-150],[x+34,y-150],[x+22,y-198],[x-22,y-198]],'#ffe9a8',5);}
function plant(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);[[-24,-70,-.6],[24,-72,.6],[0,-88,0],[-14,-90,-.25],[16,-92,.3]].forEach(([a,b,r])=>{c.save();c.translate(a*.6,b*.6+10);c.rotate(r);ell(c,0,-14,12,24,'#8fd18a',4.5);line(c,[[0,4],[0,-26]],2.5,'#5aa15a');c.restore();});rr(c,-24,-44,48,44,12,'#ff9fb0',5);rr(c,-28,-50,56,14,7,'#ffb3c6',4.5);c.restore();}
function sideTable(c,x,y){rr(c,x-8,y-60,16,60,4,'#e6b48a',4.5);ell(c,x,y-62,44,16,'#f3c79d',5);ell(c,x,y,26,7,'#e6b48a',4);}
function coffeeTable(c,x,y,w){rr(c,x+10,y-36,12,36,4,'#e6b48a',4);rr(c,x+w-22,y-36,12,36,4,'#e6b48a',4);rr(c,x,y-56,w,24,12,'#f3c79d',5);rr(c,x+w*.3,y-74,40,20,6,'#fff',4);ell(c,x+w*.7,y-66,14,10,'#ffb3c6',4);}
function frame(c,x,y,w,h,f){rr(c,x,y,w,h,8,'#fff6e0',5);rr(c,x+8,y+8,w-16,h-16,4,f,3.5);}
function clock(c,x,y){ell(c,x,y,26,26,'#bfe9db',5);ell(c,x,y,17,17,'#fff',3.5);line(c,[[x,y],[x,y-11]],3);line(c,[[x,y],[x+8,y+3]],3);ell(c,x-18,y-22,8,8,'#bfe9db',4);ell(c,x+18,y-22,8,8,'#bfe9db',4);}
function bunting(c,x1,x2,y){c.beginPath();c.moveTo(x1,y);c.quadraticCurveTo((x1+x2)/2,y+26,x2,y);st(c,3);const cols=['#ffb3c6','#ffe27a','#9ad8c6','#c9b6f2'];for(let i=1;i<6;i++){const t=i/6,x=x1+(x2-x1)*t,yy=y+26*2*t*(1-t)+2;poly(c,[[x-12,yy],[x+12,yy],[x,yy+22]],cols[i%4],3.5);}}
function catDoor(c,x,y){rr(c,x-34,y-60,68,60,[30,30,4,4],'#f3c79d',5);rr(c,x-24,y-50,48,46,[22,22,3,3],'#ffe9c9',4);ell(c,x,y-38,6,6,'#ff9fb0',3);txt(c,'CAVE',x,y-18,12,INK,'center',700);}

/* ---------- HUD ---------- */
function hud(c,x,y){
  c.save();c.translate(x,y);c.rotate(-.03);
  rr(c,0,0,246,150,14,'#fffaf0',5);
  rr(c,98,-12,50,22,4,'rgba(255,179,198,.85)',0);
  txt(c,'Mischief List',123,28,22,INK,'center',700);
  [['Knock off the vase',1],['Unroll the TP',0],['Lick the butter',0],['Sit on the laptop',0]].forEach(([t,d],i)=>{
    const yy=56+i*23;rr(c,16,yy-8,16,16,4,'#fff',3);if(d)line(c,[[19,yy],[23,yy+5],[31,yy-7]],3.5,'#ff5a5f');txt(c,t,42,yy+1,15,d?'#a8949a':INK,'left',600);});
  c.restore();
}
function crew(c,x,y){rr(c,x,y,184,52,26,'#fffaf0',4.5);const cs=[CATS.leader,CATS.follower];for(let i=0;i<4;i++){const cx=x+30+i*42;if(i<2){c.save();c.beginPath();c.rect(cx-22,y+4,44,44);c.clip();cat(c,cx,y+54,.46,cs[i],'happy');c.restore();}else ell(c,cx,y+26,14,14,null,3);}}
function prompt(c,x,y,col,label,act){c.font='600 18px Fredoka, sans-serif';const w=c.measureText(label+' '+act).width+60;rr(c,x-w/2,y,w,40,20,'#fffaf0',4.5);ell(c,x-w/2+22,y+20,11,11,col,3.5);txt(c,label,x-w/2+40,y+21,18,INK,'left',700);txt(c,act,x-w/2+46+c.measureText(label).width,y+21,18,'#6d5560','left',600);}
function cone(c,pts){c.save();poly(c,pts,'rgba(255,236,140,.45)',0);c.setLineDash([10,9]);poly(c,pts,null,3.5);c.restore();}
function squeak(c,x,y){line(c,[[x-8,y-10],[x-14,y-20]],3);line(c,[[x,y-12],[x,y-24]],3);line(c,[[x+8,y-10],[x+14,y-20]],3);}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,240,180,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}

/* ---------- side-view characters ---------- */
function catSide(c,x,y,s,o,dir=1,pose='stand',ph=0){
  c.save();c.translate(x,y);c.scale(s*dir,s);
  if(pose!=='jump')ell(c,0,1,30,6,'rgba(61,42,46,.18)',0);
  const by=pose==='crouch'?-16:-24, ry=pose==='crouch'?12:16;
  c.beginPath();c.moveTo(-24,by-4);c.bezierCurveTo(-44,by-8,-50,by-34,-38,by-44);st(c,14);c.strokeStyle=o.fur;c.lineWidth=7;c.stroke();
  const leg=(lx,ly,a)=>{c.save();c.translate(lx,ly);c.rotate(a);rr(c,-5,-4,10,20,5,o.fur,4.5);c.restore();};
  if(pose==='jump'){leg(-18,by+6,1.1);leg(-10,by+8,1.0);leg(16,by+6,-1.2);leg(24,by+4,-1.3);}
  else if(pose==='crouch'){leg(-18,by+4,0.3);leg(-8,by+6,0.2);leg(12,by+6,-.2);leg(20,by+4,-.3);}
  else{const k=pose==='walk'?Math.sin(ph)*.55:0;leg(-18,by+6,k);leg(-8,by+8,-k);leg(12,by+8,-k);leg(20,by+6,k);}
  ell(c,0,by,28,ry,o.fur,5);ell(c,4,by+5,16,7,o.belly,0);
  if(o.stripe){line(c,[[-8,by-14],[-6,by-6]],4,o.stripe);line(c,[[2,by-15],[2,by-7]],4,o.stripe);}
  const hx=24,hy=by-18;
  if(o.band){poly(c,[[hx-14,hy+12],[hx+6,hy+18],[hx-8,hy+28]],o.band,4);}
  poly(c,[[hx-12,hy-12],[hx-9,hy-34],[hx+2,hy-17]],o.fur,5);poly(c,[[hx+4,hy-17],[hx+12,hy-34],[hx+16,hy-12]],o.fur,5);
  poly(c,[[hx+6,hy-19],[hx+11,hy-29],[hx+13,hy-17]],o.ear,0);
  ell(c,hx,hy,22,19,o.fur,5);
  if(o.stripe)line(c,[[hx-4,hy-17],[hx-3,hy-11]],3.5,o.stripe);
  ell(c,hx+9,hy-1,5.2,6.4,INK,0);ell(c,hx+10.5,hy-3.5,2.2,2.2,'#fff',0);ell(c,hx+7.5,hy+2,1,1,'#fff',0);
  ell(c,hx+8,hy+7,5,3,BL,0);
  poly(c,[[hx+19,hy+1],[hx+23,hy+2],[hx+20,hy+5]],'#ff8fa3',2);
  line(c,[[hx+18,hy+6],[hx+30,hy+4]],2);line(c,[[hx+18,hy+9],[hx+29,hy+11]],2);
  c.restore();
}
function zigzag(c,x,y,w){for(let i=0;i<w;i+=40)line(c,[[x+i,y],[x+i+20,y-6],[x+i+40,y]],2.5,'#e4b98f');}
function arc(c,pts){c.save();c.setLineDash([2,12]);c.beginPath();c.moveTo(...pts[0]);c.quadraticCurveTo(...pts[1],...pts[2]);c.lineWidth=5;c.strokeStyle='#fff';c.lineCap='round';c.stroke();c.restore();}
function beam(c,x,y,len,dir=1){const g=c.createLinearGradient(x,0,x+len*dir,0);g.addColorStop(0,'rgba(255,236,140,.7)');g.addColorStop(1,'rgba(255,236,140,.08)');c.save();poly(c,[[x,y],[x+len*dir,y-46],[x+len*dir,y+70]],g,0);c.setLineDash([10,9]);line(c,[[x,y],[x+len*dir,y-46]],3);line(c,[[x,y],[x+len*dir,y+70]],3);c.restore();}

/* ---------- G: tutorial card ---------- */
function drawG(c){
  c.fillStyle='#e9dcf7';c.fillRect(0,0,960,430);sparkles(c,960,430,18);
  rr(c,24,18,912,394,30,'#fffaf0',5);
  rr(c,420,4,120,28,6,'rgba(255,179,198,.85)',0);
  txt(c,'Humans can only see straight ahead!',480,64,32,INK,'center',700);
  const panels=[['Behind her: safe',0],['Up high: safe',1],['In front: spotted!',2]];
  panels.forEach(([t,i])=>{const x0=50+i*294,cx=x0+140;
    rr(c,x0,98,280,250,20,['#e3f6ee','#e3f6ee','#ffe4ea'][i],4.5);
    rr(c,x0,300,280,48,[0,0,20,20],'#ecc196',4.5);
    const gg=c.createRadialGradient(cx+60,302,5,cx+60,302,80);gg.addColorStop(0,'rgba(255,236,150,.7)');gg.addColorStop(1,'rgba(255,236,150,0)');c.save();c.translate(cx+60,302);c.scale(1,.2);c.translate(-cx-60,-302);c.fillStyle=gg;c.beginPath();c.arc(cx+60,302,80,0,PI2);c.fill();c.restore();
    if(i===1){rr(c,x0+150,196,110,12,6,'#d9a777',4);}
    chibi(c,cx-10,302,.55,1,i===2?'shout':'smile');
    if(i===0)catSide(c,x0+50,302,.62,CATS.leader,1,'crouch');
    if(i===1)catSide(c,x0+210,196,.6,CATS.leader,-1,'crouch');
    if(i===2){catSide(c,x0+226,302,.62,CATS.leader,-1,'stand');ell(c,cx+12,148,20,18,'#fff',4);txt(c,'!',cx+12,149,26,'#ff5a5f','center',700);}
    if(i<2){ell(c,cx+12,148,18,16,'#fff',3.5);txt(c,'♪',cx+12,149,20,INK,'center',700);}
    const ok=i<2;ell(c,x0+250,126,16,16,ok?'#9fdc9a':'#ff8a8a',3.5);
    if(ok)line(c,[[x0+243,126],[x0+249,132],[x0+258,120]],3.5);else{line(c,[[x0+244,120],[x0+256,132]],3.5);line(c,[[x0+256,120],[x0+244,132]],3.5);}
    txt(c,t,cx,378,20,INK,'center',700);});
}

/* ---------- extra game art ---------- */
function dogSide(c,x,y,s,dir=1,ph=0){
  c.save();c.translate(x,y);c.scale(s*dir,s);
  ell(c,0,2,44,8,'rgba(61,42,46,.18)',0);
  const k=Math.sin(ph)*.5;
  const leg=(lx,a)=>{c.save();c.translate(lx,-22);c.rotate(a);rr(c,-6,-2,12,24,6,'#f3d9b1',4.5);c.restore();};
  leg(-24,k);leg(-12,-k);leg(14,-k);leg(26,k);
  c.beginPath();c.moveTo(-34,-40);c.quadraticCurveTo(-56,-50,-52,-72);st(c,13);c.strokeStyle='#f3d9b1';c.lineWidth=7;c.stroke();
  ell(c,0,-38,40,22,'#f3d9b1',5);
  ell(c,34,-66,28,25,'#f3d9b1',5);
  ell(c,20,-62,11,22,'#c58f62',5);
  ell(c,52,-58,12,9,'#fff6e8',0);ell(c,60,-62,5.5,4.5,INK,0);
  ell(c,42,-72,4.2,5.2,INK,0);ell(c,43,-74,1.5,1.5,'#fff',0);ell(c,40,-58,6,3.5,BL,0);
  rr(c,4,-50,26,8,4,'#7cc6f0',3.5);
  c.restore();
}
function baby(c,x,y,s,crying){
  c.save();c.translate(x,y);c.scale(s,s);
  ell(c,0,0,26,22,'#ffe0c8',4.5);ell(c,0,-20,8,6,'#ffe0c8',3.5);
  if(crying){ell(c,-9,0,3,4,INK,0);ell(c,9,0,3,4,INK,0);ell(c,0,11,6,5,'#e8697d',3);ell(c,-13,6,3,6,'#8fd3ff',2);ell(c,13,6,3,6,'#8fd3ff',2);}
  else{line(c,[[-13,0],[-9,3],[-5,0]],3);line(c,[[5,0],[9,3],[13,0]],3);ell(c,-15,9,4,2.5,BL,0);ell(c,15,9,4,2.5,BL,0);}
  c.restore();
}
function basket(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);rr(c,-52,-56,104,56,[8,8,22,22],'#f3c79d',5);for(let i=-40;i<=40;i+=16)line(c,[[i,-50],[i,-6]],3,'#d9a777');line(c,[[-48,-30],[48,-30]],3,'#d9a777');c.restore();}
function laptop(c,x,y,s,typed){c.save();c.translate(x,y);c.scale(s,s);rr(c,-40,-8,80,10,4,'#d7dbe8',4);rr(c,-34,-56,68,48,6,'#c9cde0',4.5);rr(c,-28,-50,56,36,4,typed?'#fffaf0':'#8ec9f5',3);if(typed){c.font='700 10px Fredoka, sans-serif';c.fillStyle=INK;c.textAlign='left';c.fillText('jjjjjjjjj',-25,-40);c.fillText('jjjjjjjjj',-25,-28);c.fillText('jjjjj',-25,-16);}else heart(c,0,-32,6,'#fff',2);c.restore();}
function butter(c,x,y,s,licked){c.save();c.translate(x,y);c.scale(s,s);ell(c,0,-4,30,8,'#fff6e6',4);rr(c,-20,-24,40,18,4,'#ffe59a',4);if(licked){ell(c,6,-18,6,4,'#f7a3b5',0);ell(c,-6,-14,5,3,'#f7a3b5',0);}c.restore();}
function sock(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-10,-40);c.lineTo(8,-40);c.lineTo(8,-14);c.quadraticCurveTo(26,-14,26,-4);c.quadraticCurveTo(26,4,10,4);c.lineTo(-4,4);c.quadraticCurveTo(-10,4,-10,-6);c.closePath();fs(c,'#ffb7c5',4);line(c,[[-10,-32],[8,-32]],3,'#fff');line(c,[[-10,-26],[8,-26]],3,'#fff');c.restore();}
function tpRibbon(c,x,y){c.beginPath();c.moveTo(x+14,y-20);c.bezierCurveTo(x+60,y-10,x+20,y+20,x+70,y+40);c.lineTo(x+130,y+46);c.lineWidth=14;c.strokeStyle=INK;c.lineCap='round';c.stroke();c.lineWidth=8;c.strokeStyle='#fff';c.stroke();}
function shards(c,x,y,col){[[-30,-4,.3],[-12,-2,-.5],[6,-5,.8],[24,-3,-.2],[38,-2,.5]].forEach(([dx,dy,r])=>{c.save();c.translate(x+dx,y+dy);c.rotate(r);poly(c,[[-7,0],[0,-9],[8,0]],col,3);c.restore();});}
function meterBubble(c,x,y,sus,calm){
  ell(c,x,y,20,18,'#fff',3.5);poly(c,[[x-8,y+13],[x-14,y+26],[x+2,y+15]],'#fff',0);
  if(calm){txt(c,'\u266a',x,y+1,19,INK,'center',700);return;}
  c.save();c.beginPath();c.moveTo(x,y);c.ellipse(x,y,16,14,0,-Math.PI/2,-Math.PI/2+PI2*Math.min(1,sus));c.closePath();c.fillStyle=sus>=1?'#ff8a8a':'#ffe08a';c.fill();c.restore();
  txt(c,sus>=1?'!':'?',x,y+1,22,sus>=1?'#d8344a':INK,'center',700);
}

/* ---------- hide spots and treats (origin at floor, centered) ---------- */
function hideBox(c,x,y,w,h,kind){
  if(kind==='basket'){
    rr(c,x-w/2,y-h,w,h,[6,6,16,16],'#cdb8f0',5);
    for(let i=1;i<5;i++)line(c,[[x-w/2+6,y-h+i*h/5],[x+w/2-6,y-h+i*h/5]],2.5,'#a890d6');
    for(let k=-2;k<=2;k++)line(c,[[x+k*w/5.5,y-h+4],[x+k*w/5.5,y-4]],2,'rgba(255,255,255,.5)');
    rr(c,x-w/2-6,y-h-6,w+12,14,7,'#e2d4fa',4.5);
    // a sock hanging out
    rr(c,x+w/2-24,y-h-2,12,24,6,'#ffb7c5',3.5);
  }else{
    rr(c,x-w/2,y-h,w,h,4,'#e8b27a',5);
    poly(c,[[x-w/2,y-h],[x-w/2-14,y-h-16],[x-6,y-h-16],[x-2,y-h]],'#f3c79d',4.5);
    poly(c,[[x+w/2,y-h],[x+w/2+14,y-h-16],[x+6,y-h-16],[x+2,y-h]],'#f3c79d',4.5);
    rr(c,x-10,y-h,20,h*.42,2,'#f6d9a8',3);
    txt(c,'\u2665',x+w*.27,y-h*.38,16,'#d98f5a','center',700);
  }
}
function peekEyes(c,x,y,o){
  // ears and big shiny eyes peeking over the edge
  poly(c,[[x-18,y+2],[x-14,y-16],[x-4,y-2]],o.fur,4);poly(c,[[x+18,y+2],[x+14,y-16],[x+4,y-2]],o.fur,4);
  c.save();c.beginPath();c.rect(x-30,y-30,60,32);c.clip();ell(c,x,y+6,22,16,o.fur,4.5);c.restore();
  ell(c,x-8,y-1,3.6,4.4,INK,0);ell(c,x+8,y-1,3.6,4.4,INK,0);ell(c,x-7,y-3,1.4,1.4,'#fff',0);ell(c,x+9,y-3,1.4,1.4,'#fff',0);
}
function fish(c,x,y,s=1,col='#ffb066'){
  c.save();c.translate(x,y);c.scale(s,s);
  poly(c,[[8,0],[18,-8],[18,8]],col,3);
  ell(c,-2,0,13,8,col,3);ell(c,-8,-2,1.8,1.8,INK,0);line(c,[[0,-5],[0,5]],2,'rgba(61,42,46,.45)');
  c.restore();
}


/* ---------- more people and props for floors 4 to 6 ---------- */
const KID={hair:'#7a5340',robe:'#a9d8f5',belt:'#7fbfe8',noMug:true,noBun:true};
const GRAN={hair:'#ebe7f2',robe:'#f6bccb',belt:'#e79ab0',noMug:true,glasses:true};
function kid(c,x,y,s,dir,mouth){chibi(c,x,y,s,dir,mouth,KID);}
function grandma(c,x,y,s,dir,asleep,mouth,rock=0){
  c.save();c.translate(x,y);c.rotate(rock);
  // rocking chair
  c.beginPath();c.moveTo(-58,0);c.quadraticCurveTo(0,14,58,0);st(c,6);
  rr(c,-44,-120,12,116,5,'#d9a777',4.5);rr(c,-44,-52,84,12,6,'#ecc196',4.5);rr(c,32,-52,10,50,4,'#d9a777',4);
  chibi(c,4,-36,s,dir,mouth,{...GRAN,sleep:asleep});
  rr(c,-30,-58,70,26,12,'#cdb8f0',4.5);
  c.restore();
}
function blocks(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);
  [[-22,-22,'#ffb7c5','A'],[2,-22,'#b5e6d3','B'],[-10,-44,'#ffe59a','C'],[-10,-66,'#cfe8f7','\u2605']].forEach(([bx,by,f,t])=>{rr(c,bx,by,22,22,4,f,3.5);txt(c,t,bx+11,by+12,13,INK,'center',700);});
  c.restore();}
function crayons(c,x,y,s=1,spilled){c.save();c.translate(x,y);c.scale(s,s);
  if(spilled){[['#ff5a5f',-40,-4,.2],['#5b8def',-10,-3,-.3],['#ffd23f',20,-5,.5],['#3fcfb4',46,-3,-.1]].forEach(([f,dx,dy,r])=>{c.save();c.translate(dx,dy);c.rotate(r);rr(c,-12,-3,24,6,3,f,2.5);c.restore();});rr(c,-70,-16,26,16,[4,10,10,4],'#fff6e6',3.5);}
  else{[['#ff5a5f',-9,-.15],['#5b8def',-3,0],['#ffd23f',3,.1],['#3fcfb4',9,.2]].forEach(([f,dx,r])=>{c.save();c.translate(dx,-22);c.rotate(r);rr(c,-3,-18,6,22,3,f,2.5);c.restore();});rr(c,-14,-26,28,26,[4,4,10,10],'#fff6e6',3.5);heart(c,0,-12,4,'#ffb7c5',2);}
  c.restore();}
function globe(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);rr(c,-14,-6,28,6,3,'#d9a777',3);line(c,[[0,-6],[0,-14]],4);ell(c,0,-34,22,22,'#cfe8f7',4);
  c.save();c.beginPath();c.arc(0,-34,22,0,PI2);c.clip();ell(c,-8,-40,10,8,'#b5e6d3',0);ell(c,10,-28,9,7,'#b5e6d3',0);c.restore();ell(c,0,-34,22,22,null,4);c.restore();}
function bigPlant(c,x,y,s=1,dug){c.save();c.translate(x,y);c.scale(s,s);
  if(dug){ell(c,46,-6,34,10,'#a8795a',3.5);ell(c,70,-12,10,6,'#a8795a',3);c.save();c.translate(-50,-8);c.rotate(-1.2);[[-20,-60,-.5],[20,-62,.5],[0,-80,0]].forEach(([lx,ly,r])=>{c.save();c.translate(lx,ly);c.rotate(r);ell(c,0,0,13,26,'#9fdc9a',4);c.restore();});c.restore();}
  else [[-30,-104,-.6],[30,-106,.6],[0,-128,0],[-16,-130,-.25],[18,-128,.3]].forEach(([lx,ly,r])=>{c.save();c.translate(lx,ly);c.rotate(r);ell(c,0,0,15,32,'#9fdc9a',4.5);line(c,[[0,-22],[0,22]],2,'#6fbf73');c.restore();});
  poly(c,[[-34,-70],[34,-70],[26,0],[-26,0]],'#ff9fb0',5);rr(c,-40,-80,80,16,6,'#ffb7c5',4.5);if(dug)ell(c,0,-78,26,5,'#a8795a',0);
  c.restore();}
function flowers(c,x,y,s=1,eaten){c.save();c.translate(x,y);c.scale(s,s);
  [[-14,'#ffb7c5'],[0,'#ffe59a'],[14,'#c9b6f2']].forEach(([dx,f],i)=>{line(c,[[dx*.5,-20],[dx,-44-(i==1?8:0)]],3,'#6fbf73');if(!eaten||i==1)for(let k=0;k<5;k++){const a=k*PI2/5;ell(c,dx+Math.cos(a)*6,-46-(i==1?8:0)+Math.sin(a)*6,4.5,4.5,f,2);}if(!eaten||i==1)ell(c,dx,-46-(i==1?8:0),3,3,'#fff6e6',1.5);});
  poly(c,[[-16,-22],[16,-22],[12,0],[-12,0]],'#cfe8f7',4);c.restore();}
function sprinkler(c,x,on,warn,t){
  rr(c,x-8,40,16,26,4,'#d7dbe8',4);ell(c,x,70,13,8,'#b9c0d6',4);
  if(warn&&!on)ell(c,x,86+((t*60)%30),3,5,'#8ec9f5',2);
  if(on)for(let k=-4;k<=4;k++)for(let j=0;j<3;j++){const ph=(t*1.8+k*.37+j/3)%1;const px=x+k*17*ph,py=78+ph*362;line(c,[[px,py],[px+k*1.2,py+18]],4,'#8ec9f5');}
  ell(c,x,452,74,9,on?'rgba(142,201,245,.75)':'rgba(142,201,245,.4)',on?3:2);
}
function fort(c,x,y,w){ // blanket fort you can hide in
  poly(c,[[x-w/2,y],[x-w/2+16,y-70],[x,y-96],[x+w/2-16,y-70],[x+w/2,y]],'#ffd1dc',5);
  poly(c,[[x-26,y],[x,y-66],[x+26,y]],'#5c5470',4);
  for(let k=-2;k<=2;k++)if(k)heart(c,x+k*w/6,y-44+Math.abs(k)*10,5,'#fff',0);
  line(c,[[x,y-96],[x,y-112]],3);poly(c,[[x,y-112],[x+18,y-106],[x,y-100]],'#ffe59a',3);
}

export {INK,BL,PI2,st,fs,ell,rr,poly,line,txt,sparkles,star,heart,CATS,cat,chibi,human,bubble,dog,dogBed,roomba,cucumber,vase,tp,spray,carrier,sofa,lamp,plant,sideTable,coffeeTable,frame,clock,bunting,catDoor,crew,prompt,squeak,glow,catSide,zigzag,drawG,dogSide,baby,basket,laptop,butter,sock,tpRibbon,shards,meterBubble,hideBox,peekEyes,fish,kid,grandma,blocks,crayons,globe,bigPlant,flowers,sprinkler,fort};
