/* Form & Shade — stand-alone illustration of reviewed 2D traces.
 * No network, no example coordinates, no anatomical depth inference. */
(function(root){
'use strict';
const PI=Math.PI, rad=PI/180, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
const xy=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-b[0]*a[1]];
const unit=a=>{let d=Math.hypot(...a);check(d>1e-10,'Check duplicate or reversing knots');return mul(a,1/d)};
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const lengths=p=>{let a=[0];for(let i=1;i<p.length;i++){
  let d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
  check(d>1e-7,'Resolve duplicate 2D points');a.push(a[i-1]+d)
}return a};

// Piecewise monotone cubic in each component. Knots and endpoint coordinates stay fixed.
function sample(path,K){
 const s=lengths(path), result=[];
 const m=path.map((p,i)=>p.map((x,k)=>{
   const a=i?(x-path[i-1][k])/(s[i]-s[i-1]):null;
   const b=i+1<path.length?(path[i+1][k]-x)/(s[i+1]-s[i]):null;
   if(a===null)return b;if(b===null)return a;
   return a*b<=0?0:2*a*b/(a+b);
 }));
 for(let i=0;i<path.length-1;i++)for(let j=0;j<K;j++){
   const t=j/K,h=ease(t),ds=s[i+1]-s[i];
   result.push(path[i].map((x,k)=>x*(1-h)+path[i+1][k]*h+
     ds*(m[i][k]*t*(1-t)**2+m[i+1][k]*t*t*(t-1))));
 }
 result.push(path.at(-1));return result;
}

function tube(knots,shelf,K,N){
 const p=[],n=[],f=[],ao=[],q=sample(knots,K),s=lengths(q),r0=q[0][3];
 const tangents=q.map((pt,i)=>unit(sub(q[Math.min(q.length-1,i+1)],q[Math.max(0,i-1)])));
 let tip=null,profile=()=>0,shift,side=0;
 if(shelf){
   const k=shelf.index*K;
   check(Number.isInteger(shelf.index)&&k>0&&k<q.length-1&&xy(shelf.tip),'Confirm a nonterminal knot and its observed wall tip');
   const base=q[k],r=base[3],u=unit(cross(tangents[k],[0,0,1]));
   const v=sub([...shelf.tip,base[2]],base),d=dot(u,v);
   side=Math.sign(d);
   check(Math.abs(d)>r&&Math.abs(d)<=2.5*r&&Math.abs(dot(v,tangents[k]))<=r,
         'Review shelf side, width and anchor. Use a callout instead if uncertain');
   shift=sub(v,mul(u,r*side));
   tip=[...shelf.tip,base[2]];
   const l=Math.min(s[k],5*r),h=Math.min(s.at(-1)-s[k],1.6*r);
   check(Math.min(l,h)>Math.abs(dot(shift,tangents[k]))*1.6,'Move shelf anchor or omit sculpting');
   profile=t=>t<0?ease(1+t/l):ease(1-t/h);
 }
 function ring(i,width,offset,light){
   const T=tangents[i],X=unit(cross(T,[0,0,1])),Z=unit(cross(X,T));
   const point=q[i],center=add(point,mul(T,offset)),R=point[3]*width,start=p.length/3;
   const ridge=shelf?profile(s[i]-s[shelf.index*K]):0;
   for(let j=0;j<N;j++){
     const arg=j*2*PI/N,cs=Math.cos(arg),u=cs*R,v=Math.sin(arg)*R*.87;
     const bevel=(u*.14+v*.33)*Math.exp(-s[i]/(r0*1.8))*(1-ridge);
     let P=add(center,add(mul(X,u),add(mul(Z,v),mul(T,bevel))));
     if(ridge&&side*cs>0)P=add(P,mul(shift,ridge*Math.abs(cs)**3.2));
     if(ridge===1&&j===(side>0?0:N/2))P=tip;
     p.push(...P);ao.push(light);
     if(start){let a=start-N+j,b=start-N+(j+1)%N;f.push(a,b,a+N,b,b+N,a+N)}
   }
 }
 for(const [width,t,light] of [[.0001,.18,.58],[.26,.167,.60],[.51,.133,.67],[.72,.066,.81],[.86,.017,.94],[.94,.012,.99],[.979,.026,1],[.994,.062,1]])ring(0,width,t*r0,light);
 for(let i=0;i<q.length;i++)ring(i,1,.114*r0*Math.exp(-s[i]/(.32*r0)),1);
 // Seal the last ring in its own plane. Do not extend a faint endpoint.
 for(const w of [.82,.54,.24,.0001])ring(q.length-1,w,0,.92);
 const count=p.length/3/N, at=(i,j)=>{
    const start=3*(clamp(i,0,count-1)*N+(j+N)%N);
    return p.slice(start,start+3)
 };
 for(let i=0;i<count;i++)for(let j=0;j<N;j++){
    const a=sub(at(i,j+1),at(i,j-1)),b=sub(at(i+1,j),at(i-1,j));
    n.push(...unit(cross(b,a)));
 }
 for(let j=1,z=p.length/3-N;j<N-1;j++)f.push(0,j+1,j,z,z+j,z+j+1);
 return {p,n,f,ao,tip};
}

function outerAngle(points){
 check(Array.isArray(points)&&points.length===4&&points.every(xy),'Need four current outer-edge anchors');
 const [A,B,C,D]=points.map(p=>[...p,0]),u=sub(B,A),v=sub(D,C),det=cross(u,v)[2];
 const delta=Math.atan2(det,dot(u,v)),deg=Math.abs(delta)/rad;
 check(Math.min(Math.hypot(...u),Math.hypot(...v))>=2&&deg>=3&&deg<=177,'Unstable 2D angle');
 const vertex=add(A,mul(u,cross(sub(C,A),v)[2]/det));
 return {vertex,start:Math.atan2(-u[1],-u[0]),delta,degrees:deg};
}
function rotation(yaw,tilt,roll){
 const c=Math.cos(yaw*rad),s=Math.sin(yaw*rad),C=Math.cos(tilt*rad),S=Math.sin(tilt*rad),u=Math.cos(roll*rad),v=Math.sin(roll*rad);
 return (x,y,z)=>{let a=c*x+s*z,b=c*z-s*x,d=C*y+S*b;return [u*a-v*d,v*a+u*d,C*b-S*y]}
}

function raster(g,W,H,proj,hero){
 const dp=new Float32Array(W*H);dp.fill(-Infinity);
 const frame=g.createImageData(W,H),pix=frame.data,sat=x=>clamp(x,0,1);
 const ax=0,ay=0;
 function shade(pix,at,x,y,z,a,id,X,Y){
  let length=1/(Math.sqrt(x*x+y*y+z*z)||1);x*=length;y*=length;z*=length;
  if(z<0){x=-x;y=-y;z=-z}
  let bright=id===hero;
  let theta=sat((Y/H-.2)/.575);
  let top=Math.max(0,-.55*x-.68*y+.48*z);
  let rim=(1-z)**2.9;
  let band=-.48*x-.28*y+.831*z, narrow=-.558*x-.088*y+.825*z;
  let edge=.835*x+.088*y+.54*z;
  let fill=Math.max(0,.7*x+.48*y+.51*z);
  const lobe=sat(band)**14;
  const strip=sat(narrow)**137;
  const kicker=sat(edge)**47;
  const spec= .475*lobe+.33*strip+.47*kicker+.23*fill**15+.43*rim;
  let m0=bright?.56:.40;
  const base=m0*(.49+.64*top+.21*fill+.15*z);
  const sky=.065*Math.max(0,-y)**2, blue=Math.max(0,.8*x+.2*y);
  const b=(base+sky+.07*theta)*(1-.095*(x>.1?Math.sin(x*3.8):0));
  const contrast=bright?1:.93;
  const m=bright?[1,1.058,1.075]:[.81,.955,1.06];
  let ref=(.64+.36*Math.cos((Y/H+X/W*.31)*9.92));
  let shine=spec*contrast*(.8+.38*ref)+.11*(1-ref)*sat(.24*x-.35*y+.90*z)**13;
  let v=at*4;
  for(let c=0;c<3;c++){
   let j=(b*m[c]+shine*(c===0?.94:c===1?1:1.035)+blue*(bright?.004:.026)*c)*a;
   if(j>.88)j=.88+.12*(1-Math.exp(-6.2*(j-.88)));
   pix[v+c]=Math.round(255*j);
  }
  pix[v+3]=255;
 }
 for(let {vs:P,ns:N,f,ii,ao} of proj){
  let tones=new Uint8ClampedArray((P.length/3)*4);
  for(let ix=0;ix<P.length;ix+=3)shade(tones,ix/3,N[ix],N[ix+1],N[ix+2],ao[ix/3],ii,P[ix],P[ix+1]);
  for(let j=0;j<f.length;j+=3){
   const a=f[j]*3,b=f[j+1]*3,c=f[j+2]*3;
   const x0=P[a]-ax-.5,y0=P[a+1]-ay-.5,ux=P[b]-ax-.5-x0,uy=P[b+1]-ay-.5-y0,vx=P[c]-ax-.5-x0,vy=P[c+1]-ay-.5-y0;
   let den=ux*vy-uy*vx;
   if(den>=-1e-9)continue;
   let x1=Math.max(0,Math.ceil(x0+Math.min(0,ux,vx))),x2=Math.min(W-1,Math.floor(x0+Math.max(0,ux,vx)));
   let y1=Math.max(0,Math.ceil(y0+Math.min(0,uy,vy))),y2=Math.min(H-1,Math.floor(y0+Math.max(0,uy,vy)));
   if(x2<x1||y2<y1)continue;
   let d=1/den;
   for(let y=y1;y<=y2;y++){
    for(let x=x1;x<=x2;x++){
     let U=((x-x0)*vy-(y-y0)*vx)*d,V=((y-y0)*ux-(x-x0)*uy)*d;
     if(U<-.00001||V<-.00001||U+V>1.00001)continue;
     let i=y*W+x,F=1-U-V,Z=P[a+2]*F+P[b+2]*U+P[c+2]*V;
     if(dp[i]>=Z)continue;
     dp[i]=Z;
     let e0=4*f[j],e1=4*f[j+1],e2=4*f[j+2],start=i*4;
     for(let u=0;u<3;u++)pix[start+u]=tones[e0+u]*F+tones[e1+u]*U+tones[e2+u]*V;
     pix[start+3]=255;
    }
   }
  }
 }

 g.putImageData(frame,0,0);
}
function guide(g,angle,project,label,scale,alpha){
 const [x,y]=project(angle.vertex),r=scale*.068;
 let {start,delta,degrees}=angle;
 g.save();g.globalAlpha*=clamp(alpha,0,1);g.strokeStyle='#dfedf3cd';g.fillStyle='#edf8ff';
 g.lineWidth=scale*.0022;g.setLineDash([r*.12,r*.085]);g.beginPath();
 for(let a of [start,start+delta]){
    g.moveTo(x-r*.5*Math.cos(a),y-r*.5*Math.sin(a));
    g.lineTo(x+1.62*r*Math.cos(a),y+1.62*r*Math.sin(a))
 }
 g.stroke();g.setLineDash([]);g.beginPath();g.arc(x,y,r,start,start+delta,delta<0);g.stroke();
 const mid=start+delta/2;
 const L=label||[x+2*r*Math.cos(mid),y+2*r*Math.sin(mid)];
 g.textAlign='center';g.textBaseline='middle';g.font='italic '+scale*.052+'px Garamond,serif';
 g.fillText('≈'+Math.round(degrees/5)*5+'°',L[0],L[1]);g.restore();
}

// render to a transparent layer measured in unscaled output pixels.
function create({paths,profiles,hero,shelf,angle,draft=false}={}){
 check(Array.isArray(paths)&&paths.length,'First trace the current film');
 check(hero==null||(Number.isInteger(hero)&&paths[hero]),'Review focus index');
 if(shelf)check(Number.isInteger(shelf.path)&&paths[shelf.path],'Review shelf path');
 if(profiles)check(Array.isArray(profiles)&&profiles.length===paths.length,'Match profiles to traces');
 let estimate=0;
 const parts=paths.map((path,i)=>{
   check(Array.isArray(path)&&path.length>1&&path.every(xy),'Each path needs [x,y] points');
   const detail=i===shelf?.path,K=(detail?28:14)/(draft?2:1),N=draft?40:72;
   estimate+=((path.length-1)*K+13)*N;
   check(estimate<=450000,'Use fewer representative knots or split the view');
   let s=lengths(path),L=s.at(-1),profile=profiles?.[i];
   if(profile)check(profile.length===path.length,'Supply one [z,r] per point');
   const knots=path.map(([x,y],j)=>{
     const zr=profile?profile[j]:[0,L*(.033-.029*s[j]/L)];
     check(xy(zr)&&zr[1]>0,'Use finite depth and positive illustrative radius');
     return [x,y,...zr];
   });
   return tube(knots,detail?shelf:null,K,N);
 });
 let min=[Infinity,Infinity,Infinity],max=min.map(v=>-v);
 for(const {p} of parts)for(let i=0;i<p.length;i++){
   const j=i%3;min[j]=Math.min(min[j],p[i]);max[j]=Math.max(max[j],p[i]);
 }
 const mid=mul(add(min,max),.5),span=sub(max,min),tip=shelf?parts[shelf.path].tip:null;
 const measure=angle?outerAngle(angle):null;
 let layer;
 function render(ctx,box,view={}){
   const {yaw=0,tilt=0,roll=0,zoom=1,focus=mid,aa=draft?1:3,opacity=1,
       angleLabel,ledgeLabel}=view;
   const [x,y,w,h]=box;
   check([x,y,w,h,yaw,tilt,roll,zoom,aa,opacity,...focus].every(Number.isFinite)&&
    w>0&&h>0&&zoom>0&&aa>=1&&aa<=4&&focus.length===3,'Review viewport or camera');
   const W=Math.ceil(w*aa),H=Math.ceil(h*aa);
   check(W*H<=18000000&&W<=8192&&H<=8192,'Reduce supersampling or render a smaller layer');
   const k=.82*zoom*Math.min(w/span[0],h/span[1]),R=rotation(yaw,tilt,roll);
   const project=([a,b,c=0])=>{
     const [u,v,d]=R(a-focus[0],b-focus[1],c-focus[2]);
     return [u*k+w*.5,v*k+h*.5,d];
   };
   const front=yaw===0&&tilt===0&&roll===0;
   const angleVisible=!!measure&&front&&opacity>0;
   if(angleVisible){
     const [X,Y]=project(measure.vertex);
     check(X>=0&&X<=w&&Y>=0&&Y<=h,'Review projected intersection or omit angle');
   }
   let cropped=false;
   const proj=parts.map(({p,n,f,ao},ii)=>{
     const vs=new Float32Array(p.length),ns=new Float32Array(p.length);
     for(let i=0;i<p.length;i+=3){
       const [X,Y,Z]=project([p[i],p[i+1],p[i+2]]);
       if(X<0||X>w||Y<0||Y>h)cropped=true;
       vs[i]=X*W/w;vs[i+1]=Y*H/h;vs[i+2]=Z;
       ns.set(R(n[i],n[i+1],n[i+2]),i);
     }
     return {vs,ns,ao,f,ii};
   });
   if(!layer||layer.width!==W||layer.height!==H){
     layer=ctx.canvas.ownerDocument.createElement('canvas');layer.width=W;layer.height=H;
   }
   raster(layer.getContext('2d'),W,H,proj,hero);
   ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(layer,0,0,w,h);
   let L=Math.min(w,h),mark=tip?project(tip):null;
   if(angleVisible)guide(ctx,measure,project,angleLabel,L,opacity);
   if(mark&&ledgeLabel&&xy(ledgeLabel)){
     const [u,v]=ledgeLabel,sgn=Math.sign(u-mark[0])||1;
     ctx.beginPath();ctx.moveTo(mark[0]+sgn*.008*L,mark[1]+Math.sign(v-mark[1])*.009*L);
     ctx.lineTo(u-sgn*.063*L,v);ctx.lineTo(u-sgn*.015*L,v);
     ctx.lineWidth=.0016*L;ctx.strokeStyle='#d9e6efb0';ctx.stroke();
     ctx.textAlign=sgn>0?'left':'right';ctx.textBaseline='middle';ctx.fillStyle='#e6f3fa';
     ctx.font=L*.036+'px SimSun,serif';ctx.fillText('台阶',u,v);
   }
   ctx.restore();
   return {project,mark,cropped,angleVisible};
 }
 return {parts,tip,mid,measure,render};
}
function motion(seconds){
 const t=clamp(seconds,0,10),f=(a,b)=>ease((t-a)/(b-a));
 return {yaw:27*(f(1.94,5)-f(5,9.44)),tilt:15*(f(1.94,4.8)-f(4.8,9.44)),
    roll:-4*(f(1.94,5.12)-f(7.6,9.44)),opacity:1-f(1.48,1.94)+f(9.44,9.92)};
}
const api={create,outerAngle,motion};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.dental3D=api;
})(globalThis);
