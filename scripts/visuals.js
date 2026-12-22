// Offline Canvas renderer. Inputs are decoded, local image objects, never URLs.
// See references/layouts.md. All calibration and masks belong to the current image.
globalThis.dentalVisual = function dentalVisual(canvas,o){
 'use strict';
 const endo=o.layout==='canals';
 canvas.width=1600;canvas.height=endo?1920:1600;
 const c=canvas.getContext('2d',{alpha:false}),cream='#eff3f4';
 let ice='#bfd2dc';
 const type={bod:'italic 1px "Bodoni MT","Bodoni 72",Georgia,serif',it:'italic 1px Garamond,"EB Garamond",Georgia,serif',fl:'1px "Kunstler Script","Bickham Script Pro","Pinyon Script","Snell Roundhand","URW Chancery L",cursive',roman:'1px "Baskerville Old Face",Baskerville,serif',cn:'1px "Noto Serif SC",SimSun,serif',sans:'1px Calibri,Arial,sans-serif',...o.fonts};
 const grain=document.createElement('canvas');grain.width=1600;grain.height=canvas.height;
 const g=grain.getContext('2d'),z=g.createImageData(1600,grain.height);let r=3773;
 for(let i=0;i<z.data.length;i+=4){
   r=Math.imul(1664525,r)+1013904223|0;let n=r>>>24;
   z.data[i]=z.data[i+1]=z.data[i+2]=n<128?0:255;z.data[i+3]=Math.abs(n-128)*.049
 }
 g.putImageData(z,0,0);
function t(v,x,y,sz,f='cn',color=cream,a='left',space=0,max=1540){
 if(!v)return 0; c.save();c.textAlign=a;c.textBaseline='alphabetic';c.fillStyle=color;c.letterSpacing=space+'px';c.font=type[f].replace('1px',sz+'px');
 let sw=c.measureText(v).width;if(sw>max)c.font=type[f].replace("1px",sz*max/sw+'px');
 sw=c.measureText(v).width;c.fillText(v,x,y,max);c.restore();return sw}
function lin(x,y,x2,y2,col,w=1.7){c.save();c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.restore()}
function fill(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function fade(x,y,u,v,st){const g=c.createLinearGradient(x,y,u,v);for(let [p,q] of st)g.addColorStop(p,q);return g}
function glow(x,y,rx,ry,deg,col){
 c.save();c.translate(x,y);c.rotate(deg);c.scale(rx,ry);
 let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(-1,-1,2,2,g);c.restore()
}
function glass(x,y,w,h,d=.95){
 c.save();c.globalAlpha=d;let f=fade(x,y,x+w*.28,y+h,[[0,'#ebf7ff2b'],[.39,'#bacfd915'],[.81,'#96b1c00d'],[1,'#d4e8f028']])
 c.beginPath();c.roundRect(x,y,w,h,13);c.fillStyle=f;c.fill();c.clip();
 glow(x+.19*w,y+.19*h,w*.71,h*.57,-.5,'#bfd7e11d');glow(x+.99*w,y+.83*h,w*.7,h*.33,-.62,'#bad2e221');
 c.strokeStyle=fade(x,y,x+w,y+h,[[0,'#d9edf6a9'],[.54,'#b1c4d322'],[1,'#ebf6ff75']]);c.lineWidth=2.5;c.stroke();c.restore()
}
function silk(path,col,blur){
 let q=document.createElement('canvas'),m=q.getContext('2d');q.width=q.height=580;
 m.save();m.translate(90,90);m.scale(.25,.25);m.fillStyle=col;m.filter='blur('+blur*.25+'px)';
 m.fill(new Path2D(path));m.restore();c.drawImage(q,90,90,400,400,0,0,1600,1600)
}
function palette(i) {
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const [hi,lo,mid,accent]=[
 ['#273745','#0c141e','#172631','#bcd4df'],
 ['#30354a','#10141f','#1d2332','#cebfd1'],
 ['#233c41','#0b161c','#14282c','#bbd5d2'],
 ['#192b40','#09121f','#121d2e','#b0cfe4'],
 ['#413630','#151619','#282323','#ddcfbb'],
 ['#472d35','#191318','#2a1f25','#d9c8d2']
 ][i];ice=accent;
 fill(0,0,1600,1600,fade(80,130,1060,1530,[[0,hi],[.57,mid],[1,lo]]));
 if(i===0){
  silk('M-488 1310 C-130 365 451 630 1040 -314 L-310 -361 Z','#91afc341',108);
  silk('M265 1762 Q956 1725 1954 698 L1954 963 Q1302 1750 1042 1850Z','#8bb8d42f',101);
  glow(180,365,904,560,-.52,'#a2cce31f');
 }else if(i===1){
  silk('M1209 -371 C1630 335 126 937 91 1933 L-369 1920 Q-60 955 925 -337Z','#939ec132',97);
  silk('M1820 112 Q1438 320 1355 680 Q1212 1266 731 1899 L1824 1886Z','#8494ad30',139);
  glow(1580,1650,712,772,.37,'#a3bad227');
 }else if(i===2){
  silk('M-385 564 C875 1161 983 53 1998 67 L1787 469 C1110 375 912 1486 -378 948Z','#82beb440',154);
  silk('M-440 1464 Q990 925 1640 1288 L1850 1921 L-408 1921Z','#040b1650',76);
  glow(1586,94,741,665,.73,'#d1ede129');
 }else if(i===3){
  silk('M-197 558 Q1150 523 1645 -497 L1882 -401 Q1246 820 -213 975Z','#7198c03e',116);
  silk('M-150 1766 C489 984 1021 1466 1846 637 L1927 2143Z','#6184ac29',122);
  glow(1650,1413,745,761,-.71,'#83a0d329');
 }else if(i===4){
  silk('M-105 0 C487 -101 757 505 1180 527 Q1580 586 1920 92 L1711 -426 L-137 -411Z','#c4b09738',153);
  silk('M-207 103 Q359 1511 1826 811 L1871 1166 Q164 1837 -337 371 Z','#ad9f8530',121);
  glow(368,1310,839,877,.7,'#9e79732a');
 }else{
  silk('M-455 156 L1976 1658 L1749 1917 L-301 416Z','#c9999e31',128);
  silk('M-206 1600 C388 610 1305 995 1684 611 L1828 1624 L-244 1763Z','#aa899029',188);
  glow(1301,145,828,485,-.45,'#d9b0bd1d');
 }
 c.save();c.globalAlpha=.84;c.drawImage(grain,0,0);c.restore();
}
function nobleglass(x,y,w,h,alpha=.9){
 fill(x,y,w,h,fade(x,y,x+w*.54,y+h,[[0,'#e0edf119'],[.6,'#c3d5e609'],[1,'#b4c3d009']]));
 lin(x,y,x+w,y,'#d8ebf050',1.4);
 lin(x,y+h,x+w,y+h,'#bfd1dd2b',1.3)
}
function tag(str,x,y,sz=67,align='center',col=cream,limit=558){
 t(str,x,y,sz,'it',col,align,0,limit)
}
function mist(x,y,w,h,alpha=.44){
 c.save();c.globalAlpha=alpha;glow(x,y,w,h,-.4,'#8fb9cb44');c.restore();
}

 // Use the same source transform for the cutout and its reviewed edge.
 function geometry(key,x,y,w,h,mode='fit'){
   const item=o.photos?.[key];if(!item)throw Error('Missing photograph: '+key);
   const im=item.img||item,W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;
   const [u,v,a,b]=item.crop||[0,0,W,H];
   if(![u,v,a,b,W,H].every(Number.isFinite)||u<0||v<0||a<=0||b<=0||u+a>W||v+b>H)throw Error('Check crop: '+key);
   if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0||!['fit','cover'].includes(mode))throw Error('Check frame: '+key);
   const q=(mode==='fit'?Math.min:Math.max)(w/a,h/b),X=x+(w-a*q)*.5-u*q,Y=y+(h-b*q)*.5-v*q;
   const mask=item.mask?new Path2D(item.mask):null;
   const map=p=>[X+p[0]*q,Y+p[1]*q];
   // SVG length sampling returns float32 coordinates, including near a crop edge.
   const eps=.005;
   const visible=(px,py)=>px>=u-eps&&px<=u+a+eps&&py>=v-eps&&py<=v+b+eps&&
     X+px*q>=x-eps&&X+px*q<=x+w+eps&&Y+py*q>=y-eps&&Y+py*q<=y+h+eps;
   for(const p of item.keep||[]){
     if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||!visible(...p))
       throw Error('Reframe to keep the reviewed landmarks visible: '+key)
   }
   function paint(ctx){
     ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(X,Y);ctx.scale(q,q);
     ctx.beginPath();ctx.rect(u,v,a,b);ctx.clip();
     if(mask)ctx.clip(mask);
     ctx.drawImage(im,0,0);ctx.restore();
   }
   return {im,item,u,v,a,b,q,X,Y,mask,map,paint,visible};
 }
 function photo(...args){
   const pos=geometry(...args);pos.paint(c);
   return pos.map;
 }
 function mark(x,y,w=53){
   const im=o.logo;if(!im)return;
   c.save();c.globalAlpha=.45;
   const m=w/Math.max(im.width,im.height);c.drawImage(im,x,y,m*im.width,m*im.height);c.restore()
 }
 function heading(a,b,x,y,X,Y,h,k,wa,wb){
   t(o.first??a,x,y,h,'bod',cream,'left',-3,wa);
   t(o.second??b,X,Y,k,'fl',ice,'left',0,wb)
 }
 function detail(d,solid=false){
   if(!d)return;
   const p=new Path2D(d);c.save();c.lineWidth=1.95;c.lineJoin='round';c.strokeStyle='#cde5f3ad';
   if(solid){c.fillStyle='#bfdaea30';c.fill(p)}
   c.stroke(p);c.restore()
 }
 // Shadows are derived from the alpha layer, never baked into a patient's image.
 function floating(pos,depth=1){
   const layer=document.createElement('canvas');layer.width=layer.height=1600;
   const ctx=layer.getContext('2d');ctx.imageSmoothingQuality='high';
   pos.paint(ctx);
   c.save();c.shadowColor='rgba(2,7,14,'+.4*depth+')';c.shadowBlur=53*depth;
   c.shadowOffsetX=10*depth;c.shadowOffsetY=34*depth;c.drawImage(layer,0,0);c.restore()
 }
 function context(pos,x,y,w,h){
   c.save();c.shadowColor='#060b154d';c.shadowBlur=36;c.shadowOffsetY=18;fill(x,y,w,h,'#10151c');c.restore();
   pos.paint(c);
   c.save();c.strokeStyle='#efeeee47';c.lineWidth=1;c.strokeRect(x,y,w,h);c.restore()
 }
 // Verify each open annotation against the current cutout, in source coordinates.
 function reviewedLine(pos,key,scene=null){
   const {item,mask,q,visible}=pos;
   if(!mask||typeof item.mask!=='string'||!/[zZ]\s*$/.test(item.mask))
     throw Error('Supply a closed mask for '+key);
   if(typeof item.edge!=='string'||/[zZ]/.test(item.edge))throw Error('Supply an open edge for '+key);
   const svg=document.createElementNS('http://www.w3.org/2000/svg','path');
   svg.setAttribute('d',item.mask);
   const perimeter=svg.getTotalLength();
   if(!(perimeter>0))throw Error('Invalid mask for '+key);
   for(let j=0;j<=96;j++){
     const p=svg.getPointAtLength(perimeter*j/96);
     if(!visible(p.x,p.y)||(scene&&!scene.visible(p.x,p.y)))
       throw Error('Check crop and stage visibility for '+key)
   }
   svg.setAttribute('d',item.edge);
   const len=svg.getTotalLength();
   if(!(len>0))throw Error('Invalid edge for '+key);
   const ctx=document.createElement('canvas').getContext('2d');
   ctx.lineWidth=4/q;
   for(let j=0;j<=64;j++){
     const p=svg.getPointAtLength(len*j/64);
     if(!visible(p.x,p.y)||!ctx.isPointInStroke(mask,p.x,p.y))
       throw Error('Align edge to visible mask boundary for '+key)
   }
   return new Path2D(item.edge)
 }
 // 03 · Contours. Only decorative curves live here. Each clinical line
 // comes from the current stage and stays underneath the opaque photograph.
 function echoBackdrop(){
   fill(0,0,1600,1600,fade(200,0,1400,1500,[[0,'#1017221c'],[.8,'#0f132011'],[1,'#191d2413']]));
   glow(1141,770,877,808,-.41,'#95aeda1d');glow(445,307,1096,715,.83,'#b6abc81a');
   glow(1216,224,900,630,.5,'#b3bee51f');glow(180,1203,660,722,-.486,'#8297c117');
   c.save();c.translate(797,796);c.rotate(.775);c.globalAlpha=.36;
   fill(-303,-1295,606,2590,fade(-303,0,303,0,[[0,'#f6f7fb12'],[.52,'#b2bddb0b'],[1,'#d4e6ff27']]));
   for(const x of [-303,303]){
     const tint=x<0?'#dce6ff67':'#f2f5ff9b';
     lin(x,-1295,x,1295,fade(x,-1295,x,1295,[[0,'#cedee500'],[.18,tint],[.7,tint],[1,'#cedee500']]),x<0?1.8:2.1)
   }
   c.restore();
   c.save();c.translate(0,789);
   // A typographic ribbon through the empty space between the two stages.
   const ribbon=i=>'M-320 '+(263+226*i)+' C'+(-119+138*i)+' '+(290+93*i)+' '+(251-130*i)+' '+(130+202*i)+' '+(443-13*i)+' '+(29+57*i)+
     ' C'+(738-91*i)+' '+(-108+35*i)+' '+(792+7*i)+' '+(-87-28*i)+' '+(993-16*i)+' '+(-23+17*i)+
     ' C'+(1359-49*i)+' '+(101+63*i)+' '+(1545+12*i)+' '+(49+84*i)+' 1776 '+(-210+17*i);
   c.fillStyle=fade(0,218,1547,-53,[[0,'#d9ecff07'],[.18,'#d3e9ff21'],[.49,'#f5faff03'],[.85,'#c9e4ff28'],[1,'#bbdbfe02']]);
   c.globalAlpha=.57;c.fill(new Path2D(ribbon(0)+' L1776 -193 C1557 133 1310 164 977 -6 C799 -115 647 -73 430 86 C121 332 19 383 -320 489 Z'));
   c.strokeStyle=fade(-82,289,1657,-97,[[0,'#bdcef400'],[.3,'#bdcef4b2'],[.64,'#bdcef4ee'],[1,'#bdcef400']]);
   for(let j=0;j<=9;j++){
     c.globalAlpha=.57*(j===0?.81:.32-.016*j);c.lineWidth=j===0?1.8:1.22;c.stroke(new Path2D(ribbon(j/9)))
   }
   c.restore()
 }
 function echoStage(key,scene,x,y,w,h,count,reverse){
   const pos=geometry(key,x-w/2,y-h/2,w,h);
   const {im,item,u,a,q,X,Y}=pos;
   if(scene.im!==im||!item.crop)throw Error('Use the same frame and pair crop for '+key);
   const d=reviewedLine(pos,key,scene);
   for(let j=count;j>=1;j--){
     const shift=j*10.5+1.61*j*j;
     c.save();c.translate(X,Y+shift);c.scale(q,q);
     c.globalAlpha=1.08-j/(count+1);c.lineWidth=(2.54-.19*j)/q;
     c.strokeStyle=fade(reverse?u+a:u,0,reverse?u:u+a,0,[[0,'#c4dcee00'],[.2,'#d4e4ffb3'],[.68,'#eff5ffed'],[1,'#efeaff13']]);
     c.stroke(d);c.restore()
   }
   floating(pos)
 }
 function echo(){
   const pre=geometry('before',0,0,734,362,'cover'),post=geometry('after',885,1243,715,357,'cover');
   if(pre.im===post.im&&['u','v','a','b'].every(k=>pre[k]===post[k]))throw Error('Check both stages of the case');
   echoBackdrop();
   echoStage('prePair',pre,1152,354,692,527,5,true);
   echoStage('postPair',post,452,1200,754,574.5,4,false);
   context(pre,0,0,734,362);context(post,885,1243,715,357);
   c.save();c.shadowColor='#12142860';c.shadowBlur=9;
   if(o.labels!==false){
     t('PRE',382,468,51,'roman',cream,'center',7);
     t('POST',1214,1157,51,'roman',cream,'center',7)
   }
   c.restore();
   c.save();c.translate(767,866);c.rotate(-.025);c.shadowColor='#1116225e';c.shadowBlur=20;c.shadowOffsetY=5;
   t(o.title??'Contours',0,0,307,'fl',cream,'center',0,1032);c.restore();
   mark(1467,63,55)
 }
 function custom(){
   if(typeof o.compose!=='function')throw Error('Supply a synchronous compose function');
   let placed=0;
   c.save();
   try{
     const result=o.compose({ctx:c,photo:(...args)=>{const map=photo(...args);placed++;return map},
       text:t,label:tag,mark,glass,glow,line:lin,cream,ice});
     if(result&&typeof result.then==='function')throw Error('Decode photos before calling compose');
     if(!placed)throw Error('Place at least one case image via photo()')
   }finally{c.restore()}
 }
 // Six independent studies share lighting, typography and scale, not source masks.
 function series(){
   const frame=(key,x,y,w,h)=>context(geometry(key,x,y,w,h,'cover'),x,y,w,h);
   const cut=(key,x,y,w,h,depth=1)=>{
     const pos=geometry(key,x,y,w,h);
     if(pos.item.edge!=null){
       const path=reviewedLine(pos,key);
       // A hairline just outside the checked boundary. The image covers the inside.
       c.save();c.translate(pos.X,pos.Y);c.scale(pos.q,pos.q);
       c.lineWidth=4/pos.q;c.lineJoin='round';
       c.strokeStyle=fade(pos.u,pos.v,pos.u,pos.v+pos.b,[[0,ice+'00'],[.24,ice+'bf'],[.71,ice+'bd'],[1,ice+'00']]);
       c.stroke(path);c.restore()
     }
     floating(pos,depth)
   };
   const pane=(x,y,w,h,vertical=true)=>{
     const dx=vertical?0:w,dy=vertical?h:0;
     fill(x,y,w,h,fade(x,y,x+dx,y+dy,[[0,'#dae6ef00'],[.43,'#dce7f017'],[.83,'#cbe0ee0e'],[1,'#e4eef100']]));
     for(let k of [0,1]){
       const a=x+k*(w-dx),b=y+k*(h-dy);
       lin(a,b,a+dx,b+dy,fade(a,b,a+dx,b+dy,[[0,'#cedee500'],[.19,'#e3f1fa37'],[.72,'#d1e4fa52'],[1,'#cedee500']]),1.5)
     }
   };
   const label=(...args)=>{if(o.labels!==false)tag(...args)};
   fill(0,0,1600,1600,fade(200,0,1400,1500,[[0,'#1017221c'],[.8,'#0f132011'],[1,'#191d2413']]));
   switch(o.layout){
   case 'edge':
     glow(490,463,642,739,-.2,'#94bfd72f');
     pane(167,-113,446,1190);mark(73,71,53);
     detail(o.wedge,true);cut('preCut',113,143,598,705);
     heading('Incisal','Edge',827,213,1004,418,189,275,649,469);
     photo('before',738,565,862,373,'cover');label('Before',837,1000,65,'left');
     frame('after',0,1102,974,498);cut('finalCut',1102,1066,376,416);
     label('After',1290,1552,63);break;
   case 'contact':
     glow(738,980,975,733,-.43,'#9ad5d02f');
     c.save();c.translate(785,775);c.rotate(-.136);pane(-918,-240,1836,480,false);c.restore();
     heading('Contact','Point',73,201,260,398,185,244,682,508);
     frame('before',845,0,755,367);label('Before',1245,454,64);
     cut('intraPair',290,526,918,487,.95);label('During',1396,855,66);mark(73,1033,53);
     frame('after',0,1174,881,426);cut('postPair',964,1137,572,334,.71);
     label('After',1253,1537,67);break;
   case 'crown':
     glow(502,940,678,738,-.3,'#d7aaad2b');pane(177,352,463,1150);mark(72,1475,52);
     heading('Interim','Crown',79,215,185,409,181,226,570,473);
     cut('finalCut',111,627,542,637);label('Crown Design',383,1388,66);
     frame('before',907,0,693,371);cut('preCut',699,196,179,204);label('Before',1220,450,63);
     frame('prep',955,538,645,358);cut('prepCut',729,590,162,248);label('Preparation',1260,981,62);
     frame('after',732,1082,868,518);break;
   case 'cervical':{
     if(!['left','right'].includes(o.restored))throw Error('Confirm restored side in this view');
     glow(769,702,923,711,-.53,'#e9c8ac2a');pane(0,592,1600,418,false);
     heading('Cervical','Shade',744,192,943,381,177,232,713,494);
     frame('before',0,0,648,388);label('Before',78,469,58,'left');
     cut('pair',347,476,838,648);
     const words=['Adjacent Tooth','Restored Tooth'];if(o.restored==='left')words.reverse();
     words.forEach((v,i)=>label(v,552+i*458,1197,60,'center',cream,408));
     photo('after',31,1250,1538,350,'cover');mark(1440,1107,52);break;
   }
   case 'occlusal':
     mist(1055,573,961,871,.63);mark(1471,72,52);
     heading('Occlusal','Anatomy',73,221,154,408,173,227,667,663);
     pane(943,38,457,1015);cut('finalCut',876,245,626,691);
     cut('preCut',103,556,323,346);cut('intraCut',493,680,307,325);
     label('Before',248,984,63);label('During',670,1112,63);label('After',1227,1021,66);
     frame('before',0,1067,447,435);frame('during',478,1171,486,429);frame('after',996,1065,604,535);break;
   }
 }
 function drawSet(){
   const index={edge:0,contact:2,contours:1,echo:1,custom:1,crown:5,cervical:4,occlusal:3}[o.layout];
   if(index===undefined)throw Error('Unknown layout');
   palette(o.palette??index);
   // Preserve caller-supplied extra photos and legacy aperture/wedge coordinates.
   if(o.edition!=null&&!['series','classic'].includes(o.edition))throw Error('Unknown edition');
   const classic=o.edition==='classic'||(!o.edition&&(
     (o.layout==='edge'&&o.photos?.arch)||(o.layout==='contact'&&o.photos?.prePair)));
   if(!classic&&['edge','contact','crown','cervical','occlusal'].includes(o.layout))return series();
   const frame=(...a)=>photo(...a,'cover');
   switch(o.layout){
   case 'edge':
     glow(1020,580,685,496,.45,'#88c3e225');
     photo('arch',0,0,1600,590);detail(o.wedge,true);
     tag('Before',262,664,72);
     heading('Incisal','Edge',467,815,899,968,181,259,616,500);
     photo('finalCut',93,906,484,516);frame('after',631,1100,969,500);
     tag('After',335,1533,70);mark(1452,596,52);break;
   case 'contact':
     mist(790,841,945,860,.42);frame('before',0,0,764,390);
     photo('prePair',813,193,704,424);tag('Before',1146,138,71);
     heading('Contact','Point',77,647,309,841,172,233,650,467);
     photo('intraPair',859,688,574,300);tag('During',1146,1084,69);
     photo('postPair',77,974,708,416);tag('After',430,1490,71);
     frame('after',836,1174,764,426);mark(1472,63,51);break;
   case 'custom': custom();break;
   case 'echo': echo();break;
   case 'contours':
     glow(1270,1150,760,670,.5,'#789bb620');t(o.title??'Contours',752,268,309,'fl',cream,'center',0,1090);
     nobleglass(74,333,1452,1068);
     photo('preCut',181,380,448,526);photo('finalCut',988,778,424,548);
     frame('before',745,391,742,335);frame('after',115,1000,742,335);
     t('PRE',830,816,47,'roman',cream,'center',6);lin(691,867,913,841,'#d2d7e199',1.8);
     t('POST',764,929,47,'roman',cream,'center',6);detail(o.outlines);mark(775,1503,50);break;
   case 'crown':
     glow(1350,1160,705,590,-.1,'#c2aeb719');
     frame('before',0,0,778,398);frame('prep',943,196,657,373);
     photo('preCut',76,451,270,312);tag('Before',414,611,73,'left');
     photo('prepCut',690,462,170,308);tag('Preparation',1094,702,69,'left');
     t(o.first??'Interim',69,947,162,'it',cream,'left',-4,421);
     t(o.second??'Crown',506,955,195,'fl',ice,'left',0,478);
     frame('after',0,1058,990,542);photo('finalCut',1050,824,482,550);
     tag('Crown Design',1293,1480,69);mark(1466,71,54);break;
   case 'cervical':
     mist(758,761,850,783);frame('before',1111,0,489,432);tag('Before',1356,548,70);
     heading('Cervical','Shade',84,173,304,348,161,210,660,489);
     photo('pair',235,371,902,650);
     if(!['left','right'].includes(o.restored))throw Error('Confirm restored side in this view');
     const words=['Adjacent Tooth','Restored Tooth'];if(o.restored==='left')words.reverse();
     words.forEach((v,i)=>tag(v,461+i*448,1117,57,'center',ice,396));
     frame('after',266,1199,1334,401);mark(95,1452,59);break;
   case 'occlusal':
     mist(1215,846,730,651);heading('Occlusal','Anatomy',773,170,890,347,157,203,716,599);
     frame('before',62,57,385,379);photo('preCut',494,248,320,344);tag('Before',220,560,67);
     photo('intraCut',56,676,308,346);frame('during',415,670,364,344);tag('During',220,1135,67);
     glass(975,453,690,800,.44);photo('finalCut',850,481,704,752);
     frame('after',389,1110,519,490);tag('After',1229,1415,90);mark(66,1474,58);
   }
 }
 // Traces are measured in the native, oriented image system. A single
 // similarity transform keeps the individual lengths and angles intact.
 function canalPlate(){
   c.imageSmoothingQuality='high';
   fill(0,0,1600,1920,fade(90,0,1210,1720,[[0,'#18222c'],[.57,'#0b1016'],[1,'#0c1117']]));
   glow(1140,720,1020,870,-.42,'#83b6cd22');c.drawImage(grain,0,0);
   const paths=o.paths||[];
   if(!paths.length&&(o.ledge||o.angle))throw Error('Trace the current case first');
   if(!paths.length)photo('film',85,420,1430,1110);
   else{
     photo('film',30,421,788,1115);glass(852,325,681,1190,.69);
     const im=o.photos.film.img||o.photos.film;
     const [u,v,w,h]=o.photos.film.crop||[0,0,im.naturalWidth||im.width,im.naturalHeight||im.height];
     function point(p){
       if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]<u||p[0]>u+w||p[1]<v||p[1]>v+h)throw Error('Point outside visible film');
       return p
     }
     paths.forEach(P=>{if(P.length<2)throw Error('Incomplete trace');P.forEach(point)});
     const pts=paths.flat(),X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]);
     const minX=Math.min(...X),minY=Math.min(...Y),W=Math.max(...X)-minX,H=Math.max(...Y)-minY;
     const scale=Math.min(542/Math.max(W,1),846/Math.max(H,1));
     const Q=p=>[1192+(point(p)[0]-minX-W/2)*scale,873+(p[1]-minY-H/2)*scale];
     if(o.hero!=null&&!paths[o.hero])throw Error('Check trace number');
     c.save();c.lineCap='round';c.lineJoin='round';
     function ribbon(P,hi){
       const xy=P.map(Q),dist=[0];
       for(let i=1;i<P.length;i++){
         const length=Math.hypot(xy[i][0]-xy[i-1][0],xy[i][1]-xy[i-1][1]);
         if(length<.1)throw Error('Duplicate points');
         dist.push(dist[i-1]+length)
       }
       // Outline around the reviewed centerline. The taper is illustrative.
       const edge=(p,i,side)=>{
         const a=xy[Math.max(i-1,0)],b=xy[Math.min(i+1,xy.length-1)],dx=b[0]-a[0],dy=b[1]-a[1];
         const sz=side*(1.6+16*(1-dist[i]/dist.at(-1))**.95)/Math.max(.1,Math.hypot(dx,dy));
         return [p[0]+dy*sz,p[1]-dx*sz]
       };
       const poly=xy.map((p,i)=>edge(p,i,1)).concat(xy.map((p,i)=>edge(p,i,-1)).reverse());
       c.beginPath();poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
       c.fillStyle=fade(0,450,0,1300,[[0,hi?'#d8e8ec64':'#d4e5ed44'],[1,hi?'#f4f8f7':'#b0cedb8f']]);
       c.fill();c.lineWidth=1.85;c.strokeStyle=hi?'#edf6fc':'#ccdfebaa';c.stroke();
     }
     paths.forEach((p,i)=>{if(i!==o.hero)ribbon(p,false)});
     if(o.hero!=null)ribbon(paths[o.hero],true);
     if(o.stepPath){
       if(!o.ledge || o.stepPath.length<2)throw Error('Check the confirmed ledge and its outline');
       const tip=Q(o.ledge),last=Q(o.stepPath.at(-1));
       if(Math.hypot(last[0]-tip[0],last[1]-tip[1])>6)throw Error('Align ledge annotation with the observed endpoint');
       let previous=Q(o.stepPath[0]);
       o.stepPath.slice(1).forEach((p,i)=>{
          const next=Q(p);
          lin(...previous,...next,'#e1eef2',2.5+6*(1-i/(o.stepPath.length-1)));previous=next
       })
     }
     if(o.angle){
       if(o.angle.length!==4)throw Error('Choose four outer-edge anchors');
       const [a,b,d,e]=o.angle.map(Q),sub=(p,q)=>[p[0]-q[0],p[1]-q[1]],cross=(p,q)=>p[0]*q[1]-p[1]*q[0];
       const j=sub(b,a),k=sub(e,d),det=cross(j,k);
       if(Math.min(Math.hypot(...j),Math.hypot(...k))<20||Math.abs(det)<.001)throw Error('Unstable angle');
       const f=cross(sub(d,a),k)/det,I=[a[0]+j[0]*f,a[1]+j[1]*f];
       const theta=Math.atan2(det,j[0]*k[0]+j[1]*k[1]),degrees=Math.abs(theta)*180/Math.PI;
       if(I[0]<914||I[0]>1470||I[1]<390||I[1]>1440||degrees<3||degrees>177)throw Error('Review intersection or omit angle');
       const start=Math.atan2(-j[1],-j[0]);c.save();c.setLineDash([9,9]);
       for(let p of [a,b,d,e])lin(...I,...p,'#c6dce487',1.35);
       c.restore();c.strokeStyle='#d3eafb';c.lineWidth=1.8;c.beginPath();
       c.arc(...I,56,start,start+theta,theta<0);c.stroke();
       const half=start+theta/2;
       const label=o.angleLabel||[Math.max(948,Math.min(1432,I[0]+139*Math.cos(half))),Math.max(412,Math.min(1435,I[1]+139*Math.sin(half)+15))];
       t('≈'+Math.round(degrees/5)*5+'°',...label,54,'roman',cream,'center');
     }
     if(o.ledge){
       const [x,y]=Q(o.ledge),[lx,ly]=o.ledgeLabel||[1360,1410],dx=lx-x,dy=ly-y,L=Math.hypot(dx,dy);
       if(L<112)throw Error('Move label farther from tip');
       const side=dx>=0?1:-1;
       lin(x+dx*9/L,y+dy*9/L,lx-side*60,ly-13,'#cddfe7bb',1.8);
       t('台阶',lx,ly,39,'cn',cream,'center',3);
     }
     c.restore();
   }
   heading('Apical','Curve',73,344,531,350,158,194,425,415);
   mark(79,1605,58);t('ENDODONTICS',o.logo?163:79,1642,25,'sans','#bbced8aa','left',7.5);
 }
 if(endo)canalPlate();else drawSet();
 if(o.overlay){c.save();o.overlay(c);c.restore()}
 if(endo&&o.square){
   const sq=document.createElement('canvas');sq.width=sq.height=1600;
   sq.getContext('2d').drawImage(canvas,0,-160);return sq;
 }
 return canvas;
};
