// Drawing code for Sneaky Cat Leader (cozy coloring-book style). All original art, drawn with canvas.

import {INK,BL,PI2,st,fs,ell,rr,poly,line,sparkles,star,heart,CATS,cat,chibi,dog,dogBed,roomba,sofa,lamp,plant,sideTable,clock,bunting,catDoor,catSide,dogSide,baby,basket,hideBox,peekEyes,vase,bigPlant,fort,frame,V,R,E} from './cozy.js';
export * from './cozy.js';
const txt=(c,s,x,y,size,col=INK,al='center',w=600)=>{c.font=`${w} ${size}px Fredoka, sans-serif`;c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y);};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;


/* ---------- characters (front facing, origin at feet) ---------- */
function bubble(c,x,y,t,s=1){ell(c,x,y,22*s,20*s,'#fff',4);poly(c,[[x-10*s,y+14*s],[x-18*s,y+30*s],[x+2*s,y+17*s]],'#fff',0);txt(c,t,x,y+1,26*s,INK,'center',700);}
function cucumber(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.15);rr(c,-38,-30,76,24,12,'#8fd18a',5);[[-24,-21],[-8,-15],[10,-22],[24,-15]].forEach(([a,b])=>ell(c,a,b,2,2,'#5aa15a',0));line(c,[[-6,-20],[-2,-18]],2.5);line(c,[[4,-20],[8,-18]],2.5);c.beginPath();c.arc(1,-14,3,.3,Math.PI-.3);st(c,2.5);c.restore();}
function tp(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);rr(c,-20,-46,40,46,10,'#fff',5);ell(c,0,-46,20,9,'#fff',5);ell(c,0,-46,7,3.5,'#e9e1d6',3);c.beginPath();c.moveTo(18,-20);c.quadraticCurveTo(40,-8,30,0);c.lineTo(48,0);st(c,5);c.restore();}
function spray(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);rr(c,-16,-50,32,50,10,'#8ee0d0',5);rr(c,-8,-68,16,18,4,'#f6a9ba',4.5);poly(c,[[-8,-68],[-28,-70],[-26,-60],[-8,-60]],'#f6a9ba',4.5);rr(c,-4,-56,8,14,3,'#f6a9ba',3);ell(c,-6,-30,3,3,'#fff',0);c.restore();}
function carrier(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);rr(c,-46,-60,92,60,16,'#fbd97c',5);rr(c,-30,-46,60,38,10,'#fff6e0',4);for(let i=-18;i<=18;i+=12)line(c,[[i,-44],[i,-10]],3.5);c.beginPath();c.moveTo(-20,-60);c.quadraticCurveTo(0,-84,20,-60);st(c,6);c.restore();}

/* ---------- furniture ---------- */
function coffeeTable(c,x,y,w){rr(c,x+10,y-36,12,36,4,'#e39a76',4);rr(c,x+w-22,y-36,12,36,4,'#e39a76',4);rr(c,x,y-56,w,24,12,'#efb891',5);rr(c,x+w*.3,y-74,40,20,6,'#fff',4);ell(c,x+w*.7,y-66,14,10,'#f6a9ba',4);}

/* ---------- HUD ---------- */
function crew(c,x,y){rr(c,x,y,184,52,26,'#fffaf0',4.5);const cs=[CATS.leader,CATS.follower];for(let i=0;i<4;i++){const cx=x+30+i*42;if(i<2){c.save();c.beginPath();c.rect(cx-22,y+4,44,44);c.clip();cat(c,cx,y+54,.46,cs[i],'happy');c.restore();}else ell(c,cx,y+26,14,14,null,3);}}
function prompt(c,x,y,col,label,act){c.font='600 18px Fredoka, sans-serif';const w=c.measureText(label+' '+act).width+60;rr(c,x-w/2,y,w,40,20,'#fffaf0',4.5);ell(c,x-w/2+22,y+20,11,11,col,3.5);txt(c,label,x-w/2+40,y+21,18,INK,'left',700);txt(c,act,x-w/2+46+c.measureText(label).width,y+21,18,'#6d5560','left',600);}
function squeak(c,x,y){line(c,[[x-8,y-10],[x-14,y-20]],3);line(c,[[x,y-12],[x,y-24]],3);line(c,[[x+8,y-10],[x+14,y-20]],3);}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,240,180,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}

/* ---------- side-view characters ---------- */
function zigzag(c,x,y,w){for(let i=0;i<w;i+=40)line(c,[[x+i,y],[x+i+20,y-6],[x+i+40,y]],2.5,'#e4b98f');}

/* ---------- G: tutorial card ---------- */
function drawG(c){
  c.fillStyle='#cdbfe0';c.fillRect(0,-30,960,600);sparkles(c,960,430,18);
  rr(c,24,18,912,394,30,'#fffaf0',5);
  rr(c,420,4,120,28,6,'rgba(255,179,198,.85)',0);
  txt(c,'Humans can only see straight ahead!',480,64,32,INK,'center',700);
  const panels=[['Behind her: safe',0],['Up high: safe',1],['In front: spotted!',2]];
  panels.forEach(([t,i])=>{const x0=50+i*294,cx=x0+140;
    rr(c,x0,98,280,250,20,['#e3f6ee','#e3f6ee','#ffe4ea'][i],4.5);
    rr(c,x0,300,280,48,[0,0,20,20],'#efb891',4.5);
    const gg=c.createRadialGradient(cx+60,302,5,cx+60,302,80);gg.addColorStop(0,'rgba(255,236,150,.7)');gg.addColorStop(1,'rgba(255,236,150,0)');c.save();c.translate(cx+60,302);c.scale(1,.2);c.translate(-cx-60,-302);c.fillStyle=gg;c.beginPath();c.arc(cx+60,302,80,0,PI2);c.fill();c.restore();
    if(i===1){rr(c,x0+150,196,110,12,6,'#e39a76',4);}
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
function laptop(c,x,y,s,typed){c.save();c.translate(x,y);c.scale(s,s);rr(c,-40,-8,80,10,4,'#dfe2f6',4);rr(c,-34,-56,68,48,6,'#cdbbe6',4.5);rr(c,-28,-50,56,36,4,typed?'#fffaf0':'#5b9fd6',3);if(typed){c.font='700 10px Fredoka, sans-serif';c.fillStyle=INK;c.textAlign='left';c.fillText('jjjjjjjjj',-25,-40);c.fillText('jjjjjjjjj',-25,-28);c.fillText('jjjjj',-25,-16);}else heart(c,0,-32,6,'#fff',2);c.restore();}
function butter(c,x,y,s,licked){c.save();c.translate(x,y);c.scale(s,s);ell(c,0,-4,30,8,'#fff6e6',4);rr(c,-20,-24,40,18,4,'#fbd97c',4);if(licked){ell(c,6,-18,6,4,'#f7a3b5',0);ell(c,-6,-14,5,3,'#f7a3b5',0);}c.restore();}
function sock(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-10,-40);c.lineTo(8,-40);c.lineTo(8,-14);c.quadraticCurveTo(26,-14,26,-4);c.quadraticCurveTo(26,4,10,4);c.lineTo(-4,4);c.quadraticCurveTo(-10,4,-10,-6);c.closePath();fs(c,'#f6a9ba',4);line(c,[[-10,-32],[8,-32]],3,'#fff');line(c,[[-10,-26],[8,-26]],3,'#fff');c.restore();}
function tpRibbon(c,x,y){c.beginPath();c.moveTo(x+14,y-20);c.bezierCurveTo(x+60,y-10,x+20,y+20,x+70,y+40);c.lineTo(x+130,y+46);c.lineWidth=14;c.strokeStyle=INK;c.lineCap='round';c.stroke();c.lineWidth=8;c.strokeStyle='#fff';c.stroke();}
function shards(c,x,y,col){[[-30,-4,.3],[-12,-2,-.5],[6,-5,.8],[24,-3,-.2],[38,-2,.5]].forEach(([dx,dy,r])=>{c.save();c.translate(x+dx,y+dy);c.rotate(r);poly(c,[[-7,0],[0,-9],[8,0]],col,3);c.restore();});}
function meterBubble(c,x,y,sus,calm){
  ell(c,x,y,20,18,'#fff',3.5);poly(c,[[x-8,y+13],[x-14,y+26],[x+2,y+15]],'#fff',0);
  if(calm){txt(c,'\u266a',x,y+1,19,INK,'center',700);return;}
  c.save();c.beginPath();c.moveTo(x,y);c.ellipse(x,y,16,14,0,-Math.PI/2,-Math.PI/2+PI2*Math.min(1,sus));c.closePath();c.fillStyle=sus>=1?'#ff8a8a':'#ffe08a';c.fill();c.restore();
  txt(c,sus>=1?'!':'?',x,y+1,22,sus>=1?'#d8344a':INK,'center',700);
}

/* ---------- hide spots and treats (origin at floor, centered) ---------- */
function fish(c,x,y,s=1,col='#f8ab5c'){
  c.save();c.translate(x,y);c.scale(s,s);
  poly(c,[[8,0],[18,-8],[18,8]],col,3);
  ell(c,-2,0,13,8,col,3);ell(c,-9,-1.5,1.7,2,INK,0);line(c,[[-1,-5],[1,0],[-1,5]],2.4,'#dd7f38');ell(c,-5,2.5,2.2,1.6,BL,0);
  c.restore();
}


/* ---------- more people and props for floors 4 to 6 ---------- */
const KID={hair:'#8a5a44',robe:'#9fd0ee',belt:'#5b9fd6',noMug:true,noBun:true};
const GRAN={hair:'#ebe7f2',robe:'#f3a3a8',belt:'#d9707f',scrunch:'#5b9fd6',noMug:true,glasses:true};
function kid(c,x,y,s,dir,mouth){chibi(c,x,y,s,dir,mouth,KID);}
const FARMER={hair:'#b8693f',robe:'#5b9fd6',scrunch:'#ec7180',noMug:true,noBun:true,hat:true};
function grandma(c,x,y,s,dir,asleep,mouth,rock=0,who=GRAN){
  c.save();c.translate(x,y);c.rotate(rock);
  // rocking chair
  c.beginPath();c.moveTo(-58,0);c.quadraticCurveTo(0,14,58,0);st(c,6);
  rr(c,-44,-120,12,116,5,'#e39a76',4.5);rr(c,-44,-52,84,12,6,'#efb891',4.5);rr(c,32,-52,10,50,4,'#e39a76',4);
  chibi(c,4,-36,s,dir,mouth,{...who,sleep:asleep});
  rr(c,-30,-58,70,26,12,'#cdbbe6',4.5);
  c.restore();
}
function blocks(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);
  [[-22,-22,'#f6a9ba','A'],[2,-22,'#a9dcc6','B'],[-10,-44,'#fbd97c','C'],[-10,-66,'#9fd0ee','\u2605']].forEach(([bx,by,f,t])=>{rr(c,bx,by,22,22,4,f,3.5);txt(c,t,bx+11,by+12,13,INK,'center',700);});
  c.restore();}
function crayons(c,x,y,s=1,spilled){c.save();c.translate(x,y);c.scale(s,s);
  if(spilled){[['#ff5a5f',-40,-4,.2],['#5b8def',-10,-3,-.3],['#ffd23f',20,-5,.5],['#3fcfb4',46,-3,-.1]].forEach(([f,dx,dy,r])=>{c.save();c.translate(dx,dy);c.rotate(r);rr(c,-12,-3,24,6,3,f,2.5);c.restore();});rr(c,-70,-16,26,16,[4,10,10,4],'#fff6e6',3.5);}
  else{[['#ff5a5f',-9,-.15],['#5b8def',-3,0],['#ffd23f',3,.1],['#3fcfb4',9,.2]].forEach(([f,dx,r])=>{c.save();c.translate(dx,-22);c.rotate(r);rr(c,-3,-18,6,22,3,f,2.5);c.restore();});rr(c,-14,-26,28,26,[4,4,10,10],'#fff6e6',3.5);heart(c,0,-12,4,'#f6a9ba',2);}
  c.restore();}
function globe(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);rr(c,-14,-6,28,6,3,'#e39a76',3);line(c,[[0,-6],[0,-14]],4);ell(c,0,-34,22,22,'#9fd0ee',4);
  c.save();c.beginPath();c.arc(0,-34,22,0,PI2);c.clip();ell(c,-8,-40,10,8,'#a9dcc6',0);ell(c,10,-28,9,7,'#a9dcc6',0);c.restore();ell(c,0,-34,22,22,null,4);c.restore();}
function flowers(c,x,y,s=1,eaten){c.save();c.translate(x,y);c.scale(s,s);
  [[-14,'#f6a9ba'],[0,'#fbd97c'],[14,'#cdbbe6']].forEach(([dx,f],i)=>{line(c,[[dx*.5,-20],[dx,-44-(i==1?8:0)]],3,'#6fbf73');if(!eaten||i==1)for(let k=0;k<5;k++){const a=k*PI2/5;ell(c,dx+Math.cos(a)*6,-46-(i==1?8:0)+Math.sin(a)*6,4.5,4.5,f,2);}if(!eaten||i==1)ell(c,dx,-46-(i==1?8:0),3,3,'#fff6e6',1.5);});
  poly(c,[[-16,-22],[16,-22],[12,0],[-12,0]],'#9fd0ee',4);c.restore();}
function sprinkler(c,x,on,warn,t){
  rr(c,x-8,40,16,26,4,'#dfe2f6',4);ell(c,x,70,13,8,'#b9c0d6',4);
  if(warn&&!on)ell(c,x,86+((t*60)%30),3,5,'#5b9fd6',2);
  if(on)for(let k=-4;k<=4;k++)for(let j=0;j<3;j++){const ph=(t*1.8+k*.37+j/3)%1;const px=x+k*17*ph,py=78+ph*362;line(c,[[px,py],[px+k*1.2,py+18]],4,'#5b9fd6');}
  ell(c,x,452,74,9,on?'rgba(142,201,245,.75)':'rgba(142,201,245,.4)',on?3:2);
}

export {FARMER,txt,bubble,cucumber,tp,spray,carrier,coffeeTable,crew,prompt,squeak,glow,zigzag,drawG,laptop,butter,sock,tpRibbon,shards,meterBubble,fish,kid,grandma,blocks,crayons,globe,flowers,sprinkler};
