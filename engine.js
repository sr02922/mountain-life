// engine.js : maths, mesh building, procedural textures and the WebGL2 renderer. No dependencies.
'use strict';
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const M4={
 ident:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 trans:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
 rotY(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 // rotation Rz*Ry*Rx
 euler(x,y,z){const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
  return[c*e,c*f,-d,0,b*d*e-a*f,b*d*f+a*e,b*c,0,a*d*e+b*f,a*d*f-b*e,a*c,0,0,0,0,1]},
 persp(f,asp,n,r){const t=1/Math.tan(f/2);return[t/asp,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]},
 ortho:(w,h,n,f)=>[1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1],
 look(e,c,up=[0,1,0]){const z=V.norm(V.sub(e,c)),x=V.norm(V.cross(up,z)),y=V.cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]},
 pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
 inv(m){const o=[],a=m;const b=[a[0]*a[5]-a[1]*a[4],a[0]*a[6]-a[2]*a[4],a[0]*a[7]-a[3]*a[4],a[1]*a[6]-a[2]*a[5],a[1]*a[7]-a[3]*a[5],a[2]*a[7]-a[3]*a[6],a[8]*a[13]-a[9]*a[12],a[8]*a[14]-a[10]*a[12],a[8]*a[15]-a[11]*a[12],a[9]*a[14]-a[10]*a[13],a[9]*a[15]-a[11]*a[13],a[10]*a[15]-a[11]*a[14]];
  const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
  o[0]=(a[5]*b[11]-a[6]*b[10]+a[7]*b[9])*d;o[1]=(a[2]*b[10]-a[1]*b[11]-a[3]*b[9])*d;o[2]=(a[13]*b[5]-a[14]*b[4]+a[15]*b[3])*d;o[3]=(a[10]*b[4]-a[9]*b[5]-a[11]*b[3])*d;
  o[4]=(a[6]*b[8]-a[4]*b[11]-a[7]*b[7])*d;o[5]=(a[0]*b[11]-a[2]*b[8]+a[3]*b[7])*d;o[6]=(a[14]*b[2]-a[12]*b[5]-a[15]*b[1])*d;o[7]=(a[8]*b[5]-a[10]*b[2]+a[11]*b[1])*d;
  o[8]=(a[4]*b[10]-a[5]*b[8]+a[7]*b[6])*d;o[9]=(a[1]*b[8]-a[0]*b[10]-a[3]*b[6])*d;o[10]=(a[12]*b[4]-a[13]*b[2]+a[15]*b[0])*d;o[11]=(a[9]*b[2]-a[8]*b[4]-a[11]*b[0])*d;
  o[12]=(a[5]*b[7]-a[4]*b[9]-a[6]*b[6])*d;o[13]=(a[0]*b[9]-a[1]*b[7]+a[2]*b[6])*d;o[14]=(a[13]*b[1]-a[12]*b[3]-a[14]*b[0])*d;o[15]=(a[8]*b[3]-a[9]*b[1]+a[10]*b[0])*d;return o}};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash2=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function noise(x,y,p=0,s=0){let X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);let X1=X+1,Y1=Y+1;
 if(p){X=((X%p)+p)%p;Y=((Y%p)+p)%p;X1=((X1%p)+p)%p;Y1=((Y1%p)+p)%p}
 const a=hash2(X,Y,s),b=hash2(X1,Y,s),c=hash2(X,Y1,s),d=hash2(X1,Y1,s);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}
function fbm(x,y,o=4,p=0,s=0){let v=0,a=.5,n=0;for(let i=0;i<o;i++){v+=a*noise(x,y,p,s+i);n+=a;a*=.5;x*=2;y*=2;p*=2}return v/n}

// surface ids = layers of the texture array
const T={ASPHALT:0,PLASTER:1,STONE:2,BLOCK:3,WOOD:4,METAL:5,PAVER:6,DIRT:7,ROCK:8,LEAF:9,PLAIN:10,GOODS:11,CLOTH:12,JARS:13,CARPET:14,ART:15,NEEDLE:16,SPRIG:17,BARK:18,CORN:19,CROP:20,EMB:21,SIGN:255};
const LAYER_NAMES=['Asphalt','Plaster','Stone','Blockwork','Wood','Metal','Pavers','Dirt','Rock','Leaves','Plain','ShopGoods','ClothRolls','Jars','Carpet','TruckArt','PineNeedles','LeafSprig','Bark','CropStalks','CropLeaves','Embroidery'];

// ---------- mesh builder ----------
class Geo{constructor(){this.p=[];this.n=[];this.uv=[];this.m=[];this.c=[];this.i=[];this.j=[];this.w=[]}}
class Builder{
 constructor(cell=48){this.chunks=new Map();this.cell=cell;this.group='main';this.M=M4.ident();this.st=[];this.set({layer:10,color:[1,1,1],gloss:.1,emis:0,slot:0,scale:1});this.fixed=null}
 set(o){Object.assign(this,o);return this}
 mat(layer,color,scale=1,gloss=.1,emis=0,slot=0){this.layer=layer;this.color=color;this.scale=scale;this.gloss=gloss;this.emis=emis;this.slot=slot;return this}
 push(m){this.st.push(this.M);this.M=M4.mul(this.M,m);return this}
 pop(){this.M=this.st.pop()}
 at(x,y,z,r,f){this.push(M4.mul(M4.trans(x,y,z),M4.rotY(r||0)));f();this.pop()}
 geo(p){const k=this.fixed||(this.group+'|'+Math.floor(p[0]/this.cell)+'|'+Math.floor(p[2]/this.cell));let g=this.chunks.get(k);if(!g){g=new Geo();g.group=this.group;this.chunks.set(k,g)}return g}
 vert(g,p,n,u,v,c){g.p.push(p[0],p[1],p[2]);g.n.push(n[0],n[1],n[2]);g.uv.push(u,v);g.m.push(this.layer,this.gloss*255,this.emis*255,this.slot);c=c||this.color;g.c.push(clamp(c[0],0,1)*255,clamp(c[1],0,1)*255,clamp(c[2],0,1)*255,255-255*(c[3]||0));if(this.jw&&this.jw.j){const q=this.jw,b=Math.round(q.w[1]*255),d=Math.round(q.w[2]*255),e=Math.round(q.w[3]*255);g.j.push(...q.j);g.w.push(255-b-d-e,b,d,e)}else if(this.jw){g.j.push(this.jw[0],this.jw[1],0,0);g.w.push(this.jw[2]*255,(1-this.jw[2])*255,0,0)}}
 // quad a,b,c,d counter clockwise from outside; uv in metres/scale unless fit
 quad(a,b,c,d,fit,cols,nrm){a=M4.pt(this.M,a);b=M4.pt(this.M,b);c=M4.pt(this.M,c);d=M4.pt(this.M,d);const g=this.geo(a);
  const n=nrm?M4.dir(this.M,nrm):V.norm(V.cross(V.sub(c,a),V.sub(d,b))),o=g.p.length/3;let uv;
  if(fit)uv=fit===true?[0,1,1,1,1,0,0,0]:[fit[0],fit[3],fit[2],fit[3],fit[2],fit[1],fit[0],fit[1]];
  else{const s=1/this.scale,pr=Math.abs(n[1])>.7?p=>[p[0]*s,p[2]*s]:Math.abs(n[0])>Math.abs(n[2])?p=>[p[2]*s,-p[1]*s]:p=>[p[0]*s,-p[1]*s];uv=[...pr(a),...pr(b),...pr(c),...pr(d)]}
  [a,b,c,d].forEach((p,i)=>this.vert(g,p,n,uv[i*2],uv[i*2+1],cols&&cols[i]));g.i.push(o,o+1,o+2,o,o+2,o+3)}
 // f: string of faces to keep, from t b n s e w  (n=-z s=+z e=+x w=-x)
 box(x0,y0,z0,x1,y1,z1,f='tnsew',fit){
  if(f.includes('s'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],fit);
  if(f.includes('n'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],fit);
  if(f.includes('e'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],fit);
  if(f.includes('w'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],fit);
  if(f.includes('t'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],fit);
  if(f.includes('b'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],fit)}
 // smooth grid of points, rings[i][k]
 loft(R,{closed=true,fit=false,jw,col}={}){const W=R.map(r=>r.map(p=>M4.pt(this.M,p))),m=W.length,n=W[0].length,g=this.geo(W[0][0]),o=g.p.length/3,s=1/this.scale;
  for(let i=0;i<m;i++){let ua=0;for(let k=0;k<n+(closed?1:0);k++){const kk=k%n,a=W[Math.max(0,i-1)][kk],b=W[Math.min(m-1,i+1)][kk],c=W[i][closed?(kk+n-1)%n:Math.max(0,kk-1)],d=W[i][closed?(kk+1)%n:Math.min(n-1,kk+1)];
   let nn=V.cross(V.sub(b,a),V.sub(d,c));if(V.len(nn)<1e-9)nn=[0,i?1:-1,0];if(k)ua+=V.len(V.sub(W[i][kk],W[i][(k-1)%n]));
   if(jw)this.jw=jw(R[i][kk],i,kk);
   this.vert(g,W[i][kk],V.norm(nn),fit?k/n*(fit===true?1:fit):ua*s,fit?1-i/(m-1):-W[i][kk][1]*s,col&&col(R[i][kk],i,kk))}}
  const q=n+(closed?1:0);for(let i=0;i<m-1;i++)for(let k=0;k<q-1;k++){const a=o+i*q+k,b=a+q;g.i.push(a,b,b+1,a,b+1,a+1)}}
 ring(x,y,z,rx,rz,n,a0=0){const r=[];for(let k=0;k<n;k++){const a=a0+k/n*Math.PI*2;r.push([x+Math.cos(a)*rx,y,z+Math.sin(a)*rz])}return r}
 cyl(x,y,z,r0,r1,h,n=10,cap=true){const e=1e-4,R=[this.ring(x,y,z,r0,r0,n),this.ring(x,y+h,z,r1,r1,n)];this.loft(R);if(cap)this.disc(x,y+h,z,r1,n)}
 disc(x,y,z,r,n=12){const g0=this.ring(x,y,z,r,r,n);for(let k=0;k<n;k+=2)this.quad([x,y,z],g0[Math.min(k+2,n)%n],g0[(k+1)%n],g0[k],false,null,[0,1,0])}
 ball(x,y,z,rx,ry,rz,n=10,m=6,opt={}){const R=[];for(let i=0;i<=m;i++){const a=-Math.PI/2+Math.PI*i/m,c=Math.max(.001,Math.cos(a));R.push(this.ring(x,y+Math.sin(a)*ry,z,rx*c,rz*c,n))}this.loft(R,opt)}
 tube(pts,r,n=5){const R=pts.map((p,i)=>{const d=V.norm(V.sub(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)])),u=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],a=V.norm(V.cross(d,u)),b=V.cross(a,d),q=[];const rr=Array.isArray(r)?r[i]:r;
   for(let k=0;k<n;k++){const t=k/n*Math.PI*2,c=Math.cos(t)*rr,s=Math.sin(t)*rr;q.push([p[0]+a[0]*c+b[0]*s,p[1]+a[1]*c+b[1]*s,p[2]+a[2]*c+b[2]*s])}return q});this.loft(R)}
 // wheel / drum lying along x
 drum(x,y,z,r,w,n=16){const c=s=>{const q=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2;q.push([x+s,y+Math.sin(a)*r,z+Math.cos(a)*r])}return q};const A=c(-w/2),B=c(w/2);this.loft([A,B]);
  for(let k=0;k<n;k+=2){this.quad([x+w/2,y,z],B[(k+2)%n],B[k+1],B[k],false,null,[1,0,0]);this.quad([x-w/2,y,z],A[(k+2)%n],A[k+1],A[k],false,null,[-1,0,0])}}
}

// ---------- procedural textures: rgb = colour, a = height ----------
const TS=512;
function canvasLayer(draw){const c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d',{willReadFrequently:true});draw(x,TS);const d=x.getImageData(0,0,TS,TS).data;for(let i=0;i<d.length;i+=4)d[i+3]=128;return d}
function pixLayer(f){const o=new Uint8ClampedArray(TS*TS*4);let i=0;for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const r=f(x/TS,y/TS);o[i++]=r[0]*255;o[i++]=r[1]*255;o[i++]=r[2]*255;o[i++]=r[3]*255}return o}
function cell(u,v,n,s){const x=u*n,y=v*n,X=Math.floor(x),Y=Math.floor(y);let a=9,b=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=((X+i)%n+n)%n,cy=((Y+j)%n+n)%n,dx=X+i+.15+.7*hash2(cx,cy,s)-x,dy=Y+j+.15+.7*hash2(cx,cy,s+9)-y,d=dx*dx+dy*dy;if(d<a){b=a;a=d;id=hash2(cx,cy,s+5)}else if(d<b)b=d}return[Math.sqrt(a),Math.sqrt(b),id]}
const g3=(v,h)=>[v,v,v,h];
function leafTex(seed,draw){const c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d',{willReadFrequently:true});draw(x,rng(seed));const d=x.getImageData(0,0,TS,TS).data;let a=0,b=0,e=0,n=1;for(let i=0;i<d.length;i+=16)if(d[i+3]>200){a+=d[i];b+=d[i+1];e+=d[i+2];n++}for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=a/n;d[i+1]=b/n;d[i+2]=e/n}return d}
const TEX=[
 ()=>pixLayer((u,v)=>{const n=fbm(u*4,v*4,4,4,1),f=hash2(u*TS,v*TS,2),c=cell(u,v,5,3),cr=smooth(.03,0,c[1]-c[0])*smooth(.56,.7,n)*.7,k=.25+.12*n+.1*(f-.5)-.12*cr;return[k*1.02,k,k*.97,.5+.35*(f-.5)-.4*cr]}),
 ()=>pixLayer((u,v)=>{const n=fbm(u*4,v*4,5,4,11),st=fbm(u*24,v*2,3,0,12),f=noise(u*128,v*128,128,13),k=.8+.2*n-.2*smooth(.55,.85,fbm(u*3,v*3,4,3,14))*(.5+st*.6)+.03*(f-.5);return[k,k*.985,k*.96,.5+.2*n+.12*f]}),
 ()=>pixLayer((u,v)=>{const c=cell(u,v,8,21),e=smooth(.02,.16,c[1]-c[0]),n=fbm(u*16,v*16,3,16,22),k=(.4+.36*c[2]+.25*(n-.5))*lerp(.5,1,e);return[k*1.04,k*.97,k*.87,.15+.7*e*(.7+.3*n)]}),
 ()=>pixLayer((u,v)=>{const r=Math.floor(v*10),x=u*5+(r%2)*.5,fx=x-Math.floor(x),fy=v*10-r,e=smooth(0,.05,Math.min(fx,1-fx))*smooth(0,.1,Math.min(fy,1-fy)),id=hash2(Math.floor(x)%5,r,31),n=fbm(u*24,v*24,3,24,32),k=(.52+.12*id+.22*(n-.5))*lerp(.72,1,e);return[k,k*.99,k*.95,.2+.6*e+.15*n]}),
 ()=>pixLayer((u,v)=>{const p=Math.floor(u*6),f=u*6-p,e=smooth(0,.05,Math.min(f,1-f)),g=noise(u*90,v*4+p*7,0,41),g2=fbm(u*30,v*2+p*3,3,0,42),k=(.55+.25*hash2(p,0,43)+.3*(g2-.5)+.12*(g-.5))*lerp(.35,1,e)*lerp(1,.94,smooth(.46,.5,Math.abs(v-.5)));return[k,k*.93,k*.84,.2+.6*e+.15*g]}),
 ()=>pixLayer((u,v)=>{const s=Math.sin(v*Math.PI*2*16)*.5+.5,n=fbm(u*6,v*6,4,6,51),r=smooth(.6,.75,n),k=.62+.25*s+.15*(n-.5);return[lerp(k,k*.72,r),lerp(k,k*.56,r),lerp(k,k*.45,r),s]}),
 ()=>pixLayer((u,v)=>{const x=u*8,y=v*8,X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,e=smooth(0,.05,Math.min(fx,1-fx,fy,1-fy)),n=fbm(u*8,v*8,4,8,61),k=(.55+.14*hash2(X,Y,62)+.3*(n-.5))*lerp(.55,1,e);return[k*1.02,k*.98,k*.92,.2+.6*e+.1*n]}),
 ()=>pixLayer((u,v)=>{const n=fbm(u*5,v*5,5,5,71),c=cell(u,v,34,72),g=fbm(u*40,v*40,3,40,74),p=c[2]>.80?smooth(.08+(c[2]-.8)*1.3,.02,c[0]+(g-.5)*.22):0,k=.55+.2*(n-.5)+p*.05+.12*(g-.5)+.06*(hash2(u*TS,v*TS,73)-.5);return[k*1.08,k*.98,k*.82,.3+.3*n+.22*(g-.5)+.18*p]}),
 ()=>pixLayer((u,v)=>{const w=fbm(u*4,v*4,3,4,83),n=fbm(u*5+w*2,v*5+w,5,5,81),q=1-Math.abs(2*fbm(u*6+w,v*6,5,6,82)-1),k=.34+.3*q*q+.4*(n-.5);return[k*1.05,k,k*.92,.6*q+.4*n]}),
 ()=>{const c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d',{willReadFrequently:true}),r=rng(9);for(let i=0;i<620;i++){const a=r()*6.283,d=Math.sqrt(r())*210,l=20+r()*18;x.save();x.translate(256+Math.cos(a)*d,256+Math.sin(a)*d);x.rotate(r()*6.283);const k=.45+.55*r()*(1-d/420);x.fillStyle=`rgb(${190*k+30|0},${200*k+30|0},${150*k+20|0})`;x.beginPath();x.moveTo(-l/2,0);x.quadraticCurveTo(0,-l*.42,l/2,0);x.quadraticCurveTo(0,l*.42,-l/2,0);x.fill();x.restore()}
  const d=x.getImageData(0,0,TS,TS).data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=120;d[i+1]=128;d[i+2]=90}return d},
 ()=>pixLayer((u,v)=>{const n=noise(u*160,v*160,160,101),k=.95+.05*n;return g3(k,.5+.1*n)}),
 ()=>canvasLayer((x,S)=>{const r=rng(111);x.fillStyle='#2e2119';x.fillRect(0,0,S,S);const rows=6,h=S/rows;for(let j=0;j<rows;j++){let p=4;while(p<S-10){const w=12+r()*30,hh=h*(.4+r()*.45),k=1+(r()*4|0),hu=[4,12,28,38,46,46,210,215,130,350,25][r()*11|0]+r()*12,sa=30+r()*42,li=26+r()*40;for(let q=0;q<k&&p<S-w;q++){x.fillStyle=`hsl(${hu} ${sa}% ${li}%)`;x.fillRect(p,(j+1)*h-8-hh,w-2,hh);x.fillStyle=`hsl(${hu+40} 60% ${li+32}%)`;x.fillRect(p+3,(j+1)*h-8-hh*.72,w-8,hh*.26);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(p+w-5,(j+1)*h-8-hh,3,hh);p+=w}p+=r()*5}
   x.fillStyle='#8a6238';x.fillRect(0,(j+1)*h-8,S,8);const g=x.createLinearGradient(0,j*h,0,j*h+h*.5);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,j*h,S,h*.5)}}),
 ()=>canvasLayer((x,S)=>{const r=rng(121);x.fillStyle='#241a16';x.fillRect(0,0,S,S);const rows=4,h=S/rows;for(let j=0;j<rows;j++){for(let p=4;p<S-8;){const w=12+r()*14,hu=[0,8,30,40,190,210,340,345,120,280][r()*10|0]+r()*14,s=22+r()*42,l=28+r()*42;const g=x.createLinearGradient(p,0,p+w,0);g.addColorStop(0,`hsl(${hu} ${s}% ${l*.55}%)`);g.addColorStop(.4,`hsl(${hu} ${s}% ${l}%)`);g.addColorStop(1,`hsl(${hu} ${s}% ${l*.45}%)`);x.fillStyle=g;const hh=h*(.72+r()*.16);x.fillRect(p,(j+1)*h-8-hh,w,hh);if(r()<.4){x.fillStyle=`hsl(${hu+30} 60% 72% / .7)`;for(let q=0;q<4;q++)x.fillRect(p,(j+1)*h-8-hh+hh*(.15+q*.22),w,3)}p+=w+1}x.fillStyle='#7a5630';x.fillRect(0,(j+1)*h-8,S,8)}}),
 ()=>canvasLayer((x,S)=>{const r=rng(131),P=['#d9862a','#b5531c','#e8b44a','#6d3a1c','#c9a36b','#8d2f1f','#4b2a17','#dcc58e','#7a8a3a'];x.fillStyle='#33241a';x.fillRect(0,0,S,S);const rows=5,h=S/rows;for(let j=0;j<rows;j++){for(let p=6;p<S-36;p+=42){const c=P[r()*P.length|0],y=(j+1)*h-8;x.fillStyle=c;x.fillRect(p,y-62,34,62);for(let q=0;q<26;q++){x.fillStyle=r()<.5?'rgba(255,240,200,.22)':'rgba(0,0,0,.22)';x.beginPath();x.arc(p+3+r()*28,y-4-r()*54,3.4,0,7);x.fill()}x.fillStyle='rgba(255,255,255,.35)';x.fillRect(p+4,y-60,4,56);x.fillStyle=j%2?'#a8231d':'#e9e4d6';x.fillRect(p-1,y-72,36,11);x.fillStyle='#f3ecd8';x.fillRect(p+8,y-40,18,14)}x.fillStyle='#8a6238';x.fillRect(0,(j+1)*h-8,S,8)}}),
 ()=>canvasLayer((x,S)=>{x.fillStyle='#7d1c1f';x.fillRect(0,0,S,S);const b=(i,c)=>{x.strokeStyle=c;x.lineWidth=10;x.strokeRect(i,i,S-2*i,S-2*i)};b(14,'#e6d3a8');b(30,'#1f2f4f');b(74,'#d19a3a');const C=['#e6d3a8','#1f3a5c','#d19a3a','#2f5a43'];for(let i=0;i<4;i++)for(let k=48;k<S-30;k+=26){x.fillStyle=C[(k/26|0)%4];const p=[[k,52],[k,S-52],[52,k],[S-52,k]][i];x.save();x.translate(...p);x.rotate(.785);x.fillRect(-7,-7,14,14);x.restore()}
   for(let j=0;j<3;j++)for(let s=5;s>0;s--){x.fillStyle=C[(s+j)%4];x.beginPath();const y=150+j*106,q=s*10;x.moveTo(256,y-q);x.lineTo(256+q*2.6,y);x.lineTo(256,y+q);x.lineTo(256-q*2.6,y);x.fill()}for(let i=0;i<S;i+=4){x.fillStyle='rgba(0,0,0,.09)';x.fillRect(0,i,S,2)}}),
 ()=>canvasLayer((x,S)=>{const C=['#c8202b','#f2b21b','#0f7f4f','#1a5fb4','#e85d9a','#f4efe2','#e8701a'];for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=i*128,Y=j*128;x.fillStyle=C[(i*2+j*3)%7];x.fillRect(X,Y,128,128);x.strokeStyle=C[(i+j+1)%7];x.lineWidth=8;x.strokeRect(X+6,Y+6,116,116);for(let r=5;r>0;r--){x.fillStyle=C[(i+j+r)%7];for(let k=0;k<8;k++){const a=k*.785+r*.39;x.beginPath();x.arc(X+64+Math.cos(a)*r*7,Y+64+Math.sin(a)*r*7,r*2.6+3,0,7);x.fill()}}x.fillStyle='#f4efe2';x.beginPath();x.arc(X+64,Y+64,7,0,7);x.fill()}}),
 // pine: a drooping branch of dark needles, stem from the bottom edge
 ()=>leafTex(12,(x,r)=>{x.lineCap='round';const twig=(x0,y0,a,l,w)=>{const n=Math.round(l/3);x.strokeStyle='rgb(92,72,52)';x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+Math.sin(a)*l,y0-Math.cos(a)*l);x.stroke();for(let i=0;i<n;i++){const t=(i+r()*.8)/n,px=x0+Math.sin(a)*l*t,py=y0-Math.cos(a)*l*t;for(const s of[-1,1]){const b=a+s*(.55+r()*.5),q=(24+r()*13)*(1-.35*t),k=.5+.5*r();x.strokeStyle=`rgb(${118*k+36|0},${150*k+38|0},${112*k+34|0})`;x.lineWidth=2.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.sin(b)*q,py-Math.cos(b)*q);x.stroke()}}};
   for(let i=0;i<10;i++){const y=470-i*42,l=(185-i*13)*(.85+r()*.25);for(const s of[-1,1])twig(256,y+r()*14,s*(1.05-.03*i),l,4)}twig(256,511,0,470,8)}),
 // broad leaves on a branching twig
 ()=>leafTex(13,(x,r)=>{const leaf=(px,py,a,l,k)=>{x.save();x.translate(px,py);x.rotate(a);const g=x.createLinearGradient(-l*.3,0,l*.3,0);g.addColorStop(0,`rgb(${150*k+30|0},${168*k+34|0},${104*k+22|0})`);g.addColorStop(.5,`rgb(${190*k+30|0},${205*k+34|0},${132*k+22|0})`);g.addColorStop(1,`rgb(${128*k+28|0},${146*k+30|0},${90*k+20|0})`);x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-l*.46,-l*.28,-l*.36,-l*.72,0,-l);x.bezierCurveTo(l*.36,-l*.72,l*.46,-l*.28,0,0);x.fill();x.strokeStyle=`rgba(225,235,180,${.35*k})`;x.lineWidth=1.6;x.beginPath();x.moveTo(0,0);x.lineTo(0,-l*.9);x.stroke();x.restore()};
   const br=(x0,y0,a,l,w)=>{const X=x0+Math.sin(a)*l,Y=y0-Math.cos(a)*l;x.strokeStyle='rgb(104,84,62)';x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(x0,y0);x.lineTo(X,Y);x.stroke();const n=Math.round(l/7);for(let i=1;i<=n;i++){const t=i/n;leaf(x0+(X-x0)*t,y0+(Y-y0)*t,a+(i%2?1:-1)*(.55+r()*.8)*(t>.98?.1:1),30+r()*17,.42+.58*r())}};
   for(let i=0;i<8;i++)for(const s of[-1,1])br(256,480-i*48,s*(1.0-.05*i)+(r()-.5)*.25,215-i*17,3.4);br(256,511,0,440,7)}),
 // bark: long broken ridges
 ()=>pixLayer((u,v)=>{const w=fbm(u*4,v*4,3,4,183)*.5,a=Math.abs(2*fbm(u*13+w*3,v*3,3,0,181)-1),n=fbm(u*26,v*16,3,0,182),q=Math.min(u,1-u,v,1-v),k=.40+.36*smooth(.04,.5,a)+.22*(n-.5);return[k*1.04,k*.97,k*.88,.15+.75*smooth(.02,.45,a)]}),
 // cereal: upright stalks with ears and long blades, pale so the field colour can tint it
 ()=>leafTex(14,(x,r)=>{x.lineCap='round';for(let i=0;i<64;i++){const X=12+i*7.7+r()*6,h=330+r()*150,l=(r()-.5)*46,k=.55+.45*r(),tx=X+l,ty=511-h;x.strokeStyle=`rgb(${205*k|0},${205*k|0},${140*k|0})`;x.lineWidth=3;x.beginPath();x.moveTo(X,512);x.quadraticCurveTo(X,511-h*.6,tx,ty);x.stroke();for(let b=0;b<2;b++){const y=511-h*(.2+.4*r()),d=(r()<.5?-1:1)*(30+r()*38);x.lineWidth=4;x.beginPath();x.moveTo(X,y);x.quadraticCurveTo(X+d*.6,y-50,X+d,y-18+r()*30);x.stroke()}
   for(let e=0;e<9;e++)for(const s of[-1,1]){x.fillStyle=`rgb(${245*k|0},${225*k|0},${165*k|0})`;x.beginPath();x.ellipse(tx+s*3.6+l*.02*e,ty+6-e*7.5,3.6,6.6,s*.5,0,7);x.fill()}x.strokeStyle=`rgba(${240*k|0},${225*k|0},${170*k|0},.9)`;x.lineWidth=1.5;for(let e=0;e<5;e++){x.beginPath();x.moveTo(tx,ty-50);x.lineTo(tx+(e-2)*7,ty-84);x.stroke()}}}),
 // leafy crop: a clump of broad leaves rising from the bottom edge
 ()=>leafTex(15,(x,r)=>{const L=[];for(let i=0;i<46;i++)L.push([r(),r()]);L.sort((a,b)=>b[1]-a[1]);for(const[q,t]of L){const a=(q-.5)*2.5,l=120+t*250,X=256+(q-.5)*230,Y=512-t*150,k=.5+.5*(1-t*.6)*(.7+.3*r());x.save();x.translate(X,Y);x.rotate(a*.75);const g=x.createLinearGradient(-l*.2,0,l*.2,0);g.addColorStop(0,`rgb(${150*k|0},${182*k|0},${110*k|0})`);g.addColorStop(.5,`rgb(${205*k|0},${228*k|0},${150*k|0})`);g.addColorStop(1,`rgb(${140*k|0},${168*k|0},${100*k|0})`);x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-l*.34,-l*.35,-l*.26,-l*.8,0,-l);x.bezierCurveTo(l*.26,-l*.8,l*.34,-l*.35,0,0);x.fill();x.strokeStyle=`rgba(240,248,200,${.4*k})`;x.lineWidth=2.5;x.beginPath();x.moveTo(0,0);x.lineTo(0,-l*.92);for(let v=1;v<5;v++)for(const s of[-1,1]){x.moveTo(0,-l*v*.18);x.lineTo(s*l*.16,-l*(v*.18+.12))}x.stroke();x.restore()}}),
 // embroidery on cream cloth: a border of small flowers with taller sprays growing out of it
 ()=>{const c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d',{willReadFrequently:true}),r=rng(16);x.fillStyle='rgb(205,187,160)';x.fillRect(0,0,TS,TS);for(let i=0;i<9000;i++){x.fillStyle=`rgba(${r()<.5?255:120},${r()<.5?240:110},${r()<.5?215:90},.10)`;x.fillRect(r()*TS,r()*TS,3,1)}
  const P=['#a4326f','#c04c8a','#7d2a63','#d06a9c'],fl=(X,Y,s)=>{for(let k=0;k<6;k++){x.save();x.translate(X,Y);x.rotate(k*1.047+.2);x.fillStyle=P[k%2];x.beginPath();x.ellipse(0,-s*.62,s*.24,s*.44,0,0,7);x.fill();x.restore()}x.fillStyle='#3f3d63';x.beginPath();x.arc(X,Y,s*.2,0,7);x.fill()};
  x.fillStyle='#a4326f';for(const y of[486,498,372,382])x.fillRect(0,y,TS,5);for(let i=0;i<8;i++){fl(32+i*64,434,30);x.fillStyle='#7f8a4a';for(const s of[-1,1]){x.save();x.translate(64+i*64,434+s*22);x.rotate(s*.8);x.beginPath();x.ellipse(0,0,5,13,0,0,7);x.fill();x.restore()}}
  for(let i=0;i<4;i++){const X=64+i*128,h=i%2?300:190;x.strokeStyle='#7f8a4a';x.lineWidth=5;x.beginPath();x.moveTo(X,368);x.quadraticCurveTo(X+10,368-h*.5,X-4,368-h);x.stroke();for(let k=0;k<h/34;k++){const y=360-k*34,s=k%2?1:-1;x.fillStyle='#7f8a4a';x.save();x.translate(X+s*14,y);x.rotate(s*1);x.beginPath();x.ellipse(0,0,6,17,0,0,7);x.fill();x.restore();if(k>0)fl(X-s*(20-k*1.6),y-10,20-k*1.4)}fl(X-4,368-h,14)}
  const d=x.getImageData(0,0,TS,TS).data;for(let i=3;i<d.length;i+=4)d[i]=120;return d}
];

// ---------- shaders ----------
const SKY=`
uniform vec3 uSun,uSunCol,uZen,uHor;uniform float uNight;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-h*4.2));float s=max(dot(d,uSun),0.);
 c+=uSunCol*(.10*pow(s,6.)+.22*pow(s,60.))*(1.-uNight*.9);return c;}`;
const VS=(skin,shadow)=>`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aM;layout(location=4)in vec4 aC;
${skin?'layout(location=5)in vec4 aJ;layout(location=6)in vec4 aW;uniform mat4 uB[32];':'uniform mat4 uW;'}
uniform mat4 uVP;out vec2 vU;flat out vec4 vM;
${shadow?'':'uniform vec3 uTint[8];out vec3 vP,vN,vC;out float vS;'}
void main(){${skin?'mat4 W=uB[int(aJ.x)]*aW.x+uB[int(aJ.y)]*aW.y;if(aW.z+aW.w>0.)W+=uB[int(aJ.z)]*aW.z+uB[int(aJ.w)]*aW.w;':'mat4 W=uW;'}
 vec4 p=W*vec4(aP,1.);gl_Position=uVP*p;vU=aU;vM=aM;${shadow?'':'vP=p.xyz;vN=mat3(W)*aN;vS=1.-aC.a;vC=pow(aC.rgb,vec3(2.2))*uTint[int(aM.w+.5)];'}}`;
const FSH=`#version 300 es
precision mediump float;precision mediump sampler2DArray;in vec2 vU;flat in vec4 vM;uniform sampler2DArray uT;
void main(){if((vM.x>8.5&&vM.x<9.5||vM.x>15.5&&vM.x<17.5||vM.x>18.5&&vM.x<20.5)&&texture(uT,vec3(vU,vM.x)).a<.4)discard;}`;
const FSW=`#version 300 es
precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;
in vec3 vP,vN,vC;in float vS;in vec2 vU;flat in vec4 vM;out vec4 o;
uniform sampler2DArray uT;uniform sampler2D uS;uniform sampler2DShadow uSh0,uSh1;uniform mat4 uL0,uL1;uniform vec3 uCam;uniform vec3 uAmb;uniform float uFog;uniform vec4 uLt[8];
vec3 nz(vec3 v){float l=dot(v,v);return l>1e-12?v*inversesqrt(l):vec3(0.,1.,0.);}
${SKY}
float pcf(sampler2DShadow s,vec3 c,float t){float r=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)r+=texture(s,vec3(c.xy+vec2(i,j)*t*1.2,c.z));return r/9.;}
float shadow(vec3 N){vec4 a=uL0*vec4(vP+N*.05,1.);vec3 c=a.xyz*.5+.5;vec2 e=abs(a.xy);
 if(max(e.x,e.y)<.97&&c.z<1.)return pcf(uSh0,c-vec3(0,0,.0006),1./2048.);
 a=uL1*vec4(vP+N*.22,1.);c=a.xyz*.5+.5;e=abs(a.xy);if(max(e.x,e.y)<.98&&c.z<1.)return pcf(uSh1,c-vec3(0,0,.0012),1./2048.);return 1.;}
void main(){
 float L=vM.x;bool lf=L>8.5&&L<9.5||L>15.5&&L<17.5||L>18.5&&L<20.5;vec2 dx=dFdx(vU),dy=dFdy(vU);float sg=step(200.,L),la=min(L,21.);
 vec4 t=texture(uT,vec3(vU,la));if(L>7.5&&L<8.5&&vM.w<6.5){vec3 aw=abs(nz(vN));aw=pow(aw,vec3(3.));aw/=aw.x+aw.y+aw.z;vec4 f=vec4(0.);float fk=smoothstep(40.,320.,length(uCam-vP));for(int i=0;i<3;i++){float s=i==0?mix(.31,.0123,step(.5,fk)):i==1?.067:.0047;f+=(i==0?.4*abs(1.-2.*fk)+.12:i==1?.44*(1.-fk*.75):.48-.4*abs(1.-2.*fk)+.33*fk)*(texture(uT,vec3(vP.zy*s,8.))*aw.x+texture(uT,vec3(vP.xz*s,8.))*aw.y+texture(uT,vec3(vP.xy*s,8.))*aw.z);}t=clamp((f-.42)*1.9+.42,0.,1.);}
 vec4 ts=texture(uS,vU);
 if(lf&&t.a<.32)discard;
 vec3 V=uCam-vP;float dist=length(V);V/=dist;vec3 N=nz(vN);vec3 Ng=cross(dFdx(vP),dFdy(vP));if(dot(Ng,V)<0.)Ng=-Ng;if(dot(N,Ng)<0.&&!lf)N=-N;
 float gl=vM.y/255.,em=vM.z/255.;vec3 alb=pow(mix(t.rgb,ts.rgb,sg),vec3(2.2))*vC;
 if(vM.w>6.5){ // mountain: rock, scree and snow by height and slope
  vec3 aw=abs(nz(vN));aw=pow(aw,vec3(3.));aw/=aw.x+aw.y+aw.z;
#define TP(s) (texture(uT,vec3(vP.zy*s,8.))*aw.x+texture(uT,vec3(vP.xz*s,8.))*aw.y+texture(uT,vec3(vP.xy*s,8.))*aw.z)
  vec4 b=TP(.0017),b2=TP(.0083);float n=b.a*.6+b2.a*.4;
  vec3 g=normalize(vN+vec3(b.r-.45,0.,b.g-.45)*.9+vec3(b2.r-.45,0.,b2.b-.42)*.5);N=g;
  alb=mix(vec3(.17,.135,.105),vec3(.30,.245,.19),b.r)*(.36+.78*b2.r)*vC;
  float sn=smoothstep(800.,1040.,vP.y+n*520.-(1.-g.y)*560.);alb=mix(alb,vec3(.40,.445,.52)*(.72+.6*b2.r),sn);gl=.05;
 }else if(sg<.5&&dist<60.&&!lf&&(L<8.5||L>17.5&&L<18.5)){
  float hx=texture(uT,vec3(vU+dx,la)).a-t.a,hy=texture(uT,vec3(vU+dy,la)).a-t.a;vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,N),r2=cross(N,px);float dt=dot(px,r1);
  vec3 gr=sign(dt)*(hx*r1+hy*r2);float k=(L>7.5?.2:L>4.5&&L<5.5?.02:L<.5?.012:.03)*smoothstep(60.,8.,dist);N=nz(abs(dt)*N-gr*k);gl*=.6+.8*t.a;}
 if(L>6.5&&L<8.5&&vM.w<6.5){float mv=texture(uT,vec3(vP.xz*.0135,7.)).r*texture(uT,vec3(vP.zx*.0047,1.)).r;alb*=.45+1.25*mv;}
 if(vS>.01){float sq=texture(uT,vec3(vP.xz*.021,7.)).r*.9+texture(uT,vec3(vP.xz*.23,8.)).a*.45,sn=smoothstep(.40,.62,vS*1.1+(sq-.72)*1.15*(1.-vS*.35));alb=mix(alb,vec3(.36,.405,.475)*(.62+.52*sq),sn);N=nz(mix(N,nz(vN),sn*.7));gl=mix(gl,.18,sn);}
 float ro=mix(.95,.07,gl);float nl=max(dot(N,uSun),0.);float leaf=lf?1.:0.;if(leaf>.5)nl=nl*.6+.35*max(dot(-V,uSun),0.)+.12;
 float sh=nl>0.?shadow(nz(vN)):0.;
 vec3 H=normalize(uSun+V);float a=ro*ro,nh=max(dot(N,H),0.),d=nh*nh*(a*a-1.)+1.,D=a*a/(3.1416*d*d+1e-5),fr=pow(1.-max(dot(N,V),0.),5.);
 float F0=.04+.10*step(.75,gl),F=F0+(1.-F0)*fr;float sp=D*F*.25/mix(max(nl,.15),1.,ro);
 float sk=(vM.w>3.5&&vM.w<4.5)?1.:0.;vec3 dl=vec3(nl*sh);if(sk>.5){float wr=dot(N,uSun);vec3 k=clamp((wr+vec3(.26,.12,.09))/(1.+vec3(.26,.12,.09)),0.,1.);dl=k*mix(.3,1.,smoothstep(-.1,.12,wr))*(nl>0.?sh:1.);}
 vec3 c=alb*uSunCol*dl+uSunCol*min(sp,12.)*nl*sh;
 vec3 am=mix(uAmb*vec3(.62,.52,.42),uAmb,N.y*.5+.5);c+=alb*am;
 vec3 R=reflect(-V,N);c+=skyc(vec3(R.x,abs(R.y),R.z))*F*(1.-ro)*(1.-ro)*(.35+.65*gl);
 for(int i=0;i<8;i++){vec3 q=uLt[i].xyz-vP;float r2=dot(q,q);if(uLt[i].w>0.&&r2<700.){q*=inversesqrt(r2);float w=uLt[i].w/(1.+r2*.35)*smoothstep(700.,200.,r2);c+=alb*vec3(1.,.70,.38)*w*(max(dot(N,q),0.)*.85+.15);}}
 c+=pow(mix(t.rgb,ts.rgb,sg),vec3(2.2))*vC*em*mix(.32,2.4,uNight);
 vec3 fd=-V;float fo=1.-exp(-pow(dist*uFog,1.25)*exp(-max(vP.y-60.,0.)*.0009));c=mix(c,skyc(vec3(fd.x,max(fd.y,.02),fd.z)),fo);
 if(!(dot(c,c)<1e8))c=vec3(.2);o=vec4(c,1.);}`;
const VQ=`#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,1.,1.);}`;
const FSKY=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform mat4 uIVP;uniform float uTime;${SKY}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}
void main(){vec4 a=uIVP*vec4(v*2.-1.,-1.,1.),b=uIVP*vec4(v*2.-1.,1.,1.);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);vec3 c=skyc(d);
 float s=dot(d,uSun);c+=uSunCol*mix(6.,1.6,uNight)*smoothstep(.99955,.9998,s);
 if(d.y>.0){vec2 q=d.xz/(d.y+.09);float w=fb(q*.9+uTime*.004),e=fb(q*.9+uSun.xz*.12+uTime*.004),k=smoothstep(.50,.78,w)*smoothstep(.0,.2,d.y);
  vec3 cl=mix(uHor*1.05+uSunCol*.16,uZen*.7+uHor*.35,clamp((e-w)*2.5+.45,0.,1.));cl+=uSunCol*.25*pow(max(s,0.),8.);c=mix(c,cl,k*.72);
  vec2 g=d.xz/(d.y+.6)*170.;float st=step(.9965,h(floor(g)))*smoothstep(.45,.1,length(fract(g)-.5));c+=st*uNight*(1.-k)*vec3(.8,.85,1.);}
 o=vec4(c,1.);}`;
const FAO=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uD;uniform vec4 uPr;uniform vec2 uPx; // uPr: near far tanx tany
float lz(vec2 u){float d=texture(uD,u).r*2.-1.;return 2.*uPr.x*uPr.y/(uPr.y+uPr.x-d*(uPr.y-uPr.x));}
vec3 ps(vec2 u){float z=lz(u);return vec3((u*2.-1.)*uPr.zw*z,-z);}
void main(){vec2 v=(floor(v/uPx)+.5)*uPx;vec3 p=ps(v);if(-p.z>140.){o=vec4(1.);return;}
 vec3 l=ps(v-vec2(uPx.x,0)),r=ps(v+vec2(uPx.x,0)),d=ps(v-vec2(0,uPx.y)),u=ps(v+vec2(0,uPx.y));
 vec3 ax=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,ay=abs(d.z-p.z)<abs(u.z-p.z)?p-d:u-p,N=normalize(cross(ax,ay));
 float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,ac=0.,R=.9;
 for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,a=j+f*22.;vec2 q=v+vec2(cos(a),sin(a))*f*R*.6/(-p.z*uPr.zw);vec3 w=ps(q)-p;float dd=dot(w,w);ac+=max(dot(w,N)-.02+p.z*.0008,0.)/(dd+.03)*smoothstep(R*R*1.5,0.,dd);}
 o=vec4(clamp(1.-ac*.13,0.,1.));}`;
const FBL=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uD;uniform vec2 uPx;uniform float uTh;
vec3 S(vec2 u){vec3 c=texture(uD,u).rgb;return dot(c,c)<1e8?min(c,vec3(12.)):vec3(0.);}
void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)c+=S(v+vec2(i,j)*uPx);c=c*.5+2.*S(v);c*=.25;
 if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-uTh,0.)/(l+.01);}o=vec4(c,1.);}`;
const FCO=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uC,uA,uB0,uB1,uB2;uniform vec2 uPx;uniform float uAO,uExp,uTime;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uC,v).rgb;float a=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)a+=texture(uA,v+(vec2(i,j)-1.5)*uPx).r;c*=mix(1.,a/16.,uAO);
 c+=(texture(uB0,v).rgb*.5+texture(uB1,v).rgb*.7+texture(uB2,v).rgb*.8)*.35*step(.01,uAO);
 c=aces(c*uExp);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(.98,1.,1.03),vec3(1.03,1.,.965),l);
 vec2 q=v-.5;c*=1.-dot(q,q)*.45;c+=(fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.98,78.23)))*43758.5)-.5)*.012;o=vec4(c,1.);}`;

const VDU=`#version 300 es
layout(location=0)in vec4 aP;layout(location=1)in vec2 aA;uniform mat4 uVP;uniform float uH;out vec2 vA;void main(){gl_Position=uVP*vec4(aP.xyz,1.);gl_PointSize=clamp(aP.w*uH/max(gl_Position.w,.1),1.,420.);vA=aA;}`;
const FDU=`#version 300 es
precision highp float;in vec2 vA;out vec4 o;uniform vec3 uC;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),a=smoothstep(1.,.15,r)*(.45+.8*n(q*2.3+vA.y*9.));o=vec4(uC,clamp(a*vA.x,0.,1.));}`;
class Renderer{
 constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 is not available');
  this.hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  this.pr={w:this.prog(VS(0,0),FSW),s:this.prog(VS(1,0),FSW),wd:this.prog(VS(0,1),FSH),sd:this.prog(VS(1,1),FSH),sky:this.prog(VQ,FSKY),ao:this.prog(VQ,FAO),bl:this.prog(VQ,FBL),co:this.prog(VQ,FCO),du:this.prog(VDU,FDU)};
  this.ev=gl.createVertexArray();this.sh=[this.shTex(),this.shTex()];this.quality=2;this.scale=1;this.farKey='';this.exposure=1}
 prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h)+s.split('\n').slice(0,3));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}return{p,u}}
 shTex(){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);return{t,f,m:M4.ident()}}
 async textures(cb){const gl=this.gl;this.data=[];const t=this.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,TS,TS,TEX.length);
  for(let i=0;i<TEX.length;i++){const d=TEX[i]();this.data.push(d);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,TS,TS,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer));cb((i+1)/TEX.length);await new Promise(r=>setTimeout(r))}
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(this.aniso)gl.texParameterf(gl.TEXTURE_2D_ARRAY,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,8)}
 signs(cv){const gl=this.gl;this.st=this.st||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.st);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(this.aniso)gl.texParameterf(gl.TEXTURE_2D,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,8)}
 mesh(g){const gl=this.gl,n=g.p.length/3,sk=g.j.length>0,S=sk?40:32,b=new ArrayBuffer(n*S),f=new Float32Array(b),i8=new Int8Array(b),u8=new Uint8Array(b),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(let i=0;i<n;i++){const o=i*S,q=o/4;for(let k=0;k<3;k++){const v=g.p[i*3+k];f[q+k]=v;if(v<mn[k])mn[k]=v;if(v>mx[k])mx[k]=v;i8[o+12+k]=Math.round(g.n[i*3+k]*127)}f[q+4]=g.uv[i*2];f[q+5]=g.uv[i*2+1];for(let k=0;k<4;k++){u8[o+24+k]=g.m[i*4+k];u8[o+28+k]=g.c[i*4+k];if(sk){u8[o+32+k]=g.j[i*4+k];u8[o+36+k]=g.w[i*4+k]}}}
  const a=gl.createVertexArray();gl.bindVertexArray(a);const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);
  const at=(l,c,t,nr,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,S,o)};at(0,3,gl.FLOAT,false,0);at(1,3,gl.BYTE,true,12);at(2,2,gl.FLOAT,false,16);at(3,4,gl.UNSIGNED_BYTE,false,24);at(4,4,gl.UNSIGNED_BYTE,true,28);if(sk){at(5,4,gl.UNSIGNED_BYTE,false,32);at(6,4,gl.UNSIGNED_BYTE,true,36)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,vb,ib,n:g.i.length,mn,mx,group:g.group,skin:sk}}
 free(m){const gl=this.gl;gl.deleteVertexArray(m.a);gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib)}
 size(){const gl=this.gl,d=Math.min(window.devicePixelRatio||1,this.quality>1?1.5:1)*this.scale,w=Math.max(2,this.cv.clientWidth*d|0),h=Math.max(2,this.cv.clientHeight*d|0),q=this.quality+'';if(this.w===w&&this.h===h&&this.fq===q)return;this.w=this.cv.width=w;this.h=this.cv.height=h;this.fq=q;
  if(this.rt){for(const t of this.rt.t)gl.deleteTexture(t);for(const f of this.rt.f)gl.deleteFramebuffer(f);for(const r of this.rt.r)gl.deleteRenderbuffer(r)}const rt=this.rt={t:[],f:[],r:[]};
  const F=this.hdr?gl.RGBA16F:gl.RGBA8,tex=(w,h,f,flt=gl.LINEAR)=>{const t=gl.createTexture();rt.t.push(t);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,flt],[gl.TEXTURE_MAG_FILTER,flt],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t},fb=()=>{const f=gl.createFramebuffer();rt.f.push(f);gl.bindFramebuffer(gl.FRAMEBUFFER,f);return f};
  rt.col=tex(w,h,F);rt.dep=tex(w,h,gl.DEPTH_COMPONENT24,gl.NEAREST);rt.res=fb();gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt.col,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,rt.dep,0);
  if(this.quality>0){const s=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),rb=(f,a)=>{const r=gl.createRenderbuffer();rt.r.push(r);gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r)};rt.ms=fb();rb(F,gl.COLOR_ATTACHMENT0);rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)rt.ms=null}
  const pt=(d,f)=>{const W=Math.max(1,w/d|0),H=Math.max(1,h/d|0),t=tex(W,H,f),q=fb();gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f:q,w:W,h:H}};rt.ao=pt(2,gl.RGBA8);rt.b=[pt(4,F),pt(12,F),pt(36,F)]}
 planes(m){const p=[];for(const[i,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]])p.push([m[3]+s*m[i],m[7]+s*m[4+i],m[11]+s*m[8+i],m[15]+s*m[12+i]]);return p}
 vis(P,a,b){for(const p of P)if(p[0]*(p[0]>0?b[0]:a[0])+p[1]*(p[1]>0?b[1]:a[1])+p[2]*(p[2]>0?b[2]:a[2])+p[3]<0)return false;return true}
 // sc:{static:[mesh],objs:[{m,W,tint}],chars:[{m,B,tint}],cam,target,env,lights,time}
 draw(sc){const gl=this.gl,e=sc.env;this.size();const asp=this.w/this.h,near=sc.near||.15,far=9000,Pm=M4.persp(sc.fov,asp,near,far),Vw=M4.look(sc.cam,sc.look),VP=M4.mul(Pm,Vw);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.tex);
  const I=M4.ident(),white=new Float32Array(24).fill(1);
  const pass=(VP,sh,objs,skip)=>{const P=this.planes(VP),a=sh?this.pr.wd:this.pr.w;gl.useProgram(a.p);gl.uniformMatrix4fv(a.u.uVP,false,VP);gl.uniformMatrix4fv(a.u.uW,false,I);if(!sh)gl.uniform3fv(a.u.uTint,white);
   for(const m of sc.static){if(sh&&m.group==='Mountains')continue;if(m.group==='Crops'){if(sh)continue;const dx=Math.max(m.mn[0]-sc.cam[0],sc.cam[0]-m.mx[0],0),dz=Math.max(m.mn[2]-sc.cam[2],sc.cam[2]-m.mx[2],0);if(dx*dx+dz*dz>[4900,16000,36000][this.quality])continue}if(skip&&skip(m))continue;if(m.group==='HouseDetail'){const dx=Math.max(m.mn[0]-sc.cam[0],sc.cam[0]-m.mx[0],0),dz=Math.max(m.mn[2]-sc.cam[2],sc.cam[2]-m.mx[2],0);if(dx*dx+dz*dz>(this.quality?17000:6000)||sh&&!objs)continue}if(!this.vis(P,m.mn,m.mx))continue;gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
   if(!objs)return;for(const o of sc.objs){const x=o.W[12],z=o.W[14],y=o.W[13];if(!this.vis(P,[x-4,y-1,z-4],[x+4,y+4,z+4]))continue;gl.uniformMatrix4fv(a.u.uW,false,o.W);if(!sh)gl.uniform3fv(a.u.uTint,o.tint||white);gl.bindVertexArray(o.m.a);gl.drawElements(gl.TRIANGLES,o.m.n,gl.UNSIGNED_INT,0)}
   const s=sh?this.pr.sd:this.pr.s;gl.useProgram(s.p);gl.uniformMatrix4fv(s.u.uVP,false,VP);for(const c of sc.chars){const p=c.pos;if(!this.vis(P,[p[0]-1,p[1]-.3,p[2]-1],[p[0]+1,p[1]+2.2,p[2]+1]))continue;gl.uniformMatrix4fv(s.u.uB,false,c.B);if(!sh)gl.uniform3fv(s.u.uTint,c.tint);gl.bindVertexArray(c.m.a);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_INT,0)}};
  // shadows: near map every frame, far map only when the view or sun has moved
  const sunM=(c,r,snap)=>{const up=Math.abs(e.sun[1])>.95?[0,0,1]:[0,1,0],B=M4.look(e.sun,[0,0,0],up),q=M4.dir(B,c),k=2*r/2048*snap;q[0]=Math.round(q[0]/k)*k;q[1]=Math.round(q[1]/k)*k;const L=[...B];L[12]=-q[0];L[13]=-q[1];L[14]=-q[2]-400;return M4.mul(M4.ortho(r,r,1,900),L)};
  gl.viewport(0,0,2048,2048);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
  const f=V.norm([sc.target[0]-sc.cam[0],0,sc.target[2]-sc.cam[2]]),c0=[sc.target[0]+f[0]*14,sc.target[1],sc.target[2]+f[2]*14];this.sh[0].m=sunM(c0,30,1);gl.bindFramebuffer(gl.FRAMEBUFFER,this.sh[0].f);gl.clear(gl.DEPTH_BUFFER_BIT);pass(this.sh[0].m,true,true);
  const c1=[Math.round(sc.target[0]/24)*24,Math.round(sc.target[1]/12)*12,Math.round(sc.target[2]/24)*24],key=c1+'|'+e.sun.map(v=>Math.round(v*150));if(key!==this.farKey){this.farKey=key;this.sh[1].m=sunM(c1,210,1);gl.bindFramebuffer(gl.FRAMEBUFFER,this.sh[1].f);gl.clear(gl.DEPTH_BUFFER_BIT);pass(this.sh[1].m,true,false)}
  gl.disable(gl.POLYGON_OFFSET_FILL);
  const rt=this.rt;gl.bindFramebuffer(gl.FRAMEBUFFER,rt.ms||rt.res);gl.viewport(0,0,this.w,this.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const env=p=>{const u=p.u;gl.useProgram(p.p);gl.uniform3fv(u.uSun,e.sun);gl.uniform3fv(u.uSunCol,e.sunCol);gl.uniform3fv(u.uZen,e.zen);gl.uniform3fv(u.uHor,e.hor);gl.uniform1f(u.uNight,e.night)};
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.st);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.sh[0].t);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.sh[1].t);
  for(const p of[this.pr.w,this.pr.s]){env(p);const u=p.u;gl.uniform1i(u.uT,0);gl.uniform1i(u.uS,1);gl.uniform1i(u.uSh0,2);gl.uniform1i(u.uSh1,3);gl.uniformMatrix4fv(u.uL0,false,this.sh[0].m);gl.uniformMatrix4fv(u.uL1,false,this.sh[1].m);gl.uniform3fv(u.uCam,sc.cam);gl.uniform3fv(u.uAmb,e.amb);gl.uniform1f(u.uFog,e.fog);gl.uniform4fv(u.uLt,sc.lights)}
  pass(VP,false,true);
  gl.depthFunc(gl.LEQUAL);env(this.pr.sky);const R=[...Vw];R[12]=R[13]=R[14]=0;gl.uniformMatrix4fv(this.pr.sky.u.uIVP,false,M4.inv(M4.mul(M4.persp(sc.fov,asp,.1,10),R)));gl.uniform1f(this.pr.sky.u.uTime,sc.time);gl.bindVertexArray(this.ev);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
  if(sc.dust&&sc.dust.length){const n=sc.dust.length,b=new Float32Array(n*6),q=sc.dust.slice().sort((a,b)=>(b.x-sc.cam[0])**2+(b.z-sc.cam[2])**2-(a.x-sc.cam[0])**2-(a.z-sc.cam[2])**2);q.forEach((d,i)=>{const k=d.t/1.9;b.set([d.x,d.y,d.z,d.s*(1+k*2.6),d.a*Math.min(1,d.t*9)*(1-k)*(1-k),d.s*3.1],i*6)});if(!this.dv){this.dv=gl.createVertexArray();this.db=gl.createBuffer();gl.bindVertexArray(this.dv);gl.bindBuffer(gl.ARRAY_BUFFER,this.db);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,16)}gl.bindVertexArray(this.dv);gl.bindBuffer(gl.ARRAY_BUFFER,this.db);gl.bufferData(gl.ARRAY_BUFFER,b,gl.DYNAMIC_DRAW);const p=this.pr.du;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,VP);gl.uniform1f(p.u.uH,this.h*Pm[5]);gl.uniform3fv(p.u.uC,[.50,.42,.32].map((v,i)=>v*(e.amb[i]*.8+e.sunCol[i]*.32)));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,n);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(this.ev)}
  if(rt.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,rt.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rt.res);gl.blitFramebuffer(0,0,this.w,this.h,0,0,this.w,this.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)}
  gl.disable(gl.DEPTH_TEST);const post=this.quality>0,full=(p,f,w,h,tx,fn)=>{gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);tx.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE4+i);gl.bindTexture(gl.TEXTURE_2D,t)});fn(p.u);gl.drawArrays(gl.TRIANGLES,0,3)};
  if(post){full(this.pr.ao,rt.ao.f,rt.ao.w,rt.ao.h,[rt.dep],u=>{gl.uniform1i(u.uD,4);gl.uniform4f(u.uPr,near,far,1/Pm[0],1/Pm[5]);gl.uniform2f(u.uPx,1/this.w,1/this.h)});
   let s=rt.col,sw=this.w,sh=this.h;rt.b.forEach((b,i)=>{full(this.pr.bl,b.f,b.w,b.h,[s],u=>{gl.uniform1i(u.uD,4);gl.uniform2f(u.uPx,1.5/sw,1.5/sh);gl.uniform1f(u.uTh,i?0:1.1)});s=b.t;sw=b.w;sh=b.h})}
  full(this.pr.co,null,this.w,this.h,[rt.col,rt.ao.t,rt.b[0].t,rt.b[1].t,rt.b[2].t],u=>{gl.uniform1i(u.uC,4);gl.uniform1i(u.uA,5);gl.uniform1i(u.uB0,6);gl.uniform1i(u.uB1,7);gl.uniform1i(u.uB2,8);gl.uniform2f(u.uPx,1/rt.ao.w,1/rt.ao.h);gl.uniform1f(u.uAO,post?1:0);gl.uniform1f(u.uExp,e.exp*this.exposure);gl.uniform1f(u.uTime,sc.time%10)});
  gl.enable(gl.DEPTH_TEST);return VP}
}
