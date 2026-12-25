// mountains.js : the rocky hills around the town, the rough roads that climb them and Satpara lake.
// The ground here is an exact height field, so cars and people stand on what you see.
'use strict';
const OUT={x0:-800,z0:-470,s:5,nx:321,nz:255};OUT.h=new Float32Array(OUT.nx*OUT.nz);
const LAKE={x:-60,z:655,rx:118,rz:60,y:0};
// control points [x,z]. The loop leaves the west gate, crosses the southern pass by the lake and returns from the east.
const ROADS=[
 {name:'loop',w:3.9,pts:[[-296,0],[-330,1],[-356,14],[-374,60],[-392,150],[-412,235],[-428,268],[-448,276],[-462,258],[-468,200],[-478,110],[-500,0],[-518,-84],[-530,-112],[-549,-116],[-560,-94],[-564,-20],[-572,90],[-574,210],[-560,330],[-522,430],[-452,508],[-350,556],[-235,574],[-140,570],[-60,563],[30,570],[120,588],[230,586],[336,556],[430,502],[505,425],[552,325],[566,210],[562,90],[556,-10],[548,-66],[531,-86],[513,-72],[500,-10],[484,100],[470,205],[456,246],[436,252],[422,226],[408,140],[388,55],[362,12],[332,1],[296,0]]},
 {name:'spur',w:3.6,pts:[[0,294],[1,322],[16,344],[60,356],[150,368],[196,380],[212,398],[196,415],[140,416],[30,422],[-84,434],[-128,446],[-140,466],[-124,484],[-70,490],[10,500],[70,522],[106,552],[120,588]]},
 {name:'fort',w:3.8,pts:[]}];
// the fort road climbs the town side of the hill in long zig-zags, with wide hairpins, and enters by the south gate
ROADS[2].pts=[[0,-177],[0,-186],[-7,-196],[-24,-203],[-46,-207],[-60,-210],[-68,-217],[-67,-226],[-58,-231],[-44,-231],[-15,-229],[20,-228],[48,-229],[63,-231],[71,-238],[70,-247],[61,-252],[46,-252],[15,-250],[-10,-250],[-28,-251],[-39,-255],[-43,-263],[-38,-271],[-27,-274],[-8,-272],[12,-270],[23,-272],[29,-279],[30,-288],[30,-297],[30,-309]].map(p=>[p[0]+FX,p[1]]);
// valley floors cut level with the town: west for K2 Road and the showroom, east for the farms. [x0,x1,z0,z1]
const FLATS=[[-640,-320,-220,-60],[320,510,-15,215]];
const flatD=(x,z)=>{let b=1e9;for(const f of FLATS){const d=Math.hypot(Math.max(f[0]-x,0,x-f[1]),Math.max(f[2]-z,0,z-f[3]));if(d<b)b=d}return b};
function mtnH(x,z){const d=Math.hypot(x,z),n=1-Math.abs(2*fbm(x*.00085+3,z*.00085+7,6,0,201)-1),l=fbm(x*.00042,z*.00042,3,0,202),near=smooth(lerp(820,1500,smooth(500,-500,z)),3450,d),f=smooth(700,1500,d);// spurs and gullies run down the big faces
 const m=near>.002?(1-Math.abs(2*fbm(x*.0019+40,z*.0019,5,0,203)-1)-.62)*440*smooth(0,.22,near):0;return Math.max(-1.2,-1.2+near*(150+1500*l*l*1.5+n*n*820)+m*smooth(.0,.5,near+.15)+f*(1-near)*n*60)}
const inOuter=(x,z)=>x>-790&&x<790&&z>-465&&z<790&&(Math.abs(x)>320||z>300);
const outD=(x,z)=>Math.hypot(Math.max(Math.abs(x)-326,0),Math.max(z-306,0));
const baseH=d=>{const t=clamp(d/250,0,1);return 134*(.55*t*t*(3-2*t)+.45*t)-60*smooth(300,470,d)};
function wildH(x,z){const d=outD(x,z);let h=baseH(d);const a=smooth(8,110,d),rid=1-Math.abs(2*fbm(x*.0052+11,z*.0052,4,0,301)-1),pk=smooth(215,330,d)*smooth(490,390,d);
 h+=a*((fbm(x*.013,z*.013,4,0,302)-.5)*62+(rid-.62)*46)+pk*(rid*rid*150-20);h+=smooth(4,40,d)*((1-Math.abs(2*fbm(x*.036,z*.036,3,0,303)-1))-.6)*15;
 const e=Math.min(800-Math.abs(x),800-z,(z+470)*.8),k=smooth(0,115,e),m=mtnH(x,z);h=lerp(m-3,Math.max(h,m+2),k);h=Math.max(h,d<1?.1:-4);const q=flatD(x,z);if(q<150)h=q<=0?.1:Math.max(.1,Math.min(h,.1+q*.55+q*q*.0065+(fbm(x*.022,z*.022,3,0,361)-.42)*(12+q*.55)*smooth(4,45,q)));return h}
// ---- road centre lines, sampled every 3 m, with graded heights
const RG=new Map(),RK=(i,j)=>(i+300)*1000+j+300,RC=16;
function buildRoads(){for(const R of ROADS){const FT=R.name==='fort';const p=R.pts,at=i=>p[clamp(i,0,p.length-1)],raw=[];for(let i=0;i<p.length-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/1.5));for(let k=0;k<n;k++){const t=k/n,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);raw.push([f(0),f(1)])}}raw.push(p[p.length-1].slice());
  const S=[raw[0]];let ac=0;for(let i=1;i<raw.length;i++){ac+=Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]);if(ac>=3||i===raw.length-1){S.push(raw[i]);ac=0}}
  if(S.length>2){const a=S[S.length-2],b=S[S.length-1];if(Math.hypot(a[0]-b[0],a[1]-b[1])<2.4)S.splice(S.length-2,1)}
  const n=S.length;let y=S.map(q=>baseH(outD(q[0],q[1]))*.98+a0(q));function a0(q){const d=outD(q[0],q[1]);return smooth(30,140,d)*(fbm(q[0]*.006,q[1]*.006,2,0,302)-.5)*34}
  for(let it=0;it<3;it++){const c=y.slice();for(let i=0;i<n;i++){let s=0,w=0;for(let k=-9;k<=9;k++){const j=clamp(i+k,0,n-1);s+=c[j];w++}y[i]=s/w}}
  // heights: follow the hillside where the gradient allows, but always arrive exactly at both ends
  const y0=FT?.09:.12,y1=FT?78:R.name==='spur'?ROADS[0].near(S[n-1][0],S[n-1][1]):.12,s=[0];for(let i=1;i<n;i++)s.push(s[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));const tot=s[n-1],g=Math.max(R.name==='loop'?.15:.135,Math.abs(y1-y0)/tot*(FT?1.5:1.07));
  // the fort road eases off in its hairpins and climbs harder on the straights between them
  const cl=[0];for(let i=1;i<n;i++){const a=S[Math.max(0,i-3)],b=S[i],c=S[Math.min(n-1,i+3)],t=Math.abs(Math.atan2((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])));cl.push(cl[i-1]+(s[i]-s[i-1])*lerp(1,.42,smooth(.35,1,t)))}
  for(let i=0;i<n;i++){const U=Math.min(y0+g*s[i],y1+g*(tot-s[i])),Lw=Math.max(y0-g*s[i],y1-g*(tot-s[i]));y[i]=clamp(FT?lerp(y0,y1,Math.min(1,cl[i]/(cl[n-1]-20))):y[i],Lw,U)}y[0]=y0;y[n-1]=y1;
  // down on the valley floors the loop runs level, so it climbs away from them no faster than the grade allows
  const lv=S.map(q=>FT||R.name==='spur'?1e9:flatD(q[0],q[1]));if(R.name==='loop'){let c=1e9;for(let i=0;i<n;i++){c=lv[i]<=0?.09:c+(i?g*.9*(s[i]-s[i-1]):0);y[i]=Math.min(y[i],c)}c=1e9;for(let i=n-1;i>=0;i--){c=lv[i]<=0?.09:c+(i<n-1?g*.9*(s[i+1]-s[i]):0);y[i]=Math.min(y[i],c)}}
  for(let i=1;i<n;i++)y[i]=Math.max(y[i],y[i-1]-g*(s[i]-s[i-1]));for(let i=n-2;i>=0;i--)y[i]=Math.max(y[i],y[i+1]-g*(s[i+1]-s[i]));
  for(let it=0;it<3;it++){const c=y.slice();for(let i=2;i<n-2;i++)y[i]=(c[i-2]+c[i-1]*2+c[i]*3+c[i+1]*2+c[i+2])/9}
  // ramp up from the tarmac, then stay clear of the ground around the town
  const spur=R.name==='spur'||FT,rl=spur?2:7;for(let i=0;i<n;i++){const k=spur?i:Math.min(i,n-1-i);y[i]=lerp(.09,Math.max(y[i],.3),spur?smooth(0,rl,k):smooth(5,18,k))}
  for(let i=0;i<n;i++)y[i]=lerp(.09,y[i],smooth(0,34,lv[i]));
  if(!FT)y[n-1]=y1>1?y1:y[n-1];R.S=S.map((q,i)=>[q[0],y[i],q[1]]);if(FT)TRAIL.push(...R.S);R.near=(x,z)=>{let b=1e9,h=0;for(const q of R.S){const d=(q[0]-x)**2+(q[2]-z)**2;if(d<b){b=d;h=q[1]}}return h};
  for(let i=0;i<n-1;i++){const a=R.S[i],b=R.S[i+1],m=22,s=[a,b,R,i];for(let u=Math.floor((Math.min(a[0],b[0])-m)/RC);u<=Math.floor((Math.max(a[0],b[0])+m)/RC);u++)for(let v=Math.floor((Math.min(a[2],b[2])-m)/RC);v<=Math.floor((Math.max(a[2],b[2])+m)/RC);v++){const k=RK(u,v);if(!RG.has(k))RG.set(k,[]);RG.get(k).push(s)}}}
 LAKE.y=ROADS[0].near(-60,563)-7}
// nearest road: [distance, height, signed side, road, index, t]
function roadAt(x,z){const c=RG.get(RK(Math.floor(x/RC),Math.floor(z/RC)));if(!c)return null;let b=1e9,o=null;for(const s of c){const a=s[0],q=s[1],dx=q[0]-a[0],dz=q[2]-a[2],l=dx*dx+dz*dz,t=clamp(((x-a[0])*dx+(z-a[2])*dz)/l,0,1),ex=x-a[0]-dx*t,ez=z-a[2]-dz*t,d=ex*ex+ez*ez;if(d<b){b=d;o=[0,lerp(a[1],q[1],t),(dx*ez-dz*ex)>0?1:-1,s[2],s[3],t]}}if(!o)return null;o[0]=Math.sqrt(b);return o}
// cross section of the gravel: crown in the middle, worn wheel tracks, shoulders falling away
// the shoulder runs out gently into the hillside; on the narrow fort road it is shorter
const SHO=w=>w===3.8?1.6:2.8;
const ribbon=(d,w)=>d<w?.05-.07*Math.exp(-((d-.95)**2)/.12)-.05*smooth(w-1,w,d):-.66*((d-w)/SHO(w))**1.35;
function buildOuter(){const far=[];for(const R of ROADS)if(R.name!=='fort')for(let i=0;i<R.S.length;i+=4){const q=R.S[i];far.push([q[0],q[1],q[2],outD(q[0],q[2])])}
 for(let j=0;j<OUT.nz;j++)for(let i=0;i<OUT.nx;i++){const x=OUT.x0+i*OUT.s,z=OUT.z0+j*OUT.s;if(Math.abs(x)<320&&z<300){OUT.h[j*OUT.nx+i]=.1;continue}
  let h=wildH(x,z);if(Math.abs(x)===320&&z<=300||z===300&&Math.abs(x)<=320)h=.1;else{
  // the road sits on a bench: open drop on the valley side, cliff on the mountain side
  let bd=1e9,f=null;for(const p of far){const d=(p[0]-x)**2+(p[2]-z)**2;if(d<bd){bd=d;f=p}}bd=Math.sqrt(bd);if(bd<100){const dd=outD(x,z)-f[3],dn=smooth(3,-5,dd),up=smooth(-1,7,dd),cap=f[1]-Math.max(0,bd-9)*.52+5*(noise(x*.05,z*.05,0,340)-.5)*smooth(10,30,bd),fl=f[1]+Math.max(0,bd-9)*(.45+.7*noise(x*.02,z*.02,0,341));h=lerp(h,Math.min(h,Math.max(cap,.1)),dn*smooth(100,55,bd));h=lerp(h,Math.max(h,fl),up*smooth(75,28,bd)*smooth(0,45,flatD(x,z)));if(flatD(x,z)<=0)h=.1}
  const q=Math.hypot((x-LAKE.x)/LAKE.rx,(z-LAKE.z)/LAKE.rz);if(q<2.2){const no=smooth(LAKE.z-8,LAKE.z-45,z)*smooth(150,105,Math.abs(x-LAKE.x));h=lerp(lerp(Math.max(h,LAKE.y+3+8*smooth(1.2,1.8,q)),LAKE.y+2+6*(q-1),no),h,smooth(1.7,2.2,q));h=lerp(LAKE.y-2.4,h,smooth(.82,1.3,q))}
   const c=RG.get(RK(Math.floor(x/RC),Math.floor(z/RC)));if(c){const r=roadAt(x,z);if(r){const k=smooth(r[3].w+7.4,22,r[0]);h=lerp(r[1]-.38,h,k)}}}OUT.h[j*OUT.nx+i]=h}
 const N=OUT.nx;
 // no hillside is steeper than loose rock can stand: banks are filled below a road and cliffs cut back above it. The roads, the valley floors and the town edge stay where they are
 {const H=OUT.h,fix=new Uint8Array(H.length),S1=new Float32Array(H.length),up=new Float32Array(H.length).fill(-1e9),dg=5*Math.SQRT2;for(let j=0;j<OUT.nz;j++)for(let i=0;i<N;i++){const o=j*N+i,x=OUT.x0+i*5,z=OUT.z0+j*5,r=roadAt(x,z);if(Math.abs(x)<=325&&z<=305||flatD(x,z)<=0||r&&r[0]<r[3].w+5.5){fix[o]=1;up[o]=H[o]}S1[o]=.98+.85*smooth(.30,.72,fbm(x*.016,z*.016,3,0,345))}
  const sweep=(f)=>{for(let q=0;q<3;q++){for(let j=0;j<OUT.nz;j++)for(let i=0;i<N;i++)f(j*N+i,i,j,-1);for(let j=OUT.nz-1;j>=0;j--)for(let i=N-1;i>=0;i--)f(j*N+i,i,j,1)}},nb=[[1,0,5],[0,1,5],[1,1,dg],[-1,1,dg]];
  sweep((o,i,j,d)=>{for(const[a,b,l]of nb){const u=i+a*d,v=j+b*d;if(u<0||v<0||u>=N||v>=OUT.nz)continue;const h=up[v*N+u]-l*1.02;if(h>up[o])up[o]=h}});for(let o=0;o<H.length;o++)if(!fix[o]&&up[o]>H[o])H[o]=up[o];
  sweep((o,i,j,d)=>{if(fix[o])return;for(const[a,b,l]of nb){const u=i+a*d,v=j+b*d;if(u<0||v<0||u>=N||v>=OUT.nz)continue;const h=H[v*N+u]+l*S1[o];if(h<H[o])H[o]=h}})}
 // even out sharp steps away from the roads
 const keep=new Float32Array(OUT.h.length);for(let j=0;j<OUT.nz;j++)for(let i=0;i<N;i++){const x=OUT.x0+i*5,z=OUT.z0+j*5;if(Math.abs(x)<=325&&z<=305||i<1||j<1||i>N-2||j>OUT.nz-2)continue;const r=roadAt(x,z);keep[j*N+i]=flatD(x,z)<=0?0:r?smooth(r[3].w+7,r[3].w+14,r[0]):1}
 for(let it=0;it<5;it++){const c=OUT.h.slice();for(let j=1;j<OUT.nz-1;j++)for(let i=1;i<N-1;i++){const o=j*N+i,k=keep[o];if(k)OUT.h[o]=lerp(c[o],(c[o-1]+c[o+1]+c[o-N]+c[o+N])*.18+(c[o-N-1]+c[o-N+1]+c[o+N-1]+c[o+N+1])*.07,k*.8)}}}
// exact height on the drawn triangles
function triH(G,x,z){const u=(x-G.x0)/G.s,v=(z-G.z0)/G.s,i=clamp(Math.floor(u),0,G.nx-2),j=clamp(Math.floor(v),0,G.nz-2),f=clamp(u-i,0,1),g=clamp(v-j,0,1),o=j*G.nx+i,H=G.h,d=H[o],c=H[o+1],a=H[o+G.nx],b=H[o+G.nx+1];return f+g<1?d+f*(c-d)+g*(a-d):b+(1-f)*(a-b)+(1-g)*(c-b)}
function outerH(x,z){let h=triH(OUT,clamp(x,-799,799),clamp(z,-469,799));const r=roadAt(x,z);if(r&&r[0]<r[3].w+SHO(r[3].w))h=Math.max(h,r[1]+ribbon(r[0],r[3].w));return h}
// loose surface: 0 on tarmac, 1 on gravel and rock
function looseAt(x,z){if((x<-320||x>320||z>300||z<-180)&&!(x<-320&&flatD(x,z)<=0))return 1;const q=streetAt(x,z);return q.e<.1||q.w<0?0:1}
// snow, 0 to 1: lies on the high ground, and in patches along the higher stretches of road
const snowHill=(x,y,z)=>smooth(150,232,y+(fbm(x*.012,z*.012,3,0,611)-.5)*95);
const snowRoad=(x,y,z)=>smooth(74,98,y)*smooth(.40,.50,fbm(x*.0105+9,z*.0105,2,0,612));

// snow pushed to the verge: lumpy banks along the patches where it lies
function snowBanks(B,r){B.group='Snow';for(const R of ROADS){if(R.name==='fort')continue;for(const sd of[-1,1]){let run=[];const flush=()=>{if(run.length>2)B.loft(run,{closed:false});run=[]};for(let i=6;i<R.S.length-6;i++){const q=R.rows[i],s=snowRoad(...q.p),o=roadAt(q.p[0]+q.n[0]*sd*(R.w+1.6),q.p[2]+q.n[2]*sd*(R.w+1.6)),k=smooth(.35,.8,s)*smooth(.30,.5,noise(i*.21,sd*9,0,620));if(k<.03||o&&(o[3]!==R||Math.abs(o[4]-i)>6)){flush();continue}const h=k*(.26+.42*noise(i*.47,sd*3,0,621)),w=k*(1.1+.9*noise(i*.33,sd*5,0,622)),row=[];for(let t=0;t<=6;t++){const u=t/6,d=sd*(R.w-.25+w*u*1.25),x=q.p[0]+q.n[0]*d,z=q.p[2]+q.n[2]*d,g=groundH(x,z);row.push([x,g-.10+h*Math.sin(Math.PI*Math.min(1,u*1.02))**.7*(.8+.4*noise(x*1.3,z*1.3,0,623))*(t===6?0:1),z])}if(sd<0)row.reverse();B.mat(T.PLAIN,[.66,.69,.74],2,.2);run.push(row)}flush()}}}
function buildMountains(B,r){
 // hillsides
 B.group='Hillsides';const nx=OUT.nx,nz=OUT.nz,Hh=(i,j)=>OUT.h[clamp(j,0,nz-1)*nx+clamp(i,0,nx-1)],NN=(i,j)=>V.norm([Hh(i-1,j)-Hh(i+1,j),OUT.s*2,Hh(i,j-1)-Hh(i,j+1)]),pt=(i,j)=>[OUT.x0+i*OUT.s,Hh(i,j),OUT.z0+j*OUT.s];const c0=B.cell;B.cell=100;
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const x=OUT.x0+(i+.5)*5,z=OUT.z0+(j+.5)*5;if(Math.abs(x)<320&&z<300)continue;const P=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]],Q=P.map(q=>pt(...q)),n=P.map(q=>NN(...q)),sl=(n[0][1]+n[2][1])/2,d=flatD(x,z)<=0?6:outD(x,z);
  // one mesh, shaded as rock; colour goes from dusty ground to dark cliff with a little green low down and by the lake
  const lk=Math.hypot((x-LAKE.x)/LAKE.rx,(z-LAKE.z)/LAKE.rz),col=(p,m)=>{const k=.72+.5*fbm(p[0]*.021,p[2]*.021,3,0,310),s=smooth(.93,.72,m[1]),t=smooth(.35,.7,fbm(p[0]*.008,p[2]*.008,2,0,311)),rock=V.lerp([.74,.63,.52],[.60,.56,.54],t),dust=[.80,.71,.59],g=Math.max(smooth(60,8,d),smooth(1.7,1.15,lk))*smooth(.84,.96,m[1])*smooth(.35,.6,fbm(p[0]*.03,p[2]*.03,2,0,312));const c=V.mul(V.lerp(V.lerp(dust,rock,s),[.5,.62,.28],g*.75),k),q=roadAt(p[0],p[2]);c[3]=Math.max(snowHill(...p)*smooth(.42,.74,m[1]),q&&q[3].name!=='fort'?snowRoad(p[0],q[1],p[2])*smooth(17,7,q[0])*(.45+.75*noise(p[0]*.09,p[2]*.09,0,613))*smooth(.45,.75,m[1]):0);return c};
  const rd=sl>.945?roadAt(x,z):null;B.mat(sl>.955&&d<70||rd&&rd[0]<17?T.DIRT:T.ROCK,[1,1,1],6,.05);const g=B.geo(Q[3]),o=g.p.length/3;Q.forEach((p,q)=>B.vert(g,p,n[q],p[0]/6,p[2]/6+p[1]/6*.8,col(p,n[q])));g.i.push(o,o+1,o+2,o,o+2,o+3)}
 // roads
 B.group='MountainRoads';const row=(R,i)=>{const S=R.S,a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],t=V.norm([b[0]-a[0],0,b[2]-a[2]]);return{p:S[i],n:[-t[2],0,t[0]],t}};
 const oc=[1.4,0,-.55,-1.6,-2.95].map(v=>v); // offsets from the edge inwards
 for(const R of ROADS){const w=R.w,so=SHO(w),off=[-w-so,-w-so*.45,-w,-w+1,-1.45,-.95,-.45,0,.45,.95,1.45,w-1,w,w+so*.45,w+so],tone=[.80,.78,.76,.78,.72,.95,.8,.62,.8,.95,.72,.78,.76,.78,.80];let len=0;R.rows=R.S.map((_,i)=>row(R,i));
  // where the spur runs into the loop it dips just under it, so the two surfaces do not flicker
  const sink=(x,z,i)=>R!==ROADS[0]&&i>R.S.length-9&&ROADS[0].S.some(q=>(q[0]-x)**2+(q[2]-z)**2<14)?.16:0;
  for(let i=0;i<R.S.length-1;i++){const a=R.rows[i],b=R.rows[i+1],L=Math.hypot(b.p[0]-a.p[0],b.p[2]-a.p[2]);B.mat(T.DIRT,[1,1,1],2.6,.05);const pa=off.map(o=>[a.p[0]+a.n[0]*o,a.p[1]+ribbon(Math.abs(o),w)-sink(a.p[0]+a.n[0]*o,a.p[2]+a.n[2]*o,i),a.p[2]+a.n[2]*o]),pb=off.map(o=>[b.p[0]+b.n[0]*o,b.p[1]+ribbon(Math.abs(o),w)-sink(b.p[0]+b.n[0]*o,b.p[2]+b.n[2]*o,i+1),b.p[2]+b.n[2]*o]);const g=B.geo(a.p),o=g.p.length/3,up=V.norm(V.cross(V.sub(pb[7],pa[7]),V.mul(a.n,-1)));if(up[1]<0)up.forEach((v,q)=>up[q]=-v);
   for(const[q,l]of[[pa,len],[pb,len+L]])q.forEach((p,k)=>{const f=tone[k]*(.86+.3*noise(p[0]*.35,p[2]*.35,0,320)),e=k<2||k>12?V.norm([a.n[0]*(k>7?1:-1)*.22+up[0],up[1],a.n[2]*(k>7?1:-1)*.22+up[2]]):up;B.vert(g,p,e,off[k]/2.6,l/2.6,[1.0*f,.92*f,.82*f,R.name==='fort'?0:snowRoad(p[0],p[1],p[2])*[1,1,.8,.3,.04,0,.05,.34,.05,0,.04,.3,.8,1,1][k]])});const m=off.length;for(let k=0;k<m-1;k++)g.i.push(o+k,o+k+1,o+m+k+1,o+k,o+m+k+1,o+m+k);len+=L}}
 snowBanks(B,r);
 // whitewashed edge stones on the drop side, with gaps where they have been knocked off
 B.group='RoadStones';for(const R of ROADS)for(let i=8;i<R.S.length-8;i++){const q=R.rows[i];for(const s of[-1,1]){const x=q.p[0]+q.n[0]*s*(R.w+.35),z=q.p[2]+q.n[2]*s*(R.w+.35),f=groundH(q.p[0]+q.n[0]*s*17,q.p[2]+q.n[2]*s*17);const t0=R.rows[i-5].t,t1=R.rows[i+5].t,tn=t0[0]*t1[2]-t0[2]*t1[0];if(R.name==='fort'&&(i>R.S.length-14||(V.dot(t0,t1)<.72&&tn*s>0))||q.p[1]-f<3.2||noise(i*.11,s*7,0,330)>.80||r()<.05)continue;const o=roadAt(x,z);if(o&&o[0]<R.w+.2)continue;
   const y=q.p[1]-.35,h=r(.72,.95),a=Math.atan2(q.t[0],q.t[2]);B.at(x,y,z,a+r(-.12,.12),()=>{B.mat(T.STONE,[.95,.88,.78],1.1);B.box(-.27,0,-.5,.27,h*.62,.5,'nsew');B.mat(T.PLASTER,[.93,.92,.88],1.6);B.box(-.27,h*.62,-.5,.27,h,.5,'tnsew')});const e=.42,c={x0:x-e,x1:x+e,z0:z-e,z1:z+e,y0:y-.5,y1:y+h,cam:false,stone:1};world.cols.push(c);gridAdd(colGrid,c,x-1.5,z-1.5,x+1.5,z+1.5)}}
 // boulders: big ones on the slopes, small ones fallen near the uphill verge
 B.group='Boulders';const boulder=(x,z,s)=>{const y=groundH(x,z),h=r(1e4)|0,R=[],n=s>1?11:8,m=s>1?7:5,sq=[r(.8,1.25),r(.65,.95),r(.8,1.25)];for(let i=0;i<=m;i++){const a=-1.57+Math.PI*i/m,c=Math.max(.02,Math.cos(a)),q=[];for(let k=0;k<n;k++){const t=k/n*6.283,f=s*(.72+.5*hash2(k,i,h)*(i>0&&i<m?1:.4));q.push([x+Math.cos(t)*c*f*sq[0],y+s*.25+Math.sin(a)*f*sq[1],z+Math.sin(t)*c*f*sq[2]])}R.push(q)}const k=r(.7,1.1);B.mat(T.ROCK,[.82*k,.73*k,.64*k],2.5,.06);B.loft(R);if(s>.55){const e=s*.8,c={x0:x-e,x1:x+e,z0:z-e,z1:z+e,y0:y-2,y1:y+s*.95,cam:s>1.2,rock:1,ball:[x,y+s*.22,z,s*.86]};world.cols.push(c);gridAdd(colGrid,c,x-e-1,z-e-1,x+e+1,z+e+1)}};
 for(let i=0,n=0;i<9000&&n<620;i++){const x=r(-690,690),z=r(-420,690);if(!inOuter(x,z)||outD(x,z)<14||flatD(x,z)<9)continue;const q=roadAt(x,z);if(q&&q[0]<10||Math.hypot((x-LAKE.x)/LAKE.rx,(z-LAKE.z)/LAKE.rz)<1.1)continue;boulder(x,z,r()<.25?r(1.6,3.6):r(.5,1.5));n++}
 for(let i=0,n=0;i<4000&&n<230;i++){const x=r(-128,180)+FX,z=r(-430,-190);if(topD(x,z)<11||trailAt(x,z)[0]<6.6||groundH(x,z)<2.5)continue;const big=r()<.3?r(1.5,3.2):r(.4,1.4);if(trailAt(x,z)[0]<4.6+big*1.5)continue;boulder(x,z,big);n++}
 for(const R of ROADS)for(let i=10;i<R.S.length-10;i+=2){if(r()<.45)continue;const q=R.rows[i],up=groundH(q.p[0]+q.n[0]*13,q.p[2]+q.n[2]*13)>groundH(q.p[0]-q.n[0]*13,q.p[2]-q.n[2]*13)?1:-1,d=(R.w+r(1.1,4))*up;const x=q.p[0]+q.n[0]*d,z=q.p[2]+q.n[2]*d,o=roadAt(x,z);if(o&&o[0]<R.w+.9)continue;boulder(x,z,r(.2,.62))}
 // lake
 B.group='Lake';B.mat(T.PLAIN,[.055,.25,.29],30,.9);const lr=(k,a)=>[LAKE.x+Math.cos(a)*LAKE.rx*k,LAKE.y,LAKE.z+Math.sin(a)*LAKE.rz*k];for(let i=0;i<48;i++){const a=i/48*6.283,b=(i+1)/48*6.283;for(const[u,v]of[[.0001,.6],[.6,1.22]])B.quad(lr(u,a),lr(u,b),lr(v,b),lr(v,a),false,null,[0,1,0])}
 B.cell=c0;B.group='Viewpoint';
 // tea hut, benches and signs at the lake
 const ry=x=>groundH(x,563),hx=-96,hz=578,hy=groundH(hx,hz);const sg=(x,z,a,k,wd=1.1)=>{const y=groundH(x,z);B.at(x,y,z,a,()=>{B.mat(T.WOOD,[.5,.35,.22],1);for(const s of[-1,1])B.box(s*wd*.7-.05,-.6,-.1,s*wd*.7+.05,2.1,0);B.mat(T.PLAIN,[.3,.3,.32],1,.3);B.box(-wd,1.45,-.04,wd,1.45+wd,.0);B.mat(T.SIGN,[1,1,1],1,.35,.2);B.quad([-wd,1.45,.01],[wd,1.45,.01],[wd,1.45+wd,.01],[-wd,1.45+wd,.01],signUV(signId(k)));B.mat(T.PLAIN,[.35,.35,.36],1,.3);B.quad([wd,1.45,-.045],[-wd,1.45,-.045],[-wd,1.45+wd,-.045],[wd,1.45+wd,-.045])});const c={x0:x-.3,x1:x+.3,z0:z-.3,z1:z+.3,y0:y,y1:y+2.4,cam:false};world.cols.push(c);gridAdd(colGrid,c,x-1,z-1,x+1,z+1)};
 B.at(hx,hy-.3,hz,Math.PI,()=>{B.mat(T.STONE,[1,.9,.76],1.7);B.box(-2.4,-1.5,-1.6,2.4,2.8,-1.3);B.box(-2.4,-1.5,-1.6,-2.1,2.8,1.2);B.box(2.1,-1.5,-1.6,2.4,2.8,1.2);B.box(-2.4,-1.5,.9,2.4,1.3,1.2);B.mat(T.JARS,[1,1,1],1,.2,.3);B.quad([-2.1,.3,-1.28],[2.1,.3,-1.28],[2.1,2.6,-1.28],[-2.1,2.6,-1.28],[0,0,1,1]);B.mat(T.WOOD,[.6,.42,.27],1);B.box(-2.5,1.3,.8,2.5,1.38,1.4);B.mat(T.METAL,[.28,.46,.56],1.3,.35);B.box(-2.8,2.8,-2,2.8,2.88,2.2);B.mat(T.SIGN,[1,1,1],1,.35,.25);B.quad([-1.1,2.9,2.21],[1.1,2.9,2.21],[1.1,3.9,2.21],[-1.1,3.9,2.21],signUV(signId('Chai')))});{const c={x0:hx-2.5,x1:hx+2.5,z0:hz-1.4,z1:hz+1.7,y0:hy-2,y1:hy+2.8,cam:true};world.cols.push(c);gridAdd(colGrid,c,c.x0-1,c.z0-1,c.x1+1,c.z1+1)}world.lamps.push([hx,hy+2.3,hz-1.6]);
 for(const x of[-84,-80,-52,-47]){const z=573,y=groundH(x,z);B.at(x,y,z,0,()=>{B.mat(T.WOOD,[.66,.47,.3],1);B.box(-.8,.42,-.18,.8,.48,.18);B.box(-.7,-.3,-.12,-.6,.42,.12);B.box(.6,-.3,-.12,.7,.42,.12)})}
 sg(-36,569.5,Math.PI,'Satpara Lake',1.6);sg(-317,-7.5,Math.PI/2,'Mountain Road',1.4);sg(316,7.2,-Math.PI/2,'Mountain Road',1.4);sg(6.6,306,Math.PI,'Mountain Road',1.4);
 // warning boards before the tightest bends
 for(const R of ROADS){let last=-99;for(let i=14;i<R.S.length-14;i++){const a=R.rows[i-7].t,b=R.rows[i+7].t;if(V.dot(a,b)>-.25||i-last<30)continue;last=i;for(const[k,e]of[[-19,1],[19,-1]]){const q=R.rows[clamp(i+k,0,R.rows.length-1)],s=-e,x=q.p[0]+q.n[0]*s*-(R.w+1),z=q.p[2]+q.n[2]*s*-(R.w+1);sg(x,z,Math.atan2(-q.t[0]*e,-q.t[2]*e),'Sharp Bend',.8)}}}
 return{}}
