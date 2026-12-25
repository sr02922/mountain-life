// sound.js : engine sound made live from the engine speed, the gear and how hard the throttle is pressed. No recordings.
'use strict';
// cyl cylinders, idle and red line in rpm, top speed in m/s, gears, vol loudness, dirt roughness of the note, low bass share, bright how far the note opens up under power
const ENGINES={
 jeep:{cyl:4,idle:820,red:4600,top:36,gears:5,vol:.62,dirt:3.2,low:.75,bright:1500},v8:{cyl:8,idle:640,red:5600,top:46,gears:6,vol:.72,dirt:3.6,low:1,bright:2100},
 lux:{cyl:8,idle:620,red:5900,top:50,gears:7,vol:.72,dirt:3.2,low:1,bright:2300},classic:{cyl:6,idle:700,red:4200,top:32,gears:4,vol:.68,dirt:4.4,low:.95,bright:1250},tz:{cyl:4,idle:780,red:4400,top:36,gears:5,vol:.62,dirt:3.8,low:.8,bright:1400},
 car:{cyl:4,idle:850,red:6000,top:42,gears:5,vol:.5,dirt:2.2,low:.5,bright:1900},civic:{cyl:4,idle:880,red:7800,top:50,gears:6,vol:.56,dirt:2.8,low:.45,bright:3000},track:{cyl:6,idle:950,red:8800,top:62,gears:7,vol:.74,dirt:4.6,low:.6,bright:4600},
 van:{cyl:3,idle:900,red:5600,top:32,gears:4,vol:.48,dirt:2.4,low:.4,bright:1500},hiace:{cyl:4,idle:760,red:4200,top:36,gears:5,vol:.56,dirt:3.4,low:.7,bright:1200},truck:{cyl:6,idle:520,red:2500,top:27,gears:6,vol:.78,dirt:5.2,low:1.1,bright:900},tractor:{cyl:3,idle:560,red:2300,top:14,gears:3,vol:.72,dirt:5.6,low:1.1,bright:850},
 gilas:{cyl:3,idle:880,red:6200,top:42,gears:5,vol:.5,dirt:2.2,low:.45,bright:2000},satpara:{cyl:4,idle:760,red:6400,top:52,gears:7,vol:.54,dirt:2.2,low:.6,bright:2300},deosai:{cyl:6,idle:680,red:5400,top:48,gears:6,vol:.70,dirt:3.8,low:1,bright:2000},baltoro:{cyl:8,idle:720,red:7400,top:66,gears:7,vol:.76,dirt:4.0,low:.95,bright:3400},summit:{cyl:12,idle:950,red:9200,top:80,gears:7,vol:.78,dirt:4.2,low:.6,bright:5200},
 b70:{cyl:2,idle:1300,red:8200,top:22,gears:4,vol:.40,dirt:3.2,low:.3,bright:1700},b150:{cyl:2,idle:1300,red:9200,top:34,gears:5,vol:.46,dirt:3.4,low:.4,bright:2300},b400:{cyl:2,idle:1200,red:8200,top:42,gears:6,vol:.56,dirt:4.2,low:.7,bright:2300},b900:{cyl:4,idle:1300,red:12500,top:72,gears:6,vol:.64,dirt:4.2,low:.35,bright:5200}};
function makeEngine(c,dest,noise){
 const E={rpm:800,gear:0,load:0,cut:0,kind:null},osc=(type,k)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=40*k;g.gain.value=0;o.connect(g);o.start();return{o,g,k}};
 // k is a multiple of the firing frequency: half order gives the lumpy beat, higher orders give the bite
 E.v=[osc('sawtooth',1),osc('sawtooth',.5),osc('square',1.5),osc('sawtooth',2.003),osc('sine',.5)];
 const sh=c.createWaveShaper(),n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(x*2.2+.25)-Math.tanh(.25)}sh.curve=cv;sh.oversample='2x';E.pre=c.createGain();E.pre.gain.value=.5;for(const v of E.v.slice(0,4))v.g.connect(E.pre);
 // each firing stroke pulses the note
 E.beat=c.createOscillator();E.beat.type='sine';E.bg=c.createGain();E.bg.gain.value=.1;E.beat.connect(E.bg);E.bg.connect(E.pre.gain);E.beat.start();
 E.lp=c.createBiquadFilter();E.lp.type='lowpass';E.lp.Q.value=.9;E.body=c.createBiquadFilter();E.body.type='peaking';E.body.frequency.value=170;E.body.Q.value=.8;E.body.gain.value=7;E.hp=c.createBiquadFilter();E.hp.type='highpass';E.hp.frequency.value=32;
 // rushing air, only when the throttle is open
 E.air=c.createBufferSource();E.air.buffer=noise;E.air.loop=true;E.air.playbackRate.value=1.8;E.af=c.createBiquadFilter();E.af.type='bandpass';E.af.Q.value=.9;E.ag=c.createGain();E.ag.gain.value=0;E.air.connect(E.af).connect(E.ag);E.air.start();
 E.mix=c.createGain();E.mix.gain.value=0;E.out=c.createGain();E.out.gain.value=0;const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.16;
 E.pre.connect(sh).connect(E.lp).connect(E.body).connect(E.hp).connect(E.mix);E.v[4].g.connect(E.mix);E.ag.connect(E.mix);E.mix.connect(cp).connect(E.out).connect(dest);return E}
// work out gear and engine speed. v road speed, w wheel surface speed, th throttle 0..1
function engineStep(e,E,v,w,th,dt){const s=Math.max(v,Math.min(w,v+9)),lim=g=>E.top*((g+1)/E.gears)**1.25,at=g=>s/lim(g);e.cut=Math.max(0,e.cut-dt);
 if(!e.cut){const r=at(e.gear);if(e.gear<E.gears-1&&r>(th>.3?.93:.62)){e.gear++;e.cut=.2;e.up=1}else if(e.gear>0&&at(e.gear-1)<(th>.3?.80:.42)){e.gear--;e.cut=.12;e.up=0}}
 const slipClutch=e.gear===0?th*.34*(1-Math.min(1,at(0)/.4)):0,want=E.idle+(E.red-E.idle)*Math.min(1.03,Math.max(at(e.gear),slipClutch));
 e.rpm+=(want-e.rpm)*(1-Math.exp(-dt*(e.cut?16:want>e.rpm?9:5)));const l=e.cut&&e.up?.12:th;e.load+=(l-e.load)*(1-Math.exp(-dt*(l>e.load?11:6)))}
function engineSet(e,E,t){const k=clamp((e.rpm-E.idle)/(E.red-E.idle),0,1.03),L=e.load,f=e.rpm/60*E.cyl/2,q=(p,v,T=.03)=>p.setTargetAtTime(v,t,T);
 for(const v of e.v)q(v.o.frequency,f*v.k*(1+.004*Math.sin(t*23+v.k*9)),.025);q(e.v[0].g.gain,.5);q(e.v[1].g.gain,.30*E.low+.12*L);q(e.v[2].g.gain,.05+.20*L);q(e.v[3].g.gain,.04+.26*L*(.4+.6*k));q(e.v[4].g.gain,.42*E.low*(1-.35*k));
 q(e.beat.frequency,f*.5/(E.cyl>4?2:1));q(e.pre.gain,.25+.16*E.dirt*(.25+.75*L));q(e.bg.gain,(.10+.10*L)*(1.1-.6*k));
 q(e.lp.frequency,190+f*1.6+E.bright*(.10+.90*L)*(.30+.70*k),.04);q(e.body.frequency,120+f*.5);q(e.af.frequency,350+1500*k);q(e.ag.gain,.20*L*L*(.3+.7*k));
 q(e.mix.gain,.24+.16*k+.62*L*(.65+.35*k),.04)}
