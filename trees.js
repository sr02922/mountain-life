// trees.js : the trees of Baltistan. Each one grows a trunk, limbs and twigs, then carries sprigs of leaves and, on fruit trees, fruit.
'use strict';
// bark, leaf colour, fruit colour and size, crown: spread (share of height), clear trunk, lean of the limbs, number of limbs
const TREES={
 apricot:{bark:[.50,.36,.29],leaf:[[.60,.68,.36],[.68,.71,.37],[.55,.62,.33]],fruit:[.95,.52,.10],fs:.052,h:[5,7.4],sp:.56,clear:.25,up:.62,limbs:6,tr:.032,card:1.15},
 mulberry:{bark:[.58,.47,.36],leaf:[[.44,.55,.29],[.49,.59,.31],[.40,.50,.27]],fruit:[.16,.05,.12],fs:.036,h:[7,10.5],sp:.47,clear:.28,up:.85,limbs:7,tr:.036,card:1.5},
 cherry:{bark:[.42,.27,.24],leaf:[[.43,.55,.32],[.48,.59,.34],[.40,.50,.30]],fruit:[.62,.04,.07],fs:.034,h:[5.5,8],sp:.38,clear:.30,up:1.15,limbs:6,tr:.026,card:1.1},
 apple:{bark:[.52,.46,.40],leaf:[[.49,.59,.35],[.55,.64,.38],[.46,.55,.33]],fruit:[.80,.10,.07],fs:.062,h:[4.2,5.8],sp:.58,clear:.26,up:.55,limbs:6,tr:.036,card:1.05},
 walnut:{bark:[.62,.58,.52],leaf:[[.54,.62,.33],[.60,.67,.36]],h:[9,13],sp:.46,clear:.26,up:.8,limbs:7,tr:.036,card:1.8}};
function makeTrees(B,R,col){const r=(a=1,b)=>b===undefined?R()*a:a+R()*(b-a),pick=a=>a[R()*a.length|0];
 // a sprig: one leaf card growing from p along d
 const sprig=(L,p,d,s,w,n)=>{const q=V.norm(V.cross(d,V.norm([r(-1,1),r(-1,1),r(-1,1)]))),a=V.mul(q,w*.5),e=V.add(p,V.mul(d,s));B.quad(V.sub(p,a),V.add(p,a),V.add(e,a),V.sub(e,a),true,null,n)};
 const limb=(p,q,r0,r1,sag,n=6)=>{const k=3,P=[];for(let i=0;i<=k;i++){const t=i/k;P.push([lerp(p[0],q[0],t)+(i&&i<k?r(-.06,.06)*V.len(V.sub(q,p)):0),lerp(p[1],q[1],t)+sag*4*t*(1-t),lerp(p[2],q[2],t)+(i&&i<k?r(-.06,.06)*V.len(V.sub(q,p)):0)])}B.tube(P,P.map((_,i)=>lerp(r0,r1,i/k)),n);return P};
 const trunkCol=(x,y,z,q)=>{B.push(M4.trans(x,y,z));col(-q,-q,q,q,-.5,3,false);B.pop()};
 function broad(kind,x,z,h){const K=TREES[kind],y=groundH(x,z)-.12,tn=r(.86,1.1),lc=pick(K.leaf),g=B.group;h=h||r(...K.h);const tr=h*K.tr,top=[x+r(-.05,.05)*h,y+h*(K.clear+.16),z+r(-.05,.05)*h];
  B.mat(T.BARK,K.bark.map(v=>v*tn),1.1,.06);
  // flared foot
  const f=[];for(const[t,q]of[[0,1.75],[.06,1.22],[.3,1],[.62,.86],[1,.72]])f.push(B.ring(lerp(x,top[0],t),lerp(y,top[1],t),lerp(z,top[2],t),tr*q,tr*q,8));B.loft(f);
  const c=[top[0],y+h*(K.clear+(1-K.clear)*.5),top[2]],ry=h*(1-K.clear)*.5,rx=h*K.sp*.92,a0=r(6.283),tips=[];
  for(let i=0;i<=K.limbs;i++){const lead=i===K.limbs,a=a0+i*6.283/K.limbs+r(-.3,.3),l=lead?0:rx*r(.55,.75),s=lerp(top[1],y+h*K.clear,lead?0:r(.0,.75)),p=[lerp(x,top[0],(s-y)/(top[1]-y)),s,lerp(z,top[2],(s-y)/(top[1]-y))],q=[p[0]+Math.cos(a)*l,Math.min(y+h*.86,s+(lead?ry*1.15:l*K.up*r(.8,1.2)+ry*.2)),p[2]+Math.sin(a)*l];B.mat(T.BARK,K.bark.map(v=>v*tn),1,.06);limb(p,q,tr*(lead?.62:.5),tr*.24,l*.06);tips.push(q,V.lerp(p,q,.62));
   for(let k=0;k<3;k++){const b=a+(k-1)*.85+r(-.3,.3),m=rx*r(.32,.5),w=V.lerp(p,q,r(.6,.98)),e=[w[0]+Math.cos(b)*m,Math.min(y+h*.93,w[1]+m*r(.15,1)*K.up),w[2]+Math.sin(b)*m];limb(w,e,tr*.24,tr*.09,m*.05,4);tips.push(e,V.lerp(w,e,.5))}}
  // leaves gather round the twigs and fill the crown
  const put=(p,sc)=>{const n0=[(p[0]-c[0])/rx,(p[1]-c[1])/ry,(p[2]-c[2])/rx],o=Math.min(1,V.len(n0)),n=V.norm([n0[0],n0[1]+.45,n0[2]]),d=V.norm([n0[0]+r(-.7,.7),n0[1]*.7+r(-.45,.75),n0[2]+r(-.7,.7)]),k=(.52+.42*o)*(.84+.24*n[1])*r(.84,1.14)*tn;B.mat(T.SPRIG,lc.map((v,i)=>v*k*(i===0?r(.92,1.12):1)),1,.12);const s=K.card*sc*r(.8,1.2)*Math.sqrt(h/6);sprig(T.SPRIG,V.sub(p,V.mul(d,s*.35)),d,s,s*.95,n)};
  for(const t of tips)for(let i=0;i<3;i++)put([t[0]+r(-.35,.35),t[1]+r(-.25,.4),t[2]+r(-.35,.35)],1);
  for(let i=0;i<52;i++){const a=r(6.283),b=Math.asin(r(-.5,1)),q=r(.62,.95)*(1+.13*Math.sin(a*3+x)+.1*Math.sin(b*5+z));put([c[0]+Math.cos(a)*Math.cos(b)*rx*q,c[1]+Math.sin(b)*ry*q,c[2]+Math.sin(a)*Math.cos(b)*rx*q],1.08)}
  if(K.fruit){B.group='HouseDetail';for(let i=0;i<(kind==='cherry'||kind==='mulberry'?34:26);i++){const t=tips[r(tips.length)|0],s=K.fs*r(.85,1.15)*1.2,p=[t[0]+r(-.4,.4),t[1]-r(.05,.42),t[2]+r(-.4,.4)],k=r(.8,1.12);B.mat(T.PLAIN,[K.fruit[0]*k,K.fruit[1]*k*r(.75,1.2),K.fruit[2]*k],1,.55);B.ball(...p,s,s*(kind==='mulberry'?1.5:1),s,6,3);if(kind==='cherry')B.ball(p[0]+s*1.7,p[1]-s*.5,p[2]+s*.6,s,s,s,6,3)}B.group=g}
  trunkCol(x,y,z,tr*1.1)}
 // Lombardy poplar: tight column, upright sprigs, pale trunk
 function poplar(x,z,h){const y=groundH(x,z)-.12,gold=R()<.16,tn=r(.85,1.1),lx=r(-.02,.02)*h;h=h||r(12,20);B.mat(T.BARK,[.80*tn,.77*tn,.68*tn],1.2,.05);B.loft([0,.03,.2,.55,.92].map((t,i)=>B.ring(x+lx*t,y+h*t,z,h*[.021,.0145,.012,.008,.002][i],h*[.021,.0145,.012,.008,.002][i],7)));
  const n=Math.round(h*5.6);for(let i=0;i<n;i++){const t=(i+.5)/n,q=h*.062*(.32+Math.sin(Math.PI*Math.min(1,t*.94+.1))**.7)*r(.35,1),a=i*2.4+r(-.4,.4),k=(.62+.4*r())*(.82+.25*t)*tn,d=V.norm([Math.cos(a)*.34,1,Math.sin(a)*.34]);B.mat(T.SPRIG,gold?[.90*k,.74*k,.33*k]:[.55*k,.63*k,.36*k],1,.12);const s=(1.15+h*.022)*r(.85,1.15);sprig(T.SPRIG,[x+lx*t+Math.cos(a)*q,y+h*(.09+.86*t)-s*.4,z+Math.sin(a)*q],d,s,s*.72,V.norm([Math.cos(a),.35,Math.sin(a)]))}trunkCol(x,y,z,.24)}
 // tall mountain pine: straight trunk, whorls of drooping branches, narrow top
 function pine(x,z,h,snow=0){const y=groundH(x,z)-.3,tn=r(.8,1.12);h=h||r(15,26);const cl=r(.10,.24);B.mat(T.BARK,[.52*tn,.38*tn,.28*tn],1.4,.05);B.loft([0,.025,.3,.7,1].map((t,i)=>B.ring(x,y+h*t,z,h*[.024,.016,.0125,.006,.0008][i],h*[.024,.016,.0125,.006,.0008][i],8)));
  const lv=Math.round(h*.95);for(let i=0;i<lv;i++){const t=cl+(1-cl)*(i/lv)**.92,L=h*.185*(1-(t-cl)/(1-cl))**.82*r(.86,1.1)+.28,m=t>.86?4:t>.6?5:6,a0=i*1.9+r(.5);for(let k=0;k<m;k++){const a=a0+k*6.283/m+r(-.18,.18),l=L*r(.82,1.1),dr=lerp(-.34,.42,t)+r(-.08,.08),d=V.norm([Math.cos(a),dr,Math.sin(a)]),sd=[-Math.sin(a),0,Math.cos(a)],p=[x,y+h*t,z],e=V.add(p,V.mul(d,l)),w=l*.40+.1,c=(.58+.38*t)*r(.84,1.14)*tn,sn=snow*r(.3,1);B.mat(T.NEEDLE,[.36*c,.54*c,.34*c,sn],1,.08);const n=V.norm([Math.cos(a)*.55,1,Math.sin(a)*.55]);
     // two leaves folded like a shallow roof give each branch thickness
     const A=V.mul(sd,w),dn=[0,-w*.42,0];B.quad(V.sub(V.add(p,dn),A),p,e,V.sub(V.add(e,dn),A),[0,0,.5,1],null,n);B.quad(p,V.add(V.add(p,dn),A),V.add(V.add(e,dn),A),e,[.5,0,1,1],null,n)}}
  B.mat(T.NEEDLE,[.32*tn,.5*tn,.3*tn,snow*.5],1,.08);for(let k=0;k<3;k++)sprig(T.NEEDLE,[x,y+h*.9,z],[0,1,0],h*.11,h*.05,[Math.cos(k),.5,Math.sin(k)]);trunkCol(x,y,z,h*.017)}
 return{broad,poplar,pine}}
