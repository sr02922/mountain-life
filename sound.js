// sound.js : every engine, horn and bird is made live in the browser. No recordings.
// An engine is built the way a real one sounds: one full cycle of exhaust pulses, each cylinder firing at its own moment and strength, is written into a loop
// and played at the speed of the crankshaft. Fixed pipe resonances colour it, and a separate deep voice carries the bass.
'use strict';
// fire: when each cylinder fires within the cycle and how loud it is. f: exhaust resonances [Hz, sharpness, dB]. sub: order and level of the bass voice. clat: diesel knock. ring, grit: edge of each pulse
// idle and red line in rpm, top speed m/s, gears, vol loudness, bright how far the note opens under power, turbo whistle, pop crackle when the throttle closes
const EV=(n,a=1)=>Array.from({length:n},(_,i)=>[i/n,Array.isArray(a)?a[i%a.length]:a]),CROSS=[1,.42,.5,.95,.38,1,.9,.46];
const ENGINES={
 // working 4x4s: big, slow diesels and lazy V8s
 jeep:{fire:EV(4,[1,.86,.94,.8]),idle:820,red:4600,top:36,gears:5,vol:.80,f:[[92,1.4,9],[310,1.8,7],[1150,2.5,4]],sub:[2,.62],clat:.50,ring:900,grit:.42,bright:1700,turbo:.05},
 tz:{fire:EV(4,[1,.7,.9,.62]),idle:740,red:4400,top:36,gears:5,vol:.80,f:[[78,1.3,10],[230,1.5,8],[760,2.4,5]],sub:[2,.70],clat:.72,ring:620,grit:.5,bright:1250,turbo:.09},
 classic:{fire:EV(6,[1,.82,.92,.74,.96,.8]),idle:640,red:4200,top:32,gears:4,vol:.84,f:[[70,1.3,11],[185,1.6,9],[540,2,4]],sub:[1.5,.75],clat:.10,ring:380,grit:.30,bright:950},
 v8:{fire:EV(8,CROSS),idle:600,red:5600,top:46,gears:6,vol:.86,f:[[64,1.2,12],[150,1.4,9],[430,1.8,5]],sub:[2,.95],clat:0,ring:300,grit:.26,bright:1700,pop:.25},
 lux:{fire:EV(8,[1,.62,.68,.98,.6,1,.95,.64]),idle:620,red:5900,top:50,gears:7,vol:.74,f:[[58,1.2,12],[205,1.3,6],[880,1.6,3]],sub:[2,1],clat:0,ring:420,grit:.16,bright:1500,turbo:.05},
 deosai:{fire:[[0,1],[.139,.8],[.333,.96],[.472,.76],[.667,1],[.806,.82]],idle:680,red:5400,top:48,gears:6,vol:.82,f:[[74,1.3,11],[260,2,8],[980,2.2,6]],sub:[1.5,.85],clat:.08,ring:760,grit:.42,bright:2100,pop:.2},
 // small and family cars
 car:{fire:EV(4,[1,.92,.97,.9]),idle:850,red:6000,top:42,gears:5,vol:.62,f:[[118,1.4,7],[420,1.8,6],[1500,2,3]],sub:[2,.42],clat:0,ring:900,grit:.20,bright:1700},
 civic:{fire:EV(4),idle:900,red:7800,top:50,gears:6,vol:.68,f:[[105,1.5,8],[560,2.2,9],[2100,2.4,7]],sub:[2,.45],clat:0,ring:1500,grit:.30,bright:3400,pop:.35},
 gilas:{fire:EV(3,[1,.8,.9]),idle:900,red:6200,top:42,gears:5,vol:.62,f:[[132,1.6,8],[350,2.6,8],[1250,2.2,4]],sub:[1.5,.45],clat:0,ring:1000,grit:.24,bright:1900},
 satpara:{fire:EV(4,[1,.96]),idle:740,red:6400,top:52,gears:7,vol:.60,f:[[84,1.3,9],[270,1.4,4],[900,1.4,2]],sub:[2,.60],clat:0,ring:500,grit:.12,bright:1600,turbo:.10},
 van:{fire:EV(3,[1,.66,.84]),idle:950,red:5600,top:32,gears:4,vol:.60,f:[[165,1.8,8],[690,2.4,8],[1700,2.6,5]],sub:[1.5,.36],clat:.14,ring:1250,grit:.45,bright:1700},
 hiace:{fire:EV(4,[1,.74,.95,.7]),idle:760,red:4200,top:36,gears:5,vol:.74,f:[[98,1.4,9],[360,2,8],[1350,3,6]],sub:[2,.55],clat:.85,ring:1300,grit:.48,bright:1350},
 // heavy
 truck:{fire:EV(6,[1,.78,.95,.72,.98,.8]),idle:520,red:2500,top:27,gears:6,vol:.95,f:[[52,1.2,13],[128,1.4,9],[470,2.2,6]],sub:[3,1.05],clat:.60,ring:420,grit:.55,bright:1000,turbo:.16},
 tractor:{fire:[[0,1],[.36,.7],[.67,.88]],idle:560,red:2300,top:14,gears:3,vol:.95,f:[[60,1.3,13],[170,2,10],[620,2.6,5]],sub:[3,1],clat:.45,ring:340,grit:.62,bright:900},
 // fast ones
 track:{fire:EV(6,[1,.7,.96,.68,.98,.72]),idle:950,red:8800,top:62,gears:7,vol:.84,f:[[96,1.4,9],[480,1.8,8],[1650,2,9]],sub:[1.5,.60],clat:0,ring:1300,grit:.50,bright:4800,pop:.8},
 baltoro:{fire:EV(8,[1,.8,.86,.98,.82,1,.92,.8]),idle:700,red:7400,top:66,gears:7,vol:.90,f:[[68,1.2,12],[240,1.6,10],[820,1.8,6]],sub:[2,1],clat:0,ring:560,grit:.42,bright:3000,pop:.9},
 summit:{fire:EV(12,[1,.94,.98,.92]),idle:950,red:9200,top:80,gears:7,vol:.84,f:[[88,1.3,9],[620,1.6,7],[2300,1.8,9]],sub:[3,.65],clat:0,ring:1900,grit:.20,bright:6200,pop:.5},
 // bikes: singles thump, the 400 is an uneven twin, the 900 screams
 b70:{fire:[[0,1]],idle:1350,red:8200,top:22,gears:4,vol:.62,f:[[150,2,9],[740,3,10],[2300,3,5]],sub:[1,.40],clat:0,ring:1700,grit:.38,bright:2200},
 b150:{fire:[[0,1]],idle:1250,red:9200,top:34,gears:5,vol:.68,f:[[112,1.7,10],[430,2.4,10],[1500,2.6,6]],sub:[1,.62],clat:0,ring:900,grit:.34,bright:2300,pop:.2},
 b400:{fire:[[0,1],[.375,.94]],idle:1200,red:8200,top:42,gears:6,vol:.78,f:[[82,1.4,11],[290,2,9],[1050,2.2,6]],sub:[1,.80],clat:0,ring:640,grit:.40,bright:2400,pop:.4},
 b900:{fire:EV(4,[1,.95,.98,.93]),idle:1300,red:12500,top:72,gears:6,vol:.78,f:[[100,1.4,8],[700,2,8],[2800,2,10]],sub:[1,.50],clat:0,ring:2300,grit:.24,bright:6400,pop:.7}};
for(const k in ENGINES){const E=ENGINES[k];E.kind=k;E.cyl=E.fire.length;E.ref=Math.sqrt(E.idle*E.red)}
// a few engine cycles of exhaust pulses. hard is the same engine with the throttle open
function cycleBuf(c,E,hard){const sr=c.sampleRate,NC=E.cyl<3?8:6,cy=Math.round(120/E.ref*sr),n=cy*NC,b=c.createBuffer(1,n,sr),d=b.getChannelData(0),r=rng(E.kind.length*131+E.kind.charCodeAt(0)*7+(hard?5:1)),gap=cy/E.cyl;
 const t1=Math.min(gap*.55,sr*.0065)*(hard?.62:1),t2=t1*(hard?.10:.26),rw=6.283*E.ring/sr,rd=sr*(hard?.0030:.0022),len=Math.min(n,Math.round(t1*7+rd*5));
 for(let k=0;k<NC;k++)for(const[a,am]of E.fire){const o=Math.round((k+a)*cy+(r()-.5)*gap*(hard?.035:.06)),A=am*(1+(r()-.5)*(hard?.14:.22)),kn=E.clat*(.6+.8*r());let ln=0;for(let i=0;i<len;i++){const w=r()*2-1;ln+=(w-ln)*.5;d[(o+i+n)%n]+=A*(Math.exp(-i/t1)-Math.exp(-i/t2)+(hard?.20:.16)*Math.sin(i*rw)*Math.exp(-i/rd)+E.grit*(hard?.9:.4)*ln*Math.exp(-i/(t1*1.3)))+kn*(hard?.8:1)*w*Math.exp(-i/(sr*.0011))*Math.sin(i*rw*2.6)}}
 const al=1-Math.exp(-6.283*230/sr);let y=0;for(let q=0;q<2;q++)for(let i=0;i<n;i++){y+=(d[i]-y)*al;if(q)d[i]-=y*.86}let m=0,s=0;for(let i=0;i<n;i++)m+=d[i]/n;for(let i=0;i<n;i++){d[i]-=m;s+=d[i]*d[i]/n}s=.30/Math.sqrt(s);for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*s);return b}
function makeEngine(c,dest,noise){const G=(v=0)=>{const g=c.createGain();g.gain.value=v;return g},F=(t,f,q=.7,g=0)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b};
 const e={rpm:800,gear:0,load:0,cut:0,kind:null,boost:0,src:null,c,noise,pop:0};
 e.lo=G();e.hi=G();e.pre=G(1);const sh=c.createWaveShaper(),n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(x*1.7+.12)-Math.tanh(.12)}sh.curve=cv;sh.oversample='2x';
 e.res=[0,1,2].map(()=>F('peaking',200));e.lp=F('lowpass',900,.8);e.hp=F('highpass',30);e.shelf=F('lowshelf',105,.7,2);
 e.so=[c.createOscillator(),c.createOscillator()];e.sg=[G(),G()];e.so.forEach((o,i)=>{o.frequency.value=50;o.connect(e.sg[i]);o.start()});e.sl=F('lowpass',150,.6);
 const nz=(rate)=>{const s=c.createBufferSource();s.buffer=noise;s.loop=true;s.playbackRate.value=rate;s.start();return s};e.af=F('bandpass',600,.8);e.ag=G();nz(2.2).connect(e.af).connect(e.ag);
 e.to=c.createOscillator();e.to.type='sine';e.tg=G();e.to.connect(e.tg);e.to.start();
 e.mix=G();e.out=G();const cp=c.createDynamicsCompressor();cp.threshold.value=-10;cp.ratio.value=3;cp.attack.value=.006;cp.release.value=.14;
 e.lo.connect(e.pre);e.hi.connect(e.pre);e.pre.connect(sh).connect(e.res[0]).connect(e.res[1]).connect(e.res[2]).connect(e.lp).connect(e.shelf).connect(e.hp).connect(e.mix);for(const g of e.sg)g.connect(e.sl);e.sl.connect(e.mix);e.ag.connect(e.mix);e.tg.connect(e.mix);e.mix.connect(cp).connect(e.trim=G(.82)).connect(e.out).connect(dest);return e}
const BANK={},engineBank=(c,E)=>BANK[E.kind]||(BANK[E.kind]=[cycleBuf(c,E,false),cycleBuf(c,E,true)]);
function engineKind(e,E,t){const c=e.c;if(e.src)for(const s of e.src){try{s.stop(t+.12)}catch(_){}}const b=engineBank(c,E);e.src=b.map((q,i)=>{const s=c.createBufferSource();s.buffer=q;s.loop=true;s.connect(i?e.hi:e.lo);s.start(t);return s});E.f.forEach((f,i)=>{const r=e.res[i];r.frequency.setValueAtTime(f[0],t);r.Q.setValueAtTime(f[1],t);r.gain.setValueAtTime(f[2]*[.45,.85,1][i],t)});e.kind=E.kind;e.rpm=E.idle;e.gear=0;e.cut=0;e.load=0;e.boost=0}
// work out gear and engine speed. v road speed, w wheel surface speed, th throttle 0..1
function engineStep(e,E,v,w,th,dt){const s=Math.max(v,Math.min(w,v+9)),lim=g=>E.top*((g+1)/E.gears)**1.25,at=g=>s/lim(g);e.cut=Math.max(0,e.cut-dt);
 if(!e.cut){const r=at(e.gear);if(e.gear<E.gears-1&&r>(th>.3?.93:.62)){e.gear++;e.cut=.2;e.up=1}else if(e.gear>0&&at(e.gear-1)<(th>.3?.80:.42)){e.gear--;e.cut=.12;e.up=0}}
 const slipClutch=e.gear===0?th*.34*(1-Math.min(1,at(0)/.4)):0,want=E.idle+(E.red-E.idle)*Math.min(1.03,Math.max(at(e.gear),slipClutch));
 e.rpm+=(want-e.rpm)*(1-Math.exp(-dt*(e.cut?16:want>e.rpm?9:5)));const l=e.cut&&e.up?.12:th;const was=e.load;e.load+=(l-e.load)*(1-Math.exp(-dt*(l>e.load?11:6)));
 e.boost+=((E.turbo?e.load*clamp((e.rpm-E.idle)/(E.red-E.idle)*1.6,0,1):0)-e.boost)*(1-Math.exp(-dt*(e.load>.5?1.8:4)));
 // the throttle has just closed at speed: a sporty exhaust crackles
 const k=(e.rpm-E.idle)/(E.red-E.idle);if(E.pop&&was>.6&&l<.3&&k>.45)e.pop=.55;if(e.pop>0){e.pop-=dt;if(Math.random()<dt*24*E.pop)e.bang=k}}
function engineSet(e,E,t){const k=clamp((e.rpm-E.idle)/(E.red-E.idle),0,1.03),L=e.load,q=(p,v,T=.03)=>p.setTargetAtTime(v,t,T),wob=1+.006*(1-k)*Math.sin(t*9.1)+.004*Math.sin(t*23.7),rate=e.rpm/E.ref*wob;
 if(e.src)for(const s of e.src)q(s.playbackRate,rate,.022);q(e.lo.gain,.95*(1-L*.75));q(e.hi.gain,.10+1.05*L);q(e.pre.gain,.75+.55*L+.25*k);
 q(e.lp.frequency,600+E.bright*.62*(.22+.78*L)*(.45+.75*k),.04);
 // the bass voice follows the crankshaft and fades as it climbs out of the bass
 const f0=e.rpm/60*E.sub[0]*(E.sub[0]>1.2?.5:1),f1=f0<34?f0*2:f0,w0=smooth(150,80,f1)*smooth(24,40,f1),w1=smooth(75,135,f1)*smooth(620,260,f1),sv=E.sub[1]*(.15+.26*L);q(e.so[0].frequency,f1);q(e.so[1].frequency,f1*.5);q(e.sg[0].gain,sv*w0);q(e.sg[1].gain,sv*1.1*w1);
 q(e.af.frequency,300+1500*k);q(e.ag.gain,.16*L*L*(.3+.7*k));q(e.to.frequency,2300+5200*e.boost+900*k,.08);q(e.tg.gain,(E.turbo||0)*e.boost*.35,.06);
 q(e.mix.gain,.20+.10*k+.26*L*(.75+.25*k),.04);
 if(e.bang!==undefined){const c=e.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),v=.5+Math.random()*.6;s.buffer=e.noise;s.playbackRate.value=2.4;f.type='bandpass';f.frequency.value=260+Math.random()*700;f.Q.value=.8;g.gain.setValueAtTime(3.4*v,t);g.gain.exponentialRampToValueAtTime(.01,t+.05+Math.random()*.05);s.connect(f).connect(g).connect(e.mix);s.start(t,Math.random()*3,.12);e.bang=undefined}}
// ---- horns: [notes Hz], wave, length. The painted truck plays a little tune
const HORNS={truck:{tune:[[523,.14],[659,.14],[784,.14],[1047,.22],[784,.14],[1047,.34]],w:'square',v:.16},tractor:{n:[196,233],w:'sawtooth',v:.24},bike:{n:[620,655],w:'square',v:.13},small:{n:[440,554],w:'square',v:.15},big:{n:[311,392],w:'sawtooth',v:.22},sport:{n:[494,622],w:'sawtooth',v:.2}};
function horn(c,dest,kind){const H=kind==='truck'?HORNS.truck:kind==='tractor'?HORNS.tractor:SPEC[kind].bike?HORNS.bike:/^(van|car|gilas|civic|satpara)$/.test(kind)?HORNS.small:/^(track|baltoro|summit)$/.test(kind)?HORNS.sport:HORNS.big,f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1300;f.Q.value=.6;f.connect(dest);let t=c.currentTime;
 const note=(h,l)=>{for(const m of h){const o=c.createOscillator(),g=c.createGain();o.type=H.w;o.frequency.value=m;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(H.v,t+.015);g.gain.setValueAtTime(H.v,t+l-.03);g.gain.linearRampToValueAtTime(.0001,t+l);o.connect(g).connect(f);o.start(t);o.stop(t+l+.02)}t+=l};if(H.tune)for(const[h,l]of H.tune)note([h,h*1.005],l);else note(H.n,.42);return t-c.currentTime}
// ---- birds. Each call is a few whistled notes: [start, length, from Hz, to Hz, level, wobble]
const SONGS={
 sparrow:r=>Array.from({length:3+r()*5|0},(_,i)=>[i*(.13+r()*.05),.05+r()*.03,4300+r()*900,3300+r()*500,.5+r()*.4,0]),
 bulbul:r=>{const m=[[2100,2700],[2700,2300],[1900,2500],[2900,2200],[2300,2350]];let t=0;return Array.from({length:4+r()*3|0},()=>{const q=m[r()*5|0],l=.09+r()*.12,o=[t,l,q[0]*(.96+r()*.08),q[1]*(.96+r()*.08),.8,18];t+=l+.03+r()*.05;return o})},
 myna:r=>{let t=0;return Array.from({length:5+r()*4|0},(_,i)=>{const h=i%3===2,l=h?.16:.07,o=[t,l,h?1500:2600+r()*900,h?2400:1900+r()*500,.7,h?55:0];t+=l+.05;return o})},
 dove:r=>[[0,.20,430,470,.8,0],[.27,.42,520,440,1,0],[.80,.26,440,425,.7,0]],
 chukar:r=>Array.from({length:7+r()*5|0},(_,i)=>[i*(.19-.004*i),i%3===2?.12:.055,i%3===2?1250:950,i%3===2?880:1150,.5+.05*i,40]),
 eagle:r=>[[0,.20,2300,2900,.7,0],[.24,.75,3000,1850,1,26],[1.15,.55,2700,1800,.6,26]],
 rooster:r=>[[0,.16,640,820,.8,30],[.20,.14,760,900,.8,30],[.38,.30,900,1080,1,34],[.70,.85,1120,620,1,38]],
 cricket:r=>Array.from({length:9},(_,i)=>[i*.062+(i/3|0)*.10,.034,4300,4250,.35,0])};
function sing(c,dest,kind,vol,pan){const f=c.createGain(),r=Math.random;let d=f;f.gain.value=vol;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;d=f.connect(p)}d.connect(dest);
 // a soft echo sets the far ones back in the valley
 const e=c.createDelay(1),g=c.createGain();e.delayTime.value=.19+r()*.1;g.gain.value=kind==='eagle'||kind==='chukar'?.38:.14;d.connect(e).connect(g).connect(dest);
 const t0=c.currentTime+.03;let end=0;const low=kind==='dove'||kind==='rooster';for(const[s,l,a,b,v,w]of SONGS[kind](r)){const o=c.createOscillator(),q=c.createGain(),t=t0+s;o.type=low?'triangle':'sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+l);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v,t+Math.min(.02,l*.3));q.gain.setValueAtTime(v,t+l*.6);q.gain.exponentialRampToValueAtTime(.0008,t+l);if(w){const m=c.createOscillator(),k=c.createGain();m.frequency.value=w;k.gain.value=a*.035;m.connect(k).connect(o.frequency);m.start(t);m.stop(t+l)}o.connect(q).connect(f);o.start(t);o.stop(t+l+.02);end=Math.max(end,s+l)}
 return end}
// a crow is all rasp, so it gets its own voice
function caw(c,dest,vol,pan){const n=2+Math.random()*3|0,f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=1350;f.Q.value=1.1;g.gain.value=vol;let d=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;d=g.connect(p)}d.connect(dest);f.connect(g);for(let i=0;i<n;i++){const t=c.currentTime+.03+i*.46,o=c.createOscillator(),q=c.createGain(),m=c.createOscillator(),k=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(400,t+.27);m.type='square';m.frequency.value=78;k.gain.value=110;m.connect(k).connect(o.frequency);q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(1,t+.03);q.gain.setValueAtTime(.9,t+.18);q.gain.linearRampToValueAtTime(.0001,t+.29);o.connect(q).connect(f);o.start(t);o.stop(t+.3);m.start(t);m.stop(t+.3)}}
