// vehicles.js : rigid body driving. Every vehicle has weight, four sprung wheels, tyre grip and a body that can roll, slide and tumble.
'use strict';
// m kg, h height of the centre of mass, a peak acceleration, p power per kg, mu grip, off grip kept on loose ground, td/tu wheel travel down/up, L half length, W half width, top roof height, bot underside
const SPEC={
 lux:{name:'Flagship 4x4',m:2550,h:.66,a:8.8,p:92,mu:1.04,off:.9,td:.17,tu:.2,L:2.45,W:.98,top:1.95,bot:.46,awd:1},
 track:{name:'Track car',m:1350,h:.36,a:10.5,p:175,mu:1.4,off:.62,td:.07,tu:.08,L:2.25,W:.95,top:1.2,bot:.15,cd:.0013},
 jeep:{name:'Trail 4x4',m:2000,h:.60,a:7.6,p:58,mu:1,off:.88,td:.17,tu:.2,L:2.25,W:.93,top:1.92,bot:.46,awd:1},
 v8:{name:'V8 4x4',m:2600,h:.64,a:8.2,p:78,mu:1.02,off:.88,td:.17,tu:.2,L:2.4,W:.97,top:1.94,bot:.48,awd:1},
 classic:{name:'Old 4x4',m:2100,h:.68,a:7.4,p:36,mu:.95,off:.92,td:.13,tu:.17,L:2.2,W:.93,top:1.98,bot:.55,awd:1},
 tz:{name:'TZ wagon',m:1950,h:.62,a:7.4,p:48,mu:.98,off:.9,td:.18,tu:.2,L:2.3,W:.92,top:1.93,bot:.5,awd:1},
 car:{name:'Saloon',m:1100,h:.47,a:5,p:44,mu:.95,off:.7,td:.11,tu:.13,L:2.15,W:.84,top:1.44,bot:.3,front:1},
 civic:{name:'Sports saloon',m:1250,h:.44,a:6.2,p:72,mu:1.05,off:.68,td:.10,tu:.12,L:2.25,W:.87,top:1.40,bot:.27,front:1},
 van:{name:'Mini van',m:950,h:.56,a:4.2,p:28,mu:.88,off:.75,td:.11,tu:.13,L:1.65,W:.71,top:1.8,bot:.36},
 hiace:{name:'Passenger van',m:1900,h:.68,a:4.8,p:38,mu:.9,off:.76,td:.13,tu:.15,L:2.3,W:.85,top:2.14,bot:.4},
 truck:{name:'Painted truck',m:7000,h:1.05,a:4.2,p:19,mu:.85,off:.85,td:.12,tu:.16,L:3.7,W:1.2,top:3.1,bot:.6},
 tractor:{name:'Tractor',m:2500,h:.72,a:6,p:13,mu:1,off:1,td:.06,tu:.07,L:1.6,W:.85,top:1.45,bot:.45,roll:1}};
Object.assign(SPEC,SPEC_NEW);
// small bumps you feel but only just see on gravel and rock
// the graded roads are smoother than open ground
const roughH=(x,z)=>{const h=groundH(x,z);return looseAt(x,z)&&(Math.abs(x)>320||z>300||z<-180)?h+(rd=>.055*rd*(noise(x*1.15,z*1.15,0,401)-.5)+.03*rd*(noise(x*2.7,z*2.7,0,402)-.5))((r=>r&&r[0]<r[3].w?.45:1)(roadAt(x,z))):h};
class Phys{
 constructor(c,wh){const S=this.S=SPEC[c.kind],m=S.m;this.c=c;this.wh=wh;let zc=0;for(const w of wh)zc+=w[2]/wh.length;this.cg=[0,S.h,zc];this.im=1/m;const H=S.top-S.bot,W=2*S.W,L=2*S.L,k=m/12;this.I=[k*(H*H+L*L)*.95,k*(W*W+L*L)*.95,k*(H*H+W*W)*1.25];this.v=[0,0,0];this.w=[0,0,0];
  this.q=Phys.quat(c.pit||0,c.dir,c.rol||0);this.mats();const o=this.r(this.cg);this.p=[c.x+o[0],c.y+o[1]+.01,c.z+o[2]];this.comp=wh.map(()=>S.td);this.slip=wh.map(()=>0);this.on=wh.map(()=>false);this.spin=wh.map(()=>0);this.still=0;this.hit=0;this.awake=true;
  const x=S.W*.92,z=S.L*.96,t=S.top-.12,b=S.bot;this.pts=[];for(const i of[-1,1])for(const j of[-1,1])this.pts.push([i*x,b,j*z],[i*x*(S.roll?.4:.8),t,j*z*.62],[i*x,(b+t)*.52,j*z]);if(S.roll)this.pts.push([0,2.15,-.75])}
 static quat(x,y,z){const m=M4.euler(x,y,z),t=m[0]+m[5]+m[10];if(t>0){const s=Math.sqrt(t+1)*2;return[(m[6]-m[9])/s,(m[8]-m[2])/s,(m[1]-m[4])/s,s/4]}return[0,Math.sin(y/2),0,Math.cos(y/2)]}
 mats(){const[x,y,z,w]=this.q;this.X=[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)];this.Y=[2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)];this.Z=[2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]}
 r(a){const{X,Y,Z}=this;return[X[0]*a[0]+Y[0]*a[1]+Z[0]*a[2],X[1]*a[0]+Y[1]*a[1]+Z[1]*a[2],X[2]*a[0]+Y[2]*a[1]+Z[2]*a[2]]}
 iI(t){const{X,Y,Z,I}=this,a=V.dot(t,X)/I[0],b=V.dot(t,Y)/I[1],c=V.dot(t,Z)/I[2];return[X[0]*a+Y[0]*b+Z[0]*c,X[1]*a+Y[1]*b+Z[1]*c,X[2]*a+Y[2]*b+Z[2]*c]}
 at(r){return V.add(this.v,V.cross(this.w,r))}
 imp(r,j){this.v=V.add(this.v,V.mul(j,this.im));this.w=V.add(this.w,this.iI(V.cross(r,j)))}
 eff(r,n){return this.im+V.dot(V.cross(this.iI(V.cross(r,n)),r),n)}
 // push out of something solid; vb is the other side's velocity, ib its inverse mass
 touch(r,n,pen,e,mu,vb,ib=0){let u=this.at(r);if(vb)u=V.sub(u,vb);const vn=V.dot(u,n);let J=0;if(vn<0){J=-(1+(vn<-1.2?e:0))*vn/(this.eff(r,n)+ib);this.imp(r,V.mul(n,J));const t=V.sub(u,V.mul(n,vn)),tl=V.len(t);if(tl>.01){const d=V.mul(t,-1/tl),f=Math.min(mu*J,tl/(this.eff(r,d)+ib));this.imp(r,V.mul(d,f))}if(-vn>this.hit)this.hit=-vn;if(vn<-5&&!vb){const k=1-Math.min(.10,(-vn-5)*.008);this.v=V.mul(this.v,k);this.w=V.mul(this.w,Math.max(k,.96))}}return J}
 step(dt,inp){const v0=this.v,S=this.S,n=Math.max(1,Math.ceil(dt/.0042)),h=dt/n;for(let i=0;i<n;i++)this.sub(h,inp);this.solids();
  const c=this.c,o=this.r(this.cg);c.x=this.p[0]-o[0];c.y=this.p[1]-o[1];c.z=this.p[2]-o[2];if(this.Y[1]>.25||Math.hypot(this.Z[0],this.Z[2])>.5)c.dir=Math.atan2(this.Z[0],this.Z[2]);c.v=V.dot(this.v,this.Z);this.jolt=Math.hypot(this.v[0]-v0[0],this.v[1]-v0[1],this.v[2]-v0[2]);c.up=this.Y[1];c.sp=V.len(this.v);c.pit=0;c.rol=0;
  c.mat=[...this.X,0,...this.Y,0,...this.Z,0,c.x,c.y,c.z,1];
  if(c.sp<.12&&V.len(this.w)<.12&&!inp.driven){this.still+=dt;if(this.still>1.2){this.awake=false;this.v=[0,0,0];this.w=[0,0,0]}}else this.still=0}
 sub(h,inp){const S=this.S,m=S.m,{X,Y,Z}=this,q4=m/this.wh.length;let F=[0,-9.81*m,0],Tq=[0,0,0];const add=(r,f)=>{F=V.add(F,f);Tq=V.add(Tq,V.cross(r,f))},sp=V.len(this.v),fv=V.dot(this.v,Z);
  F=V.add(F,V.mul(this.v,-m*((S.cd||.0022)*sp+.004)));this.nOn=0;
  const drv=S.awd?this.wh.length:2,thr=inp.thr||0,hold=!inp.thr&&!inp.brk&&Math.abs(fv)<.9||inp.park;const pw=Math.min(S.a,S.p/Math.max(Math.abs(fv),1.5));
  for(let i=0;i<this.wh.length;i++){const w=this.wh[i],rd=w[3],tr=S.td+S.tu,a=V.sub([w[0],rd+S.tu,w[2]],this.cg),ra=this.r(a),A=V.add(this.p,ra);this.on[i]=false;let st=w[4]?inp.steer||0:0;const fw=V.add(V.mul(Z,Math.cos(st)),V.mul(X,Math.sin(st)));
   const full=tr+rd;let d=full;if(Y[1]>.12){for(let k=0;k<2;k++){const c=V.sub(A,V.mul(Y,d-rd));let g=roughH(A[0]-Y[0]*d,A[2]-Y[2]*d);const e=rd*.62,sag=rd*(1-Math.sqrt(1-.62*.62));g=Math.max(g,roughH(c[0]+fw[0]*e,c[2]+fw[2]*e)-sag,roughH(c[0]-fw[0]*e,c[2]-fw[2]*e)-sag);d=(A[1]-g)/Math.max(Y[1],.12)}}
   if(d>=full){this.comp[i]=lerp(this.comp[i],0,1-Math.exp(-h*18));this.spin[i]+=(thr&&(S.awd||(S.front?w[4]:!w[4]))?clamp(thr*30-this.spin[i],-60*h,60*h):-this.spin[i]*h);continue}
   const x=Math.min(full-d,tr+rd*.7),cr=V.add(ra,V.mul(Y,-(full-x))),cw=V.add(this.p,cr);this.on[i]=true;this.nOn++;this.comp[i]=x;
   const e=.3,N=V.norm([groundH(cw[0]-e,cw[2])-groundH(cw[0]+e,cw[2]),2*e,groundH(cw[0],cw[2]-e)-groundH(cw[0],cw[2]+e)]);if(N[1]<.35){N[0]*=.5;N[2]*=.5}
   const u=this.at(cr),k=q4*9.81/S.td,cd=2*.42*Math.sqrt(k*q4);const un=V.dot(u,N);let fz=k*x-cd*un;if(x>tr)fz+=k*7*(x-tr)*(un<0?1:.12);if(un>2.2)fz*=.3;fz=clamp(fz,0,q4*9.81*7);add(cr,V.mul(N,fz));
   // tyre
   let f=V.norm(V.sub(fw,V.mul(N,V.dot(fw,N))));const s=V.cross(N,f),vs=V.dot(u,s),vf=V.dot(u,f),loose=looseAt(cw[0],cw[2]);let mu=S.mu*(loose?S.off:1)*(N[1]<.62?.55:1);const rear=!w[4],lock=hold||(inp.hb&&rear);
   let fl=0,mx=mu*fz;if(lock)fl=clamp(-vf*q4*.5/h,-mx,mx)*(hold?1:.8);else{if(inp.brk)fl+=clamp(-vf*q4*.5/h,-mx,mx)*Math.min(1,inp.brk);const dr=S.awd||(S.front?w[4]:!w[4]);if(thr&&dr)fl+=thr*pw*m/drv;if(!thr)fl-=clamp(vf*q4*.5/h,-q4*.55,q4*.55);fl-=clamp(vf*3,-1,1)*fz*(loose?.022:.012)}
   if(inp.hb&&rear)mx*=.72;let fs=clamp(-vs*q4*.42/h,-mx,mx);const t=Math.hypot(fl,fs);let sl=0;if(t>mx&&t>0){sl=clamp(t/mx-1,0,1);if(!lock&&Math.abs(fl)>mx*.94)fl=Math.sign(fl)*mx*.94;const lf=Math.sqrt(Math.max(0,mx*mx-fl*fl));if(!lock)fs=clamp(fs,-Math.max(lf,mx*.35),Math.max(lf,mx*.35));else{fl*=mx/t;fs*=mx/t}}
   this.slip[i]=Math.max(clamp((Math.abs(vs)-.8)/4,0,1),thr&&sl?sl*.6:0,lock&&Math.abs(vf)>2?.8:0);this.spin[i]=lock&&!hold?0:vf/rd+(thr&&sl&&!lock?thr*sl*9:0);
   // side force acts a little above the ground, as a real roll centre does
   add(V.add(cr,V.mul(Y,(S.h)*.38)),V.mul(s,fs));add(V.add(cr,V.mul(Y,(S.h)*.2)),V.mul(f,fl))}
  this.v=V.add(this.v,V.mul(F,h*this.im));this.w=V.add(this.w,V.mul(this.iI(Tq),h));
  // gentle yaw steadying when the tyres are down
  if(this.nOn>2&&!inp.hb){const y=V.dot(this.w,Y),wb=2.7,want=fv/wb*Math.tan(inp.steer||0),lim=9.81*S.mu*.9/Math.max(3,Math.abs(fv)),d=clamp(want,-lim,lim)-y;this.w=V.add(this.w,V.mul(Y,d*Math.min(1,h*2.6)))}
  this.w=V.mul(this.w,Math.exp(-h*(this.nOn?.35:.10)));const wl=V.len(this.w);if(wl>9)this.w=V.mul(this.w,9/wl);if(sp>55)this.v=V.mul(this.v,55/sp);
  // body against the ground
  for(const a of this.pts){const r=this.r(V.sub(a,this.cg)),x=this.p[0]+r[0],y=this.p[1]+r[1],z=this.p[2]+r[2],g=groundH(x,z);if(y<g){const e=.35,N=V.norm([groundH(x-e,z)-groundH(x+e,z),2*e,groundH(x,z-e)-groundH(x,z+e)]),pen=(g-y)*N[1];this.touch(r,N,pen,.16,.55);this.p=V.add(this.p,V.mul(N,Math.min(pen*.3,.06)))}}
  this.p=V.add(this.p,V.mul(this.v,h));const[wx,wy,wz]=this.w,[x,y,z,w]=this.q,k=h*.5;let q=[x+k*(wx*w+wy*z-wz*y),y+k*(wy*w+wz*x-wx*z),z+k*(wz*w+wx*y-wy*x),w-k*(wx*x+wy*y+wz*z)];const l=Math.hypot(...q);this.q=q.map(v=>v/l);this.mats();
  for(const[i,a,b]of[[0,-783,783],[2,-462,783]])if(this.p[i]<a||this.p[i]>b){this.p[i]=clamp(this.p[i],a,b);this.v[i]=0}}
 // walls, stones and boulders
 solids(){const S=this.S;for(const o of[-S.L+S.W*.9,0,S.L-S.W*.9])for(let it=0;it<2;it++){const r=this.r([0,S.bot+.28-S.h,o-this.cg[2]]),x=this.p[0]+r[0],y=this.p[1]+r[1],z=this.p[2]+r[2],c=colGrid.get((Math.floor(x)>>3)+','+(Math.floor(z)>>3));if(!c)break;let best=0,bn=null;for(const b of c){if(b.ball){const q=b.ball,rs=S.W*.86,e=[x-q[0],y+.12-q[1],z-q[2]],d=V.len(e),pen=q[3]+rs-d;if(pen<=0||d<.01)continue;const n=V.mul(e,1/d);this.p=V.add(this.p,V.mul(n,Math.min(pen,.25)));this.touch(V.add(r,V.mul(n,-rs)),n,pen,.3,.45);continue}if(y-.42>b.y1||y+S.top*.55<b.y0)continue;const q=boxPush(b,x,z,S.W);if(q&&q[2]>best){best=q[2];bn=[q[0],0,q[1]]}}if(!bn)break;this.p=V.add(this.p,V.mul(bn,best));this.touch(V.add(r,V.mul(bn,-S.W)),bn,best,.22,.3)}}
}
// two vehicles meeting; b may be asleep or moving on rails (ai)
function carsMeet(a,b,wake){if(b.show)return;const A=SPEC[a.kind],Q=SPEC[b.kind];if(Math.hypot(a.x-b.x,a.z-b.z)>A.L+Q.L+1||Math.abs(a.y-b.y)>1.9)return;const pa=a.phys,off=S=>[-S.L+S.W,0,S.L-S.W];for(const i of off(A)){const r=pa.r([0,.1,i-pa.cg[2]]),x=pa.p[0]+r[0],z=pa.p[2]+r[2];for(const k of off(Q)){const bx=b.x+Math.sin(b.dir)*k,bz=b.z+Math.cos(b.dir)*k,dx=x-bx,dz=z-bz,d=Math.hypot(dx,dz),R0=A.W+Q.W;if(d>=R0||d<.01)continue;const n=[dx/d,0,dz/d],pen=R0-d,c=V.add(r,V.mul(n,-A.W));if(b.ai){pa.p=V.add(pa.p,V.mul(n,pen));pa.touch(c,n,pen,.2,.3,[Math.sin(b.dir)*b.v,0,Math.cos(b.dir)*b.v]);b.v*=.4;continue}
   if(!b.phys||!b.phys.awake)wake(b);const pb=b.phys,rb=V.sub([bx+n[0]*Q.W,pb.p[1],bz+n[2]*Q.W],pb.p),t=Q.m/(A.m+Q.m);pa.p=V.add(pa.p,V.mul(n,pen*t));pb.p=V.sub(pb.p,V.mul(n,pen*(1-t)));const J=pa.touch(c,n,pen,.2,.3,pb.at(rb),pb.eff(rb,n));if(J)pb.imp(rb,V.mul(n,-J))}}}
