// hero.js : the player character. Body, face, outfits, and an animation rig with foot planting, springs and emotes.
'use strict';
// name, parent, bind position. Faces +z, left side is +x. Limbs hang straight down in the bind pose.
const HB=[['Pelvis',-1,0,.74,0],['Spine',0,0,.86,0],['Chest',1,0,1,0],['Head',2,0,1.22,0],
 ['UpperArm.L',2,.158,1.14,0],['Forearm.L',4,.158,.925,0],['Hand.L',5,.158,.725,0],['UpperArm.R',2,-.158,1.14,0],['Forearm.R',7,-.158,.925,0],['Hand.R',8,-.158,.725,0],
 ['Thigh.L',0,.085,.68,0],['Shin.L',10,.085,.375,0],['Foot.L',11,.085,.075,0],['Toe.L',12,.085,.025,.095],['Thigh.R',0,-.085,.68,0],['Shin.R',14,-.085,.375,0],['Foot.R',15,-.085,.075,0],['Toe.R',16,-.085,.025,.095],
 ['Eye.L',3,.064,1.437,.135],['Eye.R',3,-.064,1.437,.135],['Lid.L',3,.064,1.437,.135],['Lid.R',3,-.064,1.437,.135],['Brow.L',3,.064,1.5,.165],['Brow.R',3,-.064,1.5,.165],['Mouth',3,0,1.322,.17],
 ['HatTip',3,0,1.6,0],['Tail.L',3,.15,1.36,-.03],['Tail.R',3,-.15,1.36,-.03],['Hem.F',0,0,.72,.05],['Hem.B',0,0,.72,-.05],['Scarf',2,.07,1.17,.13]];
const BI={};HB.forEach((b,i)=>BI[b[0]]=i);

// ---------- wardrobe ----------
const WARD={
 clothes:[['vest','Kameez and waistcoat'],['kameez','Shalwar kameez'],['puffer','Trekking puffer'],['hoodie','Hoodie and jeans'],['choga','Wool choga']],
 hat:[['pakol','Wool cap'],['feather','Feather cap'],['bobble','Bobble hat'],['bucket','Sun hat'],['helmet','Climbing helmet'],['none','Messy hair']],
 face:[['tache','Big moustache'],['beard','Beard'],['clean','Clean face'],['braids','Braids']],
 extras:[['shades','Sunglasses'],['scarf','Scarf'],['pack','Backpack']]};
const SW={top:['#f1ead8','#e3a72f','#c8372b','#2f7f86','#6f9a3f','#e58aa0','#3b4f86','#4a4a50'],bottom:['#f1ead8','#c9b48c','#6a5540','#39506e','#2b2f36','#7a2f3a','#55703f','#8f8f94'],layer:['#5b2f1f','#23313f','#7b1f2c','#2e5a3c','#d09a2c','#e9e1cf','#4b3a68','#1f1f22'],hat:['#c4a878','#efe7d6','#d2402f','#2f6fa8','#efb62f','#5a7a3c','#7a4a86','#3a3532'],skin:['#efc09a','#d9a074','#bd8157','#94603e'],hair:['#1d130e','#3b2417','#6e3b1c','#8f8c88']};
const LOOKS=[
 ['Bazaar boss',{clothes:'vest',hat:'feather',face:'tache',extras:[],top:'#f1ead8',bottom:'#f1ead8',layer:'#7b1f2c',hat_c:'#efe7d6'}],
 ['Baltoro trekker',{clothes:'puffer',hat:'bobble',face:'beard',extras:['pack','shades'],top:'#e3a72f',bottom:'#2b2f36',layer:'#23313f',hat_c:'#d2402f'}],
 ['Weekend cousin',{clothes:'hoodie',hat:'none',face:'clean',extras:['shades'],top:'#e58aa0',bottom:'#39506e',layer:'#e9e1cf',hat_c:'#2f6fa8'}],
 ['Mountain elder',{clothes:'choga',hat:'pakol',face:'beard',extras:['scarf'],top:'#f1ead8',bottom:'#c9b48c',layer:'#5b2f1f',hat_c:'#c4a878',hair:'#8f8c88'}],
 ['Apricot picker',{clothes:'kameez',hat:'bucket',face:'braids',extras:['scarf'],top:'#2f7f86',bottom:'#f1ead8',layer:'#d09a2c',hat_c:'#efb62f'}],
 ['Rope leader',{clothes:'puffer',hat:'helmet',face:'braids',extras:['pack'],top:'#c8372b',bottom:'#39506e',layer:'#1f1f22',hat_c:'#efe7d6'}]];
const DEFAULT_LOOK=Object.assign({skin:'#d9a074',hair:'#1d130e'},LOOKS[0][1]);
function cleanLook(o){const c=Object.assign({},DEFAULT_LOOK),ok=(k,v)=>WARD[k].some(x=>x[0]===v);if(o&&typeof o==='object'){for(const k of['clothes','hat','face'])if(ok(k,o[k]))c[k]=o[k];if(Array.isArray(o.extras))c.extras=o.extras.filter(v=>ok('extras',v));for(const k of['top','bottom','layer','hat_c','skin','hair'])if(/^#[0-9a-f]{6}$/i.test(o[k]))c[k]=o[k]}return c}
const heroTint=c=>tints(c.top,c.bottom,c.layer,c.skin,c.hat_c,c.hair);

// ---------- mesh ----------
function buildHero(cfg){
 const B=new Builder(1e6);B.fixed='hero';const has=k=>cfg.extras.includes(k),one=i=>({j:[i,0,0,0],w:[1,0,0,0]}),mix=(...a)=>{const j=[0,0,0,0],w=[0,0,0,0];let s=0;a.forEach(([b,v],i)=>{j[i]=b;w[i]=Math.max(0,v);s+=w[i]});return{j,w:w.map(v=>v/s)}},J=(b)=>{B.jw=one(BI[b])};
 const H=BI.Head,C=BI.Chest,S=BI.Spine,P=0,on=b=>()=>one(typeof b==='string'?BI[b]:b);
 const curve=(pts,rad,sides)=>{const P0=[],Q=[],m=pts.length,at=(a,i)=>a[clamp(i,0,m-1)],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<m-1;i++)for(let k=0;k<4;k++){const t=k/4;P0.push([0,1,2].map(q=>cr(at(pts,i-1)[q],pts[i][q],pts[i+1][q],at(pts,i+2)[q],t)));Q.push(Array.isArray(rad)?Math.max(.0004,lerp(rad[i],rad[i+1],t)):rad)}P0.push(pts[m-1]);Q.push(Array.isArray(rad)?rad[m-1]:rad);B.tube(P0,Q,sides)};
 const paint=(slot,c=[1,1,1],g=.06)=>B.mat(T.PLAIN,c,.6,g,0,slot);
 const el=(y,rx,rz,x=0,z=0,n=28)=>B.ring(x,y,z,rx,rz,n);
 const torsoW=p=>{const y=p[1],s=p[0]>0?4:7,sh=smooth(.1,.165,Math.abs(p[0]))*smooth(1.03,1.12,y)*.45;if(y<.8)return mix([P,1-smooth(.74,.86,y)*.6],[S,smooth(.74,.86,y)*.6]);if(y<.96)return mix([P,.4*(1-smooth(.8,.88,y))],[S,.6+.4*smooth(.8,.88,y)-smooth(.88,1,y)*.6],[C,smooth(.88,1,y)*.6]);const h=smooth(1.17,1.24,y);return mix([C,1-h-sh*(1-h)],[H,h],[s,sh*(1-h)],[S,.4*(1-smooth(.96,1.04,y))])};
 const skirtW=y1=>p=>{const y=p[1];if(y>y1)return torsoW(p);const t=smooth(y1,y1-.24,y),a=Math.atan2(p[2],p[0]),sd=Math.abs(Math.cos(a)),fr=Math.abs(Math.sin(a));return mix([P,1-.94*t],[p[0]>=0?10:14,t*.62*sd*(.55+.45*sd)+t*.1],[p[2]>=0?BI['Hem.F']:BI['Hem.B'],t*.8*fr*fr],[p[0]>=0?14:10,0])};
 const base=[[.66,.142,.125,0],[.72,.153,.135,0],[.79,.155,.142,.008],[.87,.152,.143,.012],[.95,.15,.133,.006],[1.03,.156,.12,0],[1.1,.154,.108,-.002],[1.145,.135,.094,-.004],[1.18,.098,.078,-.005],[1.205,.066,.064,-.004],[1.225,.056,.056,0]];
 const shellR=(o,y0,y1,n=28,fn)=>base.filter(k=>k[0]>=y0&&k[0]<=y1).map((k,i)=>{const e=fn?fn(k[0]):o;return el(k[0],k[1]+e,k[2]+e,0,k[3],n)});
 // part shell: angle gap g around the front stays open
 const open=(rows,g,n=34)=>rows.map(k=>{const gg=typeof g==='function'?g(k[0]):g,q=[];for(let i=0;i<=n;i++){const a=Math.PI/2+gg+(Math.PI*2-2*gg)*i/n;q.push([Math.cos(a)*k[1],k[0],(k[3]||0)+Math.sin(a)*k[2]])}return q});
 const fold=(n,amt,y0,y1)=>p=>{const f=1-amt*(.5+.5*Math.sin(Math.atan2(p[2],p[0])*n+p[1]*3))*smooth(y1,y0,p[1]);return[f,f,f]};
 const k=cfg.clothes,puff=k==='puffer',hood=k==='hoodie',robe=k==='choga',trad=!puff&&!hood;
 // ---- upper body
 if(trad){const hem=.4,rows=[[hem,.212,.182,.004],[hem+.012,.216,.186,.004],[.48,.204,.174,.006],[.56,.19,.163,.008],[.63,.176,.152,.008],...base.filter(q=>q[0]>.7&&q[0]<1.21).map(q=>[q[0],q[1]+.008,q[2]+.008,q[3]])];
  paint(1);B.loft(rows.map(q=>{const w=smooth(.62,.42,q[0])*.035;const rs=robe?lerp(.9,1,smooth(.4,.75,q[0])):1;return B.ring(0,q[0],q[3],q[1]*rs,q[2]*rs,56).map(p=>{const a=Math.atan2(p[2],p[0]),f=1+w*Math.sin(a*9);return[p[0]*f,p[1],q[3]+(p[2]-q[3])*f]})}),{jw:skirtW(.7),col:(p,i)=>i<2?[.72,.72,.72]:fold(9,.16,.42,.75)(p)});
  // embroidered placket, neckline and hem
  paint(3,[1.0,.86,.52].map(v=>v),.25);B.slot=0;const gold=cfg.top.toLowerCase()==='#e3a72f'?[.55,.12,.1]:[.80,.55,.16];B.color=gold;
  B.loft([.93,.98,1.04,1.1,1.15,1.185].map((y,i)=>[-.017,-.006,.006,.017].map(x=>[x,y,[.149,.14,.131,.118,.101,.083][i]+(Math.abs(x)<.01?.002:-.001)])),{closed:false,jw:torsoW});for(let i=0;i<4;i++){B.color=[.95,.93,.88];B.ball(0,.96+i*.05,[.148,.14,.131,.119][i]+.003,.006,.006,.004,7,4,{jw:torsoW})}
  B.color=gold;B.loft([el(1.2,.074,.071,0,-.003),el(1.226,.066,.064,0,0),el(1.23,.06,.058,0,0)],{jw:torsoW});
  for(let i=0;i<30;i++){const a=i/30*6.283;B.ball(Math.cos(a)*.213,.436,Math.sin(a)*.183+.004,.0075,.0075,.0075,5,3,{jw:skirtW(.7)})}}
 if(k==='vest'){paint(3,[1,1,1],.1);const R=[[.7,.182,.164,.008],[.78,.176,.163,.008],[.87,.172,.163,.012],[.95,.17,.153,.006],[1.03,.176,.14,0],[1.09,.166,.127,-.002],[1.135,.138,.112,-.004],[1.17,.11,.096,-.005]];B.loft(open(R,y=>lerp(.1,.5,smooth(.98,1.17,y))),{closed:false,jw:torsoW,col:(p,i)=>i===0?[.7,.7,.7]:fold(5,.08,.7,.95)(p)});
  B.slot=0;B.color=[.80,.55,.16];for(const s of[1,-1])tubeW([[.7,.018,.172],[.87,.018,.176],[.98,.02,.156],[1.06,.036,.136],[1.12,.05,.112],[1.17,.056,.082]].map(q=>[s*q[1],q[0],q[2]+.003]),.0045,6,torsoW)}
 // tubes need weights by position, so wrap them
 function tubeW(pts,r,n,jw){const g=B.chunks.get('hero'),o=g?g.p.length/3:0;B.jw=one(0);curve(pts,r,n);const q=B.chunks.get('hero');for(let i=o;i<q.p.length/3;i++){const w=jw([q.p[i*3],q.p[i*3+1],q.p[i*3+2]]);setW(q,i,w)}}
 function setW(q,i,w){let s=0;for(let c=1;c<4;c++){const v=Math.round(w.w[c]*255);q.w[i*4+c]=v;s+=v}q.w[i*4]=255-s;for(let c=0;c<4;c++)q.j[i*4+c]=w.j[c]}
 if(k==='vest'){paint(3,[.72,.72,.72],.1);for(const s of[1,-1])B.loft([[.8,.176],[.84,.177],[.845,.18]].map(q=>[.06,.085,.11].map(x=>[s*x,q[0],q[1]-(x-.05)*.42+.004])),{closed:false,jw:torsoW})}
 if(puff){paint(1,[1,1,1],.42);const rows=[];for(let i=0;i<=40;i++){const y=lerp(.6,1.185,i/40),b=base,j=b.findIndex(q=>q[0]>=y),a=b[Math.max(0,j-1)],c=b[Math.max(0,j)],t=c===a?0:clamp((y-a[0])/(c[0]-a[0]),0,1),p=Math.abs(Math.sin(i/40*Math.PI*7))**.55,o=(.016+.026*p)*(y>1.12?1-smooth(1.12,1.185,y)*.4:1)-(i===0?.012:0);rows.push([y,lerp(a[1],c[1],t)+o,lerp(a[2],c[2],t)+o,lerp(a[3],c[3],t)])}
  B.loft(rows.map(q=>el(q[0],q[1],q[2],0,q[3],36)),{jw:torsoW,col:p=>{const v=Math.abs(Math.sin((p[1]-.6)/.585*Math.PI*7)),f=.72+.28*smooth(0,.35,v);return[f,f,f]}});
  B.loft([el(1.165,.108,.1,0,0),el(1.19,.112,.106,0,.002),el(1.235,.105,.104,0,.008),el(1.262,.1,.1,0,.008),el(1.258,.088,.088,0,.006),el(1.2,.082,.08,0,0)],{jw:p=>mix([C,.75],[H,.25])});
  paint(0,[.12,.12,.13],.5);tubeW([[0,.61,.166],[0,.75,.192],[0,.87,.199],[0,.96,.185],[0,1.05,.161],[0,1.14,.134],[0,1.19,.112],[0,1.25,.110]],.006,6,torsoW);paint(0,[.85,.85,.85],.8);B.ball(0,1.22,.118,.007,.013,.005,8,5,{jw:on('Chest')});
  paint(0,[.92,.9,.84],.2);for(const s of[1])B.loft([[1.04],[1.075]].map(q=>[.055,.075,.095].map(x=>[x,q[0],.161-(x-.055)*.32-(q[0]-1.04)*.35])),{closed:false,jw:torsoW})}
 if(hood){paint(1,[1,1,1],.03);const rows=[[.615,.148,.134,.004],[.62,.16,.146,.004],[.655,.162,.148,.004],[.665,.176,.162,.006],...base.filter(q=>q[0]>.7&&q[0]<1.2).map(q=>[q[0],q[1]+.022,q[2]+.022,q[3]])];B.loft(rows.map(q=>el(q[0],q[1],q[2],0,q[3],40)),{jw:torsoW,col:(p,i)=>i<3?[.78+.1*Math.sin(Math.atan2(p[2],p[0])*40)].flatMap(v=>[v,v,v]):fold(7,.07,.66,.9)(p)});
  // hood lying on the back, pocket, strings
  B.loft([0,1,2,3,4,5].map(i=>{const t=i/5*Math.PI,r=.026+.03*Math.sin(t);return el(1.15+.085*(1-Math.cos(t))/2,.088+r*1.1,.082+r*1.25,0,-.034-.018*Math.sin(t),30)}),{jw:p=>mix([C,.85],[H,.15])});
  paint(1,[.86,.86,.86],.03);B.loft([[.71,.115],[.74,.12],[.82,.085],[.83,.08]].map((q,i)=>[-1,-.5,0,.5,1].map(t=>{const x=t*q[1],R=[.187,.19,.194,.196][i];return[x,q[0],R*Math.sqrt(Math.max(0,1-(x/.2)**2))-.004]})),{closed:false,jw:torsoW});
  paint(0,[.95,.95,.92],.1);for(const s of[1,-1])tubeW([[s*.035,1.175,.1],[s*.04,1.12,.139],[s*.038,1.03,.153],[s*.04,.99,.163]],.0042,6,torsoW);
  // apricot on the chest
  paint(0,[.98,.56,.14],.25);B.ball(0,.93,.163,.034,.034,.009,16,8,{jw:torsoW});paint(0,[.3,.55,.18],.1);B.ball(.017,.972,.16,.017,.008,.005,9,5,{jw:torsoW})}
 if(robe){paint(3,[1,1,1],.03);const rows=[[.2,.232,.215,0],[.21,.24,.222,0],[.32,.228,.21,.002],[.45,.212,.194,.004],[.58,.196,.178,.006],[.7,.185,.168,.008],[.8,.18,.168,.01],[.9,.177,.164,.01],[1.0,.178,.15,.004],[1.08,.172,.133,0],[1.135,.144,.115,-.004],[1.175,.112,.098,-.005],[1.215,.09,.086,-.004]];
  const g=y=>lerp(.36,.2,smooth(.2,.8,y))+.3*smooth(1,1.2,y);B.loft(open(rows,g,46),{closed:false,jw:p=>{const a=skirtW(.72)(p);return a},col:p=>fold(8,.14,.22,.8)(p)});
  B.slot=0;const gc=[.86,.66,.26],rc=[.68,.12,.12];for(const s of[1,-1]){const e=rows.map(q=>{const a=Math.PI/2-s*g(q[0]);return[Math.cos(a)*q[1],q[0],q[3]+Math.sin(a)*q[2]+.003]});B.color=gc;tubeW(e,.0085,6,skirtW(.72));B.color=rc;tubeW(e.map(p=>[p[0]+s*.02,p[1],p[2]-.002]),.005,6,skirtW(.72));for(let i=0;i<7;i++){const y=1.0-i*.028;B.color=i%2?gc:rc;const a=Math.PI/2-s*(g(y)+.42);B.ball(Math.cos(a)*.178,y,.004+Math.sin(a)*.152,.012-i*.001,.012-i*.001,.005,8,4,{jw:torsoW})}}
  B.color=gc;B.loft([el(.2,.236,.219),el(.212,.246,.228),el(.228,.24,.222)].map((r,i)=>open([[.2+i*.014,.238,.221,0]],g(.2),46)[0].map(p=>[p[0]*(1+(i===1?.02:0)),p[1],p[2]*(1+(i===1?.02:0))])),{closed:false,jw:skirtW(.72)});
  // sash
  B.color=rc;B.loft([el(.775,.187,.176,0,.01),el(.8,.196,.186,0,.011),el(.835,.194,.185,0,.012),el(.855,.182,.172,0,.012)],{jw:torsoW,col:p=>{const f=.8+.2*Math.sin(p[1]*420);return[.68*f,.12*f,.12*f]}});B.ball(.05,.812,.19,.026,.024,.016,10,6,{jw:torsoW});B.loft([[.8,.03],[.7,.036],[.62,.04]].map(q=>[0,.5,1].map(t=>[.035+t*q[1],q[0],.196+.004*Math.sin(t*3)+(.8-q[0])*.06])),{closed:false,jw:skirtW(.72)})}
 // ---- arms
 for(const s of[1,-1]){const A=s>0?[4,5,6]:[7,8,9],x=s*.158,wide=trad,jw=p=>p[1]>1.09?mix([A[0],1-smooth(1.09,1.2,p[1])*.55],[C,smooth(1.09,1.2,p[1])*.55]):mix([A[0],smooth(.875,.975,p[1])],[A[1],1-smooth(.875,.975,p[1])]);
  let rows=wide?[[.735,.05],[.742,.056],[.77,.0535],[.84,.05],[.9,.0515],[.95,.053],[1.02,.056],[1.1,.06],[1.15,.057],[1.185,.042],[1.2,.012]]:hood?[[.735,.038],[.74,.044],[.765,.045],[.775,.057],[.84,.058],[.92,.059],[1.02,.063],[1.1,.067],[1.15,.064],[1.19,.046],[1.206,.012]]:[];
  if(puff)for(let i=0;i<=26;i++){const t=i/26,y=lerp(.735,1.2,t),b=[.044,.049,.052,.056,.045,.01],f=t*5,q=Math.min(4,Math.floor(f));rows.push([y,lerp(b[q],b[q+1],f-q)+(.004+.02*Math.abs(Math.sin(t*Math.PI*6))**.55)*(t>.93?.3:1)])}
  paint(1,[1,1,1],puff?.42:.05);B.loft(rows.map(q=>el(q[0],q[1],q[1]*1.04,x,0,18)),{jw,col:(p,i)=>puff?(v=>[v,v,v])(.74+.26*smooth(0,.35,Math.abs(Math.sin((p[1]-.735)/.465*Math.PI*6)))):trad&&i<2?[.72,.72,.72]:[1,1,1]});
  if(robe){paint(3,[1,1,1],.03);B.loft([[.77,.069],[.785,.074],[.86,.067],[.95,.066],[1.05,.069],[1.11,.07],[1.155,.066],[1.19,.05],[1.208,.012]].map(q=>el(q[0],q[1],q[1]*1.05,x,0,20)),{jw});B.slot=0;B.color=[.86,.66,.26];B.loft([el(.766,.071,.074,x,0,20),el(.78,.079,.082,x,0,20),el(.796,.074,.077,x,0,20)],{jw})}
  // hand: palm, four curled fingers, thumb
  const hj=on(A[2]);paint(4,[1,1,1],.18);B.jw=one(A[2]);B.loft([el(.7,.021,.03,x,.002,14),el(.745,.026,.03,x,0,14),el(.79,.03,.032,x,0,14)],{jw:p=>p[1]>.76?one(A[1]):one(A[2])});B.ball(x,.682,.003,.0225,.043,.036,14,9,{jw:hj});
  for(let f=0;f<4;f++){const z=.031-f*.0185,L=[.055,.062,.058,.046][f],y0=.652+Math.abs(f-1.3)*.003;B.jw=one(A[2]);curve([[x,y0+.012,z],[x-s*.002,y0-L*.38,z*1.04],[x-s*.011,y0-L*.74,z*1.04],[x-s*.026,y0-L,z*1.02]],[.0118,.0115,.0108,.0085],9);B.ball(x-s*.027,y0-L-.001,z*1.02,.0088,.0088,.0088,8,5,{jw:hj})}
  B.jw=one(A[2]);curve([[x-s*.002,.7,.026],[x-s*.008,.678,.047],[x-s*.016,.65,.055]],[.0135,.0125,.0105],9);B.ball(x-s*.017,.646,.0555,.0105,.0115,.0105,8,5,{jw:hj})}
 // ---- legs and shoes
 for(const s of[1,-1]){const L=s>0?[10,11,12,13]:[14,15,16,17],x=s*.085,jw=p=>p[1]>.6?mix([L[0],1-smooth(.6,.76,p[1])*.8],[P,smooth(.6,.76,p[1])*.8]):p[1]<.13?mix([L[1],smooth(.05,.12,p[1])*.6+.4],[L[2],.6-smooth(.05,.12,p[1])*.6]):mix([L[0],smooth(.31,.44,p[1])],[L[1],1-smooth(.31,.44,p[1])]);
  const rows=trad?[[.082,.047],[.09,.053],[.12,.06],[.18,.075],[.27,.083],[.36,.083],[.45,.079],[.53,.07],[.6,.062],[.66,.056],[.74,.05]]:[[.07,.05],[.078,.056],[.11,.055],[.2,.057],[.3,.061],[.37,.063],[.46,.07],[.55,.076],[.63,.072],[.69,.062],[.74,.05]];
  paint(2,[1,1,1],hood?.02:.06);B.loft(rows.map((q,i)=>el(q[0],q[1],q[1]*1.06,x*(q[0]>.5?1:1),0,20)),{jw,col:(p,i)=>i<2?[.75,.75,.75]:trad?(v=>[v,v,v])(1-.1*(.5+.5*Math.sin(Math.atan2(p[2],p[0]-x)*7+p[1]*9))):(v=>[v,v,v])(1-.12*smooth(.05,0,Math.abs(p[1]-.36))*(.5+.5*Math.sin(p[1]*260)))});
  if(puff){paint(2,[.82,.82,.82],.05);B.box(x+(s>0?.06:-.078),.42,-.04,x+(s>0?.078:-.06),.52,.045);const g=B.chunks.get('hero');for(let i=g.p.length/3-24;i<g.p.length/3;i++)setW(g,i,one(L[0]))}
  // shoe built from slices heel to toe
  const boot=puff||robe,snk=hood,slice=(z,w,y0,y1,e=2.6)=>{const q=[];for(let i=0;i<16;i++){const a=i/16*6.283,c=Math.cos(a),d=Math.sin(a);q.push([x+Math.sign(c)*Math.abs(c)**(2/e)*w,lerp(y0,y1,(Math.sign(d)*Math.abs(d)**(2/e)+1)/2),z])}return q},sw=p=>mix([L[2],1-smooth(.07,.115,p[2])],[L[3],smooth(.07,.115,p[2])]);
  const up=boot?[.38,.24,.14]:snk?[.96,.95,.92]:[.42,.22,.1],sole=boot?[.1,.09,.08]:snk?[.9,.3,.22]:[.2,.12,.07];
  paint(0,sole,.12);B.loft([[-.075,.02],[-.07,.04],[-.03,.05],[.04,.052],[.1,.058],[.14,.05],[.163,.034],[.17,.012]].map(q=>slice(q[0],q[1],.0,.026,5)),{jw:sw});
  if(trad&&!robe){paint(4,[1,1,1],.18);B.loft([[-.064,.02,.05],[-.05,.036,.075],[-.01,.04,.095],[.04,.043,.075],[.09,.049,.055],[.125,.045,.047],[.145,.03,.04],[.15,.01,.034]].map(q=>slice(q[0],q[1],.022,q[2],2.2)),{jw:sw});for(let t=0;t<5;t++)B.ball(x-s*(.033-t*.0165),.034,.148-t*t*.0028,.0098-t*.0006,.0095,.012,8,5,{jw:on(L[3])});
   paint(0,up,.4);for(const[z,w,h]of[[.055,.056,.086],[.082,.06,.076],[.108,.062,.064]])B.loft([-.012,0,.012].map((d,i)=>{const q=[];for(let a=0;a<=12;a++){const t=a/12*Math.PI;q.push([x+Math.cos(t)*w,.02+Math.sin(t)*(h-.02)+(i===1?.004:0),z+d])}return q}),{closed:false,jw:sw});B.loft([.03,.045,.06].map((y,i)=>{const q=[];for(let a=0;a<=12;a++){const t=Math.PI+a/12*Math.PI;q.push([x+Math.cos(t)*.047,y,-.02+Math.sin(t)*.055])}return q}),{closed:false,jw:on(L[2])})}
  else{paint(0,up,.32);B.loft([[-.072,.018,.06],[-.064,.038,.1],[-.03,.045,.115],[.02,.047,.105],[.06,.05,.085],[.1,.054,.07],[.135,.049,.062],[.155,.034,.052],[.163,.01,.04]].map(q=>slice(q[0],q[1],.02,q[2],2.5)),{jw:sw});
   B.loft([[.07,.05],[boot?.13:.095,.052],[boot?.15:.105,.057],[boot?.158:.112,.05]].map(q=>el(q[0],q[1],q[1]*1.1,x,-.008,16)),{jw:p=>p[1]>.12?mix([L[1],.6],[L[2],.4]):one(L[2])});paint(0,boot?[.8,.62,.2]:[.9,.3,.22],.15);for(let i=0;i<4;i++){const z=.035+i*.02,y=.104-i*.0095;B.jw=one(L[2]);B.tube([[x-.022,y-.004,z],[x,y+.003,z],[x+.022,y-.004,z]],.0038,6)}}}
 // ---- head
 const HC=[0,1.42,.006];const hp=(a,b,o=0)=>{ // a azimuth from +x toward +z, b elevation
  const c=Math.cos(b),y=Math.sin(b);let x=Math.cos(a)*c,z=Math.sin(a)*c;const lo=Math.max(0,-y),f=Math.max(0,z);let rx=.171*(1-.20*lo*lo),rz=.172*(1-.12*lo),ry=.19;const ck=Math.exp(-((Math.abs(x)-.6)**2)/.06-((y+.32)**2)/.05)*f;rx+=.02*ck;rz+=.012*ck;const chin=Math.exp(-(x*x)/.07-((y+.8)**2)/.05)*f;rz+=.055*chin;const br=Math.exp(-((y-.36)**2)/.02)*f;rz+=.006*br;const soc=Math.exp(-((Math.abs(x)-.36)**2)/.025-((y-.09)**2)/.03)*f;rz-=.016*soc;
  return[HC[0]+x*(rx+o),HC[1]+y*(ry+o)-.004*chin,HC[2]+z*(rz+o)]};
 const grid=(a0,a1,b0,b1,n,m,o,closed)=>{const R=[];for(let i=0;i<=m;i++){const b=lerp(b0,b1,i/m),q=[];for(let j=0;j<(closed?n:n+1);j++)q.push(hp(lerp(a0,a1,j/n),b,typeof o==='function'?o(lerp(a0,a1,j/n),b):o));R.push(q)}return R};
 const hj=on('Head');paint(4,[1,1,1],.2);
 B.loft(grid(0,Math.PI*2,-1.555,1.555,44,30,0,true),{jw:hj,col:p=>{const y=p[1]-1.42,k=Math.exp(-((Math.abs(p[0])-.105)**2)/.0011-((y+.062)**2)/.0009)*(p[2]>.05?1:0),l=smooth(-.1,-.19,y)*.18;return[1-l*.6,1-.34*k-l,1-.36*k-l]}});
 B.loft([el(1.17,.058,.058,0,-.004,18),el(1.22,.054,.054,0,-.002,18),el(1.3,.056,.056,0,0,18)],{jw:p=>mix([C,1-smooth(1.18,1.26,p[1])],[H,smooth(1.18,1.26,p[1])])});
 // nose, ears
 paint(4,[1,.80,.76],.3);B.loft([0,1,2,3,4,5,6].map(i=>{const b=-1.57+i*Math.PI/6,c=Math.max(.02,Math.cos(b));return B.ring(0,1.386+Math.sin(b)*.03,.186-.012*Math.sin(b),.0335*c,.036*c,16)}),{jw:hj});paint(4,[1,.92,.9],.2);for(const s of[1,-1])B.ball(s*.021,1.376,.186,.0145,.013,.016,10,6,{jw:hj});
 for(const s of[1,-1]){paint(4,[1,.86,.82],.2);B.loft([-1.5,-1,-.5,0,.5,1,1.5].map(b=>{const c=Math.cos(b);return B.ring(s*(.176+.012*c),1.41+Math.sin(b)*.044,-.008-.012*c,.017*c+.001,.033*c+.001,12)}),{jw:hj});paint(4,[.82,.6,.55],.1);B.ball(s*.196,1.41,-.004,.006,.026,.017,10,6,{jw:hj})}
 // eyes
 for(const s of[1,-1]){const e=[s*.064,1.437,.135],E=s>0?'Eye.L':'Eye.R',Lj=on(s>0?'Lid.L':'Lid.R'),ej=on(E);paint(0,[.97,.96,.94],.6);B.ball(...e,.0405,.0425,.0405,24,14,{jw:ej});
  const disc=(r,z,c,g,dx=0,dy=0,em=0)=>{paint(0,c,g);B.emis=em;B.ball(e[0]+dx,e[1]+dy,e[2]+z,r,r,.004,18,6,{jw:ej})};disc(.0235,.0352,[.10,.05,.025],.3);disc(.0205,.0366,[.42,.22,.08],.3);disc(.0125,.0382,[.02,.015,.012],.5);disc(.0062,.0405,[1,1,1],.6,.0085,.0095,.6);disc(.003,.0408,[1,1,1],.6,-.008,-.008,.4);
  const lune=(p0,p1,r,n=10)=>{const R=[];for(let i=0;i<=n;i++){const f=lerp(p0,p1,i/n),q=[];for(let k=0;k<=14;k++){const b=k/14*Math.PI;q.push([e[0]+Math.cos(b)*r*1.02,e[1]+Math.sin(b)*Math.sin(f)*r*1.05,e[2]+Math.sin(b)*Math.cos(f)*r])}R.push(q)}return R};
  paint(4,[.93,.82,.78],.2);B.loft(lune(.78,2.7,.0432),{closed:false,jw:Lj});paint(4,[.95,.84,.8],.2);B.loft(lune(-1.6,-.72,.0428,6),{closed:false,jw:hj});
  // lash line
  paint(0,[.07,.045,.035],.2);B.jw=Lj();const lash=[];for(let k=1;k<14;k++){const b=k/14*Math.PI;lash.push([e[0]+Math.cos(b)*.0448,e[1]+Math.sin(b)*Math.sin(.76)*.0465,e[2]+Math.sin(b)*Math.cos(.76)*.0445])}const br=cfg.face==='braids';B.tube(lash,lash.map((_,i)=>(br?.0034:.0022)*(.4+.6*Math.sin((i+.5)/13*Math.PI))),6);
  if(br)for(let i=0;i<3;i++){const b=(s>0?.32+i*.2:Math.PI-.32-i*.2),p=[e[0]+Math.cos(b)*.045,e[1]+Math.sin(b)*Math.sin(.76)*.047,e[2]+Math.sin(b)*Math.cos(.76)*.045];B.tube([p,[p[0]+s*.008,p[1]+.007,p[2]+.006],[p[0]+s*.013,p[1]+.016,p[2]+.008]],[.0024,.0018,.0006],5)}
  // brow
  paint(6,[1,1,1],.06);J(s>0?'Brow.L':'Brow.R');const bk=br?.6:1;curve([[.026,1.497,.176],[.045,1.508,.174],[.07,1.511,.163],[.094,1.503,.146],[.112,1.489,.126]].map(q=>[s*q[0],q[1]-.012,q[2]+.002]),[.0075,.0112,.0115,.009,.003].map(v=>v*bk),9)}
 // mouth
 const mj=on('Mouth');paint(0,[.24,.05,.05],.3);B.ball(0,1.322,.163,.036,.0265,.022,18,10,{jw:mj});paint(0,[.86,.36,.36],.35);B.ball(0,1.311,.172,.022,.011,.0145,12,7,{jw:mj});paint(0,[.97,.96,.92],.6);B.ball(0,1.3385,.1735,.025,.0065,.0125,14,6,{jw:mj});
 paint(4,[.62,.32,.30],.3);J('Head');B.tube([-1,-.75,-.5,-.25,0,.25,.5,.75,1].map(t=>{const x=t*.047,y=1.318+t*t*.014;return[x,y,.1845-t*t*.017]}),[.002,.0035,.0042,.0045,.0048,.0045,.0042,.0035,.002],7);
 // ---- hair and facial hair
 const hatOn=cfg.hat!=='none',beard=cfg.face==='beard',br=cfg.face==='braids';const hcol=p=>{const f=.82+.36*noise(Math.atan2(p[2],p[0])*14+9,p[1]*30,0,5);return[f,f,f]};
 paint(6,[1,1,1],.14);const PI=Math.PI;
 // cap of hair, leaves the face open
 {const top=hatOn?.52:1.555,lowB=br?-.42:-.38;const R=[];for(let i=0;i<=18;i++){const q=[];for(let j=0;j<=48;j++){const a=PI/2+(PI*2)*j/48,fr=Math.max(0,Math.sin(a)),face=smooth(.18,.62,fr),lo=lerp(lowB,hatOn?.46:.62,face)+(Math.abs(Math.cos(a))>.9&&Math.sin(a)>-.2?.18:0)*(1-face),b=lerp(lo,Math.max(lo,top),i/18);q.push(hp(a,b,.006+.010*smooth(0,.25,i/18)+(hatOn?0:.012*noise(j*.9,i*.7,0,6)*smooth(.2,.6,i/18))))}R.push(q)}B.loft(R,{closed:false,jw:hj,col:hcol})}
 J('Head');if(!hatOn){const r=rng(5);for(let i=0;i<34;i++){const a=r()*6.283,b=lerp(.55,1.5,Math.sqrt(r())),p=hp(a,b,.004),o=hp(a+.35,b-.05,.05+.03*r()),t=hp(a+.75,b-.2,.055+.05*r());B.color=[.8+.4*r()].flatMap(v=>[v,v,v]);curve([p,o,t],[.028,.021,.002],9)}for(const[x,y,z]of[[.05,1.585,.13],[-.02,1.6,.14],[-.07,1.58,.125]])curve([[x*.7,1.585,.07],[x,y+.012,z],[x*1.35+.012,y-.05,z+.045]],[.03,.023,.002],8)}
 else if(cfg.hat!=='helmet'&&!br){for(const[x,q]of[[.04,1],[-.012,.8],[.075,.7]])curve([[x*.8,1.495,.150],[x+.006,1.482,.171],[x+.03*q,1.462,.173]],[.010,.0105,.0012],9)}
 if(br){for(const s of[1,-1]){const Tj=on(s>0?'Tail.L':'Tail.R');for(let i=0;i<7;i++){const t=i/6,x=s*(.158+.018*Math.sin(t*2.4)),y=1.36-t*.235,z=-.03+.055*t;B.color=i%2?[.86,.86,.86]:[1.1,1.1,1.1];B.ball(x+(i%2?.006:-.006),y,z,.0285-.008*t,.0275,.028-.008*t,11,7,{jw:i?Tj:p=>mix([H,.6],[BI[s>0?'Tail.L':'Tail.R'],.4])})}paint(0,[.86,.16,.2],.2);B.loft([el(1.1,.012,.012,s*.17,.03,10),el(1.108,.022,.022,s*.17,.03,10),el(1.118,.012,.012,s*.17,.03,10)],{jw:Tj});paint(6,[1,1,1],.1);B.loft([el(1.055,.003,.003,s*.17,.034,9),el(1.08,.019,.018,s*.17,.032,9),el(1.105,.009,.009,s*.17,.03,9)],{jw:Tj});for(const d of[-.02,.02]){paint(0,[.86,.16,.2],.2);B.ball(s*.17+d,1.112,.048,.017,.012,.008,9,5,{jw:Tj})}paint(6,[1,1,1],.14)}}
 if(cfg.face==='tache'||beard){const m=beard?.8:1.12;paint(6,[1,1,1],.16);for(const s of[1,-1]){J('Head');curve([[0,1.352,.198],[.026,1.349,.2],[.055,1.34,.189],[.082,1.341,.171],[.102,1.358,.153],[.108,1.377,.145]].map((q,i)=>[s*q[0]*(i>2?m:1),q[1]+(i>3&&beard?-.018:0),q[2]]),[.0105,.0165,.0165,.0115,.0062,.0012].map(v=>v*m),11)}}
 if(beard){const R=[];for(let i=0;i<=12;i++){const q=[];for(let j=0;j<=30;j++){const a=lerp(-.12,PI+.12,j/30),fr=Math.sin(a),mouth=smooth(.80,.96,fr),hi=lerp(.02,-.66,mouth**.7)-.1*smooth(.3,.8,fr)*(1-mouth),b=lerp(-1.35,hi,i/12),t=i/12;const p=hp(a,b,.004+.024*Math.sin(Math.min(1,t*1.15)*PI)**.6*(.6+.4*fr)+.006*noise(j*1.3,i*1.1,0,8));p[1]-=.045*fr*fr*(1-t)*(1-t);p[2]+=.012*fr*(1-t);q.push(p)}R.push(q)}B.loft(R,{closed:false,jw:hj,col:hcol})}
 // ---- hats
 const hx=M4.mul(M4.trans(0,1.502,-.004),M4.mul(M4.euler(-.09,0,.075),M4.trans(0,-1.49,.004)));B.push(hx);J('Head');const ribs=(n,a)=>p=>{const f=1-a*(.5+.5*Math.sin(Math.atan2(p[2],p[0])*n));return[f,f,f]};
 if(cfg.hat==='pakol'||cfg.hat==='feather'){paint(5,[1,1,1],.03);const roll=(y,r,q)=>{const R=[];for(let i=0;i<=8;i++){const a=i/8*PI*2-PI/2;R.push(el(y+Math.sin(a)*q,r+Math.cos(a)*q,r*1.03+Math.cos(a)*q,0,0,36))}return R};B.loft(roll(1.497,.17,.0165),{jw:hj,col:p=>{const f=.86+.12*Math.sin(p[1]*500);return[f,f,f]}});B.loft(roll(1.521,.174,.0175),{jw:hj});B.loft(roll(1.546,.170,.0165),{jw:hj,col:()=>[.92,.92,.92]});B.loft([[1.55,.168],[1.572,.182],[1.592,.183],[1.606,.17],[1.613,.12],[1.609,.05],[1.608,.004]].map(q=>el(q[0],q[1],q[1]*1.03,0,0,36)),{jw:hj});
  if(cfg.hat==='feather'){const fj=on('HatTip');paint(0,[.86,.12,.16],.2);for(let k=0;k<6;k++){const a=k*1.047;B.ball(.12+Math.cos(a)*.017,1.548+Math.sin(a)*.017,.142,.0135,.0135,.008,9,5,{jw:hj})}paint(0,[1,.8,.2],.3);B.ball(.12,1.548,.147,.0105,.0105,.008,9,5,{jw:hj});for(const[c,dx,L]of[[[.96,.95,.9],0,1],[[.16,.42,.72],-.022,.72]]){paint(0,c,.15);B.loft([0,.12,.3,.5,.7,.88,1].map(t=>{const w=.030*Math.sin(Math.min(1,t*1.05+.03)*PI)**.7+.002,y=1.55+t*.235*L,z=.118-t*t*.09,x=.122+dx+t*.03;return[-1,-.5,0,.5,1].map(u=>[x+u*w,y-Math.abs(u)*.018,z+.008*(1-u*u)])}),{closed:false,jw:p=>mix([H,1-smooth(1.55,1.64,p[1])],[BI.HatTip,smooth(1.55,1.64,p[1])])})}}}
 if(cfg.hat==='bobble'){paint(5,[1,1,1],.02);B.loft([[1.505,.166],[1.54,.166],[1.58,.153],[1.612,.127],[1.638,.088],[1.652,.045],[1.656,.004]].map(q=>el(q[0],q[1]+.012,q[1]*1.03+.012,0,0,56)),{jw:hj,col:p=>{const b=p[1]>1.555&&p[1]<1.6;const f=ribs(30,.22)(p)[0];return b?[f*1.0,f*1.0,f*1.0].map((v,i)=>v*[1,.93,.86][i]*.62):[f,f,f]}});paint(5,[.88,.88,.88],.02);B.loft([[1.468,.176],[1.462,.186],[1.48,.193],[1.515,.193],[1.532,.186],[1.528,.174]].map(q=>el(q[0],q[1],q[1]*1.02,0,0,72)),{jw:hj,col:ribs(36,.3)});paint(0,[.97,.95,.9],.03);const r=rng(3);for(let i=0;i<46;i++){const a=r()*6.283,b=Math.asin(2*r()-1),q=.031;B.ball(Math.cos(a)*Math.cos(b)*q,1.695+Math.sin(b)*q,Math.sin(a)*Math.cos(b)*q,.0165,.0165,.0165,6,4,{jw:on('HatTip')})}}
 if(cfg.hat==='bucket'){paint(5,[1,1,1],.04);B.loft([[1.44,.262],[1.436,.266],[1.45,.256],[1.475,.222],[1.5,.186],[1.51,.181],[1.56,.172],[1.6,.158],[1.618,.142],[1.624,.09],[1.626,.004]].map(q=>el(q[0]+.0,q[1],q[1]*1.04,0,.004,40).map(p=>[p[0],p[1]+(q[1]>.2?.018*Math.cos(Math.atan2(p[2],p[0])*2):0),p[2]])),{jw:hj,col:(p,i)=>i>0&&i<4?(v=>[v,v,v])(.93+.07*Math.sin(Math.hypot(p[0],p[2])*700)):[1,1,1]});B.slot=0;B.color=[.78,.2,.18];B.loft([[1.508,.183],[1.512,.1865],[1.54,.182],[1.545,.177]].map(q=>el(q[0],q[1],q[1]*1.04,0,.004,40)),{jw:hj});paint(0,[.98,.97,.92],.2);for(let k=0;k<6;k++){const a=k*1.047;B.ball(-.105+Math.cos(a)*.019,1.532+Math.sin(a)*.019,.156,.0145,.0145,.007,9,5,{jw:hj})}paint(0,[1,.75,.15],.3);B.ball(-.105,1.532,.163,.011,.011,.007,9,5,{jw:hj})}
 if(cfg.hat==='helmet'){paint(5,[1,1,1],.8);const R=[];for(let i=0;i<=12;i++){const b=lerp(.0,1.56,i/12),c=Math.cos(b);R.push(el(1.475+Math.sin(b)*.178+(i===0?-.004:0),.196*c+.001,.214*c+.001,0,-.006,44))}B.loft(R,{jw:hj});paint(0,[.12,.12,.13],.3);B.loft([[1.462,.192],[1.468,.202],[1.482,.2],[1.485,.19]].map(q=>el(q[0],q[1],q[1]*1.09,0,-.006,40)),{jw:hj});B.loft([[1.5,.198],[1.505,.202],[1.525,.199],[1.53,.194]].map(q=>el(q[0],q[1],q[1]*1.09,0,-.006,40)),{jw:hj});B.box(-.03,1.496,.2,.03,1.538,.232);paint(0,[1,.96,.82],.9);B.emis=1;B.ball(0,1.517,.232,.016,.016,.006,12,6,{jw:hj});B.emis=0}
 B.pop();if(cfg.hat==='helmet'){paint(0,[.12,.12,.13],.2);J('Head');for(const s of[1,-1])curve([[s*.18,1.47,.02],[s*.176,1.38,.03],[s*.135,1.27,.055],[s*.05,1.222,.075],[0,1.218,.078]],.0055,6)}
 // ---- extras
 if(has('shades')){paint(0,[.03,.03,.035],.9);for(const s of[1,-1]){B.ball(s*.064,1.432,.182,.050,.042,.013,22,10,{jw:hj});paint(0,[.86,.66,.25],.85);J('Head');const q=[];for(let i=0;i<=20;i++){const a=i/20*6.283;q.push([s*.064+Math.cos(a)*.0505,1.432+Math.sin(a)*.0425,.1815])}B.tube(q,.0036,6);B.tube([[s*.112,1.445,.176],[s*.168,1.445,.1],[s*.188,1.44,-.005]],.0036,6);paint(0,[.03,.03,.035],.9)}paint(0,[.86,.66,.25],.85);J('Head');B.tube([[-.016,1.442,.19],[0,1.449,.198],[.016,1.442,.19]],.0036,6)}
 if(has('scarf')){const st=p=>{const q=Math.sin(Math.atan2(p[2],p[0])*11)>.35;return q?[.96,.93,.84]:[.80,.14,.16]},w=p=>mix([C,.8],[H,.2]);paint(0,[1,1,1],.03);const big=puff?.02:robe?.012:0;for(const[y,r,q,t]of[[1.19,.086,.029,.05],[1.225,.079,.027,-.06]]){const R=[];for(let i=0;i<=8;i++){const a=i/8*PI*2;R.push(el(y,r+big+Math.cos(a)*q,r+big+.004+Math.cos(a)*q,0,.006,40).map(p=>[p[0],p[1]+Math.sin(a)*q+p[0]*t,p[2]]))}B.loft(R,{jw:w,col:st})}
  const z0=puff?.175:robe?.168:.150;for(const[x,L]of[[.062,.27],[.098,.2]]){B.loft([0,.2,.4,.6,.8,.97,1].map(t=>[-1,-.4,.4,1].map((u,i)=>[x+u*(.026+.008*t)+.01*t,1.2-t*L,z0-.045+.05*smooth(0,.35,t)-(x-.06)*.4+.006*Math.sin(i*2)])),{closed:false,jw:p=>mix([C,1-smooth(1.2,1.1,p[1])],[BI.Scarf,smooth(1.2,1.1,p[1])]),col:(p,i)=>i%2?[.96,.93,.84]:[.80,.14,.16]})}}
 if(has('pack')){const o=puff?.035:robe?.02:.005,tj=on('Chest');paint(0,[.13,.36,.42],.12);const R=[];for(let i=0;i<=16;i++){const b=-1.57+i*PI/16,c=Math.abs(Math.cos(b))**.45,y=1.0+Math.sign(Math.sin(b))*Math.abs(Math.sin(b))**.8*.17;R.push(B.ring(0,y,-.185-o,.125*c+.001,.075*c+.001,28).map(p=>{const dx=p[0],dz=p[2]+.185+o;return[Math.sign(dx)*Math.min(.118,Math.abs(dx)*1.1),p[1],-.185-o+Math.sign(dz)*Math.min(.062,Math.abs(dz)*1.15)]}))}B.loft(R,{jw:tj});paint(0,[.92,.62,.16],.15);B.ball(0,.94,-.247-o,.082,.066,.028,16,9,{jw:tj});paint(0,[.95,.42,.3],.1);B.drum(0,1.2,-.185-o,.045,.25,18);{const g=B.chunks.get('hero');}
  paint(0,[.09,.09,.1],.1);J('Chest');for(const s of[1,-1]){const f=puff?.05:o*.8+.004;curve([[s*.075,1.13,-.13-o],[s*.083,1.195+f*.3,-.045],[s*.088,1.165+f*.6,.07+f],[s*.095,1.05,.125+f*1.1],[s*.115,.93,.125+f*1.1],[s*.15+s*f,.88,.02],[s*.11,.87,-.14-o]],.0125,8)}}
 const g=B.chunks.get('hero');g.group='hero';
 // anything drawn without weights follows the head or chest it was built on
 if(g.j.length!==g.p.length/3*4)throw Error('hero weights');return g}

// ---------- motion ----------
const LT=.305,LS=.3,AU=.215,AF=.2; // limb lengths
const gait=v=>{const run=smooth(2.7,4.4,v);return{run,Lc:lerp(lerp(.5,1.12,smooth(.1,2.2,v)),2.45,run),duty:lerp(.58,.31,run)}};
const strideOf=v=>gait(v).Lc;
// place a bone at p with its -y axis pointing along d; f hints where +z faces
function limb(p,d,f){const y=V.norm(V.mul(d,-1));let x=V.cross(y,f);x=V.norm(V.len(x)<1e-4?[1,0,0]:x);const z=V.cross(x,y);return[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1]}
function ik(h,a,l1,l2,pole){let d=V.sub(a,h),L=V.len(d);const m=(l1+l2)*.998;if(L>m){d=V.mul(d,m/L);L=m}if(L<.06){d=[0,-.06,0];L=.06}const u=V.mul(d,1/L),c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);let q=V.sub(pole,V.mul(u,V.dot(pole,u)));q=V.norm(V.len(q)<1e-4?[0,0,1]:q);const k=V.add(h,V.add(V.mul(u,l1*c),V.mul(q,l1*Math.sqrt(1-c*c))));return[k,V.add(h,d)]}
const env01=(u,a,b)=>smooth(0,a,u)*smooth(1,b,u);
// Emotes and idle habits. w = blend weight, t = seconds. They edit the pose o.
const ACTS={
 wave:{d:2.6,f(o,t,w){o.hr=['Head',[-.36,1.5+.02*Math.sin(t*11),.06],w];o.hrTwist=w*.55*Math.sin(t*11);o.hrUp=w;o.headZ+=-.14*w;o.chestZ+=.06*w;o.mouth=Math.max(o.mouth,.75*w);o.brow+=.6*w;o.bounce+=.012*w*Math.abs(Math.sin(t*5.5))}},
 salaam:{d:2.4,f(o,t,w){o.hr=['Chest',[-.05,1.02,.2],w];o.hrFlat=w;o.spineX+=.42*w;o.headX+=.22*w;o.lid=Math.max(o.lid,.95*smooth(.7,1,w));o.brow+=.3*w}},
 dance:{d:1e9,loop:true,f(o,t,w){const b=t*Math.PI*2*.95,s=Math.sin(b),h=Math.abs(Math.sin(b)),slow=Math.sin(b*.25);o.pelX+=.055*s*w;o.pelZr+=.12*s*w;o.chestZ+=-.2*s*w;o.pelYaw+=.25*Math.sin(b*.5)*w;o.bounce+=(.03*h-.03)*w;o.headZ+=.18*s*w;o.headX+=-.05*w+.07*Math.sin(b*2)*w;o.spinA=slow>.0?smooth(.55,.95,slow)*0:0;const up=.5+.5*Math.sin(b*.25+1);
   o.hl=['Chest',[.33+.05*s,lerp(1.08,1.5,up)+.05*Math.sin(b*2),.17],w];o.hr=['Chest',[-.33+.05*s,lerp(1.5,1.08,up)+.05*Math.sin(b*2+1),.17],w];o.hlUp=w*up;o.hrUp=w*(1-up);o.hlTwist=o.hrTwist=w*.8*Math.sin(b*2);o.liftL=.075*Math.max(0,s)*w;o.liftR=.075*Math.max(0,-s)*w;o.mouth=Math.max(o.mouth,.55*w*(.6+.4*h));o.brow+=(.5+.4*s)*w;o.shrug+=.03*h*w}},
 laugh:{d:3,f(o,t,w){const q=Math.sin(t*19);o.hl=['Spine',[.09,.86,.2],w];o.hr=['Spine',[-.09,.9,.2],w];o.spineX+=(.22*Math.sin(t*1.9+.4)+.03*q)*w;o.headX+=-.28*w+.05*q*w;o.mouth=Math.max(o.mouth,(1+.2*q)*w);o.lid=Math.max(o.lid,.85*w);o.shrug+=.022*(q*.5+.5)*w;o.bounce+=-.02*w+.008*q*w;o.brow+=.7*w}},
 stretch:{d:3.4,f(o,t,w){o.hl=['Chest',[.29,1.75,.07],w];o.hr=['Chest',[-.29,1.75,.07],w];o.hlUp=o.hrUp=w;o.spineX+=-.2*w;o.headX+=-.3*w;o.headZ+=.12*Math.sin(t*1.6)*w;o.mouth=Math.max(o.mouth,1.15*smooth(.5,1,w));o.lid=Math.max(o.lid,.95*w);o.heel=.55*w;o.chestZ+=.12*Math.sin(t*1.6)*w}},
 tada:{d:1.9,f(o,t,w){o.hl=['Chest',[.46,1.36,.1],w];o.hr=['Chest',[-.46,1.36,.1],w];o.hlUp=o.hrUp=w*.8;o.mouth=Math.max(o.mouth,.9*w);o.brow+=.9*w;o.headX+=-.1*w;o.chestZ+=.05*Math.sin(t*9)*w;o.bounce+=.075*Math.max(0,Math.sin(clamp((t-.1)/.5,0,1)*Math.PI));o.lift=.075*Math.max(0,Math.sin(clamp((t-.1)/.5,0,1)*Math.PI));o.spin=Math.PI*2*smooth(.05,.85,t)}},
 scratch:{d:2.8,idle:1,f(o,t,w){o.hr=['Head',[-.15+.015*Math.sin(t*16),1.53+.012*Math.sin(t*16),.0],w];o.hrUp=w;o.headZ+=.16*w;o.eyeY+=.35*w;o.eyeX+=.4*w;o.browR+=.9*w;o.browL-=.4*w;o.mouth=Math.max(o.mouth,.12*w)}},
 cap:{d:2.2,idle:1,f(o,t,w){o.hl=['Head',[.2,1.5,.09],w];o.hlUp=w;o.headZ+=-.1*w;o.headY+=.25*w;o.hatZ+=.16*Math.sin(t*9)*smooth(.6,1,w);o.lidR=Math.max(o.lidR,smooth(.55,.7,t/2.2)*smooth(.95,.8,t/2.2));o.brow+=.5*w}},
 look:{d:3.6,idle:1,f(o,t,w){o.hr=['Head',[-.13,1.5,.2],w];o.hrFlat=w;o.hrUp=w*.5;o.headY+=.75*Math.sin(t*1.75)*w;o.eyeX+=.5*Math.sin(t*1.75+.5)*w;o.lid=Math.max(o.lid,.28*w);o.spineX+=.1*w;o.brow-=.3*w}},
 puff:{d:3.8,idle:1,f(o,t,w){const b=Math.sin(t*6.5);o.hl=['Thigh.L',[.1,.43,.075],w];o.hr=['Thigh.R',[-.1,.43,.075],w];o.spineX+=(.78+.05*b)*w;o.headX+=(-.34+.06*b)*w;o.bounce+=-.045*w;o.mouth=Math.max(o.mouth,(.7+.3*b)*w);o.shrug+=.015*b*w;o.lid=Math.max(o.lid,.35*w);o.browL+=.5*w;o.browR+=.5*w}},
 toes:{d:2.6,idle:1,f(o,t,w){o.heel=(.5+.5*Math.sin(t*7.2-1.57))*.6*w;o.hl=['Pelvis',[.06,.74,-.17],w];o.hr=['Pelvis',[-.06,.76,-.17],w];o.headZ+=.1*Math.sin(t*3.6)*w;o.eyeY+=.5*w;o.mouth=Math.max(o.mouth,.1*w)}}};
Object.assign(ACTS,{
 dig:{d:.95,f(o,t,w){const q=Math.sin(Math.min(1,t/.62)*Math.PI*2-1.2);o.spineX+=(.62+.24*q)*w;o.pelYaw+=.16*w;o.hl=['Chest',[.10,.72-.13*q,.42],w];o.hr=['Chest',[-.06,.92-.15*q,.34],w];o.bounce+=-.06*w;o.headX+=-.18*w;o.brow-=.2*w}},
 pour:{d:.95,f(o,t,w){o.spineX+=.30*w;o.hl=['Chest',[.08,.86,.36],w];o.hr=['Chest',[-.10,.94+.02*Math.sin(t*9),.40],w];o.headX+=.12*w;o.chestY+=.18*Math.sin(t*5)*w}}});
const EMOTES=[['wave','Wave'],['salaam','Salaam'],['dance','Dance'],['laugh','Laugh'],['stretch','Stretch']];
/* s: p phase, v speed, t time, air 0..1, vy, land, lean, bank, act {name,t,w}, blink, look [yaw,pitch], ground [dyL,dyR], springs {hat,tail,scarf,hemF,hemB} , puffed */
function heroPose(s,W,out,locals){
 const v=s.v||0,g=gait(v),w=smooth(.06,.75,v),run=g.run*w,p=s.p||0,t=s.t||0,TAU=Math.PI*2,air=s.air||0,br=Math.sin(t*1.9)*(1-w),z0={x:0,z:0},sp=Object.assign({hat:z0,tail:z0,scarf:z0,hem:z0},s.springs);
 const o={pelX:0,pelYaw:0,pelZr:0,bounce:0,spineX:0,chestZ:0,chestY:0,headX:0,headY:0,headZ:0,mouth:0,lid:s.blink||0,lidL:0,lidR:0,brow:0,browL:0,browR:0,eyeX:0,eyeY:0,shrug:0,hatZ:0,heel:0,lift:0,liftL:0,liftR:0,spin:0,hlUp:0,hrUp:0,hlTwist:0,hrTwist:0,hlFlat:0,hrFlat:0};
 if(s.look){o.headY+=s.look[0]*.72;o.headX+=-s.look[1]*.6;o.eyeX+=s.look[0]*.55;o.eyeY+=s.look[1]*.5}
 for(const a of s.acts||[])if(a.w>.001)ACTS[a.name].f(o,a.t,a.w);
 // ---- feet: planted while on the ground, arc while swinging
 const feet=[],trav=Math.min(g.Lc*g.duty,.74),fwdA=trav*.47,back=trav-fwdA;
 for(let i=0;i<2;i++){const sg=i?-1:1,u=((p+i*.5)%1+1)%1,d=g.duty;let z,y,ph,toe=0;const h0=.075,roll=(ballz,f)=>[ballz-.095*Math.cos(f)+.05*Math.sin(f),.025+.05*Math.cos(f)+.095*Math.sin(f)],off=lerp(.85,1.05,run);
  if(u<d){const q=u/d,bz=lerp(fwdA,-back,q)+.095,st=lerp(-.34,-.05,run)*(1-smooth(0,.2,q)),r=off*smooth(.52,1,q)**1.25;if(r>0.001){[z,y]=roll(bz,r);ph=r}else{z=bz-.095;y=h0+.05*Math.abs(st)*.6;ph=st}toe=-r*.92}
  else{const q=(u-d)/(1-d),[za,ya]=roll(-back+.095,off),e=smooth(0,1,q);z=lerp(za,fwdA,e*.75+q*.25);y=lerp(ya,h0+.012,e)+Math.sin(Math.PI*q**.8)*lerp(.05,.17,run)*(1-.35*q);ph=lerp(off+.35*run*Math.sin(Math.PI*Math.min(1,q*1.6)),lerp(-.34,-.05,run),smooth(.12,.95,q));toe=-off*.92*(1-smooth(0,.35,q))}
  const id=[sg*.098,h0,sg*.018],m=w;let F=[lerp(id[0],sg*lerp(.062,.036,run),m),lerp(id[1],y,m),lerp(id[2],z,m)];ph*=m;toe*=m;let yaw=sg*lerp(.24,.08,m);
  if(o.heel){const[dz,dy]=roll(.095,o.heel);F[1]+=dy-h0;F[2]+=dz;ph+=o.heel;toe-=o.heel*.95}F[1]+=(i?o.liftR:o.liftL)+o.lift;ph+=(i?o.liftR:o.liftL)*4+o.lift*7;
  if(air>0){const up=smooth(-2.5,3,s.vy||0),A=i?[-.075,lerp(.12,.30,up),lerp(-.05,-.16,up)]:[.075,lerp(.10,.40,up),lerp(.12,.16,up)];F=V.lerp(F,A,air);ph=lerp(ph,lerp(.35,.6,up),air);toe=lerp(toe,.1,air)}else if(s.ground)F[1]+=s.ground[i]*(1);
  if(s.sit&&s.sit.peg){const k=s.sit.peg;F=[sg*k[0],k[1]+(s.sit.foot&&!i?s.sit.foot[0]-k[1]:0),k[2]];if(s.sit.foot&&!i)F[0]+=.14;ph=s.sit.foot&&!i?0:.25;toe=0;yaw=sg*.10}
  else if(s.sit){F=[sg*.15,.09+.02*sg*Math.sin(t*1.3),.40];ph=.12;toe=0;yaw=sg*.12}
  if(s.flop!==undefined){const q=Math.sin(t*9+i*2.4)*s.flop;F=[sg*(.14+.10*s.flop),.16*s.flop+.10*Math.max(0,q),.16*q];ph=.7*s.flop;toe=0;yaw=sg*.3}
  if(s.swim){const q=Math.sin(t*(6+s.swim.v*2.4)+(i?Math.PI:0));F=[sg*.10,lerp(.16+.10*q,.03,s.swim.k),lerp(.06+.16*q,-.02+.15*q,s.swim.k)];ph=lerp(.5,1.15,s.swim.k);toe=0;yaw=sg*.1}
  feet.push({F,ph,toe,yaw})}
 // ---- pelvis, spine, head
 const c1=Math.cos(TAU*(p-g.duty/2)),c2=Math.cos(2*TAU*(p-g.duty/2)),cp=Math.cos(TAU*p);
 if(s.flop!==undefined){const k=s.flop;o.hl=['Chest',[.30+.24*k,lerp(.62,1.02,k)+.16*k*Math.sin(t*11),.10+.18*k*Math.cos(t*8)],1];o.hr=['Chest',[-.30-.24*k,lerp(.62,1.02,k)+.16*k*Math.sin(t*10+2),.10+.18*k*Math.cos(t*9+1)],1];o.headX+=.25*Math.sin(t*7)*k;o.mouth=Math.max(o.mouth,.8*k)}
 if(s.swim){const k=s.swim.k,a=s.swim.ph*TAU;for(const[n,sg,b]of[['hl',1,a],['hr',-1,a+Math.PI]])o[n]=['Chest',[sg*lerp(.40+.05*Math.sin(t*3),.15,k),lerp(1.02+.05*Math.sin(t*3+sg),1.10+.56*Math.cos(b),k),lerp(.24,.06+.30*Math.sin(b),k)],1];o.headX+=-1.15*k;o.chestY+=.22*Math.sin(a)*k;o.mouth=Math.max(o.mouth,.35)}
 if(s.sit&&s.sit.bar){const b=s.sit.bar,k=(s.sit.steer||0)*b[0];o.hl=['Pelvis',[b[0],.74+b[1],b[2]-k],1];o.hr=['Pelvis',[-b[0],.74+b[1],b[2]+k],1];o.spineX+=s.sit.lean;o.headX+=-s.sit.lean*.35;o.bounce+=-.36+(s.sit.b||0)}
 else if(s.sit){const k=s.sit.steer||0;o.hl=['Chest',[.13,1.0+.10*k,.37],1];o.hr=['Chest',[-.13,1.0-.10*k,.37],1];o.bounce+=-.36+(s.sit.b||0)}
 let py=.74-.012+lerp(-.016+.012*c2,-.045-.034*c2,run)*w+o.bounce+br*.002-(s.land||0)*.17-(s.crouch||0)*.1;const lowG=s.ground&&!air?Math.min(s.ground[0],s.ground[1]):0;
 const px=lerp(.012*Math.sin(t*.55),.027*c1*(1-.5*run),w)+o.pelX,sway=1-w;py+=lowG*.9;
 const lean=(.05*w+.2*run)+(s.lean||0),bank=s.bank||0;const idz=.02*Math.sin(t*.55)*sway;
 let pz=-.01*w;if(s.sit)pz=.0;
 // sink just enough that both legs can reach
 const Gp=y=>M4.mul(M4.trans(px,y,pz),M4.euler(lean*.35+o.spineX*.22,-.16*cp*w*(1-.35*run)+o.pelYaw,lerp(.055,.04,run)*c1*w+o.pelZr+bank*.4+idz));
 let P=Gp(py);for(let k=0;k<2;k++){let dn=0;for(let i=0;i<2;i++){const h=M4.pt(P,[i?-.085:.085,-.06,0]),f=feet[i].F,dx=f[0]-h[0],dz=f[2]-h[2],m=(LT+LS)*.992,r=m*m-dx*dx-dz*dz,my=f[1]+Math.sqrt(Math.max(.02,r));if(air<.5&&h[1]>my)dn=Math.max(dn,h[1]-my)}if(dn>0){py-=dn;P=Gp(py)}}
 const G=new Array(HB.length),loc=(i,m)=>{const b=HB[i],q=HB[b[1]],l=m.slice();l[12]+=b[2]-q[2];l[13]+=b[3]-q[3];l[14]+=b[4]-q[4];return G[i]=M4.mul(G[b[1]],l)},E=M4.euler;
 G[0]=P;const tw=.17*cp*w;loc(1,E(lean*.4+o.spineX*.45+.01*br,tw*.6-o.pelYaw*.4,-.045*c1*w-o.pelZr*.6-idz*.8+bank*.3+o.chestZ*.4));loc(2,E(lean*.25+o.spineX*.35+.016*br,tw+o.chestY-o.pelYaw*.4,-.035*c1*w-o.pelZr*.3+bank*.3+o.chestZ*.6));
 const nod=.035*Math.sin(2*TAU*p+.9)*w;const hd=lean*.85+o.spineX*.45;loc(3,E(o.headX-hd+nod+.02*Math.sin(t*.8)*sway,o.headY-tw*1.35,o.headZ-bank*.7+.03*c1*w+.02*Math.sin(t*.47)*sway));
 // ---- legs
 for(let i=0;i<2;i++){const a=i?14:10,f=feet[i],H=M4.pt(P,[i?-.085:.085,-.06,0]),sg=i?-1:1,pole=V.norm([sg*(.14+.1*air)+Math.sin(o.pelYaw)*.6,.05,1]),[K,A]=ik(H,f.F,LT,LS,pole),z=[sg*.12,0,1];G[a]=limb(H,V.sub(K,H),z);G[a+1]=limb(K,V.sub(A,K),z);const m=E(f.ph+(s.slope||0)*(air?0:1),f.yaw+o.pelYaw*.5,0);m[12]=A[0];m[13]=A[1];m[14]=A[2];G[a+2]=m;loc(a+3,E(f.toe,0,0))}
 // ---- arms: swing forward kinematics first, then any hand target blends in, then solved as two bones
 const wp=(b,q)=>{const k=BI[b];return M4.pt(G[k],[q[0]-HB[k][2],q[1]-HB[k][3],q[2]-HB[k][4]])},fat=s.fat||0;
 for(let i=0;i<2;i++){const sg=i?-1:1,a=i?7:4,sw=Math.cos(TAU*(p-.035))*sg,A=lerp(.5,.82,run)*w,fw=-A*sw; // fw>0 = arm forward
  const sh=[...M4.trans(0,o.shrug+.004*br,0)];let U=M4.mul(sh,E(-fw-.03+(s.lean||0)*-.4,0,sg*(lerp(.15,.2,w)+fat+.012*br)));if(air)U=M4.mul(sh,E(lerp(-fw,-.35,air),0,sg*lerp(.17,1.25+.16*Math.sin(t*22+i),air)));
  loc(a,U);const el=lerp(.22,.34+.3*Math.max(0,fw),w)*(1-run)+run*(1.55+.28*fw),fore=M4.mul(G[a],(()=>{const l=E(-lerp(el,.5,air),-sg*lerp(.1,.55,run),0);l[13]-=AU;return l})());
  const S=[G[a][12],G[a][13],G[a][14]],e0=[fore[12],fore[13],fore[14]];let H=M4.pt(fore,[0,-AF,0]);const mid=V.lerp(S,H,.5);let pole=V.sub(e0,mid);if(V.len(pole)<.015)pole=[0,0,-1];pole=V.norm(pole);
  const tg=i?o.hr:o.hl;let q=0;if(tg){q=tg[2];const Tt=wp(tg[0],tg[1]);H=V.lerp(H,Tt,smooth(0,1,q));H[2]+=.09*Math.sin(Math.PI*q);const pl=[sg*.9,-.55+.3*(i?o.hrUp:o.hlUp),-.25];pole=V.norm(V.lerp(pole,pl,q))}
  const[K,HH]=ik(S,H,AU,AF,pole),fr=M4.dir(G[2],[0,0,1]);const du=V.norm(V.sub(K,S)),df=V.norm(V.sub(HH,K)),bd=smooth(.02,.5,V.len(V.cross(du,df)));
  // elbows are hinges: the front of each segment faces the way the forearm folds
  G[a]=limb(S,du,V.lerp(fr,df,bd));G[a+1]=limb(K,df,V.lerp(fr,V.mul(du,-1),bd));
  const up=i?o.hrUp:o.hlUp,tz=i?o.hrTwist:o.hlTwist,fl=i?o.hrFlat:o.hlFlat;const hm=E(-.12-.25*run*0+.1*fl,sg*(-.15*(1-up)+1.35*up*(1-fl)-.9*fl),tz+sg*.08);hm[13]=-AF;G[a+2]=M4.mul(G[a+1],hm)}
 // ---- face
 const dart=[.12*Math.sin(Math.floor(t*.9)*2.4),.06*Math.sin(Math.floor(t*.7)*3.7)];for(let i=0;i<2;i++){loc(18+i,E(-clamp(o.eyeY+dart[1],-.4,.5),clamp(o.eyeX+dart[0],-.5,.5),0));const L=clamp(Math.max(o.lid,i?o.lidR:o.lidL),0,1);loc(20+i,E(lerp(.06-.42*Math.max(0,o.brow)*.6-.2*air,1.5,L)-clamp(o.eyeY,-.3,.4)*.3,0,0));const b=o.brow+(i?o.browR:o.browL)+air*.9,m=E(0,0,(i?-1:1)*(-.05+.14*b-.12*(run>.5?1:0)));m[13]+=.013*b-.012*L+.004*Math.sin(TAU*2*p)*w;loc(22+i,m)}
 const mo=clamp(Math.max(o.mouth,air*.85,run*.28*(1+.3*Math.sin(TAU*p)),(s.land||0)*.6),0,1.3);{const m=[lerp(.45,1.0,Math.min(1,mo*1.6)),0,0,0,0,Math.max(.03,mo),0,0,0,0,lerp(.25,1,Math.min(1,mo*2)),0,0,-.008*mo,0,1];loc(24,m)}
 // ---- things that swing
 const Z=sp;loc(25,E(clamp(Z.hat.x,-.9,.9),0,clamp(Z.hat.z,-.9,.9)));for(const b of[26,27])loc(b,E(clamp(Z.tail.x,-.5,1.5),0,clamp(Z.tail.z,-.8,.8)+(b===26?.1:-.1)*w));
 const th=i=>{const a=G[i?14:10],r=M4.dir(a,[0,-1,0]),q=[r[0]*P[0]+r[1]*P[1]+r[2]*P[2],r[0]*P[4]+r[1]*P[5]+r[2]*P[6],r[0]*P[8]+r[1]*P[9]+r[2]*P[10]];return Math.atan2(q[2],-q[1])},f0=th(0),f1=th(1);loc(28,E(clamp(-Math.max(f0,f1,0)*.76+Math.min(0,Z.hem.x)*.4,-1.5,.1),0,Z.hem.z*.4));loc(29,E(clamp(-Math.min(f0,f1,0)*.9+Math.max(0,Z.hem.x)*.9,-.1,1.5),0,Z.hem.z*.4));loc(30,E(clamp(Z.scarf.x-lean*.6,-1.4,.5),0,clamp(Z.scarf.z,-.7,.7)));
 if(locals){for(let i=0;i<HB.length;i++)locals[i]=HB[i][1]<0?G[i]:M4.mul(M4.inv(G[HB[i][1]]),G[i])}
 if(out){const R=o.spin?M4.mul(W,M4.rotY(o.spin)):W;for(let i=0;i<HB.length;i++){const b=HB[i];out.set(M4.mul(R,M4.mul(G[i],_T(-b[2],-b[3],-b[4]))),i*16)}}
 return o}

// ---------- the live character: springs, blinking, habits ----------
class Hero{
 constructor(){this.B=new Float32Array(16*32);this.acts=[];this.t=0;this.blink=2;this.bl=0;this.idle=0;this.air=0;this.land=0;this.lv=0;this.crouch=0;this.lean=0;this.bank=0;this.look=[0,0];this.vf=0;this.vs=0;this.g=[0,0];this.spr={hat:{x:0,z:0,vx:0,vz:0},tail:{x:0,z:0,vx:0,vz:0},scarf:{x:0,z:0,vx:0,vz:0},hem:{x:0,z:0,vx:0,vz:0}};this.tired=0;this.next=5;this.cfg=null}
 play(n){this.stop();this.acts.push({name:n,t:0,w:0,on:true});this.idle=0}
 stop(){for(const a of this.acts)a.on=false}
 get acting(){return this.acts.some(a=>a.on)}
 // m:{x,y,z,dir,v,vx,vz,vy,ph,air,look:[yaw,pitch]}
 update(dt,m){this.t+=dt;const k=r=>1-Math.exp(-dt*r),fx=Math.sin(m.dir),fz=Math.cos(m.dir),vf=m.vx*fx+m.vz*fz,af=clamp((vf-this.vf)/Math.max(dt,.004),-30,30);this.vf=vf;let dd=0;if(this.pd!==undefined){dd=(m.dir-this.pd)%(Math.PI*2);if(dd>Math.PI)dd-=2*Math.PI;if(dd<-Math.PI)dd+=2*Math.PI}this.pd=m.dir;const om=clamp(dd/Math.max(dt,.004),-9,9),vy=m.air?m.vy:0,ay=clamp((vy-(this.vy||0))/Math.max(dt,.004),-60,60);
  this.lean=lerp(this.lean,clamp(af*.022,-.2,.26),k(7));this.bank=lerp(this.bank,clamp(-om*m.v*.018,-.24,.24),k(7));
  if(m.air&&!this.was)this.land=0;if(!m.air&&this.was)this.lv+=clamp(-(this.vy||0)*.42,.8,4.2);this.was=m.air;this.vy=vy;this.air=lerp(this.air,m.air?1:0,k(m.air?16:20));
  this.lv+=(-this.land*190-this.lv*17)*dt;this.land=clamp(this.land+this.lv*dt,-.12,1);
  const push=(s,K,D,gx,gz)=>{s.vx+=(-s.x*K-s.vx*D+gx)*dt;s.vz+=(-s.z*K-s.vz*D+gz)*dt;s.x=clamp(s.x+s.vx*dt,-1.6,1.6);s.z=clamp(s.z+s.vz*dt,-1.2,1.2)},bob=Math.sin(m.ph*Math.PI*4)*m.v;
  push(this.spr.hat,170,7,-af*1.6-bob*3.4+ay*.5,om*5+Math.sin(m.ph*Math.PI*2)*m.v*2.4);push(this.spr.tail,60,5,af*1.4+m.v*7.5-vy*8+bob*2.6,-om*5.5+Math.sin(m.ph*Math.PI*2)*m.v*2.6);push(this.spr.scarf,55,5,m.v*2.4*0+af*.9-Math.abs(bob)*2.2-Math.max(0,-vy)*9,-om*5+Math.sin(m.ph*Math.PI*2)*m.v*3);push(this.spr.hem,80,8,m.v*3.2+af*.8,-om*3);
  // blink, sometimes twice
  this.blink-=dt;if(this.blink<0){this.bl=1;this.blink=Math.random()<.2?.28:1.8+Math.random()*3.2}this.bl=Math.max(0,this.bl-dt*6.5);const bk=this.bl>0?Math.sin(this.bl*Math.PI):0;
  this.look[0]=lerp(this.look[0],m.look[0],k(5));this.look[1]=lerp(this.look[1],m.look[1],k(5));
  // foot height on slopes and kerbs
  for(let i=0;i<2;i++){const s=i?-.09:.09,h=m.air?0:clamp(groundH(m.x+fz*s,m.z-fx*s,m.y)-m.y,-.2,.2);this.g[i]=lerp(this.g[i],h,k(14))}const sl=m.air?0:clamp((groundH(m.x+fx*.12,m.z+fz*.12,m.y)-groundH(m.x-fx*.12,m.z-fz*.12,m.y))/.24,-.7,.7);this.slope=lerp(this.slope||0,-Math.atan(sl)*(Math.abs(sl)>.69?0:1),k(12));
  this.tired=clamp(this.tired+(m.v>4?dt/9:-dt/7),0,1.2);if(m.v>.3||m.air){this.idle=0;for(const a of this.acts)a.on=false}else if(!this.acting){this.idle+=dt;if(this.tired>.95&&this.idle>.25){this.play('puff');this.tired=.2}else if(this.idle>this.next){const c=['scratch','look','toes','stretch'];if(this.cfg&&this.cfg.hat!=='none')c.push('cap','cap');let n;do n=c[Math.random()*c.length|0];while(n===this.lastA);this.lastA=n;this.play(n);this.next=4+Math.random()*5}}
  for(const a of this.acts){a.t+=dt;const A=ACTS[a.name];if(!A.loop&&a.t>A.d-.4)a.on=false;a.w=a.on?Math.min(1,a.w+dt/.3):Math.max(0,a.w-dt/.28)}this.acts=this.acts.filter(a=>a.on||a.w>0)}
 state(ph,v){return{p:ph,v,t:this.t,air:this.air,vy:this.vy,land:this.land,lean:this.lean,bank:this.bank,blink:this.bl>0?Math.sin(this.bl*Math.PI):0,look:this.look,acts:this.acts.map(a=>({name:a.name,t:a.t,w:smooth(0,1,a.w)})),ground:this.g,slope:this.slope,springs:this.spr,fat:this.cfg&&this.cfg.clothes==='puffer'?.09:this.cfg&&this.cfg.clothes==='choga'?.07:0}}
}
