// fields.js : farmland in the valleys and in the open ground round the town, the player's farm beds, crop models, the farm yard and K2-Showroom.
'use strict';
// price of a bed's seed, what one unit sells for, units per bed, seconds to ripen, farm level needed, experience
const CROPS={
 potato:{name:'Potatoes',ur:'آلو',seed:50,price:55,n:4,t:45,lvl:1,xp:2,c:[.40,.56,.24],h:.55},
 wheat:{name:'Wheat',ur:'گندم',seed:120,price:95,n:5,t:75,lvl:2,xp:4,c:[.60,.72,.30],ripe:[1,.80,.38],h:.95,stalk:1},
 tomato:{name:'Tomatoes',ur:'ٹماٹر',seed:260,price:165,n:6,t:110,lvl:3,xp:7,c:[.36,.54,.22],h:.95,fruit:[.86,.12,.06]},
 maize:{name:'Maize',ur:'مکئی',seed:500,price:440,n:5,t:150,lvl:4,xp:11,c:[.46,.66,.24],h:1.75,stalk:1,cob:1},
 saffron:{name:'Saffron',ur:'زعفران',seed:1500,price:2000,n:3,t:240,lvl:5,xp:22,c:[.34,.50,.26],h:.32,flower:[.46,.24,.72]}};
const BED=2.5,FARMS=[],BEDS=[],FIELDS=[],PLACES={},SHOW=[];
// may this patch of ground be farmed? works in the town, on the plain below the fort and on the valley floors
function landFree(p,gap){const nx=Math.ceil(p.hx/2),nz=Math.ceil(p.hz/2);for(let i=-nx;i<=nx;i++)for(let j=-nz;j<=nz;j++){const u=i/nx*p.hx,v=j/nz*p.hz,x=p.x+p.ux*u+p.vx*v,z=p.z+p.uz*u+p.vz*v,q=streetAt(x,z),r=roadAt(x,z);if(q.ew<gap||r&&r[0]<r[3].w+(Math.abs(x)>318?8.6:gap+2))return false;if(Math.abs(x)<316&&z<294){if(z<-176&&(z<-440||groundH(x,z)>.25))return false}else if(flatD(x,z)>-.01&&!(flatD(x+2,z)<=0&&flatD(x-2,z)<=0&&flatD(x,z+2)<=0&&flatD(x,z-2)<=0))return false}
 for(const q of PLOTS)if(Math.hypot(q.x-p.x,q.z-p.z)<q.hx+q.hz+p.hx+p.hz&&satHit(p,q))return false;return true}
const rectPlot=(x,z,a,w,d)=>plot(x,z,a,w,-d/2,d/2);
function buildFields(B,R,col,plat,sign){const r=(a=1,b)=>b===undefined?R()*a:a+R()*(b-a),pick=a=>a[R()*a.length|0],gy=(x,z)=>groundH(x,z);
 // ---- the farm yard and four plots of beds, one in each eastern block
 const fit=(x0,x1,z0,z1,w,d,cx,cz)=>{let b=1e9,o=null;for(let x=x0+w/2;x<=x1-w/2;x+=2)for(let z=z0+d/2;z<=z1-d/2;z+=2){const e=Math.hypot(x-cx,z-cz);if(e>=b)continue;const p=rectPlot(x,z,0,w,d);if(landFree(p,1.5)){b=e;o=p}}if(o)PLOTS.push(o);return o};
 const yard=fit(322,380,14,70,22,17,340,26);if(yard)PLACES.yard={x:yard.x,z:yard.z};
 [[320,400,30,100,346,72],[320,410,100,200,350,130],[400,500,0,100,430,46],[405,500,100,205,438,130]].forEach((q,i)=>{const p=fit(q[0],q[1],q[2],q[3],7*BED+2,6*BED+2,q[4],q[5]);if(!p){console.warn('no farm',i);return}FARMS.push({x:p.x,z:p.z,i});for(let a=0;a<7;a++)for(let b=0;b<6;b++)BEDS.push({x:p.x+(a-3)*BED,z:p.z+(b-2.5)*BED,f:i,s:0,c:null,g:0,w:0,k:BEDS.length})});
 B.group='Fields';for(const f of FARMS){const X=7*BED/2+.9,Z=6*BED/2+.9;B.mat(T.DIRT,[.62,.50,.38],3,.05);B.quad([f.x-X,.16,f.z+Z],[f.x+X,.16,f.z+Z],[f.x+X,.16,f.z-Z],[f.x-X,.16,f.z-Z]);B.mat(T.WOOD,[.60,.44,.29],1.1);for(let i=0;i<=8;i++)for(const s of[-1,1]){const x=f.x-X+i/8*X*2;B.box(x-.05,.1,f.z+s*Z-.05,x+.05,.75,f.z+s*Z+.05);}
  for(const s of[-1,1])for(const y of[.38,.62]){B.box(f.x-X,y,f.z+s*Z-.025,f.x-1.3,y+.07,f.z+s*Z+.025);B.box(f.x+1.3,y,f.z+s*Z-.025,f.x+X,y+.07,f.z+s*Z+.025)}}
 // ---- working fields of other farmers: a coloured patch always, plants close up
 const KD={wheat:[[1,.80,.40],T.CORN,.85,[.80,.66,.34]],green:[[.60,.70,.38],T.CORN,.62,[.50,.58,.26]],potato:[[.44,.58,.28],T.CROP,.42,[.46,.45,.28]],maize:[[.50,.62,.32],T.CORN,1.7,[.42,.50,.22]],clover:[[.46,.66,.28],T.CROP,.26,[.40,.54,.22]],plough:[null,0,0,[.56,.45,.34]]},KS=['wheat','green','potato','maize','wheat','clover','plough'];
 const field=(p,kind)=>{PLOTS.push(p);FIELDS.push({p,kind});const K=KD[kind],at=(u,v,h=0)=>{const x=p.x+p.ux*u+p.vx*v,z=p.z+p.uz*u+p.vz*v;return[x,gy(x,z)+.06+h,z]},nx=Math.max(1,Math.round(p.hx/3)),nz=Math.max(1,Math.round(p.hz/3));B.group='Fields';B.mat(T.DIRT,[1,1,1],3,.05);
  const cc=q=>{const f=.86+.28*noise(q[0]*.13,q[2]*.13,0,811);return K[3].map(v=>v*f)};for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u0=-p.hx+i/nx*2*p.hx,u1=-p.hx+(i+1)/nx*2*p.hx,v0=-p.hz+j/nz*2*p.hz,v1=-p.hz+(j+1)/nz*2*p.hz,Q=[at(u0,v1),at(u1,v1),at(u1,v0),at(u0,v0)];B.quad(...Q,false,Q.map(cc))}
  // low earth bank round the edge
  B.mat(T.DIRT,[.66,.57,.43],2,.05);for(const[a,b,c,d]of[[-1,1,1,1],[-1,-1,1,-1],[-1,-1,-1,1],[1,-1,1,1]]){const n=Math.ceil((a===c?p.hz:p.hx)/2.5),A=[],ox=a===c?p.ux:p.vx,oz=a===c?p.uz:p.vz;for(let i=0;i<=n;i++){const u=lerp(a,c,i/n)*p.hx,v=lerp(b,d,i/n)*p.hz,q=at(u,v),h=.07+.06*noise(q[0]*.6,q[2]*.6,0,812);A.push([-.5,-.2,.2,.5].map((e,m)=>[q[0]+ox*e,q[1]+(m%3?h:-.04),q[2]+oz*e]))}for(let i=0;i<n;i++)for(let m=0;m<3;m++)B.quad(A[i][m],A[i+1][m],A[i+1][m+1],A[i][m+1],false,null,[ox*(m-1)*.35,1,oz*(m-1)*.35])}
  if(!K[0]){B.group='Crops';B.mat(T.DIRT,[.50,.40,.30],1.6,.05);for(let v=-p.hz+.8;v<p.hz-.5;v+=1.1){const n=Math.ceil(p.hx/2),A=[];for(let i=0;i<=n;i++){const u=lerp(-p.hx+.6,p.hx-.6,i/n);A.push([at(u,v-.34),at(u,v,.17),at(u,v+.34)])}B.loft(A,{closed:false})}return}
  B.group='Crops';const sp=kind==='maize'?1.15:.92,cw=kind==='maize'?1.5:1.35;for(let v=-p.hz+.7;v<p.hz-.4;v+=sp)for(let u=-p.hx+.6+r(.4);u<p.hx-.7;u+=cw*.92){const a=at(u,v+r(-.12,.12),-.05),h=K[2]*r(.86,1.12),t=r(-.22,.22),c=Math.cos(t)*cw/2,s=Math.sin(t)*cw/2,f=r(.82,1.12),dx=p.ux*c+p.vx*s,dz=p.uz*c+p.vz*s,l=r(-.10,.10);B.mat(K[1],K[0].map(q=>q*f),1,.08);B.quad([a[0]-dx,a[1],a[2]-dz],[a[0]+dx,a[1],a[2]+dz],[a[0]+dx+p.vx*l,a[1]+h,a[2]+dz+p.vz*l],[a[0]-dx+p.vx*l,a[1]+h,a[2]-dz+p.vz*l],true,null,[p.vx*.25,1,p.vz*.25])}};
 // the valleys and the plain north of the town: a patchwork of straight fields
 let k=0;for(const[x0,x1,z0,z1,w,d,g]of[[321,509,-14,214,30,22,1.2],[321,509,-14,214,16,14,1],[-560,-322,-219,-62,34,24,2.4],[-560,-322,-219,-62,18,16,2],[-312,316,-300,-182,44,30,3],[-312,316,-300,-182,24,20,2.4]])for(let z=z0+d/2;z<=z1-d/2;z+=d+1.6)for(let x=x0+w/2+((z-z0)/(d+1.6)|0)%2*3;x<=x1-w/2;x+=w+1.6){const p=rectPlot(x,z,0,w,d);if(PLACES.lot&&Math.hypot(x+450,z+140)<52)continue;if(landFree(p,g))field(p,KS[(k++*3+((z|0)&3))%7])}
 // then fill what is left with whatever size fits
 for(const[x0,x1,z0,z1,g,n]of[[322,508,-13,213,1.2,60],[-600,-322,-219,-62,2,60],[-316,316,-436,-181,2.4,64]])for(const[w,d]of[[36,26],[26,20],[18,14],[12,10]])for(let i=0,c=0;i<260&&c<n/3;i++){const p=rectPlot(r(x0+w/2,x1-w/2),r(z0+d/2,z1-d/2),0,w,d);if(landFree(p,g)){field(p,KS[(k++*3+(i&3))%7]);c++}}
 // open pockets inside the town, turned to line up with the nearest street
 for(const[w,d,n]of[[40,28,9],[30,20,14],[20,15,18]])for(let i=0,c=0;i<1500&&c<n;i++){const x=r(-300,300),z=r(-164,280),q=streetAt(x,z);if(q.ew<d/2+1.4)continue;let b=1e9,S=null;for(const R0 of STREETS)if(!R0.out)for(let s=0;s<R0.P.length-1;s+=3){const e=(R0.P[s][0]-x)**2+(R0.P[s][1]-z)**2;if(e<b){b=e;S=[R0.P[s],R0.P[s+1]]}}const a=Math.atan2(S[1][0]-S[0][0],S[1][1]-S[0][1])+Math.PI/2,p=rectPlot(x,z,a,w,d);if(Math.abs(x)+w/2>312||!plotFree(p,1.6)||!landFree(p,1.6))continue;c++;field(p,KS[(k++*2+i)%7])}
 // ---- farm yard: stone cottage, produce stall under a cloth roof, sacks and tools
 if(yard){const Y=yard;B.group='Buildings';B.at(Y.x,.1,Y.z,0,()=>{B.mat(T.DIRT,[.80,.71,.57],4);B.quad([-10.5,.05,8],[10.5,.05,8],[10.5,.05,-8],[-10.5,.05,-8]);
   B.mat(T.STONE,[1,.92,.80],1.8);B.box(-9.6,-.3,-7.4,-1.6,3,-2.2,'nsew');col(-9.6,-7.4,-1.6,-2.2,0,3.6);B.mat(T.WOOD,[.50,.34,.22],1.2);B.box(-10,3,-7.8,-1.2,3.18,-1.4);B.mat(T.DIRT,[.86,.76,.60],2);B.quad([-10,3.19,-1.4],[-1.2,3.19,-1.4],[-1.2,3.19,-7.8],[-10,3.19,-7.8]);B.mat(T.WOOD,[.42,.26,.16],1);B.box(-6.4,0,-2.24,-5.2,2.2,-2.12);for(const x of[-8.6,-3.6]){B.box(x-.6,1,-2.24,x+.6,2.2,-2.12);B.mat(T.PLAIN,[.10,.14,.17],1,.8);B.box(x-.46,1.12,-2.13,x+.46,2.08,-2.08,'s');B.mat(T.WOOD,[.42,.26,.16],1)}for(const x of[-9.7,-5.6,-1.5])B.box(x-.08,0,-1.6,x+.08,3,-1.44);
   for(let i=0;i<6;i++){B.mat(T.PLAIN,[[.95,.55,.12],[.9,.42,.08]][i%2],1,.3);B.ball(-8.8+i*.75,3.32,-3.2,.26,.10,.2,8,4)}
   // stall
   B.mat(T.WOOD,[.62,.45,.30],1.1);B.box(2,.0,-3.2,8,.92,-2.1);col(2,-3.2,8,-2.1,0,1.1,false);for(const x of[1.9,8.1])for(const z of[-4.6,-1.9]){B.box(x-.06,0,z-.06,x+.06,2.7,z+.06)}for(let i=0;i<8;i++){B.mat(T.PLAIN,i%2?[.93,.92,.87]:[.16,.46,.30],1,.05);const a=1.7+i*.8,b=a+.8;B.quad([a,2.55,-1.4],[b,2.55,-1.4],[b,2.95,-5],[a,2.95,-5]);B.quad([a,2.55,-1.4],[a,2.32,-1.38],[b,2.32,-1.38],[b,2.55,-1.4])}
   [[.80,.66,.40],[.86,.14,.07],[.93,.72,.2],[.55,.68,.25]].forEach((c,q)=>{B.mat(T.WOOD,[.70,.54,.36],1);B.box(2.25+q*1.45,.92,-3.05,3.45+q*1.45,1.12,-2.25);for(let i=0;i<14;i++){B.mat(T.PLAIN,c.map(v=>v*r(.85,1.12)),1,.35);B.ball(2.42+q*1.45+(i%5)*.215,1.16+(i>9?.1:0),-2.9+((i/5)|0)%3*.26,.10,.085,.10,7,4)}});
   B.mat(T.CLOTH,[.82,.70,.48],1);for(const[x,z]of[[9.3,-3],[9.4,-4],[-.6,-6.6],[.4,-6.8],[.0,-5.7]]){B.ball(x,.42,z,.36,.46,.32,9,6);col(x-.3,z-.3,x+.3,z+.3,0,.9,false)}
   sign(signId('Farm Store'),2.6,2.95,7.4,4.35,-3.2,.25)});PLACES.store={x:Y.x+5,z:Y.z-.9};PLACES.tractor={x:Y.x-5.5,z:Y.z+4.4}}
 return{}}
// ---- K2-Showroom. Local frame: glass front at z=0 looking to +z, floor 36 by 20 m
function buildShowroom(B,col,plat,sign){const W=18,D=20,H=6.2,cx=-452,z0=-141,wh=[.94,.94,.93],dk=[.11,.12,.14];PLOTS.push(rectPlot(cx,-141,Math.PI,40,44));PLACES.lot=[];PLACES.show={x:cx,z:z0};
 B.group='Buildings';B.at(cx,.1,z0,Math.PI,()=>{
  // forecourt with parking bays
  B.mat(T.PAVER,[.62,.62,.63],3,.15);for(let x=-19;x<19;x+=9.5)B.quad([x,.07,10.6],[x+9.5,.07,10.6],[x+9.5,.07,0],[x,.07,0]);B.mat(T.PLASTER,[.9,.9,.88],3,.2);for(let i=0;i<=10;i++){const x=-18+i*3.6;if(Math.abs(x)<3.4)continue;B.quad([x-.06,.085,9.4],[x+.06,.085,9.4],[x+.06,.085,4.4],[x-.06,.085,4.4],false,null,[0,1,0])}
  for(let i=0;i<10;i++){const x=-16.2+i*3.6;if(Math.abs(x)<3.4)continue;const p=M4.pt(B.M,[x,0,6.9]);PLACES.lot.push([p[0],p[2]])}
  // floor, walls, roof
  B.mat(T.PLAIN,[.83,.83,.84],1,.82);for(let x=-W;x<W;x+=3)for(let z=-D;z<0;z+=2.5)B.quad([x+.01,.16,z+2.49],[x+2.99,.16,z+2.49],[x+2.99,.16,z+.01],[x+.01,.16,z+.01]);B.mat(T.PLAIN,[.45,.45,.47],1,.4);B.box(-W-.3,-.6,-D-.3,W+.3,.155,.35,'tnsew');plat(-W-.3,-D-.3,W+.3,.35,.16);
  B.mat(T.PLASTER,wh,3,.2);B.box(-W-.3,.1,-D-.3,W+.3,H,-D);B.box(-W-.3,.1,-D,-W,H,-6);B.box(W,.1,-D,W+.3,H,-6);col(-W-.3,-D-.3,W+.3,-D,0,H);col(-W-.3,-D,-W,.1,0,H);col(W,-D,W+.3,.1,0,H);
  B.mat(T.PLAIN,dk,1,.6);B.box(-W-.9,H,-D-.6,W+.9,H+.35,2.2);B.box(-W-.9,H+.35,1.6,W+.9,H+2.1,2.2);B.mat(T.PLAIN,[.86,.62,.16],1,.7,.25);B.box(-W-.92,H+.30,2.2,W+.92,H+.40,2.24);
  sign(signId('K2-Showroom'),-3.2,H+.5,3.2,H+2.0,2.23,.75);B.mat(T.PLAIN,[1,1,1],1,.4,.35);for(const s of[-1,1])B.loft([0,1].map(k=>[[s*5,H+.62],[s*7,H+1.75],[s*7.9,H+1.25],[s*8.8,H+1.92],[s*11.4,H+.62]].map(p=>[p[0],k?p[1]:H+.55,2.225])),{closed:false});
  // glass front with slim mullions and a wide way in
  const GL=()=>B.mat(T.PLAIN,[.16,.22,.26],1,.97);B.mat(T.PLAIN,dk,1,.6);for(let i=0;i<=12;i++){const x=-W+i*3;if(Math.abs(x)<2.9)continue;B.box(x-.06,.16,-.1,x+.06,H,.06)}B.box(-W,.16,-.1,-3,.34,.06);B.box(3,.16,-.1,W,.34,.06);B.box(-W,3.35,-.09,W,3.47,.05);for(const x of[-3,3])B.box(x-.14,.16,-.2,x+.14,3.47,.16);GL();for(let i=0;i<4;i++){B.box(-2.95+i*1.48,3.47,-.03,-1.5+i*1.48,H,-.01)}
  for(const s of[-1,1]){const a=s<0?-W:3,b=s<0?-3:W;col(a,-.12,b,.08,0,H,false)}for(const s of[-1,1])for(let z=-5.9;z<0;z+=2.95){B.mat(T.PLAIN,dk,1,.6);B.box(s*(W+.15)-.07,.16,z-.05,s*(W+.15)+.07,H,z+.05)}
  B.mat(T.PLAIN,[.92,.92,.92],1,.2);B.quad([-W,H-.02,-D],[W,H-.02,-D],[W,H-.02,0],[-W,H-.02,0],false,null,[0,-1,0]);B.mat(T.PLAIN,[1,.98,.94],1,.3,.95);for(let i=-2;i<=2;i++)for(const z of[-15.5,-9.5,-3.6])B.box(i*7-2.3,H-.12,z-.09,i*7+2.3,H-.05,z+.09,'nsewb');
  // feature wall with the mountain, price desk, plinths
  B.mat(T.PLAIN,[.13,.24,.33],1,.3);B.box(-9,.16,-D+.02,9,5.4,-D+.08,'sew');B.mat(T.PLAIN,[.93,.95,.97],1,.3,.12);B.quad([-6.4,.9,-D+.1],[6.4,.9,-D+.1],[1.6,4.4,-D+.1],[-.2,4.9,-D+.1]);B.mat(T.PLAIN,[.62,.72,.80],1,.3,.06);B.quad([-.2,4.9,-D+.11],[.5,3.2,-D+.11],[-.6,1.9,-D+.11],[1.6,.9,-D+.11]);B.quad([-6.4,.9,-D+.105],[-.2,.9,-D+.105],[-2.6,2.0,-D+.105],[-3.9,2.3,-D+.105]);
  B.mat(T.PLAIN,[.88,.62,.18],1,.5,.2);B.box(-9,.16,-D+.09,9,.26,-D+.14);B.mat(T.WOOD,[.55,.38,.25],1.2,.4);B.box(-1.9,.16,-17.4,1.9,1.2,-16.6);B.mat(T.PLAIN,[.95,.95,.95],1,.8);B.box(-2,1.2,-17.5,2,1.27,-16.5);col(-1.9,-17.4,1.9,-16.6,0,1.3,false);
  const put=(k,x,z,a,q)=>{B.mat(T.PLAIN,[.24,.25,.28],1,.75);B.cyl(x,.16,z,q,q-.05,.14,40);B.mat(T.PLAIN,[1,.92,.75],1,.4,.7);{const n=40;for(let i=0;i<n;i++){const p=t=>[x+Math.cos(t)*(q+.03),.20,z+Math.sin(t)*(q+.03)],a=i/n*6.283,b=(i+1)/n*6.283,u=p(a),v=p(b);B.quad(v,u,[u[0],.235,u[2]],[v[0],.235,v[2]])}}const m=M4.pt(B.M,[x,.30,z]);SHOW.push({k,x:m[0],z:m[2],y:m[1],dir:a+Math.PI,q});plat(x-q*.7,z-q*.7,x+q*.7,z+q*.7,.30)};
  put('gilas',-13.6,-4.6,.5,2.5);put('satpara',-7,-5.6,.35,2.8);put('deosai',13.4,-4.8,-.5,2.8);put('baltoro',6.8,-5.6,-.35,2.8);put('summit',0,-12.2,.0,3);
  put('b70',-15.4,-11,.7,1.35);put('b150',-11.6,-14.2,.7,1.35);put('b400',11.6,-14.2,-.7,1.4);put('b900',15.4,-11,-.7,1.4)});
 for(const q of[-13,-5,5,13])world.lamps.push([cx+q,4.6,z0+8]);world.lamps.push([cx-9,4.4,z0-5],[cx+9,4.4,z0-5]);PLACES.desk={x:cx,z:z0+15.6}}
// ---- the player's beds: soil and plants at each stage, drawn as separate small models
function cropModels(mesh){const M={},r=rng(909),mk=f=>{const B=new Builder(1e6);B.fixed='c';f(B);return mesh([...B.chunks.values()][0])},rows=[-.72,0,.72];
 const soil=(c,g)=>mk(B=>{B.mat(T.DIRT,c,1.6,g);const h=BED/2-.10;B.quad([-h,.07,h],[h,.07,h],[h,.07,-h],[-h,.07,-h]);for(const z of rows){const A=[];for(let i=0;i<=6;i++){const x=lerp(-h,h,i/6),k=i%6?1:.3;A.push([[x,.06,z-.33],[x,.06+.15*k+.02*hash2(i,z*9|0,3),z-.08],[x,.06+.15*k,z+.08],[x,.06,z+.33]])}B.loft(A,{closed:false})}});
 M.dry=soil([.52,.41,.31],.05);M.wet=soil([.27,.20,.15],.22);
 for(const k in CROPS){const C=CROPS[k];M[k]=[0,1,2,3].map(s=>mk(B=>{const f=[.20,.5,.85,1][s],h=C.h*f,ripe=s===3,c=ripe&&C.ripe?C.ripe:C.c,n=k==='maize'?4:k==='saffron'?7:5;for(const z of rows)for(let i=0;i<n;i++){const x=lerp(-BED/2+.35,BED/2-.35,(i+.5)/n)+(r()-.5)*.1,Z=z+(r()-.5)*.1,w=(C.stalk?.46:.62)*(.5+.5*f)*(k==='saffron'?.5:1)*(k==='maize'?1.25:1),t=r()*3;
   for(let q=0;q<2;q++){const a=t+q*1.57,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2,b=.82+.3*r();B.mat(C.stalk&&s>0?T.CORN:T.CROP,c.map(v=>v*b*(s===0?1.15:1)),1,.1);B.quad([x-dx,.13,Z-dz],[x+dx,.13,Z+dz],[x+dx,.13+h,Z+dz],[x-dx,.13+h,Z-dz],true,null,[0,1,0])}
   if(ripe&&C.fruit)for(let q=0;q<4;q++){B.mat(T.PLAIN,C.fruit.map(v=>v*(.85+.3*r())),1,.6);const a=r()*6.3;B.ball(x+Math.cos(a)*.2,.3+r()*.5,Z+Math.sin(a)*.2,.05,.046,.05,7,5)}
   if(ripe&&C.cob&&i%1===0){B.mat(T.PLAIN,[.95,.74,.2],1,.4);B.ball(x+.09,.95+r()*.2,Z,.045,.14,.045,7,5)}
   if(ripe&&C.flower)for(let q=0;q<3;q++){const a=r()*6.3,X=x+Math.cos(a)*.09,Y=.13+h*(.75+.4*r()),ZZ=Z+Math.sin(a)*.09;for(let e=0;e<5;e++){const u=e*1.257+a,p=[X+Math.cos(u)*.055,Y+.05,ZZ+Math.sin(u)*.055];B.mat(T.PLAIN,C.flower,1,.2);B.quad([X,Y,ZZ],[X+Math.cos(u-.5)*.035,Y+.03,ZZ+Math.sin(u-.5)*.035],p,[X+Math.cos(u+.5)*.035,Y+.03,ZZ+Math.sin(u+.5)*.035],false,null,[0,1,0])}B.mat(T.PLAIN,[.92,.28,.06],1,.3);B.box(X-.005,Y,ZZ-.005,X+.005,Y+.06,ZZ+.005)}
   if(ripe&&k==='potato'&&i%2===0){B.mat(T.PLAIN,[.78,.62,.40],1,.15);B.ball(x+.12,.15,Z+.12,.065,.05,.055,7,5)}}}))}
 // a glowing crystal to collect and the light column over the current goal
 M.gem=mk(B=>{B.mat(T.PLAIN,[.45,.85,1],1,.95,.65);const q=B.ring(0,.55,0,.17,.17,6);for(let i=0;i<6;i++){const a=q[i],b=q[(i+1)%6];B.mat(T.PLAIN,i%2?[.45,.85,1]:[.30,.65,.95],1,.95,.6);B.quad(b,a,[0,.98,0],[0,.98,0]);B.quad(a,b,[0,.12,0],[0,.12,0])}});
 M.beam=mk(B=>{for(let k=0;k<2;k++){B.mat(T.PLAIN,[1,.74,.22],1,.1,1);const s=.16,y=3.1+k*.5,w=.42-k*.14;B.quad([-w,y+.45,0],[0,y,0],[w,y+.45,0],[0,y+.18,0],false,null,[0,0,1]);B.quad([0,y+.45,-w],[0,y,0],[0,y+.45,w],[0,y+.18,0],false,null,[1,0,0])}});
 return M}
