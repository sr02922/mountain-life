// world.js : generates the bazaar, the fort hill and the mountains. Units are metres, +x east, +z south, +y up.
'use strict';
const TOWN={road:6,walk:8.5,sRoad:4,sWalk:5.5,xEnd:300,zN:-180,zS:300};
// invented shop names: [Urdu, English, kind, background, ink]
const SHOPS=[
 ['شگر ڈرائی فروٹ','Shigar Dry Fruits','dry','#0f6b3c','#fff'],['بلتورو ٹریکنگ سٹور','Baltoro Trek Store','trek','#1c3f94','#ffd23c'],['سکردو جنرل سٹور','Skardu General Store','general','#c21f2a','#fff'],
 ['دیوسائی چائے خانہ','Deosai Tea House','tea','#f2c21a','#7a1010'],['خپلو شال ہاؤس','Khaplu Shawl House','cloth','#6b1d52','#ffe9b8'],['انڈس موبائل سنٹر','Indus Mobile Centre','mobile','#0b7fc2','#fff'],
 ['نگینہ جیمز','Nageena Gems','gems','#17181c','#e9c46a'],['ستپارہ بک ڈپو','Satpara Book Depot','books','#f3efe3','#17408b'],['بلتی قالین و دستکاری','Balti Rugs & Handicraft','rugs','#7a2416','#ffe3a8'],
 ['کچورا فش کارنر','Kachura Trout Corner','tea','#0c5f73','#fff'],['ماشابروم جیپ ٹورز','Masherbrum Jeep Tours','office','#ea7a1b','#1b1b1b'],['وادی میڈیکل سٹور','Wadi Medical Store','medical','#fff','#c21f2a'],
 ['خوبانی بیکری','Khubani Bakery','general','#fbe7c0','#8a3a12'],['تازہ نان تندور','Taza Naan Tandoor','tea','#8f1d1d','#ffe08a'],['پہاڑی ہارڈویئر','Pahari Hardware','hardware','#234b2f','#fff'],
 ['گلیشیئر کولڈ ڈرنکس','Glacier Cold Drinks','general','#1769c7','#fff'],['نیو فیشن ٹیلرز','New Fashion Tailors','cloth','#123b3a','#f5d9a0'],['سبزی و فروٹ شاپ','Fresh Fruit & Vegetable','fruit','#2f8a2b','#fff36b'],
 ['سلاجیت و شہد','Shilajit & Honey','dry','#3a2412','#ffc94d'],['کے ٹو ٹریک گیئر','Karakoram Gear & Rentals','trek','#e0281f','#fff'],['ہمالیہ کراکری','Himalaya Crockery','hardware','#ece7da','#8b1a4a'],
 ['بلتستان جوتے','Baltistan Shoes','cloth','#22252b','#ff9b2f'],['حسینی چوک','Hussaini Chowk','sign','#0d5b36','#fff'],['سکردو میں خوش آمدید','Welcome to Skardu','sign','#0d5b36','#fff'],
 ['نیا بازار','New Bazaar','sign','#123f7a','#fff'],['قلعہ کھرپوچو','Kharpocho Fort','sign','#6b3a16','#fff'],['پرانا بازار','Old Bazaar','sign','#123f7a','#fff'],['ہوٹل و ریسٹورنٹ','Hotel & Restaurant','hotel','#a51c30','#ffe9b8'],
 ['ٹھنڈی لسی','Cold Lassi','small','#fff','#1769c7'],['خوبانی','Fresh Apricots','small','#f29a2e','#4a1c05'],['چائے','Chai','small','#8f1d1d','#ffe08a'],['ایزی لوڈ','Mobile Load','small','#1f9d55','#fff'],
 ['ستپارہ جھیل','Satpara Lake','sign','#0c5f73','#fff'],['پہاڑی راستہ','Mountain Road','sign','#6b3a16','#fff'],['خطرناک موڑ','Sharp Bend','sign','#f2c21a','#1b1b1b'],
 ['یادگار چوک','Yadgar Chowk','sign','#0d5b36','#fff'],['بینک','Bank','mark','#4b1d66','#fff'],['شاپنگ مال','Shopping Mall','mark','#1c3f94','#fff'],['ریسٹورنٹ','Restaurant','mark','#c1531a','#fff'],['الیکٹرانکس','Electronics','mark','#0b7fc2','#fff'],
 ['جڑی بوٹیاں','Herb Shop','dry','#2c5e2a','#ffe9b8'],['موٹر سائیکل کرایہ پر','Bike Rental','mark','#6a35a8','#fff'],['جماعت خانہ','Jamat Khana','sign','#1f6b52','#fff'],['شاہی دسترخوان','Family Restaurant','mark','#a51c30','#ffe9b8'],['ناگل سپورٹس روڈ','Na Gull Sports Road','sign','#123f7a','#fff']];
function drawSigns(){const c=document.createElement('canvas');c.width=2048;c.height=4096;const x=c.getContext('2d');x.fillStyle='#888';x.fillRect(0,0,2048,4096);
 SHOPS.forEach((s,i)=>{const X=i%4*512,Y=(i>>2)*256,W=512,H=256;x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle=s[3];x.fillRect(X,Y,W,H);const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(0,0,0,.2)');x.fillStyle=g;x.fillRect(X,Y,W,H);x.strokeStyle=s[4];x.lineWidth=6;x.strokeRect(X+12,Y+12,W-24,H-24);
  x.fillStyle=s[4];x.textAlign='center';x.textBaseline='middle';x.direction='rtl';let z=62;const F=n=>`700 ${n}px "Noto Nastaliq Urdu","Noto Naskh Arabic","DejaVu Sans",sans-serif`;x.font=F(z);const w=x.measureText(s[0]).width;if(w>440){z*=440/w;x.font=F(z)}x.fillText(s[0],X+W/2,Y+94);
  x.direction='ltr';z=46;const E=n=>`700 ${n}px "Oswald","DejaVu Sans Condensed","Arial Narrow",sans-serif`;x.font=E(z);const e=x.measureText(s[1]).width;if(e>440){z*=440/e;x.font=E(z)}x.fillText(s[1],X+W/2,Y+207);x.restore()});return c}
const signUV=i=>[(i%4*512+4)/2048,((i>>2)*256+4)/4096,(i%4*512+508)/2048,((i>>2)*256+252)/4096];
const signId=k=>SHOPS.findIndex(s=>s[1]===k);

// ---------- terrain ----------
const HILL={x:25,z:-318};
const TRAIL=[]; // centre line of the fort road, filled in when the roads are laid out
function trailAt(x,z){let b=1e9,y=0;for(let i=0;i<TRAIL.length-1;i++){const p=TRAIL[i],q=TRAIL[i+1],dx=q[0]-p[0],dz=q[2]-p[2],t=clamp(((x-p[0])*dx+(z-p[2])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-p[0]-dx*t,z-p[2]-dz*t);if(d<b){b=d;y=lerp(p[1],q[1],t)}}return[b,y]}
// solid level top under the whole fort, a few metres wider than the walls on every side
const TOP={x0:-32,x1:80,z0:-365,z1:-286,y:77.5},topD=(x,z)=>Math.hypot(Math.max(TOP.x0-x,0,x-TOP.x1),Math.max(TOP.z0-z,0,z-TOP.z1));
function rawH(x,z){const dx=(x-HILL.x)/1.32,dz=z-HILL.z,a=Math.atan2(dz,dx),d=Math.hypot(dx,dz)/(104+16*Math.sin(a*3+1)*smooth(-.2,.6,-Math.cos(a-1.57))),b=clamp(1.32*(1-d),0,1);let h=78*b*b*(3-2*b);
 const m=smooth(0,.25,b)*smooth(1,.72,b);h+=m*(fbm(x*.045,z*.045,4,0,5)-.5)*30+m*(1-Math.abs(2*noise(x*.09,z*.06,0,8)-1)-.5)*7;h=Math.max(h,0)+.1;
 const fq=topD(x,z);if(z<-176){const[t,y]=trailAt(x,z);
  // between two passes of the road the slope runs evenly from the lower one to the upper one
  let W=.0009,H=h*W;for(const q of TRAIL){const D=Math.hypot(q[0]-x,q[2]-z);if(D<46){const w=1/Math.max(D-4,.8)**3*(1-smooth(34,46,D));W+=w;H+=w*(q[1]-.34)}}if(fq<40){const w=14/Math.max(fq,.6)**3*(1-smooth(26,40,fq));W+=w;H+=w*TOP.y}
  h=H/W;{const e=smooth(6.5,17,t)*smooth(.5,11,fq)*smooth(1,12,h);h+=e*((1-Math.abs(2*fbm(x*.052,z*.052,3,0,9)-1)-.62)*17+(noise(x*.17,z*.17,0,10)-.5)*4)}h=clamp(h,.1,TOP.y-.15*Math.min(fq,8));
  h=lerp(y-.34,h,smooth(5,8.5,t));h=lerp(TOP.y,h,Math.max(smooth(0,3,fq),1-smooth(3.6,7,t)))}return h}
const HG={x0:-150,z0:-470,s:2,nx:176,nz:146};HG.h=new Float32Array(HG.nx*HG.nz);
function buildHeights(){for(let j=0;j<HG.nz;j++)for(let i=0;i<HG.nx;i++){const x=HG.x0+i*HG.s,z=HG.z0+j*HG.s;const e=Math.min(1,Math.min(i,HG.nx-1-i,j,HG.nz-1-j)/4);HG.h[j*HG.nx+i]=lerp(.1,rawH(x,z),e)}
 const N=HG.nx,keep=new Float32Array(HG.h.length);for(let j=1;j<HG.nz-1;j++)for(let i=1;i<N-1;i++){const x=HG.x0+i*2,z=HG.z0+j*2,t=trailAt(x,z)[0],fq=topD(x,z);keep[j*N+i]=smooth(5.4,8.5,t)*smooth(0,2.5,fq)}
 for(let it=0;it<3;it++){const c=HG.h.slice();for(let j=1;j<HG.nz-1;j++)for(let i=1;i<N-1;i++){const o=j*N+i,k=keep[o];if(k)HG.h[o]=lerp(c[o],(c[o-1]+c[o+1]+c[o-N]+c[o+N])*.18+(c[o-N-1]+c[o-N+1]+c[o+N-1]+c[o+N+1])*.07,k*.8)}}}
const world={cols:[],plats:[],lamps:[],shopSpots:[],parked:[]};
// a floor marked 'over' has open space or solid wall below it, so it only counts for someone already up at its level (pass y)
function floorH(x,z,y,h){const c=platGrid.get((Math.floor(x)>>3)+','+(Math.floor(z)>>3));if(c)for(const p of c){if(p.h<=h||p.over&&(y===undefined||y<p.h-.9)||x<=p.x0||x>=p.x1||z<=p.z0||z>=p.z1)continue;if(p.o){const o=p.o,dx=x-o[0],dz=z-o[1];if(Math.abs(dx*o[2]+dz*o[3])>o[6]||Math.abs(dx*o[4]+dz*o[5])>o[7])continue}h=p.h}return h}
function groundH(x,z,y){
 if(Math.abs(x)>320||z>300)return outerH(x,z);
 if(z<TOWN.zN){if(x<HG.x0||z<HG.z0||x>=HG.x0+(HG.nx-1)*HG.s||z>=HG.z0+(HG.nz-1)*HG.s)return .1;let h=triH(HG,x,z);const r=roadAt(x,z);if(r&&r[0]<r[3].w+1.4)h=Math.max(h,r[1]+ribbon(r[0],r[3].w));return z<-285?floorH(x,z,y,h):h}
 let h=townGround(x,z);
 // the first metres of the mountain roads lie inside the town square, so stand on the gravel that is drawn there
 if(Math.abs(x)>292||z>288||z<-174){const r=roadAt(x,z);if(r&&r[0]<r[3].w)h=Math.max(h,r[1]+ribbon(r[0],r[3].w))}
 return floorH(x,z,y,h)}
const platGrid=new Map(),colGrid=new Map();
function gridAdd(G,o,x0,z0,x1,z1){for(let i=Math.floor(x0)>>3;i<=Math.floor(x1)>>3;i++)for(let j=Math.floor(z0)>>3;j<=Math.floor(z1)>>3;j++){const k=i+','+j;if(!G.has(k))G.set(k,[]);G.get(k).push(o)}}

function buildWorld(){
 const B=new Builder(48),R=rng(2025),r=(a=1,b)=>b===undefined?R()*a:a+R()*(b-a),pick=a=>a[R()*a.length|0],C=(h)=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
 layStreets();layTown();buildRoads();layGround();buildHeights();buildOuter();layCircuits();
  const col=(x0,z0,x1,z1,y0=0,y1=4,cam=true)=>{const base=B.M[13],c=Object.assign(boxOf(B.M,x0,z0,x1,z1),{y0:base+y0,y1:base+y1,cam});world.cols.push(c);gridAdd(colGrid,c,c.x0-1,c.z0-1,c.x1+1,c.z1+1)};
 const plat=(x0,z0,x1,z1,h,over)=>{const p=Object.assign(boxOf(B.M,x0,z0,x1,z1),{h:B.M[13]+h*B.M[5],over});world.plats.push(p);gridAdd(platGrid,p,p.x0,p.z0,p.x1,p.z1)};
 const sign=(i,x0,y0,x1,y1,z,em=.12)=>{B.mat(T.SIGN,[1,1,1],1,.35,em);B.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],signUV(i))};
 const PLAS=['#d8cdb8','#c9bfae','#b9b3a6','#e2d9c4','#a9b7b9','#c7a98a','#b7c2a8','#d3b7a0','#9fb3bf','#c4b49a','#d9d6cc','#b08f78'].map(C),GREY=C('#a29d94');

 // ===== streets and ground =====
 drawStreets(B,r,col);
 B.group='Ground';const gnd=(x0,z0,x1,z1,s=10,y=.1)=>{const nx=Math.ceil((x1-x0)/s),nz=Math.ceil((z1-z0)/s),c=(x,z)=>{const y=noise(x*.03,z*.03,0,78);return V.lerp([.72,.66,.57],V.lerp([.36,.44,.2],[.62,.57,.3],y),smooth(.4,.55,fbm(x*.02,z*.02,3,0,77)))};for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=lerp(x0,x1,i/nx),b=lerp(x0,x1,(i+1)/nx),e=lerp(z0,z1,j/nz),d=lerp(z0,z1,(j+1)/nz);B.quad([a,y,d],[b,y,d],[b,y,e],[a,y,e],false,[c(a,d),c(b,d),c(b,e),c(a,e)])}};
 B.mat(T.DIRT,[1,1,1],5,.05);{const S=TH.s,E=[],C=[];for(let j=0;j<TH.nz;j++)for(let i=0;i<TH.nx;i++){const x=TH.x0+i*S,z=TH.z0+j*S,q=streetAt(x,z),n=fbm(x*.02,z*.02,3,0,77),y=noise(x*.03,z*.03,0,78),pk=parkAt(x,z),f=Math.max(smooth(.38,.54,n)*smooth(1.5,8,q.ew),pk);E.push(q.ew);C.push(V.lerp(V.lerp([.72,.66,.57],V.lerp([.36,.44,.2],[.62,.57,.3],y),f),[.34,.50,.17],pk*.8))}
  const P=(i,j)=>[TH.x0+i*S,TH.g[j*TH.nx+i],TH.z0+j*S];for(let j=0;j<TH.nz-1;j++)for(let i=0;i<TH.nx-1;i++){const o=j*TH.nx+i,k=[o+TH.nx,o+TH.nx+1,o+1,o];if(k.every(q=>E[q]<-1)&&streetAt(TH.x0+(i+.5)*S,TH.z0+(j+.5)*S).ew<-1)continue;B.quad(P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j),false,k.map(q=>C[q]))}}
 gnd(-320,-470,HG.x0,TOWN.zN,20);gnd(HG.x0+(HG.nx-1)*2,-470,320,TOWN.zN,20);
 B.group='Hill';for(let j=0;j<HG.nz-1;j++)for(let i=0;i<HG.nx-1;i++){const P=(i,j)=>[HG.x0+i*2,HG.h[j*HG.nx+i],HG.z0+j*2],a=P(i,j+1),b=P(i+1,j+1),c=P(i+1,j),d=P(i,j);const n=V.norm(V.cross(V.sub(c,a),V.sub(d,b))),mx=a[0]+1,mz=a[2]-1,t=mz<-176?trailAt(mx,mz)[0]:99;
   const flat=a[1]<.6&&c[1]<.6&&d[1]<.6&&b[1]<.6;B.mat(flat?T.DIRT:T.ROCK,[1,1,1],flat?5:9,.05);const HGh=(x,z)=>triH(HG,clamp(x,HG.x0,HG.x0+(HG.nx-1.01)*2),clamp(z,HG.z0,HG.z0+(HG.nz-1.01)*2)),vc=p=>{const k=.8+.35*fbm(p[0]*.05,p[2]*.05,3,0,33),u=Math.max(smooth(7,1.5,p[1]),smooth(9,5,p[2]<-176?trailAt(p[0],p[2])[0]:99)*.8,smooth(2.5,.5,topD(p[0],p[2]))*.7);const nn=V.norm([HGh(p[0]-2,p[2])-HGh(p[0]+2,p[2]),4,HGh(p[0],p[2]-2)-HGh(p[0],p[2]+2)]),st=smooth(.86,.55,nn[1])*(1-u),q=.75+.5*fbm(p[0]*.13,p[1]*.2+p[2]*.13,3,0,34);return V.lerp(V.lerp([.78*k,.68*k,.57*k],[.56*q,.48*q,.41*q],st),[.76,.68,.55],u)};
   // smooth normals from the height grid
   const N=(i,j)=>{const h=(a,b)=>HG.h[clamp(b,0,HG.nz-1)*HG.nx+clamp(a,0,HG.nx-1)];return V.norm([h(i-1,j)-h(i+1,j),4,h(i,j-1)-h(i,j+1)])};const g=B.geo(a),o=g.p.length/3,s=1/B.scale;for(const[p,q]of[[a,N(i,j+1)],[b,N(i+1,j+1)],[c,N(i+1,j)],[d,N(i,j)]])B.vert(g,p,q,p[0]*s,p[2]*s+p[1]*s*.8,vc(p));g.i.push(o,o+1,o+2,o,o+2,o+3)}
 // ===== mountains and valley floor =====
 B.group='Mountains';B.fixed='Mountains';{const NA=400,rr=[];let q=300;while(q<6200){rr.push(q);q*=1.047}
  const inside=(x,z)=>Math.abs(x)<700&&z>-425&&z<700,mh=(x,z)=>inside(x,z)&&(Math.abs(x)>330||z>310)?-9:mtnH(x,z);  const P=rr.map(d=>{const a=[];for(let k=0;k<NA;k++){const t=k/NA*Math.PI*2,x=Math.cos(t)*d,z=Math.sin(t)*d;let y=mh(x,z);const river=smooth(150,90,Math.abs(z+720+90*Math.sin(x*.0022)))*(d<2600?1:0);y=lerp(y,-6,river);a.push([x,y,z])}return a});
  B.mat(T.ROCK,[1,1,1],60,.05,0,7);
  // near rings are dirt floor, further out the shader paints rock and snow
  const cut=rr.findIndex(d=>d>1250);B.mat(T.DIRT,[.74,.66,.52],14,.05);B.loft(P.slice(0,cut+1).reverse(),{col:p=>{const g=smooth(.45,.6,fbm(p[0]*.006,p[2]*.006,3,0,88))*(p[2]>-560?1:.15);return V.lerp([.74,.69,.6],[.42,.48,.27],g)}});
  B.mat(T.ROCK,[1,1,1],60,.05,0,7);B.loft(P.slice(cut).reverse());
  // Indus
  B.mat(T.PLAIN,[.34,.46,.47],30,.93);for(let x=-2500;x<2500;x+=100){const zc=x=>-720-90*Math.sin(x*.0022);B.quad([x,-2.6,zc(x)+72],[x+100,-2.6,zc(x+100)+72],[x+100,-2.6,zc(x+100)-72],[x,-2.6,zc(x)-72])}
 }B.fixed=null;

 buildMountains(B,r);
 // ===== goods =====
 const crate=(x,y,z,w,d,h,c)=>{B.mat(T.WOOD,[.85,.68,.45],.9);B.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,'tnsew')};
 const heap=(x,y,z,w,d,c,n)=>{B.mat(T.PLAIN,c,1,.35);for(let i=0;i<n;i++){const u=r(-.42,.42),v=r(-.42,.42),s=r(.045,.06);const q=c.map(k=>k*r(.8,1.12));B.color=q;B.ball(x+u*w,y+r(.02,.07),z+v*d,s,s,s,7,4)}};
 const FR=['#ef8f1f','#d8301f','#e9c322','#5f9a2f','#7b2d5b','#f2b33d','#c7452c'].map(C),NUT=['#b9793f','#e08b2c','#6b3d1e','#d6b98a','#8f4a2a','#3f2a22','#c9a24b'].map(C),BR=['#d3322b','#1d57b8','#f0a51e','#1f8f5a','#6e2a86','#e0581c','#222831'].map(C);
 const sack=(x,y,z,c,s=1)=>{B.mat(T.PLASTER,[.86,.79,.63],.5);const R0=.23*s,h=.42*s;B.loft([B.ring(x,y,z,R0*.85,R0*.85,9),B.ring(x,y+h*.4,z,R0*1.08,R0*1.08,9),B.ring(x,y+h*.85,z,R0*.98,R0*.98,9),B.ring(x,y+h,z,R0*1.06,R0*1.06,9),B.ring(x,y+h*.95,z,R0*.8,R0*.8,9)]);B.mat(T.JARS,c,.35,.2);B.mat(T.DIRT,c,.6,.25);B.loft([B.ring(x,y+h*.92,z,R0*.92,R0*.92,9),B.ring(x,y+h*1.12,z,R0*.5,R0*.5,9),B.ring(x,y+h*1.22,z,.01,.01,9)])};
 const pack=(x,y,z,c)=>{B.mat(T.PLAIN,c,1,.15);B.ball(x,y,z,.17,.3,.13,8,6);B.ball(x,y-.08,z+.1,.12,.15,.07,7,4);B.mat(T.PLAIN,[.08,.08,.09],1,.1);B.box(x-.015,y+.26,z-.02,x+.015,y+.5,z+.02);B.box(x-.12,y+.08,z+.1,x+.12,y+.11,z+.135)};
 const hang=(x,y,z,w,h,c,l=T.PLAIN,fit)=>{B.mat(l,c,1,.08);const n=5,R0=[];for(let i=0;i<=1;i++){const a=[];for(let k=0;k<=n;k++)a.push([x-w/2+w*k/n,y-h*(1-i),z+(k%2?.03:-.02)*(i?.6:1.3)]);R0.push(a)}B.loft(R0,{closed:false,fit})};
 const chair=(x,y,z,a,c)=>B.at(x,y,z,a,()=>{B.mat(T.PLAIN,c,1,.4);for(const i of[-.2,.2])for(const j of[-.2,.2])B.box(i-.02,0,j-.02,i+.02,.44,j+.02,'nsew');B.box(-.23,.42,-.23,.23,.46,.23);B.box(-.23,.46,-.25,.23,.86,-.21)});
 const goods=(kind,w)=>{const y=.15;const L=w/2-.35;
  if(kind==='dry'){for(let x=-L;x<=L;x+=.52){sack(x,y,.32,pick(NUT));if(R()<.7)sack(x+.1,y,.8,pick(NUT),.85)}hang(-L+.1,2.7,.22,.18,.7,NUT[1]);hang(L-.1,2.7,.22,.18,.8,NUT[2])}
  else if(kind==='fruit'){for(let x=-L;x<=L;x+=.62)for(let q=0;q<2;q++){const h=.75-q*.32;crate(x,y,.25+q*.5,.58,.46,h);heap(x,y+h,.25+q*.5,.56,.44,pick(FR),16)}}
  else if(kind==='trek'){for(let x=-L;x<=L;x+=.46)pack(x,2.12+r(-.05,.1),.3,pick(BR));for(let i=0;i<3;i++){B.mat(T.PLAIN,pick(BR),1,.15);B.drum(-L+.35,y+.16+i*.27,.45,.13,.6,10)}B.mat(T.METAL,[.7,.72,.75],1,.6);for(let i=0;i<5;i++)B.tube([[L-.1-i*.07,y,.5],[L-.16-i*.07,y+1.2,.12]],.012,4);pack(L-.7,y+.32,.5,pick(BR))}
  else if(kind==='cloth'){for(let x=-L;x<=L;x+=.62)hang(x,2.62,.3,.5,r(1,1.5),pick([[.7,.14,.2],[.1,.32,.42],[.8,.6,.2],[.35,.12,.35],[.88,.84,.76],[.12,.35,.2]]))}
  else if(kind==='rugs'){hang(-L+.35,2.65,.25,.95,1.7,[1,1,1],T.CARPET,true);hang(L-.35,2.65,.25,.95,1.7,[.8,.9,1.1],T.CARPET,true);for(let i=0;i<4;i++){B.mat(T.CARPET,[1,r(.7,1),r(.6,1)],.6);B.drum(-L+.6+i*.05,y+.14+i*.0,.42+i*.27,.13,1,10)}}
  else if(kind==='general'){for(let x=-L;x<=L;x+=.5){const n=1+(R()*3|0);for(let i=0;i<n;i++){B.mat(T.PLAIN,pick(BR),1,.4);B.box(x-.2,y+i*.28,.18,x+.2,y+i*.28+.26,.55);B.mat(T.PLAIN,[.9,.88,.8],1,.3);B.box(x-.15,y+i*.28+.07,.55,x+.15,y+i*.28+.17,.556,'s')}}for(let i=0;i<5;i++){hang(-L+i*.17,2.65,.2,.13,.55,pick(BR))}}
  else if(kind==='hardware'){for(let x=-L;x<L;x+=.4){const c=pick(BR);B.mat(T.PLAIN,c,1,.45);B.cyl(x,y,.4,.12,.16,.3,10,false);B.cyl(x,y+.1,.4,.12,.165,.3,10,false)}for(let i=0;i<6;i++){B.mat(T.METAL,[.75,.77,.8],1,.75);B.ball(-L+i*.42,2.35,.25,.15,.12,.15,8,5)}}
  else if(kind==='tea'){B.mat(T.PLASTER,[.75,.7,.62],1.2);B.box(-L,y,.05,-L+1,y+.85,.62);B.mat(T.METAL,[.8,.8,.82],1,.85);B.cyl(-L+.3,y+.85,.33,.17,.13,.24,12);B.ball(-L+.72,y+.98,.33,.13,.13,.13,10,6);B.mat(T.PLAIN,[1,.42,.08],1,.1,.8);B.cyl(-L+.72,y+.82,.33,.07,.07,.04,8);chair(L-.2,y,.55,-1.2,BR[1]);chair(L-.9,y,.62,.8,BR[0]);B.mat(T.WOOD,[.7,.5,.3],1);B.box(L-.78,y+.5,.3,L-.35,y+.54,.72);B.box(L-.6,y,.48,L-.54,y+.5,.54)}
  else{B.mat(T.PLAIN,pick(BR),1,.4);B.box(L-.35,y,.1,L,y+1.5,.35);const s=28+(R()*4|0);B.at(-L+.35,y,.5,.3,()=>{sign(s,-.32,.25,.32,.75,.03);B.mat(T.WOOD,[.5,.35,.2],1);B.box(-.34,0,-.02,-.29,.8,.02);B.box(.29,0,-.02,.34,.8,.02);B.box(-.34,.22,0,.34,.78,.02)})}};
 // ===== buildings: local frame has the street in +z, front wall at z=0 =====
 const windowBay=(x0,x1,y0,y1,z,wall,trim,st)=>{const w=x1-x0,ww=Math.min(st.old?.8:1.5,w*.55),xa=(x0+x1)/2-ww/2,xb=xa+ww,ya=y0+(st.old?.8:.9),yb=y1-.55,d=.2;
   wall();B.quad([x0,y0,z],[x1,y0,z],[x1,ya,z],[x0,ya,z]);B.quad([x0,yb,z],[x1,yb,z],[x1,y1,z],[x0,y1,z]);B.quad([x0,ya,z],[xa,ya,z],[xa,yb,z],[x0,yb,z]);B.quad([xb,ya,z],[x1,ya,z],[x1,yb,z],[xb,yb,z]);
   B.quad([xa,ya,z],[xb,ya,z],[xb,ya,z-d],[xa,ya,z-d]);B.quad([xa,yb,z-d],[xb,yb,z-d],[xb,yb,z],[xa,yb,z]);B.quad([xa,ya,z],[xa,ya,z-d],[xa,yb,z-d],[xa,yb,z]);B.quad([xb,ya,z-d],[xb,ya,z],[xb,yb,z],[xb,yb,z-d]);
   const lit=R()<.35;B.mat(T.PLAIN,lit?[.55,.42,.24]:[.10,.13,.15],1,.93,lit?.35:0);B.quad([xa,ya,z-d],[xb,ya,z-d],[xb,yb,z-d],[xa,yb,z-d]);
   B.mat(T.WOOD,trim,1.2,.25);const t=.06;B.box(xa,ya,z-d,xa+t,yb,z-d+.07,'sew');B.box(xb-t,ya,z-d,xb,yb,z-d+.07,'sew');B.box(xa,ya,z-d,xb,ya+t,z-d+.07,'ts');B.box(xa,yb-t,z-d,xb,yb,z-d+.07,'sb');B.box((xa+xb)/2-.03,ya,z-d,(xa+xb)/2+.03,yb,z-d+.06,'sew');if(!st.old)B.box(xa,yb-.45,z-d,xb,yb-.4,z-d+.06,'stb');
   B.mat(T.PLASTER,[.8,.78,.73],2);B.box(xa-.1,ya-.08,z-.05,xb+.1,ya,z+.1,'tsewb');if(st.hood)B.box(xa-.15,yb+.1,z-.05,xb+.15,yb+.18,z+.42)};
 const building=(W,D,fl,o)=>{const st={old:o.old,hood:!o.old&&R()<.5},ov=o.old?.45:pick([0,0,.7,.9]),G=3.55,F=3,wc=o.old?[.92,.84,.72]:pick(PLAS),trim=o.old?[.5,.33,.2]:pick([[.35,.22,.14],[.2,.32,.4],[.85,.85,.82],[.2,.36,.26]]),bare=!o.old&&R()<.22;
  const wall=()=>o.old?B.mat(T.STONE,wc,1.7):bare?B.mat(T.BLOCK,[.92,.9,.86],2):B.mat(T.PLASTER,wc,3.2,.12);const side=()=>o.old?B.mat(T.STONE,wc,1.7):R()<.6?B.mat(T.BLOCK,[.95,.92,.87],2):B.mat(T.PLASTER,wc,3.2);
  const n=Math.max(1,Math.round(W/3.3)),bw=W/n,dp=3,top=G+fl*F;
  // ground floor
  B.mat(T.PLASTER,[.78,.75,.7],2);B.box(0,-.7,-dp,W,.3,.0,'ts');B.box(0,-.7,-D,W,0,0,'new');plat(0,-dp,W,.05,.3);
  for(let i=0;i<n;i++){const x0=i*bw,x1=x0+bw,cx=(x0+x1)/2;const id=o.shops?o.shops[i%o.shops.length]:nextShop();const kind=SHOPS[id][2],shut=!o.shops&&R()<.13;
   if(shut){B.mat(T.METAL,pick([[.72,.75,.76],[.35,.5,.62],[.45,.6,.48],[.66,.45,.36]]),1.6,.4);B.quad([x0+.15,.3,-.12],[x1-.15,.3,-.12],[x1-.15,2.75,-.12],[x0+.15,2.75,-.12]);col(x0,-.4,x1,-.1)}
   else{const L={dry:T.JARS,gems:T.JARS,medical:T.GOODS,cloth:T.CLOTH,rugs:T.CLOTH,trek:T.CLOTH}[kind]||T.GOODS;B.mat(L,[1,1,1],1,.2,.5);B.quad([x0+.12,.3,-dp+.02],[x1-.12,.3,-dp+.02],[x1-.12,2.9,-dp+.02],[x0+.12,2.9,-dp+.02],[0,0,1,1]);
    B.emis=.35;B.quad([x0+.14,.3,-.4],[x0+.14,.3,-dp],[x0+.14,2.9,-dp],[x0+.14,2.9,-.4],[0,0,.8,1]);B.quad([x1-.14,.3,-dp],[x1-.14,.3,-.4],[x1-.14,2.9,-.4],[x1-.14,2.9,-dp],[0,0,.8,1]);
    B.mat(T.PLASTER,[.7,.68,.62],3,.1,.25);B.quad([x0,2.9,-dp],[x1,2.9,-dp],[x1,2.9,0],[x0,2.9,0]);B.mat(T.PLAIN,[1,.97,.88],1,.2,1);B.box(cx-.55,2.82,-1.5,cx+.55,2.87,-1.42);
    // counter
    const g=kind==='gems'||kind==='mobile'||kind==='medical';B.mat(g?T.PLAIN:T.WOOD,g?[.5,.62,.66]:[.68,.48,.3],1.2,g?.9:.3,g?.25:.05);B.box(x0+.5,.3,-1.55,x1-.95,1.25,-1.05);B.mat(T.WOOD,[.45,.3,.18],1,.3);B.box(x0+.45,1.25,-1.6,x1-.9,1.3,-1);col(x0+.45,-1.6,x1-.9,-1,.3,1.3,false);
    B.at(cx,0,0,0,()=>goods(kind,bw));col(x0+.2,0,x1-.2,.62,0,1,false);const p=M4.pt(B.M,[x1-.6,0,-1.9]);world.shopSpots.push([p[0],p[2],Math.atan2(B.M[8],B.M[10])]);
    B.mat(T.METAL,[.66,.68,.7],1,.4);B.box(x0+.15,2.58,-.3,x1-.15,2.85,-.02,'sb');
    if(R()<.42){const c=pick([[.75,.15,.14],[.12,.35,.6],[.13,.45,.28],[.85,.6,.15]]),q=Math.round(bw/.4);for(let k=0;k<q;k++){B.mat(T.PLAIN,k%2?[.88,.86,.8]:c,1,.05);const a=x0+.1+(bw-.2)*k/q,b=x0+.1+(bw-.2)*(k+1)/q;B.quad([a,2.32,1.5],[b,2.32,1.5],[b,2.78,.02],[a,2.78,.02]);B.quad([a,2.14,1.5],[b,2.14,1.5],[b,2.32,1.5],[a,2.32,1.5])}B.mat(T.METAL,[.4,.4,.42],1,.4);for(const x of[x0+.12,x1-.12])B.tube([[x,2.3,1.48],[x,1.95,.02]],.015,4)}}
   // sign, hung clear of any overhang
   const zs=.16;B.mat(T.PLAIN,[.2,.2,.21],1,.3);B.box(x0+.08,2.88,-.02,x1-.08,3.52,zs,'tbew');sign(id,x0+.08,2.88,x1-.08,3.52,zs,.22);
   side();if(i){B.box(x0-.12,.3,-dp,x0+.12,2.9,0,'sew');col(x0-.12,-dp,x0+.12,0)}}
  o.old?B.mat(T.WOOD,[.6,.42,.28],1.2):B.mat(T.PLASTER,[.7,.68,.64],2.5);B.box(.005,.3,-dp,.12,G,.0,'sew');B.box(W-.12,.3,-dp,W-.005,G,.0,'sew');B.box(0,2.9,-.3,W,G,0,'sb');col(0,-dp,.14,0);col(W-.14,-dp,W,0);
  // shell
  side();B.quad([0,0,-D],[0,0,0],[0,top,0],[0,top,-D]);B.quad([W,0,0],[W,0,-D],[W,top,-D],[W,top,0]);B.quad([W,0,-D],[0,0,-D],[0,top,-D],[W,top,-D]);col(0,-D,W,-dp,0,top);if(!o.old&&fl)for(const e of[0,1])if(R()<.42){const w=Math.min(D*.8,6.4),h=w*.46,y=Math.min(top-h-.5,G+.5);B.at(e?W+.025:-.025,0,-D*.5,e?Math.PI/2:-Math.PI/2,()=>sign(nextShop(),-w/2,y,w/2,y+h,0,.05))}col(0,-dp,W,ov+.05,G-.6,top);
  // upper floors
  if(ov&&fl){B.mat(T.PLASTER,[.74,.72,.68],2.5);B.box(0,G-.02,0,W,G+.12,ov,'tbsew');wall();B.quad([0,G,0],[0,G,ov],[0,top,ov],[0,top,0]);B.quad([W,G,ov],[W,G,0],[W,top,0],[W,top,ov])}
  const hotel=o.hotel;
  for(let f=0;f<fl;f++){const y0=G+f*F,y1=y0+F,balc=!o.old&&!ov&&R()<.5;for(let i=0;i<n;i++)windowBay(i*bw,(i+1)*bw,y0,y1,ov,wall,trim,st);
   if(o.old){B.mat(T.WOOD,[.42,.28,.18],1.3,.15);for(const y of[y0+.05,y0+1.4,y1-.2])B.box(-.03,y,ov-.04,W+.03,y+.14,ov+.07);for(let i=0;i<=n;i++)B.box(i*bw-.07,y0,ov-.02,i*bw+.07,y1,ov+.09,'sew');for(let x=.2;x<W-.1;x+=.35)B.box(x-.05,y0-.12,0,x+.05,y0,ov+.18,'sewb')}
   else{B.mat(T.PLASTER,[.72,.7,.66],2.5);B.box(-.02,y1-.16,ov-.02,W+.02,y1,ov+.08,'tbsew');if(R()<.6)for(let i=0;i<=n;i++)B.box(i*bw-.14*(i>0),y0,ov,i*bw+.14*(i<n),y1,ov+.06,'sew')}
   if(balc){const d=1;B.mat(T.PLASTER,[.74,.72,.68],2);B.box(0,y0-.06,0,W,y0+.08,d,'tbsew');B.mat(T.METAL,pick([[.25,.26,.28],[.3,.42,.5],[.5,.3,.22]]),1,.45);B.box(0,y0+.98,d-.07,W,y0+1.03,d-.02);B.box(0,y0+.98,0,.05,y0+1.03,d);B.box(W-.05,y0+.98,0,W,y0+1.03,d);for(let x=.05;x<W;x+=.17)B.box(x-.01,y0+.08,d-.055,x+.01,y0+1,d-.035,'sew');if(R()<.6){for(let k=0;k<5;k++)hang(r(.5,W-.5),y0+.98,d+.02,.5,r(.4,.8),pick([[.8,.8,.76],[.2,.3,.5],[.6,.2,.2],[.4,.5,.4]]))}}
   if(R()<.35){const x=r(.4,W-1);B.mat(T.PLAIN,[.85,.85,.82],1,.3);B.box(x,y0+.25,ov,x+.8,y0+.8,ov+.32);B.mat(T.PLAIN,[.2,.2,.2],1,.2);B.quad([x+.08,y0+.3,ov+.325],[x+.52,y0+.3,ov+.325],[x+.52,y0+.74,ov+.325],[x+.08,y0+.74,ov+.325])}}
  if(hotel){B.mat(T.PLAIN,[.2,.2,.2],1,.3);B.box(W*.5-2.3,top+.8,ov-.25,W*.5+2.3,top+2.7,ov-.05,'tnew');sign(signId('Hotel & Restaurant'),W*.5-2.3,top+.8,W*.5+2.3,top+2.7,ov-.04,.35);B.mat(T.METAL,[.4,.4,.42],1,.3);for(const x of[-1.9,0,1.9])B.tube([[W/2+x,top,ov-1.5],[W/2+x,top+2.4,ov-.3]],.03,4)}
  else if(fl&&R()<.35){const id=nextShop(),y=G+.25;sign(id,.4,y+.02,Math.min(W-.4,3.4),y+.72,ov+.13,.15)}
  // roof
  B.mat(o.old?T.DIRT:T.PLASTER,o.old?[.82,.72,.56]:[.62,.6,.56],4);B.box(0,top-.02,-D,W,top,ov,'t');
  const steel=!o.old&&!hotel&&R()<.16;
  if(steel){B.mat(T.METAL,pick([[.62,.3,.24],[.35,.52,.62],[.72,.74,.75],[.3,.5,.36]]),1.4,.35);B.quad([-.3,top+.15,ov+.5],[W+.3,top+.15,ov+.5],[W+.3,top+1.9,-D/2],[-.3,top+1.9,-D/2]);B.quad([W+.3,top+.15,-D-.4],[-.3,top+.15,-D-.4],[-.3,top+1.9,-D/2],[W+.3,top+1.9,-D/2]);wall();B.quad([0,top,-D],[0,top,ov],[0,top+1.85,-D/2],[0,top+1.85,-D/2]);B.quad([W,top,ov],[W,top,-D],[W,top+1.85,-D/2],[W,top+1.85,-D/2])}
  else if(o.old){B.mat(T.WOOD,[.42,.28,.18],1.3);for(let x=.3;x<W;x+=.7)B.box(x-.07,top-.2,ov,x+.07,top-.05,ov+.55,'sewb');B.mat(T.DIRT,[.8,.7,.55],2);B.box(-.2,top-.05,-D-.2,W+.2,top+.22,ov+.5)}
  else{wall();const p=.75;B.box(0,top,ov-.15,W,top+p,ov,'tns');B.box(0,top,-D,.15,top+p,ov,'tew');B.box(W-.15,top,-D,W,top+p,ov,'tew');B.box(0,top,-D,W,top+p,-D+.15,'tns');
   if(R()<.5){B.mat(T.PLASTER,[.6,.58,.55],1.5);for(let i=0;i<=n;i++)for(const z of[ov-.35,-D+.35]){const x=clamp(i*bw,.2,W-.2);B.mat(T.PLASTER,[.6,.58,.55],1.5);B.box(x-.15,top,z-.15,x+.15,top+1.1,z+.15);B.mat(T.PLAIN,[.35,.2,.13],1,.2);for(const a of[-.09,.09])for(const b of[-.09,.09])B.tube([[x+a,top+1.1,z+b],[x+a*r(.6,1.6),top+1.1+r(.4,.8),z+b*r(.6,1.6)]],.012,3)}}
   if(R()<.55){const x=r(1,W-1),z=r(-D+1.4,-1.5);B.mat(T.PLASTER,[.6,.58,.55],1.5);B.box(x-.7,top,z-.7,x+.7,top+.8,z+.7);const c=pick([[.1,.25,.55],[.09,.09,.1],[.1,.25,.55],[.8,.8,.78]]);B.mat(T.PLAIN,c,1,.35);B.loft([.0,.08,.4,.45,.8,.85,1.15,1.35].map((h,i)=>B.ring(x,top+.8+h,z,[.6,.63,.63,.6,.6,.63,.6,.25][i],[.6,.63,.63,.6,.6,.63,.6,.25][i],14)));B.disc(x,top+2.15,z,.25,10)}
   if(R()<.45){const x=r(1,W-1),z=r(-3,-1);B.mat(T.METAL,[.7,.7,.7],1,.4);B.cyl(x,top,z,.03,.03,1.1,5);B.at(x,top+1.25,z,r(-1,1),()=>{const R0=[];for(let i=0;i<5;i++){const a=i/4*.55,q=[];for(let k=0;k<12;k++){const t=k/12*6.283;q.push([Math.cos(t)*a,Math.sin(t)*a*.9+a*a*.3,a*a*.8])}R0.push(q)}B.mat(T.PLAIN,[.78,.78,.76],1,.35);B.loft(R0);B.tube([[0,-.4,.2],[0,.05,.65]],.012,3)})}
   if(R()<.4&&W>5){wall();const x=r(.4,W-3);B.box(x,top,-D+.4,x+2.6,top+2.4,-D+3.4)}}
  if(fl&&R()<.6){const x=R()<.5?.18:W-.18;B.mat(T.PLAIN,[.55,.5,.45],1,.3);B.tube([[x,.2,ov?-.0+.08:.08],[x,G-.1,.08],[x,G+.1,ov+.1],[x,top,ov+.1]],.045,6)}
 };
 let bag=[];const shopIds=SHOPS.map((s,i)=>i).filter(i=>!['sign','small','hotel','mark'].includes(SHOPS[i][2]));
 function nextShop(){if(!bag.length)bag=shopIds.slice().sort(()=>R()-.5);return bag.pop()}
 // ===== landmarks from the map, then shops along the bazaars, then houses along every other street =====
 B.group='Buildings';const HP=Math.PI/2,claim=p=>PLOTS.push(p);
 // the spot on a street nearest to a map pixel, facing it from the given side (1 is left of travel)
 const beside=(R,s,sd,back)=>{const q=along(R,s,sd*(R.hw+R.wk+back));return[q.x,q.z,Math.atan2(-sd*Math.cos(q.dir),sd*Math.sin(q.dir)),q.dir]};
 const spot=(id,px,W,D,z1,back=.6)=>{const R=street(id),[x,z]=mp(...px),s0=sNear(R,x,z),c=along(R,s0),sd=((x-c.x)*Math.cos(c.dir)-(z-c.z)*Math.sin(c.dir))>0?1:-1;for(let k=0;k<60;k++){const s=s0+(k%2?-1:1)*Math.ceil(k/2)*2;for(const b of[back,back+1.5,back+4,back+8]){const[fx,fz,a]=beside(R,clamp(s,3,R.len-3),sd,b+z1),p=plot(fx,fz,a,W,-D,z1);if(plotFree(p,.05)){claim(p);return{x:fx,z:fz,a,y:townT(fx,fz)+.17}}}}console.warn('no room for',id,px);return null};
 const onSpot=(q,f)=>q&&B.at(q.x,q.y,q.z,q.a,f);
 // ===== mosque =====
 const mosque=(hall)=>{const w=hall?[.88,.86,.80]:[.93,.92,.87],gr=hall?[.16,.36,.42]:[.10,.42,.30];B.mat(T.STONE,[.9,.84,.76],2);B.box(-14,-1,-22,14,.1,8.4,'nsew');B.mat(T.PAVER,[.95,.92,.86],2.5,.2);B.box(-14,.1,-22,14,.2,8.4,'t');plat(-14,-22,14,8.4,.2);
  const W=()=>B.mat(T.PLASTER,w,3.5,.2);W();B.box(-11,.2,-18,11,7,-3,'tnsew');col(-11,-18,11,-3,0,7);B.box(-3.4,.2,-3,-2.3,8.4,-2.2);B.box(2.3,.2,-3,3.4,8.4,-2.2);col(-3.4,-3,-2.3,-2.2,0,8);col(2.3,-3,3.4,-2.2,0,8);
  // arches
  const arch=(x,y,rw,h,z,c)=>{const p=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI;p.push([x+Math.cos(t)*rw,y+h+Math.sin(t)*rw*1.15,z])}B.mat(T.PLAIN,c,1,.5);B.quad([x-rw,y,z],[x+rw,y,z],[x+rw,y+h,z],[x-rw,y+h,z]);for(let i=0;i<12;i++)B.quad([x,y+h,z],p[i],p[i+1],p[i+1],false,null,[0,0,1]);B.mat(T.PLAIN,gr,1,.45);for(let i=0;i<12;i++){const q=(a,k)=>[x+(a[0]-x)*k,y+h+(a[1]-y-h)*k,z+.03];B.quad(q(p[i],1),q(p[i],1.12),q(p[i+1],1.12),q(p[i+1],1),false,null,[0,0,1])}};
  W();B.box(-3.4,7,-3,3.4,8.4,-2.2);arch(0,.2,2.2,3.9,-2.9,[.08,.1,.1]);for(const x of[-8.7,-5.6,5.6,8.7])arch(x,1,1,2.6,-2.96,[.12,.16,.16]);
  B.mat(T.PLAIN,gr,1,.45);B.box(-11.1,6.7,-18.1,11.1,7.05,-2.9);B.box(-3.5,8.3,-3.05,3.5,8.6,-2.1);
  for(let x=-10.7;x<11;x+=.8){W();B.box(x-.22,7.05,-3.2,x+.22,7.6,-3)}
  const dome=(x,y,z,q)=>{W();B.cyl(x,y,z,q*.98,q*.98,q*.55,24);const s=[[0,.98],[.18,1.08],[.45,1.1],[.75,.98],[1.02,.72],[1.22,.4],[1.36,.12],[1.5,.03]];B.mat(T.PLAIN,gr,1,.6);B.loft(s.map(k=>B.ring(x,y+q*(.55+k[0]),z,q*k[1],q*k[1],28)));B.mat(T.PLAIN,[.85,.66,.2],1,.85);B.cyl(x,y+q*2.02,z,.04*q,.02,q*.5,6);B.ball(x,y+q*2.15,z,.09*q,.09*q,.09*q,8,5)};
  if(hall){W();B.box(-5,7,-15,5,9.4,-6);B.mat(T.PLAIN,gr,1,.5);B.quad([-5.8,9.3,-5.2],[5.8,9.3,-5.2],[0,12.2,-10.5],[0,12.2,-10.5]);B.quad([5.8,9.3,-5.2],[5.8,9.3,-15.8],[0,12.2,-10.5],[0,12.2,-10.5]);B.quad([5.8,9.3,-15.8],[-5.8,9.3,-15.8],[0,12.2,-10.5],[0,12.2,-10.5]);B.quad([-5.8,9.3,-15.8],[-5.8,9.3,-5.2],[0,12.2,-10.5],[0,12.2,-10.5]);B.mat(T.PLAIN,[.3,.4,.45],1,.8);for(let x=-4;x<4.5;x+=2)B.box(x-.6,7.7,-6.1,x+.6,8.9,-5.96,'sew')}
  else{dome(0,7,-10.5,4);dome(-7.8,7,-6.5,1.5);dome(7.8,7,-6.5,1.5)}
  if(!hall)for(const x of[-12.2,12.2]){W();B.box(x-1.1,.2,-4.6,x+1.1,6,-2.4);col(x-1.1,-4.6,x+1.1,-2.4,0,8);B.cyl(x,6,-3.5,.85,.7,9,14);B.mat(T.PLAIN,gr,1,.4);B.cyl(x,14.6,-3.5,.8,1.35,.4,14);W();B.cyl(x,15,-3.5,1.35,1.35,.1,14);for(let k=0;k<8;k++){const a=k*.785;B.cyl(x+Math.cos(a)*1.1,15.1,-3.5+Math.sin(a)*1.1,.05,.05,1.9,5)}B.cyl(x,15,-3.5,.45,.45,2,10);dome(x,16.4,-3.5,.85);B.mat(T.PLAIN,gr,1,.4);B.cyl(x,10,-3.5,.86,.86,.25,14)}
  // boundary with gate
  for(const[a,b]of[[-14,-3],[3,14]]){W();B.box(a,.1,8,b,1.3,8.25);col(a,8,b,8.25,0,1.4,false);B.mat(T.METAL,gr,1,.4);B.box(a,2,8.1,b,2.06,8.15);for(let x=a+.15;x<b;x+=.28)B.box(x-.015,1.3,8.1,x+.015,2.1,8.13,'nsew')}
  W();for(const x of[-3,3]){B.box(x-.35,.1,7.8,x+.35,3.2,8.45);col(x-.35,7.8,x+.35,8.45);B.mat(T.PLAIN,gr,1,.5);B.ball(x,3.35,8.1,.4,.45,.4,12,8);W()}
 };
 onSpot(spot('ml',[931,153],29,22.5,8.6),()=>mosque(false));
 {const q=spot('kf',[1397,146],18.6,14.5,5.6);if(q)B.at(q.x,q.y,q.z,q.a,()=>{B.push([.63,0,0,0,0,.63,0,0,0,0,.63,0,0,0,0,1]);mosque(false);B.pop()})}
 onSpot(spot('ml',[1078,372],29,22.5,8.6),()=>{mosque(true);B.at(0,0,8.3,0,()=>sign(signId('Jamat Khana'),-2,3.3,2,4.6,.1,.3));B.mat(T.PLAIN,[.35,.36,.38],1,.4);B.box(-2.1,3.2,8.28,2.1,4.7,8.38,'tbnew')});
 B.group='Buildings';
 const sid=k=>signId(k),mark=(id,px,k,W,D,fl,o={})=>onSpot(spot(id,px,W,D,0,.02),()=>B.at(-W/2,0,0,0,()=>building(W,D,fl,Object.assign({shops:[sid(k)]},o))));
 mark('nb',[355,166],'Shopping Mall',19,13,3);mark('nb',[549,236],'Restaurant',10.5,10,2);mark('nb',[806,353],'Bank',12,11,2);mark('nb',[805,459],'Electronics',10,10,1);mark('nb',[1075,535],'Family Restaurant',13,11,2,{hotel:true});mark('ob',[585,748],'Herb Shop',8,9,1,{old:true});mark('ml',[1057,246],'Bike Rental',9.5,9,1);
 // fronts that look onto the chowks
 for(const k in CHOWK){const C=CHOWK[k];for(let i=0;i<72;i++){const a=i/72*6.283+.2,W=r(6.5,10),D=r(8,10.5),q=C.r+2.5+W*W/(8*(C.r+2.4)),x=C.x+Math.sin(a)*q,z=C.z+Math.cos(a)*q,f=a+Math.PI,p=plot(x,z,f,W,-D,0);if(!plotFree(p,-.02))continue;claim(p);const fl=1+(r()*2.4|0);B.at(x-Math.cos(f)*W/2,townT(x,z)+.17,z+Math.sin(f)*W/2,f,()=>building(W,D,fl,{hotel:fl>2&&r()<.5}))}}
 // shops: walk along each side of a bazaar and fit fronts to the kerb, bending with the street
 const near=(x,z)=>Math.min(Math.hypot(x-CHOWK.hussaini.x,z-CHOWK.hussaini.z),Math.hypot(x-CHOWK.yadgar.x,z-CHOWK.yadgar.z)+40);
 const rowOf=(id,a,b,o={})=>{const R=street(id);b=Math.min(b,R.len-3);for(const sd of[-1,1]){let s=a;while(s<b){const W=r(6,12.2),D=r(8.6,11.6);const c=along(R,s+W/2),q0=along(R,s,sd*(R.hw+R.wk)),q1=along(R,Math.min(R.len,s+W),sd*(R.hw+R.wk));let t=Math.atan2(q1.x-q0.x,q1.z-q0.z),a=Math.atan2(-sd*Math.cos(t),sd*Math.sin(t));const far=Math.max(near(c.x,c.z)-90,0)/75;let done=false;if(r()<(o.fill||.96)-far*.10)for(const bk of[.04,.4,.9,1.7]){const f=beside(R,s+W/2,sd,bk),p=plot(f[0],f[1],a,W,-D,0);if(!plotFree(p,.0))continue;claim(p);const old=r()<(o.old||.06),fl=old?1+(r()<.3):clamp(Math.floor(r(.6,3.3)-far),0,3);B.at(f[0]-Math.cos(a)*W/2,townT(f[0],f[1])+.17,f[1]+Math.sin(a)*W/2,a,()=>building(W,D,fl,{old,hotel:fl>=2&&r()<.12}));done=true;break}
   s+=done?W*.97+(r()<.12?r(1.4,2.6):0):1.6}}};
 const ob=street('ob');rowOf('nb',4,1e4);rowOf('ob',ob.old,1e4,{old:.6,fill:1});rowOf('hs',18,170,{old:.25});rowOf('ob',14,ob.old,{fill:.5,old:.2});rowOf('kf',4,60,{fill:.6});rowOf('yn',18,60,{fill:.6});
 buildHouses(B,rng(77),col,plat);

 // ===== chowk monument (interpretation) =====
 B.group='Chowk';{const C0=CHOWK.hussaini;B.push(M4.trans(C0.x,townT(C0.x,C0.z)+.17,C0.z));const n=48;for(let k=0;k<n;k++){const a=k/n*6.283,b=(k+1)/n*6.283,p=(t,q,y)=>[Math.cos(t)*q,y,Math.sin(t)*q];B.mat(T.PLASTER,(k>>1)%2?[.95,.78,.15]:[.13,.13,.13],2,.25);B.quad(p(b,4.4,0),p(a,4.4,0),p(a,4.4,.4),p(b,4.4,.4));B.quad(p(b,4.4,.4),p(a,4.4,.4),p(a,4.1,.4),p(b,4.1,.4));B.mat(T.LEAF,[.55,.62,.3],1);B.mat(T.DIRT,[.36,.5,.2],1.2);B.quad(p(b,4.1,.36),p(a,4.1,.36),p(a,2.2,.42),p(b,2.2,.42))}
  col(-3.1,-3.1,3.1,3.1,0,5);col(-4.3,-1.6,4.3,1.6,0,.5,false);col(-1.6,-4.3,1.6,4.3,0,.5,false);
  const oct=(q,y,Q,Y,c)=>{B.mat(T.PLASTER,c,2.5,.35);const A=B.ring(0,y,0,q,q,8,Math.PI/8),D=B.ring(0,Y,0,Q,Q,8,Math.PI/8);for(let k=0;k<8;k++){const j=(k+1)%8;B.quad(A[j],A[k],D[k],D[j])}for(let k=0;k<8;k++)B.quad([0,Y,0],D[(k+1)%8],D[k],D[k],false,null,[0,1,0])};
  const wh=[.93,.92,.88],gr=[.08,.36,.24];oct(2.5,.3,2.4,.9,[.3,.3,.3]);oct(2,.9,1.95,1.2,wh);oct(1.55,1.2,1.5,2.4,gr);oct(1.75,2.4,1.75,2.6,wh);
  for(let k=0;k<4;k++)B.at(0,0,0,k*HP,()=>{sign(signId('Hussaini Chowk'),-.95,1.35,.95,2.28,1.5,.4);B.mat(T.PLASTER,wh,2,.35);B.box(.95,2.6,.95,1.3,5.6,1.3);
   const ar=(i)=>{const t=Math.PI*i/14;return[Math.cos(t)*.95,4.3+Math.sin(t)*1]};for(let i=0;i<14;i++){const a=ar(i),b=ar(i+1);B.quad([b[0],b[1],1.2],[a[0],a[1],1.2],[a[0],5.6,1.2],[b[0],5.6,1.2]);B.quad([a[0],a[1],1.2],[b[0],b[1],1.2],[b[0],b[1],.95],[a[0],a[1],.95])}});
  oct(2.05,5.6,2.05,5.85,wh);oct(1.7,5.85,1.6,6.2,gr);B.mat(T.PLAIN,gr,1,.6);B.loft([[0,1.35],[.3,1.5],[.7,1.5],[1.15,1.25],[1.6,.75],[1.95,.25],[2.2,.05]].map(k=>B.ring(0,6.2+k[0],0,k[1],k[1],28)));B.mat(T.PLAIN,[.88,.68,.2],1,.9);B.cyl(0,8.3,0,.06,.02,1.1,8);B.ball(0,8.65,0,.14,.14,.14,10,6);
  B.mat(T.PLAIN,[1,.8,.45],1,.6,.7);B.cyl(0,4.1,0,.22,.3,.55,6);B.mat(T.PLAIN,[.3,.24,.12],1,.8);B.cyl(0,4.65,0,.34,.05,.25,6);B.cyl(0,4.02,0,.2,.26,.08,6);B.cyl(0,4.9,0,.02,.02,.7,5);world.lamps.push([C0.x,4.4,C0.z]);
  for(let k=0;k<26;k++){const a=k/26*6.283,q=3.2+.5*(k%2);B.mat(T.LEAF,[.55,.75,.35],1);for(let i=0;i<3;i++){const t=i*1.05+k;B.quad([Math.cos(a)*q-Math.cos(t)*.3,.35,Math.sin(a)*q-Math.sin(t)*.3],[Math.cos(a)*q+Math.cos(t)*.3,.35,Math.sin(a)*q+Math.sin(t)*.3],[Math.cos(a)*q+Math.cos(t)*.3,.95,Math.sin(a)*q+Math.sin(t)*.3],[Math.cos(a)*q-Math.cos(t)*.3,.95,Math.sin(a)*q-Math.sin(t)*.3],true,null,[0,1,0])}B.mat(T.PLAIN,pick([[.9,.2,.25],[.95,.75,.15],[.9,.45,.6]]),1,.2);for(let i=0;i<3;i++)B.ball(Math.cos(a)*q+r(-.2,.2),r(.8,.98),Math.sin(a)*q+r(-.2,.2),.06,.05,.06,6,4)}B.pop();
 // ===== Yadgar Chowk: a green roundabout with a memorial pillar (an interpretation, not a survey of the real one) =====
 const Y=CHOWK.yadgar,yy=townT(Y.x,Y.z)+.17;B.at(Y.x,yy,Y.z,.27,()=>{const Q=Y.isl,m=56;for(let k=0;k<m;k++){const a=k/m*6.283,b=(k+1)/m*6.283,p=(t,q,y)=>[Math.cos(t)*q,y,Math.sin(t)*q];B.mat(T.PLASTER,(k>>1)%2?[.95,.78,.15]:[.13,.13,.13],2,.25);B.quad(p(b,Q,0),p(a,Q,0),p(a,Q,.42),p(b,Q,.42));B.quad(p(b,Q,.42),p(a,Q,.42),p(a,Q-.3,.42),p(b,Q-.3,.42));B.mat(T.DIRT,[.36,.54,.18],1.2);B.quad(p(b,Q-.3,.38),p(a,Q-.3,.38),p(a,2.5,.7),p(b,2.5,.7));if(k%2)continue;const q=Q-.75;B.mat(T.SPRIG,[.40,.62,.22],1,.1);for(let i=0;i<3;i++){const t=i*1.05+k,c=Math.cos(t)*.42,d=Math.sin(t)*.42,x=Math.cos(a)*q,z=Math.sin(a)*q;B.quad([x-c,.34,z-d],[x+c,.34,z+d],[x+c,1.05,z+d],[x-c,1.05,z-d],true,null,[0,1,0])}}
   col(-2.4,-2.4,2.4,2.4,0,5);col(-Q+.4,-2.2,Q-.4,2.2,0,.7,false);col(-2.2,-Q+.4,2.2,Q-.4,0,.7,false);col(-4.4,-4.4,4.4,4.4,0,.7,false);
   const sq=(q,y,Q,Y,c,g=.3)=>{B.mat(T.PLASTER,c,2.4,g);const a=[[-q,y,q],[q,y,q],[q,y,-q],[-q,y,-q]],b=[[-Q,Y,Q],[Q,Y,Q],[Q,Y,-Q],[-Q,Y,-Q]];for(let k=0;k<4;k++){const j=(k+1)%4;B.quad(a[k],a[j],b[j],b[k])}B.quad(...b)};const mb=[.90,.89,.85],dk=[.20,.30,.27];
   sq(2.5,.4,2.4,.95,[.42,.41,.39]);sq(2.05,.95,2,1.35,[.42,.41,.39]);sq(1.45,1.35,1.4,3.6,mb,.5);sq(1.6,3.6,1.6,3.85,dk);sq(.95,3.85,.5,10.4,mb,.5);sq(.72,10.4,.72,10.65,dk);sq(.5,10.65,.02,11.9,[.80,.62,.2],.8);for(let k=0;k<4;k++)B.at(0,0,0,k*Math.PI/2,()=>{sign(signId('Yadgar Chowk'),-1.05,1.95,1.05,3.0,1.45,.35);B.mat(T.PLASTER,mb,2,.4);B.box(1.85,.95,1.85,2.15,2.6,2.15);B.mat(T.PLAIN,[1,.86,.62],1,.4,.9);B.ball(2,2.78,2,.17,.19,.17,8,6)})});world.lamps.push([Y.x,yy+3,Y.z+2.4],[Y.x,yy+3,Y.z-2.4])}
 // ===== street furniture =====
 B.group='Props';
 const lamp=(x,z,dx,dz)=>{B.mat(T.PLAIN,[.36,.38,.4],1,.4);B.cyl(x,.1,z,.09,.05,6.4,8);B.tube([[x,6.3,z],[x+dx*.6,6.9,z+dz*.6],[x+dx*1.7,7,z+dz*1.7]],.035,5);B.box(x+dx*1.9-.3,6.92,z+dz*1.9-.3,x+dx*1.9+.3,7.02,z+dz*1.9+.3);B.mat(T.PLAIN,[1,.86,.62],1,.3,1);B.box(x+dx*1.9-.22,6.89,z+dz*1.9-.22,x+dx*1.9+.22,6.92,z+dz*1.9+.22);world.lamps.push([x+dx*1.9,6.7,z+dz*1.9]);col(x-.1,z-.1,x+.1,z+.1,0,6,false)};
 const edge=(R,s,sd,o)=>{const q=along(R,s,sd*(R.hw+o));return streetAt(q.x,q.z,R).ew<.5?null:q};
 for(const[id,o,g]of[['nb',.35,27],['ob',.35,30],['hs',.35,28],['ml',.7,40],['kf',.7,42],['yn',.6,30],['x1',.6,44],['x3',.6,44],['w1',.6,44],['l6',.6,70]]){const R=street(id);let k=0;for(let s=g*.6;s<R.len-4;s+=g){const sd=k++%2?1:-1,q=edge(R,s,sd,o);if(q){const c=Math.cos(q.dir)*-sd,d=Math.sin(q.dir)*sd,y=townT(q.x,q.z)+.17;B.push(M4.trans(0,y,0));lamp(q.x,q.z,c,d);world.lamps[world.lamps.length-1][1]+=y;B.pop()}}}
 // power poles with wires
 const wire=(a,b,s,q=.014)=>{const p=[];for(let i=0;i<=9;i++){const t=i/9;p.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)-s*4*t*(1-t),lerp(a[2],b[2],t)])}B.mat(T.PLAIN,[.06,.06,.06],1,.2);B.tube(p,q,3)};
 const pole=(x,z,al)=>{B.mat(T.PLASTER,[.7,.68,.64],1.6);B.box(x-.13,0,z-.13,x+.13,8.6,z+.13);B.mat(T.WOOD,[.45,.33,.22],1);const q=al?[1,0]:[0,1];for(const y of[7.5,8.2])B.box(x-.05-.9*q[0],y,z-.05-.9*q[1],x+.05+.9*q[0],y+.1,z+.05+.9*q[1]);B.mat(T.PLAIN,[.45,.2,.12],1,.7);for(const y of[7.6,8.3])for(const k of[-.8,-.3,.3,.8])B.cyl(x+k*q[0],y,z+k*q[1],.045,.03,.13,6);col(x-.16,z-.16,x+.16,z+.16,0,8,false);if(R()<.45){B.mat(T.METAL,[.5,.55,.55],1,.35);B.box(x-.45,5.6,z+.13,x+.45,6.6,z+.75);B.cyl(x-.2,6.6,z+.45,.05,.04,.25,6);B.cyl(x+.2,6.6,z+.45,.05,.04,.25,6)}};
 for(const[id,sd,o]of[['nb',1,.45],['ob',-1,.45],['hs',1,.45],['ml',1,.9],['kf',-1,.9]]){const R=street(id);let p=null;for(let s=10;s<R.len-5;s+=27){const q=edge(R,s,sd,o);if(!q){p=null;continue}const y=townT(q.x,q.z)+.15,l=[Math.cos(q.dir),-Math.sin(q.dir)];B.at(q.x,y,q.z,q.dir,()=>pole(0,0,true));const at=(k,h)=>[q.x+l[0]*k,y+h,q.z+l[1]*k];if(p)for(const h of[7.72,8.42])for(const k of[-.8,-.3,.3,.8])wire(p(k,h),at(k,h),r(.5,.9));p=at;for(let k=0;k<3;k++){const e=along(R,s+r(-10,10),(k?sd:-sd)*(R.hw+R.wk+.1));wire(at(0,7),[e.x,y+r(4.6,7),e.z],r(.2,.7),.011)}}}
 // bunting over the bazaar
 {const R=street('nb');for(const s of[90,150,205,262,330,372,452,500,560]){if(s>R.len-9)continue;const a0=along(R,s,8.4),b0=along(R,s+3,-8.4);if(streetAt(a0.x,a0.z,R).ew<1||streetAt(b0.x,b0.z,R).ew<1)continue;const y=townT(a0.x,a0.z),a=[a0.x,y+6.4,a0.z],b=[b0.x,y+6.2,b0.z],l=V.mul(V.norm(V.sub(b,a)),.13);wire(a,b,.5,.01);for(let i=1;i<30;i++){const t=i/30,p=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-2*t*(1-t),lerp(a[2],b[2],t)];B.mat(T.PLAIN,BR[i%6],1,.05,.04);B.quad(V.sub(p,l),V.add(p,l),[p[0]+.05,p[1]-.34,p[2]],[p[0]+.05,p[1]-.34,p[2]])}}}
 // gate over the eastern entry to the bazaar
 {const R=street('nb'),q=along(R,sNear(R,...mp(1396,783))),x=0;B.push(M4.mul(M4.trans(q.x,townT(q.x,q.z)+.17,q.z),M4.rotY(q.dir-Math.PI/2)));B.mat(T.STONE,[1,.92,.8],1.8);for(const s of[-1,1]){B.box(x-.7,0,s*6.9-.7,x+.7,6,s*6.9+.7);col(x-.7,s*6.9-.7,x+.7,s*6.9+.7,0,8)}B.mat(T.WOOD,[.5,.33,.2],1.4,.2);for(const y of[1.6,3.2,4.8,5.9])for(const s of[-1,1])B.box(x-.76,y,s*6.9-.76,x+.76,y+.16,s*6.9+.76);B.box(x-.5,6,-8,x+.5,6.3,8);B.box(x-.5,8.1,-8.3,x+.5,8.35,8.3);B.mat(T.PLASTER,[.85,.8,.7],2);B.box(x-.3,6.3,-7.6,x+.3,8.1,7.6);for(const s of[-1,1])B.at(x,0,0,s*HP,()=>sign(signId('Welcome to Skardu'),-3.1,6.35,3.1,8.05,.34,.35));B.mat(T.METAL,[.55,.25,.2],1.3,.3);B.quad([x-1,8.35,-8.8],[x-1,8.35,8.8],[x,9.4,7.6],[x,9.4,-7.6]);B.quad([x+1,8.35,8.8],[x+1,8.35,-8.8],[x,9.4,-7.6],[x,9.4,7.6]);B.pop()}
 // direction boards
 const board=(x,z,a,id)=>B.at(x,townT(x,z)+.1,z,a,()=>{B.mat(T.PLAIN,[.45,.47,.5],1,.4);B.cyl(-.8,0,-.06,.04,.04,3.4,6);B.cyl(.8,0,-.06,.04,.04,3.4,6);B.mat(T.PLAIN,[.3,.3,.32],1,.3);B.box(-1.1,2.2,-.04,1.1,3.3,0);sign(id,-1.1,2.2,1.1,3.3,.02,.2);col(-.85,-.1,.85,.02,0,3.3,false)});
 {const jn=(id,s,sd,o,k)=>{const R=street(id);if(s<0)s+=R.len;for(let t=0;t<16;t+=2){const q=along(R,s+(s>R.len/2?-t:t),sd*(R.hw+o));if(streetAt(q.x,q.z).ew<(R.wk?-R.wk:.3)||PLOTS.some(p=>Math.abs((q.x-p.x)*p.ux+(q.z-p.z)*p.uz)<p.hx+.8&&Math.abs((q.x-p.x)*p.vx+(q.z-p.z)*p.vz)<p.hz+.6))continue;board(q.x,q.z,q.dir+(s>R.len/2?0:Math.PI),signId(k));return}};
  jn('kf',9,1,1.4,'Kharpocho Fort');jn('l6',205,1,1.3,'Kharpocho Fort');jn('ob',16,-1,1,'Na Gull Sports Road');jn('ob',ob.old+22,1,1,'Old Bazaar');jn('hs',20,-1,1,'Old Bazaar');jn('nb',78,1,1.2,'New Bazaar');jn('nb',-92,-1,1.2,'New Bazaar')}
 // fruit carts
 const cart=(x,z,a,c)=>B.at(x,0,z,a,()=>{const y=groundH(x,z);B.push(M4.trans(0,y,0));B.mat(T.WOOD,[.75,.55,.34],1);B.box(-1,.74,-.55,1,.82,.55);B.box(-1,.82,-.55,1,.92,-.5);B.box(-1,.82,.5,1,.92,.55);B.box(-1.75,.76,-.45,-1,.8,-.4);B.box(-1.75,.76,.4,-1,.8,.45);for(const s of[-1,1]){B.at(0,.36,s*.6,HP,()=>{B.mat(T.PLAIN,[.12,.12,.12],1,.2);for(const q of[-.62,.62]){B.drum(0,0,q,.36,.07,16);B.mat(T.METAL,[.6,.6,.6],1,.5);B.drum(0,0,q,.12,.1,8);B.mat(T.PLAIN,[.12,.12,.12],1,.2)}})}B.mat(T.WOOD,[.55,.38,.22],1);for(const x of[-.95,.95])for(const z of[-.5,.5])B.box(x-.02,.82,z-.02,x+.02,2.15,z+.02);const q=pick([[.8,.2,.18],[.15,.4,.65],[.9,.7,.2]]);B.mat(T.PLAIN,q,1,.05);B.quad([-1.15,2.05,.75],[1.15,2.05,.75],[1.15,2.3,0],[-1.15,2.3,0]);B.quad([1.15,2.05,-.75],[-1.15,2.05,-.75],[-1.15,2.3,0],[1.15,2.3,0]);for(let i=0;i<3;i++){B.mat(T.PLAIN,c[i%c.length],1,.3);const X0=-.65+i*.65;for(let k=0;k<34;k++){const u=r(-1,1),v=r(-1,1),h=.2*(1-Math.max(Math.abs(u),Math.abs(v)));const s=.055;B.color=c[i%c.length].map(k=>k*r(.82,1.1));B.ball(X0+u*.27,.86+h,v*.42,s,s,s,7,5)}}B.pop();col(-1.05,-.6,1.05,.6,0,1.1,false)});
 {const F=[[FR[0],FR[5]],[FR[1],FR[3],FR[2]],[FR[5],FR[0],FR[4]],[NUT[0],NUT[1],NUT[3]],[FR[1],FR[0]],[FR[2],FR[3]]];let n=0;for(const k in CHOWK)for(let i=0;i<10&&n<(k==='hussaini'?4:7);i++){const C=CHOWK[k],a=i*.6283+.35,x=C.x+Math.cos(a)*(C.r-1.1),z=C.z+Math.sin(a)*(C.r-1.1),R=street('nb'),t=along(R,sNear(R,x,z));if(Math.hypot(t.x-x,t.z-z)<9||streetAt(x,z).R&&Object.values(CHOWK).every(c=>Math.hypot(x-c.x,z-c.z)>c.r)||STREETS.some(q=>q!==R&&q.hw<5&&q.P.some(p=>Math.hypot(p[0]-x,p[1]-z)<q.hw+1.6)))continue;cart(x,z,Math.atan2(C.x-x,C.z-z),F[n++%6])}}
 // ===== trees =====
 B.group='Trees';{const Tr=makeTrees(B,rng(4021),col),inPlot=(x,z,m)=>PLOTS.some(p=>{const dx=x-p.x,dz=z-p.z;return Math.abs(dx*p.ux+dz*p.uz)<p.hx+m&&Math.abs(dx*p.vx+dz*p.vz)<p.hz+m}),put=[],free=(x,z,m,g)=>{if(streetAt(x,z).ew<m*.6||inPlot(x,z,m))return false;const rd=roadAt(x,z);if(rd&&rd[0]<rd[3].w+2.5)return false;return!put.some(q=>Math.hypot(q[0]-x,q[1]-z)<g)},KIND=['apricot','apple','cherry','mulberry','apricot','apple'];
  // orchards: small planted plots, each of one kind, in the gaps the map leaves open
  let orch=0;for(let i=0;i<900&&orch<17;i++){const x=r(-290,290),z=r(-150,262),k=KIND[orch%6],gap=k==='mulberry'?7.5:k==='cherry'?5.6:6.2,a=r(3.14),L=[];for(let u=-1;u<=1;u++)for(let v=-1;v<=2;v++){const X=x+(Math.cos(a)*u-Math.sin(a)*v)*gap+r(-.4,.4),Z=z+(Math.sin(a)*u+Math.cos(a)*v)*gap+r(-.4,.4);if(Math.abs(X)<305&&Z>-165&&Z<285&&free(X,Z,2,4.6))L.push([X,Z])}if(L.length<7)continue;orch++;for(const q of L){put.push(q);Tr.broad(k,q[0],q[1])}(world.orch=world.orch||[]).push([k,x,z])}
  // single trees by houses, poplar rows on the lanes, walnuts in the parks
  for(let i=0,n=0;i<2600&&n<215;i++){const x=r(-308,308),z=r(-168,288),c=noise(x*.02,z*.02,0,55),k=r();if(k<.34){if(!free(x,z,1.1,3))continue;const a=r(6.28);for(let q=0;q<3;q++){const X=x+Math.cos(a)*q*2.7,Z=z+Math.sin(a)*q*2.7;if(free(X,Z,.9,2.2)){put.push([X,Z]);Tr.poplar(X,Z,r(11,19));n++}}}else{if(!free(x,z,1.9,4.4))continue;put.push([x,z]);n++;k>.93?Tr.pine(x,z,r(13,19)):Tr.broad(parkAt(x,z)>.5&&k<.6?'walnut':KIND[(c*9+r(1.6))|0]||'mulberry',x,z)}}
  // the foot of the fort hill
  for(let i=0,n=0;i<400&&n<46;i++){const a=r(6.283),d=r(100,150),x=HILL.x+Math.cos(a)*d*1.2,z=HILL.z+Math.sin(a)*d;if(z>-184||x<-145||x>195||z<-465||trailAt(x,z)[0]<9||groundH(x,z)>16)continue;n++;r()<.5?Tr.pine(x,z,r(14,24)):Tr.poplar(x,z,r(11,18))}
  // tall pines on the lower mountainsides and round the lake
  for(let i=0,n=0;i<9000&&n<250;i++){const x=r(-690,690),z=r(-420,740);if(!inOuter(x,z))continue;const d=outD(x,z),lk=Math.hypot((x-LAKE.x)/LAKE.rx,(z-LAKE.z)/LAKE.rz);if(d<6||lk<1.12||fbm(x*.011,z*.011,2,0,91)<(lk<1.9?.36:.53))continue;const y=groundH(x,z),sl=Math.hypot(groundH(x+2,z)-groundH(x-2,z),groundH(x,z+2)-groundH(x,z-2))/4,q=roadAt(x,z);if(y>185||sl>.85||q&&q[0]<q[3].w+3.4)continue;n++;Tr.pine(x,z,r(14,27),smooth(118,165,y)*.7)}}
 // ===== Kharpocho fort =====
 B.group='Fort';{const fy=77.6;const batter=(x0,z0,x1,z1,h,ins,y=fy,bands=true,mer=true)=>{const b=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],t=[[x0+ins,z1-ins],[x1-ins,z1-ins],[x1-ins,z0+ins],[x0+ins,z0+ins]];for(let k=0;k<4;k++){const j=(k+1)%4;B.mat(T.STONE,[.98,.9,.8],2);const dn=Math.max(1.5,y-Math.min(...[[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,z0],[(x0+x1)/2,z1],[x0,(z0+z1)/2],[x1,(z0+z1)/2]].map(q=>groundH(q[0],q[1])))+2.5);{const a=b[k],c=b[j],o=V.norm([c[1]-a[1],0,-(c[0]-a[0])]).map(v=>v*-1),e=dn*.09,f=q=>[q[0]+Math.sign(q[0]-(x0+x1)/2)*e,y-1.4-dn,q[1]+Math.sign(q[1]-(z0+z1)/2)*e];B.mat(T.STONE,[.86,.79,.70],2);B.quad(f(a),f(c),[c[0],y-1.4,c[1]],[a[0],y-1.4,a[1]])}const n=Math.ceil(h/2.2);for(let s=0;s<n;s++){const f=(q,s)=>{const u=s/n;return[lerp(b[q][0],t[q][0],u),y-1.5+(h+1.5)*u,lerp(b[q][1],t[q][1],u)]};B.mat(T.STONE,[.98,.9,.8],2);B.quad(f(k,s),f(j,s),f(j,s+1),f(k,s+1));if(bands&&s){B.mat(T.WOOD,[.5,.35,.22],1.4);const a=f(k,s),c=f(j,s),o=[(b[j][1]-b[k][1]),0,-(b[j][0]-b[k][0])],l=Math.hypot(o[0],o[2]),e=[-o[0]/l*-.06,0,-o[2]/l*-.06];B.quad(V.add(a,e),V.add(c,e),V.add(V.add(c,e),[0,.2,0]),V.add(V.add(a,e),[0,.2,0]))}}}B.mat(T.DIRT,[.84,.74,.58],3);B.quad([t[0][0],y+h,t[0][1]],[t[1][0],y+h,t[1][1]],[t[2][0],y+h,t[2][1]],[t[3][0],y+h,t[3][1]]);col(x0,z0,x1,z1,y-2,y+h);if(!mer)return;
   B.mat(T.STONE,[1,.9,.75],1.5);for(let x=x0+ins;x<x1-ins-.4;x+=1.3)for(const z of[z0+ins,z1-ins-.4])B.box(x,y+h,z,x+.7,y+h+.6,z+.4);for(let z=z0+ins+1;z<z1-ins-.6;z+=1.3)for(const x of[x0+ins,x1-ins-.4])B.box(x,y+h,z,x+.4,y+h+.6,z+.7)};
  const slit=(x,y,z,s)=>{B.mat(T.WOOD,[.4,.27,.17],1);B.box(x-.55,y,z-.1,x+.55,y+1.3,z+.1);B.mat(T.PLAIN,[.05,.05,.05],1,.4);B.box(x-.4,y+.12,z-.12,x+.4,y+1.18,z+.12)};
  // ---- curtain wall you can walk on: one level path right round, joined through the corner bastions and over the gate
  const WY=6,F=[],fl=(x0,z0,x1,z1,stair)=>F.push([x0,z0,x1,z1,stair]),wall=(x0,z0,x1,z1)=>{batter(x0,z0,x1,z1,WY,.3,fy,true,false);fl(x0+.3,z0+.3,x1-.3,z1-.3)};
  wall(-22,-298,26.5,-295);wall(33.5,-298,72,-295);wall(-22,-352,-19,-298);wall(69,-352,72,-298);wall(-22,-355,72,-352);
  const COR=[[-24.5,-300],[67.5,-300],[-24.5,-357],[67.5,-357]];for(const[x,z]of COR){batter(x,z,x+7,z+7,WY,.45,fy,true,false);fl(x+.45,z+.45,x+6.55,z+6.55)}
  for(const x of[22.3,33])  {batter(x,-300,x+4.7,-293.3,WY,.3,fy,true,false);fl(x+.3,-299.7,x+4.4,-293.6)}
  // gate passage and the bridge above it
  B.mat(T.WOOD,[.45,.3,.19],1.2);B.box(26.6,fy+4.6,-299,33.4,fy+WY,-294.6);B.mat(T.WOOD,[.55,.39,.26],1.2);for(let x=26.6;x<33.3;x+=.42)B.box(x,fy+WY,-299.1,x+.39,fy+WY+.03,-294.5,'tsn');col(26.6,-299,33.4,-294.6,fy+4.6,fy+WY);fl(26.4,-299,33.6,-294.6);
  // stairs up from the court on both sides of the gate
  const steps=(xa,sg,zc)=>{const n=24,dx=.34,h=WY/n;for(let k=0;k<n;k++){const a=xa+sg*k*dx,b=a+sg*dx,x0=Math.min(a,b),x1=Math.max(a,b),t=fy+(k+1)*h;B.mat(T.STONE,[1,.92,.8],1.6);B.box(x0,fy-1.5,zc-1,x1,t,zc+1,'nsew');B.mat(T.PAVER,[.78,.72,.63],1.4);B.box(x0-.02,t-.06,zc-1.04,x1+.02,t,zc+1.04);plat(x0-.01,zc-1,x1+.01,zc+1,t,true);if(k>3)col(x0,zc-1,x1,zc+1,fy-1,t-.8,false)}
   const e=xa+sg*n*dx,x0=Math.min(e,e+sg*2.6),x1=Math.max(e,e+sg*2.6);B.mat(T.STONE,[1,.92,.8],1.6);B.box(x0,fy-1.5,zc-1,x1,fy+WY,zc+2.2,'tnsew');col(x0,zc-1,x1,zc+.8,fy-1,fy+WY-.02);fl(x0,zc-1,x1,zc+2.2);F.push([Math.min(xa,e),zc-1,Math.max(xa,e),zc+1,1])};
  steps(46.5,1,-299.1);steps(13.5,-1,-299.1);
  for(const q of F)if(!q[4])plat(q[0],q[1],q[2],q[3],fy+WY,true);
  // parapets wherever a path ends in a drop: tall merlons to the outside, a low kerb to the court
  const inside=(x,z)=>F.some(q=>x>q[0]-.02&&x<q[2]+.02&&z>q[1]-.02&&z<q[3]+.02);
  for(const q of F){if(q[4])continue;for(const[ax,az,bx,bz,nx,nz]of[[q[0],q[1],q[2],q[1],0,-1],[q[0],q[3],q[2],q[3],0,1],[q[0],q[1],q[0],q[3],-1,0],[q[2],q[1],q[2],q[3],1,0]]){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/.7)),ux=(bx-ax)/L,uz=(bz-az)/L;for(let k=0;k<n;k++){const a=k/n*L,b=(k+1)/n*L,m=(a+b)/2,x=ax+ux*m,z=az+uz*m;if(inside(x+nx*.35,z+nz*.35))continue;const out=x+nx*2<-19.5||x+nx*2>69.5||z+nz*2>-296||z+nz*2<-351.5,court=!out,h=court?.42:(k%2?1.02:.62),w=court?.2:.34,X0=ax+ux*a-nx*0,Z0=az+uz*a,X1=ax+ux*b-nx*w-(nx?0:0),Z1=az+uz*b-nz*w;const x0=Math.min(X0,X1),x1=Math.max(X0,X1),z0=Math.min(Z0,Z1),z1=Math.max(Z0,Z1);B.mat(T.STONE,court?[.92,.84,.73]:[1,.9,.76],1.5);B.box(x0,fy+WY,z0,x1,fy+WY+h,z1);col(x0,z0,x1,z1,fy+WY-.5,fy+WY+1.25,false)}}}
  // open timber lookouts on the bastions and the gate
  const look=(x0,z0,x1,z1,h=2.75)=>{B.mat(T.WOOD,[.50,.33,.21],1.2,.15);for(const x of[x0,x1])for(const z of[z0,z1]){B.box(x-.11,fy+WY,z-.11,x+.11,fy+WY+h,z+.11,'nsew');col(x-.12,z-.12,x+.12,z+.12,fy+WY,fy+WY+h,false)}for(const z of[z0,z1])B.box(x0-.4,fy+WY+h,z-.1,x1+.4,fy+WY+h+.22,z+.1);for(const x of[x0,x1])B.box(x-.1,fy+WY+h+.02,z0-.4,x+.1,fy+WY+h+.24,z1+.4);B.mat(T.WOOD,[.40,.27,.18],1.6);const a=fy+WY+h+.24,cx=(x0+x1)/2,cz=(z0+z1)/2,e=.75,A=[x0-e,a,z1+e],C=[x1+e,a,z1+e],D=[x1+e,a,z0-e],G=[x0-e,a,z0-e],t=[cx,a+1.5,cz];for(const[p,q]of[[A,C],[C,D],[D,G],[G,A]])B.quad(p,q,t,t);B.mat(T.WOOD,[.62,.45,.30],1);B.quad(A,G,D,C)};
  for(const[x,z]of COR)look(x+1.25,z+1.25,x+5.75,z+5.75);look(26.9,-298.5,33.1,-295.1,2.6);
  B.at(30,0,-295,0,()=>sign(signId('Kharpocho Fort'),-1.5,fy+4.62,1.5,fy+5.98,.45,.1));
  // keep and halls
  batter(0,-348,22,-328,11,1);batter(4,-345,17,-332,16,.6);batter(38,-346,62,-332,7.5,.7);batter(-14,-322,-2,-310,6.5,.6);for(let x=3;x<21;x+=3.4)slit(x,fy+4,-328.45);for(let x=6.5;x<16;x+=3)slit(x,fy+12.6,-332.55);for(let x=41;x<61;x+=3.6)slit(x,fy+3.6,-332.4);for(const x of[-11,-7,-4.5])slit(x,fy+3,-310.35);
  // paved turning court where the fort road ends
  B.mat(T.PAVER,[.72,.66,.58],3,.1);for(let k=0;k<24;k++){const a=k/24*6.283,b=(k+1)/24*6.283,o=(t,q)=>[30+Math.cos(t)*q,fy+.42,-312+Math.sin(t)*q*.86];B.quad([30,fy+.42,-312],o(b,10.5),o(a,10.5),o(a,10.5),false,null,[0,1,0]);B.quad(o(b,10.5),o(b,11.2).map((v,i)=>i===1?v-.5:v),o(a,11.2).map((v,i)=>i===1?v-.5:v),o(a,10.5),false,null,[0,1,0])}
  // old mosque with timber porch
  batter(44,-318,56,-308,4.2,.3);B.mat(T.WOOD,[.55,.37,.23],1.2);for(let x=44.4;x<56;x+=2.8)B.box(x-.13,fy,-305.4,x+.13,fy+3.4,-305.1);B.box(43.6,fy+3.4,-308.2,56.4,fy+3.7,-304.8);B.mat(T.PLAIN,[.1,.4,.28],1,.4);B.loft([[0,1.6],[.8,1.5],[1.6,.9],[2.4,.1]].map(k=>B.ring(50,fy+4.2+k[0],-313,k[1],k[1],4,Math.PI/4)));
  B.mat(T.PLAIN,[.7,.7,.72],1,.5);B.cyl(10.5,fy+16,-338,.09,.05,9,8);
  B.mat(T.PLAIN,[.02,.32,.16],1,.05);const f=[];for(let i=0;i<=1;i++){const a=[];for(let k=0;k<=12;k++)a.push([10.6+k*.33,fy+22.3+i*2.5-.02*k,-338+Math.sin(k*.9)*.22]);f.push(a)}B.loft(f,{closed:false});B.mat(T.PLAIN,[.95,.95,.93],1,.05);B.quad([10.6,fy+22.3,-337.97],[11.6,fy+22.28,-337.75],[11.6,fy+24.78,-337.75],[10.6,fy+24.8,-337.97]);}
 world.builder=B;return B}
