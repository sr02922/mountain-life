// town.js : the street plan of Skardu, traced from the city map. Hussaini Chowk is height 0, Yadgar Chowk is 6 ft higher and Old Bazaar 3 ft lower.
'use strict';
// map pixels to game metres. The plan is drawn at about one third of true distance so it fits between the mountains.
const MAPS=.42,mp=(x,y)=>[(x-749)*MAPS,y*MAPS-170];
const FT=.3048,CHOWK={hussaini:{x:mp(950,524)[0],z:mp(950,524)[1],r:14.5,isl:0},yadgar:{x:mp(99,160)[0],z:mp(99,160)[1],r:17,isl:6.4}};
// hw half width of the tarmac, wk footpath width. px points are map pixels, m points are metres
const STREETS=[
 {id:'nb',name:'New Bazaar',ur:'نیا بازار',hw:6,wk:2.5,px:[[0,135],[99,160],[330,228],[520,290],[640,338],[760,392],[860,455],[950,524],[1040,578],[1150,640],[1235,682],[1305,694],[1360,722],[1400,790],[1440,855],[1484,912]]},
 {id:'yn',name:'Yadgar Road',ur:'یادگار روڈ',hw:4.4,wk:0,px:[[99,160],[104,90],[112,8]]},
 {id:'ob',name:'Old Bazaar',ur:'پرانا بازار',hw:4.6,wk:1.9,from:7,name0:'Na Gull Sports Road',ur0:'ناگل سپورٹس روڈ',px:[[322,226],[300,330],[277,420],[266,510],[270,590],[290,660],[325,722],[372,770],[440,798],[540,802],[650,805],[770,825],[886,850]]},
 {id:'hs',name:'Hussaini Road',ur:'حسینی روڈ',hw:4.6,wk:1.9,px:[[945,524],[920,590],[905,680],[890,780],[884,850],[887,905],[915,965],[934,1030]]},
 {id:'ml',name:'Masjid Road',ur:'مسجد روڈ',hw:3.3,wk:0,px:[[796,412],[822,352],[830,290],[872,226],[960,172],[1080,140],[1190,128],[1238,140],[1256,205],[1295,285],[1278,360],[1238,425],[1216,495],[1190,545],[1132,632]]},
 {id:'kf',name:'Kharpocho Fort Road',ur:'قلعہ کھرپوچو روڈ',hw:3.7,wk:0,px:[[1312,694],[1350,600],[1373,500],[1369,400],[1396,310],[1446,215],[1480,150]]},
 {id:'s1',name:'Shahi Lane',ur:'شاہی گلی',hw:3,wk:0,px:[[1108,618],[1058,680],[1010,762]]},
 {id:'s2',name:'East Lane',ur:'مشرقی گلی',hw:3,wk:0,px:[[886,850],[940,802],[1010,765],[1110,742],[1228,744]]},
 {id:'s3',name:'South Lane',ur:'جنوبی گلی',hw:3,wk:0,px:[[885,895],[832,948],[808,1000],[800,1040]]},
 {id:'w1',name:'West Road',ur:'مغربی روڈ',hw:3.6,wk:0,px:[[4,685],[80,692],[180,698],[262,715],[330,738]]},
 {id:'s4',name:'South Road',ur:'جنوبی سڑک',hw:3.4,wk:0,px:[[312,728],[318,850],[322,950],[322,1040]]},
 {id:'s5',name:'Old Bazaar Lane',ur:'بازار گلی',hw:2.6,wk:0,px:[[318,900],[405,900],[414,885],[414,796]]},
 {id:'x1',name:'Orchard Road',ur:'باغ روڈ',hw:2.9,wk:0,px:[[268,520],[380,480],[470,430],[555,375],[584,330],[592,316]]},
 {id:'x2',name:'Middle Lane',ur:'درمیانی گلی',hw:2.9,wk:0,px:[[312,712],[420,625],[520,560],[600,530],[680,520]]},
 {id:'x3',name:'Polo Ground Road',ur:'پولو گراؤنڈ روڈ',hw:3.1,wk:0,px:[[92,170],[52,290],[16,385],[60,470],[140,542],[205,582],[270,588]]},
 {id:'a1',hw:2.4,wk:0,px:[[205,286],[320,320],[430,350]]},{id:'a2',hw:2.4,wk:0,px:[[211,292],[190,374]]},{id:'a3',hw:2.4,wk:0,px:[[284,402],[190,374],[122,362],[101,422],[180,447],[270,470]]},{id:'a4',hw:2.4,wk:0,px:[[200,333],[296,360]]},
 {id:'a5',hw:2.5,wk:0,px:[[934,500],[965,452],[1028,425]]},{id:'a6',hw:2.4,wk:0,px:[[960,455],[942,400],[992,380],[1008,432]]},{id:'a7',hw:2.5,wk:0,px:[[912,635],[812,620],[742,640],[720,605]]},{id:'a8',hw:2.4,wk:0,px:[[845,626],[838,690],[902,685]]},
 {id:'a9',hw:2.3,wk:0,px:[[444,444],[482,515]]},{id:'a10',hw:2.3,wk:0,px:[[551,378],[573,430]]},
 // links that carry the map's edge roads round to the mountain roads and the fort
 {id:'l1',name:'West Link',ur:'مغربی لنک',hw:3.4,wk:0,m:[[-311,-113],[-309,-60],[-301,-14],[-298,0],[-301,20],[-309,70],[-311,118]]},
 {id:'l2',name:'East Link',ur:'مشرقی لنک',hw:3.4,wk:0,m:[[309,213],[307,160],[302,60],[298,0]]},{id:'l3',name:'East Link',ur:'مشرقی لنک',hw:3.6,wk:0,m:[[262,-2],[280,0],[300,0]]},
 {id:'l4',name:'South Link',ur:'جنوبی لنک',hw:3.3,wk:0,m:[[78,262],[72,277],[50,287],[20,292],[0,293],[-70,292],[-140,289],[-170,281],[-179,266]]},{id:'l5',hw:3,wk:0,m:[[21.4,266],[16,281],[2,293]]},
 // K2 Road carries New Bazaar on past Yadgar Chowk to the west valley and meets the mountain loop there
 {id:'kr',name:'K2 Road',ur:'کے ٹو روڈ',hw:6,wk:2.5,out:1,m:[[-316,-113.8],[-332,-119],[-352,-129],[-378,-143],[-406,-154],[-440,-159.5],[-480,-160],[-520,-160],[-556,-160],[-584,-160]]},
 {id:'k3',name:'K2 Road',ur:'کے ٹو روڈ',hw:4,wk:0,out:1,m:[[-549,-159],[-549,-138],[-549,-119]]},
 {id:'l6',name:'Fort Road',ur:'قلعہ روڈ',hw:3.6,wk:0,m:[[-267.5,-167],[-258,-172],[-230,-173],[-120,-172],[0,-171],[140,-172],[262,-171],[292,-160],[306,-134],[307,-107]]}];
const TG=new Map(),TK=(i,j)=>(i+100)*1000+j+100,TC=12;
function layStreets(){for(const R of STREETS){const p=R.m||R.px.map(q=>mp(q[0],q[1])),at=i=>p[clamp(i,0,p.length-1)],raw=[];
  // centripetal curve through the traced points: no overshoot at tight corners
  for(let i=0;i<p.length-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),L=Math.hypot(c[0]-b[0],c[1]-b[1]),n=Math.max(2,Math.ceil(L/2)),l0=Math.hypot(b[0]-a[0],b[1]-a[1])||L,l2=Math.hypot(d[0]-c[0],d[1]-c[1])||L,tb=[0,1].map(k=>((c[k]-a[k])/(l0+L))*L*(i?1:1)),tc=[0,1].map(k=>((d[k]-b[k])/(L+l2))*L);
   for(let k=0;k<n;k++){const t=k/n,h1=2*t**3-3*t*t+1,h2=t**3-2*t*t+t,h3=-2*t**3+3*t*t,h4=t**3-t*t;raw.push([0,1].map(q=>h1*b[q]+h2*tb[q]+h3*c[q]+h4*tc[q]))}}raw.push(p[p.length-1].slice());
  R.P=raw;R.L=[0];for(let i=1;i<raw.length;i++)R.L.push(R.L[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));R.len=R.L[raw.length-1];
  for(let i=0;i<raw.length-1;i++){const a=raw[i],b=raw[i+1],m=R.hw+R.wk+9,s=[a[0],a[1],b[0]-a[0],b[1]-a[1],R,i];s.push(s[2]*s[2]+s[3]*s[3]);for(let u=Math.floor((Math.min(a[0],b[0])-m)/TC);u<=Math.floor((Math.max(a[0],b[0])+m)/TC);u++)for(let v=Math.floor((Math.min(a[1],b[1])-m)/TC);v<=Math.floor((Math.max(a[1],b[1])+m)/TC);v++){const k=TK(u,v);if(!TG.has(k))TG.set(k,[]);TG.get(k).push(s)}}}
 for(const R of STREETS)R.old=R.id==='ob'?R.L[R.P.findIndex(q=>Math.hypot(q[0]-mp(325,722)[0],q[1]-mp(325,722)[1])<3)]:0;
 OLDB.push(...STREETS.find(r=>r.id==='ob').P.filter((q,i)=>i%2===0&&q[1]>mp(0,752)[1]))}
const OLDB=[],street=id=>STREETS.find(r=>r.id===id);
// ---- ground height of the town: gentle slopes between the three known levels
function townRaw(x,z){const f=smooth(320,284,Math.abs(x))*smooth(-180,-160,z)*smooth(300,262,z)*smooth(16,62,Math.hypot(x+296,z))*smooth(16,62,Math.hypot(x-296,z));if(f<=0)return 0;let h=6*FT*smooth(150,CHOWK.yadgar.r+4,Math.hypot(x-CHOWK.yadgar.x,z-CHOWK.yadgar.z));if(z>40){let b=1e9;for(const q of OLDB){const d=(q[0]-x)**2+(q[1]-z)**2;if(d<b)b=d}h-=3*FT*smooth(98,15,Math.sqrt(b))}return h*f}
// the same heights on a 4 m grid, which is exactly what is drawn
const TH={x0:-320,z0:-180,s:4,nx:161,nz:121};function layTown(){TH.h=new Float32Array(TH.nx*TH.nz);for(let j=0;j<TH.nz;j++)for(let i=0;i<TH.nx;i++)TH.h[j*TH.nx+i]=townRaw(TH.x0+i*TH.s,TH.z0+j*TH.s)}
// ground beside the streets: 10 cm above the grid, but dipped under the gravel where the mountain roads come into town
function layGround(){TH.g=TH.h.map((h,o)=>{const x=TH.x0+o%TH.nx*TH.s,z=TH.z0+Math.floor(o/TH.nx)*TH.s,near=(Math.abs(x)>288&&Math.abs(x)<320)||(z>284&&z<300)||(z<-168&&z>-180),r=near&&roadAt(x,z);return h+(r&&r[0]<r[3].w+4.2?-.06:.1)})}
const TGR={x0:TH.x0,z0:TH.z0,s:TH.s,nx:TH.nx,nz:TH.nz,get h(){return TH.g}},dirtT=(x,z)=>x<-320||x>320||z<-180||z>300?.1:triH(TGR,x,z);
const townT=(x,z)=>x<-320||x>320||z<-180||z>300?0:triH(TH,x,z);
// green areas on the western edge of the map
const parkAt=(x,z)=>Math.max(...[[45,50,52,62],[24,265,38,88],[26,570,42,95]].map(p=>{const c=mp(p[0],p[1]);return smooth(1.08,.86,Math.hypot((x-c[0])/(p[2]*MAPS),(z-c[1])/(p[3]*MAPS)))}));
// distance to the tarmac edge of the nearest street (negative on it), to the outer edge of its footpath, and which street
function streetAt(x,z,skip){const c=TG.get(TK(Math.floor(x/TC),Math.floor(z/TC)));let e=99,w=99,R=null,S=null,ew=99;if(c)for(const s of c){if(s[4]===skip)continue;const t=clamp(((x-s[0])*s[2]+(z-s[1])*s[3])/s[6],0,1),d=Math.hypot(x-s[0]-s[2]*t,z-s[1]-s[3]*t),q=d-s[4].hw;if(q<e){e=q;R=s[4];S=s}if(s[4].wk){const v=q-s[4].wk;if(v<w)w=v}if(q-s[4].wk<ew)ew=q-s[4].wk}
 for(const k in CHOWK){const C=CHOWK[k],d=Math.hypot(x-C.x,z-C.z)-C.r;if(d<e)e=d;if(d-2.4<w)w=d-2.4;if(d-2.4<ew)ew=d-2.4}return{e,w,ew,R,S}}
// a point s metres along a street, off metres to the left of travel
function along(R,s,off=0){s=clamp(s,0,R.len);let a=0,b=R.L.length-1;while(b-a>1){const m=(a+b)>>1;R.L[m]<=s?a=m:b=m}const p=R.P[a],q=R.P[b],l=R.L[b]-R.L[a]||1,t=(s-R.L[a])/l,p0=R.P[Math.max(0,a-1)],q1=R.P[Math.min(R.P.length-1,b+1)],dx=q1[0]-p0[0],dz=q1[1]-p0[1],m=Math.hypot(dx,dz);return{x:lerp(p[0],q[0],t)+dz/m*off,z:lerp(p[1],q[1],t)-dx/m*off,dir:Math.atan2(dx,dz)}}
function sNear(R,x,z){let b=1e9,s=0;R.P.forEach((q,i)=>{const d=(q[0]-x)**2+(q[1]-z)**2;if(d<b){b=d;s=R.L[i]}});return s}
function townGround(x,z){const q=streetAt(x,z);return q.e<0?townT(x,z)+.17:q.w<0?townT(x,z)+.32:dirtT(x,z)}
// ---- boxes that may stand at any angle
function boxPush(b,x,z,r){let lx,lz,hx,hz;const o=b.o;if(o){const dx=x-o[0],dz=z-o[1];lx=dx*o[2]+dz*o[3];lz=dx*o[4]+dz*o[5];hx=o[6];hz=o[7]}else{lx=x-(b.x0+b.x1)/2;lz=z-(b.z0+b.z1)/2;hx=(b.x1-b.x0)/2;hz=(b.z1-b.z0)/2}
 const ex=lx-clamp(lx,-hx,hx),ez=lz-clamp(lz,-hz,hz),d2=ex*ex+ez*ez;if(d2>=r*r)return null;let nx,nz,pen;if(d2>1e-8){const d=Math.sqrt(d2);nx=ex/d;nz=ez/d;pen=r-d}else{const ax=hx-Math.abs(lx),az=hz-Math.abs(lz);if(ax<az){nx=lx<0?-1:1;nz=0;pen=ax+r}else{nx=0;nz=lz<0?-1:1;pen=az+r}}
 return o?[nx*o[2]+nz*o[4],nx*o[3]+nz*o[5],pen]:[nx,nz,pen]}
// world outline of a local rectangle under a matrix: axis aligned bounds, plus the turned box when it is at an angle
function boxOf(M,x0,z0,x1,z1){const P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(q=>M4.pt(M,[q[0],0,q[1]])),X=P.map(p=>p[0]),Z=P.map(p=>p[2]),b={x0:Math.min(...X),z0:Math.min(...Z),x1:Math.max(...X),z1:Math.max(...Z)},s=Math.hypot(M[0],M[2]);if(Math.abs(M[0]*M[2])/(s*s)>1e-4){const c=M4.pt(M,[(x0+x1)/2,0,(z0+z1)/2]);b.o=[c[0],c[2],M[0]/s,M[2]/s,M[8]/s,M[10]/s,Math.abs(x1-x0)/2*s,Math.abs(z1-z0)/2*s]}return b}
// ---- plots: keep buildings off the streets and off each other
const PLOTS=[];
const satHit=(a,b)=>{const A=[[a.ux,a.uz],[a.vx,a.vz],[b.ux,b.uz],[b.vx,b.vz]];for(const[n,m]of A){const d=Math.abs((a.x-b.x)*n+(a.z-b.z)*m),r=q=>q.hx*Math.abs(q.ux*n+q.uz*m)+q.hz*Math.abs(q.vx*n+q.vz*m);if(d>r(a)+r(b)-.02)return false}return true};
// front centre fx,fz, facing angle a, width W, reaching from z1 in front to z0 behind
function plot(fx,fz,a,W,z0,z1){const s=Math.sin(a),c=Math.cos(a),m=(z0+z1)/2;return{x:fx+s*m,z:fz+c*m,ux:c,uz:-s,vx:s,vz:c,hx:W/2,hz:(z1-z0)/2,a}}
function plotFree(p,gap=0){const X=Math.abs(p.ux)*p.hx+Math.abs(p.vx)*p.hz,Z=Math.abs(p.uz)*p.hx+Math.abs(p.vz)*p.hz;if(Math.abs(p.x)+X>316||p.z-Z<-177||p.z+Z>297)return false;const nx=Math.ceil(p.hx/1.5),nz=Math.ceil(p.hz/1.5);for(let i=-nx;i<=nx;i++)for(let j=-nz;j<=nz;j++){const u=i/nx*p.hx,v=j/nz*p.hz;if(streetAt(p.x+p.ux*u+p.vx*v,p.z+p.uz*u+p.vz*v).ew<gap)return false}
 for(const m of[[-296,0],[296,0],[0,294],[0,-177]])if(Math.hypot(p.x-m[0],p.z-m[1])<Math.max(X,Z)+7)return false;for(const q of PLOTS)if(Math.hypot(q.x-p.x,q.z-p.z)<q.hx+q.hz+p.hx+p.hz&&satHit(p,q))return false;return true}

function drawStreets(B,r,col){const G=(x,z)=>townT(x,z),off=R=>R.wk?[-R.hw-.02,-R.hw*.5,0,R.hw*.5,R.hw+.02]:[-R.hw-.5,-R.hw,-R.hw*.5,0,R.hw*.5,R.hw,R.hw+.5];
 const tar=(p)=>{const f=.80+.22*noise(p[0]*.07,p[2]*.07,0,601)+.08*noise(p[0]*.5,p[2]*.5,0,602);return[f,f*.985,f*.965]};
 B.group='Roads';for(const R of STREETS){const n=R.P.length,O=off(R),row=i=>{const q=along(R,R.L[i]),s=Math.sin(q.dir),c=Math.cos(q.dir);return O.map(o=>{const x=q.x+c*o,z=q.z-s*o;return[x,G(x,z)+(Math.abs(o)>R.hw+.1?-.02:.17),z]})};
  B.mat(T.ASPHALT,[1,1,1],7,.2);let a=row(0);for(let i=1;i<n;i++){const b=row(i);for(let k=0;k<O.length-1;k++){const q=[a[k],b[k],b[k+1],a[k+1]],m=V.cross(V.sub(q[2],q[0]),V.sub(q[3],q[1]));if(m[1]<0)q.reverse();B.quad(...q,false,q.map(tar))}a=b}
  // round off the open ends
  for(const e of[0,n-1]){const p=R.P[e];const t=G(p[0],p[1]);for(let k=0;k<10;k++){const u=k*.6283,v=(k+1)*.6283,o=(w,h)=>{const x=p[0]+Math.cos(w)*h,z=p[1]+Math.sin(w)*h;return[x,G(x,z)+.169,z]};const q=[[p[0],t+.169,p[1]],o(v,R.hw),o(u,R.hw),o(u,R.hw)];B.quad(...q,false,q.map(tar),[0,1,0])}}
  // footpaths and painted kerbs, broken wherever another street comes in
  if(R.wk)for(const s of[-1,1]){const h=R.hw,w=R.wk,N=Math.round(R.len/2),at=(k,o)=>{const q=along(R,k/N*R.len,s*o);return[q.x,G(q.x,q.z),q.z]};for(let k=0;k<N;k++){const m=along(R,(k+.5)/N*R.len,s*(h+w*.5)),c=along(R,(k+.5)/N*R.len,s*(h+.1));if(streetAt(m.x,m.z,R).e<.55||streetAt(c.x,c.z,R).e<.3)continue;const y=(p,d)=>[p[0],p[1]+d,p[2]],A=at(k,h),D=at(k+1,h),E=at(k+1,h+w),F=at(k,h+w),q=[y(A,.32),y(D,.32),y(E,.32),y(F,.32)];const nn=V.cross(V.sub(q[2],q[0]),V.sub(q[3],q[1]));if(nn[1]<0)q.reverse();B.mat(T.PAVER,[.80,.77,.73],3,.12);B.quad(...q);const o=V.norm([E[0]-D[0],0,E[2]-D[2]]);B.quad(y(F,-.1),y(E,-.1),y(E,.32),y(F,.32),false,null,o);
     for(const[K,P0,P1]of[[A,A,at(k+.5,h)],[D,at(k+.5,h),D]]){B.mat(T.PLASTER,(K===A)?[.80,.64,.12]:[.13,.13,.13],2,.2);const i0=V.add(P0,V.mul(o,.2)),i1=V.add(P1,V.mul(o,.2));B.quad(y(P0,.1),y(P1,.1),y(P1,.345),y(P0,.345),false,null,V.mul(o,-1));B.quad(y(P0,.345),y(P1,.345),y(i1,.345),y(i0,.345),false,null,[0,1,0])}
     for(const[p,j]of[[k,-1],[k+1,1]]){const u=along(R,(k+.5+j)/N*R.len,s*(h+w*.5)),A2=at(p,h),B2=at(p,h+w),d=V.norm([Math.sin(u.dir)*j,0,Math.cos(u.dir)*j]);B.mat(T.PAVER,[.7,.67,.62],3,.1);B.quad(y(A2,.1),y(B2,.1),y(B2,.32),y(A2,.32),false,null,d)}}}
  // centre line
  if(R.hw>4){B.mat(T.PLASTER,[.74,.73,.69],3,.2);for(let s=6;s<R.len-6;s+=8){const a=along(R,s),b=along(R,s+3);if(streetAt(a.x,a.z,R).e<2||streetAt(b.x,b.z,R).e<2)continue;const c=Math.cos(a.dir)*.07,d=-Math.sin(a.dir)*.07,ya=G(a.x,a.z)+.182,yb=G(b.x,b.z)+.182;B.quad([a.x-c,ya,a.z-d],[b.x-c,yb,b.z-d],[b.x+c,yb,b.z+d],[a.x+c,ya,a.z+d],false,null,[0,1,0])}}}
 // chowks: open tarmac with a footpath round the rim
 for(const k in CHOWK){const C=CHOWK[k],pt=(a,q,h)=>{const x=C.x+Math.cos(a)*q,z=C.z+Math.sin(a)*q;return[x,G(x,z)+h,z]},n=56;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,m=(a+b)/2;B.mat(T.ASPHALT,[1,1,1],7,.2);for(let j=0;j<3;j++){const q=[pt(a,C.r*j/3,.174),pt(b,C.r*j/3,.174),pt(b,C.r*(j+1)/3,.174),pt(a,C.r*(j+1)/3,.174)];B.quad(...q,false,q.map(tar),[0,1,0])}
   const x=C.x+Math.cos(m)*(C.r+1.2),z=C.z+Math.sin(m)*(C.r+1.2),c=TG.get(TK(Math.floor(x/TC),Math.floor(z/TC)))||[];let e=9;for(const s of c){const t=clamp(((x-s[0])*s[2]+(z-s[1])*s[3])/s[6],0,1);e=Math.min(e,Math.hypot(x-s[0]-s[2]*t,z-s[1]-s[3]*t)-s[4].hw)}if(e<.4)continue;B.mat(T.PAVER,[.80,.77,.73],3,.12);B.quad(pt(a,C.r,.32),pt(b,C.r,.32),pt(b,C.r+2.4,.32),pt(a,C.r+2.4,.32),false,null,[0,1,0]);B.quad(pt(a,C.r+2.4,-.1),pt(b,C.r+2.4,-.1),pt(b,C.r+2.4,.32),pt(a,C.r+2.4,.32),false,null,[Math.cos(m),0,Math.sin(m)]);B.mat(T.PLASTER,i%2?[.80,.64,.12]:[.13,.13,.13],2,.2);B.quad(pt(a,C.r,.1),pt(b,C.r,.1),pt(b,C.r,.345),pt(a,C.r,.345),false,null,[-Math.cos(m),0,-Math.sin(m)]);B.quad(pt(a,C.r,.345),pt(b,C.r,.345),pt(b,C.r+.2,.345),pt(a,C.r+.2,.345),false,null,[0,1,0])}}}
// ---- closed driving circuits for the traffic, in the left lane
const CIRC=[];
function layCircuits(){const J=(R,px)=>sNear(R,...mp(...px)),seg=(id,a,b)=>{const R=street(id),s0=J(R,a),s1=J(R,b),n=Math.max(2,Math.ceil(Math.abs(s1-s0)/2)),o=[];for(let i=0;i<=n;i++){const q=along(R,lerp(s0,s1,i/n));o.push([q.x,q.z,R.hw>5?1.9:R.hw>4?1.75:1.45])}return o};
 const make=(C,rev)=>{let P=C.flat();if(rev)P=P.slice().reverse();const n0=P.length;P=P.filter((p,i)=>{const q=P[(i+n0-1)%n0];return Math.hypot(p[0]-q[0],p[1]-q[1])>.6});for(let it=0;it<10;it++){const c=P;P=c.map((p,i)=>{const a=c[(i+c.length-1)%c.length],b=c[(i+1)%c.length];return[(a[0]+p[0]*2+b[0])/4,(a[1]+p[1]*2+b[1])/4,(a[2]+p[2]*2+b[2])/4]})}
  let Q=P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[p[0]+dz/l*p[2],p[1]-dx/l*p[2]]});for(let it=0;it<8;it++){for(const k in CHOWK){const c=CHOWK[k],q=c.isl+3.9;if(!c.isl)continue;Q=Q.map(p=>{const dx=p[0]-c.x,dz=p[1]-c.z,d=Math.hypot(dx,dz);return d<q&&d>.01?[c.x+dx/d*q,c.z+dz/d*q]:p})}const c=Q;Q=c.map((p,i)=>{const a=c[(i+c.length-1)%c.length],b=c[(i+1)%c.length];return[(a[0]+p[0]*2+b[0])/4,(a[1]+p[1]*2+b[1])/4]})}
  const L=[0];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];L.push(L[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}CIRC.push({P:Q,L,len:L[Q.length]})};
 const A=[seg('nb',[322,226],[950,524]),seg('hs',[935,550],[884,850]),seg('ob',[886,850],[322,226])],B2=[seg('nb',[796,412],[1132,632]),seg('ml',[1132,632],[796,412])],C=[seg('nb',[99,160],[322,226]),seg('ob',[322,226],[270,588]),seg('x3',[270,588],[92,170])];for(const c of[A,B2,C]){make(c,false);make(c,true)}}
function onCirc(C,s){s=((s%C.len)+C.len)%C.len;let a=0,b=C.P.length;while(b-a>1){const m=(a+b)>>1;C.L[m]<=s?a=m:b=m}const n=C.P.length,p=C.P[a],q=C.P[(a+1)%n],t=(s-C.L[a])/((C.L[a+1]-C.L[a])||1);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]}
