const $=s=>document.querySelector(s),cv=$('#canvas'),ctx=cv.getContext('2d');
let strokes=[],redo=[],cur=null;
function render(){
 ctx.clearRect(0,0,cv.width,cv.height);
 for(const s of strokes){if(!s.pts.length)continue;ctx.save();ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=s.color;
  ctx.lineWidth=s.size*(s.brush==='marker'?2:s.brush==='eraser'?4:1);
  if(s.brush==='eraser')ctx.globalCompositeOperation='destination-out';
  if(s.brush==='marker')ctx.globalAlpha=.55;
  if(s.brush==='neon'||s.brush==='soft'){ctx.shadowColor=s.color;ctx.shadowBlur=s.brush==='soft'?30:14}
  const p=s.pts;ctx.beginPath();ctx.moveTo(...p[0]);
  for(let i=1;i<p.length;i++)ctx.quadraticCurveTo(...p[i-1],(p[i-1][0]+p[i][0])/2,(p[i-1][1]+p[i][1])/2);
  ctx.lineTo(...p.at(-1));ctx.stroke();ctx.restore()}
}
let grab;
function draw(x,y,brush=$('#brush').value){
 if(window.busy)return;
 if(brush==='select')return move(x,y);
 if(cur?.done&&cur.brush===brush)return;
 if(cur&&cur.brush!==brush)cur=null;
 if(!cur){cur={brush,color:$('#color').value,size:+$('#size').value,pts:[]};strokes.push(cur);redo=[]}
 const l=cur.pts.at(-1);if(!l||Math.hypot(x-l[0],y-l[1])>6)cur.moved=Date.now();cur.pts.push([x,y]);render()}
const lift=()=>{cur=null;grab=null};
function move(x,y){
 if(!grab){const s=[...strokes].reverse().find(s=>s.brush!=='eraser'&&s.pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<40));if(!s)return;grab={s,x,y};return}
 for(const p of grab.s.pts){p[0]+=x-grab.x;p[1]+=y-grab.y}grab.x=x;grab.y=y;render()}
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);lift();draw(...at(e))};
cv.onpointermove=e=>{if(e.buttons)draw(...at(e))};
cv.onpointerup=cv.onpointercancel=lift;
const actions={
 undo(){lift();if(strokes.length)redo.push(strokes.pop());render()},
 redo(){lift();if(redo.length)strokes.push(redo.pop());render()},
 clear(){if(strokes.length&&$('#clear').dataset.sure){strokes=[];redo=[];lift();render()}
  const b=$('#clear');if(b.dataset.sure){delete b.dataset.sure;b.textContent='Clear'}else{b.dataset.sure=1;b.textContent='Click again to clear'}},
 save(){const g=load();g.unshift({title:'Drawing '+new Date().toLocaleString(),image:flat(),strokes});
  try{localStorage.air=JSON.stringify(g);$('#state').textContent='Saved to this browser.'}catch{$('#state').textContent='Storage is full. Delete old drawings.'}},
 export(){const a=document.createElement('a');a.href=flat();a.download='airvision.png';a.click()}
};
for(const k in actions)$('#'+k).onclick=actions[k];
function flat(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.fillStyle='#090b0d';x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0);return c.toDataURL('image/png')}
function load(){try{return JSON.parse(localStorage.air||'[]')}catch{return[]}}
function el(tag,text,parent){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function gallery(){const box=$('#gallery'),g=load();box.replaceChildren();if(!g.length)el('p','No saved drawings yet. Draw something and press Save.',box);
 g.forEach((d,i)=>{const c=el('article','',box);el('img','',c).src=d.image;const t=el('input','',c);t.value=d.title;
  const put=()=>{localStorage.air=JSON.stringify(g);};t.onchange=()=>{d.title=t.value;put()};
  el('button','Open',c).onclick=()=>{strokes=d.strokes;redo=[];lift();render();show('studio')};
  el('button','Delete',c).onclick=()=>{g.splice(i,1);put();gallery()}})}
function show(v){for(const m of ['home','studio','art','lab','talk','learn','games','gallery','settings'])$('#'+m).hidden=m!==v;if(v==='gallery')gallery();window.onview?.(v)}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>show(b.dataset.view));
fetch('/api/status').then(r=>r.json()).then(s=>$('#ai').textContent=s.ai?'AI key set':'AI not configured');
$('#recognize').onclick=async()=>{
 const out=$('#result');if(!strokes.length)return out.textContent='The canvas is empty.';
 out.textContent='Recognising…';
 try{const r=await fetch('/api/recognize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:flat()})}),d=await r.json();
  if(!r.ok)throw Error(d.error);
  out.replaceChildren();el('h2',d.label,out);el('p','Certainty (model estimate): '+d.certainty,out);el('p',d.explanation,out);
  speechSynthesis.speak(new SpeechSynthesisUtterance(`I think you drew ${d.label}. ${d.explanation}`));
  const w=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(d.label));
  if(w.ok){const j=await w.json();if(j.thumbnail){el('img','',out).src=j.thumbnail.source;const a=el('a','Image and article: Wikipedia',out);a.href=j.content_urls.desktop.page;a.target='_blank'}}
 }catch(e){out.textContent=e.message}
};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec;
$('#voice').onclick=()=>{
 if(!SR)return $('#state').textContent='Voice needs Chrome or Edge.';
 if(rec)return rec.stop();
 rec=new SR();rec.continuous=true;$('#voice').classList.add('on');$('#voice').textContent='Listening (stop)';
 rec.onresult=e=>{const t=e.results[e.results.length-1][0].transcript.toLowerCase();$('#state').textContent='Heard: '+t;window.heard?.(t);
  if(t.includes('undo'))actions.undo();else if(t.includes('redo'))actions.redo();else if(t.includes('save'))actions.save();
  else if(t.includes('recogni'))$('#recognize').click();else if(t.includes('neon'))$('#brush').value='neon';
  else if(t.includes('increase'))$('#size').value=+$('#size').value+4;else if(t.includes('gallery'))show('gallery')};
 rec.onend=()=>{rec=null;$('#voice').classList.remove('on');$('#voice').textContent='Voice'};rec.start()};
const video=$('#video'),marks=$('#marks').getContext('2d');let stream,tracker,smooth;
function stop(){stream?.getTracks().forEach(t=>t.stop());stream=null;lift();marks.clearRect(0,0,640,480);$('#cursor').hidden=true;$('#camBtn').textContent='Start camera';$('#state').textContent='Camera off.'}
$('#camBtn').onclick=async()=>{
 if(stream)return stop();const b=$('#camBtn');b.disabled=true;$('#state').textContent='Loading hand tracking…';
 try{
  if(!tracker){const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
   const {HandLandmarker,FilesetResolver}=await import(base+'/vision_bundle.mjs');
   tracker=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{runningMode:'VIDEO',numHands:2,
    baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'}})}
  stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,deviceId:$('#cams').value||undefined}});
  if(!$('#cams').length)for(const c of (await navigator.mediaDevices.enumerateDevices()).filter(c=>c.kind==='videoinput'))$('#cams').add(new Option(c.label,c.deviceId));video.srcObject=stream;await video.play();b.textContent='Stop camera';loop();
 }catch(e){stop();$('#state').textContent='Could not start: '+e.message}
 b.disabled=false};
function loop(){
 if(!stream)return;
 const all=tracker.detectForVideo(video,performance.now()).landmarks,h=all[0];if(twoHands(all))return requestAnimationFrame(loop);marks.clearRect(0,0,640,480);
 if(!h){lift();smooth=null;$('#cursor').hidden=true;$('#state').textContent='No hand in view.'}else{
  marks.fillStyle='#4de8e0';for(const p of h)marks.fillRect(p.x*640-3,p.y*480-3,6,6);
  const d=i=>Math.hypot(h[i].x-h[0].x,h[i].y-h[0].y),[i,m,r,p]=[8,12,16,20].map(t=>d(t)>d(t-2)*1.15);
  const pinch=Math.hypot(h[4].x-h[8].x,h[4].y-h[8].y)<d(9)*cfg.pinch;
  const pose=pinch?'pinch':i&&m&&r&&p?'palm':i&&m?'two':i?'index':!m&&!r&&!p?'fist':'none';
  const g=cfg.map[pose]||'Pause';window.gesture=pose;
  const to=[(1-h[8].x)*cv.width,h[8].y*cv.height];smooth=smooth?smooth.map((v,k)=>v+(to[k]-v)*.45):to;
  if(g==='Select')draw(...smooth,'select');else if(g==='Draw')draw(...smooth);else if(g==='Erase')draw(...smooth,'eraser');else lift();
  Object.assign($('#cursor'),{hidden:false});$('#cursor').style.left=smooth[0]/cv.width*100+'%';$('#cursor').style.top=smooth[1]/cv.height*100+'%';
  $('#state').textContent='Gesture: '+g}
 requestAnimationFrame(loop)}

const cfg={pinch:.3,map:{index:'Draw',two:'Cursor',pinch:'Select',fist:'Erase',palm:'Pause'}};
try{const s=JSON.parse(localStorage.airCfg);Object.assign(cfg,s)}catch{}
const keep=()=>{try{localStorage.airCfg=JSON.stringify(cfg)}catch{}};
$('#zoom').oninput=e=>$('#wrap').style.width=e.target.value+'%';
$('#cams').onchange=()=>{if(stream){stop();$('#camBtn').click()}};
const btn=(t,p,fn)=>{const b=el('button',t,p);b.onclick=fn;return b};

const home=$('#home');el('h1','Draw in the air.',home);el('p','Raise your index finger and sketch. AIRVISION tells you what it sees.',home);
btn('Start spatial session',home,()=>{show('studio');if(!stream)$('#camBtn').click()});
btn('Open Air Canvas',home,()=>show('studio'));btn('Open AI Studio',home,()=>show('art'));
btn('Continue recent project',home,()=>{const d=load()[0];if(d){strokes=d.strokes;redo=[];render()}show('studio')});
const status=el('p','',home);

const art=$('#art');el('p','Turns your current canvas into artwork.',art);
const prompt=el('input','',art);prompt.placeholder='Describe what you want';
const style=el('select','',art);for(const s of ['Realistic','Watercolour','Oil painting','Anime','3D render'])el('option',s,style);
const pair=el('div','',art);
btn('Generate artwork',art,async()=>{if(!strokes.length)return pair.textContent='Draw something on Air Canvas first.';
 const before=flat();pair.textContent='Generating. This can take a minute…';
 try{const r=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:before,prompt:`${style.value} artwork based on this sketch. ${prompt.value}`})}),d=await r.json();
  if(!r.ok)throw Error(d.error);pair.replaceChildren();el('img','',pair).src=before;el('img','',pair).src=d.image;
  const a=el('a','Download artwork',pair);a.href=d.image;a.download='artwork.png'}catch(e){pair.textContent=e.message}});

let three;
async function lab3d(){
 const box=$('#lab');
 if(!three){three=(async()=>{const T=await import('three'),{OrbitControls}=await import('three/addons/controls/OrbitControls.js');
  const ui=el('div','',box),shape=el('select','',ui);for(const s of ['My drawing','Cube','Sphere','Torus'])el('option',s,shape);
  const col=el('input','',ui);col.type='color';col.value='#4de8e0';
  const slider=(n,v)=>{const l=el('label',n,ui),i=el('input','',l);i.type='range';i.max=100;i.value=v;return i};
  const light=slider('Light',60),metal=slider('Metal',20),bg=slider('Background',5);
  const R=new T.WebGLRenderer({antialias:true});R.setSize(Math.min(innerWidth-40,1100),520);box.append(R.domElement);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(45,R.domElement.clientWidth/520,.1,100);cam.position.z=8;
  const orbit=new OrbitControls(cam,R.domElement),sun=new T.DirectionalLight(0xffffff),mat=new T.MeshStandardMaterial(),obj=new T.Group();
  sun.position.set(3,4,5);sc.add(sun,new T.AmbientLight(0xffffff,.5),obj);
  const build=()=>{obj.clear();const g={Cube:()=>new T.BoxGeometry(3,3,3),Sphere:()=>new T.SphereGeometry(2,48,32),Torus:()=>new T.TorusGeometry(2,.6,24,64)}[shape.value];
   if(g)obj.add(new T.Mesh(g(),mat));else for(const s of strokes){if(s.brush==='eraser'||s.pts.length<2)continue;
    const c=new T.CatmullRomCurve3(s.pts.map(p=>new T.Vector3((p[0]-640)/160,(400-p[1])/160,0)));
    obj.add(new T.Mesh(new T.TubeGeometry(c,s.pts.length*3,s.size/160,10),mat))}};
  shape.onchange=build;
  R.setAnimationLoop(()=>{if(box.hidden)return;mat.color.set(col.value);mat.metalness=metal.value/100;sun.intensity=light.value/25;R.setClearColor(new T.Color().setScalar(bg.value/400));
   if(stream&&window.gesture==='index')obj.rotation.y+=.02;if(stream&&window.gesture==='two')obj.rotation.x+=.02;obj.rotation.z=window.spin||0;obj.scale.setScalar(window.zoom3d||1);R.render(sc,cam)});
  return build})()}
 (await three)()}

const talk=$('#talk');el('p','Say: undo, redo, save, recognise, neon, increase size, clear, open 3D lab, start drawing, gallery.',talk);
btn('Turn microphone on or off',talk,()=>$('#voice').click());const hist=el('ul','',talk);
window.heard=t=>{el('li',t,hist);if(t.includes('3d')||t.includes('three d'))show('lab');else if(t.includes('start drawing'))show('studio');else if(t.includes('clear')){actions.clear();actions.clear()}};

const learn=$('#learn'),task=el('h2','',learn),score=el('p','',learn);let goal,right=0;
const goals=['the letter A','the number 7','a triangle','a star','a house','a fish','the answer to 6 + 7'];
const next=()=>{goal=goals[Math.random()*goals.length|0];task.textContent='Draw '+goal};next();
btn('Draw it',learn,()=>{strokes=[];redo=[];lift();render();show('studio')});
btn('I got it right',learn,()=>{score.textContent='Completed: '+ ++right;next()});btn('Skip',learn,next);
el('p','Draw it, press Recognise, compare the answer with the task, then come back here.',learn);

const games=$('#games'),call=el('h2','Gesture reaction: hold the pose shown, as fast as you can.',games),tally=el('p','',games);let timer;
btn('Play 30 seconds',games,()=>{if(!stream)return tally.textContent='Start the camera on Air Canvas first.';
 clearInterval(timer);const poses={index:'Index finger',two:'Two fingers',fist:'Fist',palm:'Open palm',pinch:'Pinch'};let pts=0,want,end=Date.now()+30000;
 const pick=()=>{const k=Object.keys(poses).filter(k=>k!==want);want=k[Math.random()*k.length|0];call.textContent=poses[want]};pick();
 timer=setInterval(()=>{if(window.gesture===want){pts++;pick()}const left=Math.ceil((end-Date.now())/1000);tally.textContent=`Score ${pts}, ${left}s left`;
  if(left<=0){clearInterval(timer);let best=+localStorage.airBest||0;localStorage.airBest=Math.max(best,pts);call.textContent=`Done. Score ${pts}, best ${Math.max(best,pts)}`}},100)});

const set=$('#settings');
for(const pose in cfg.map){const l=el('label',pose+' ',set),s=el('select','',l);for(const a of ['Draw','Cursor','Select','Erase','Pause'])el('option',a,s);s.value=cfg.map[pose];s.onchange=()=>{cfg.map[pose]=s.value;keep()}}
const l=el('label','Pinch sensitivity ',set),r=el('input','',l);r.type='range';r.min=.15;r.max=.6;r.step=.05;r.value=cfg.pinch;r.oninput=()=>{cfg.pinch=+r.value;keep()};
el('p','Camera video stays in your browser. Drawings are sent to AI services only when you ask. Voice recognition may use your browser vendor’s servers.',set);
btn('Delete all saved data',set,e=>{if(e.target.dataset.sure){localStorage.clear();location.reload()}else{e.target.dataset.sure=1;e.target.textContent='Click again to delete'}});

window.onview=v=>{if(v==='lab')lab3d().catch(e=>$('#lab').textContent='3D failed to load: '+e.message)};
fetch('/api/status').then(r=>r.json()).then(s=>status.textContent=`Recognition: ${s.ai?'key set':'not configured'}. Image generation: ${s.image?'key set':'not configured'}. Camera: ${navigator.mediaDevices?'supported':'unavailable'}.`);

const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
setInterval(()=>{const s=cur;if(!s||s.done||window.busy||s.brush==='eraser'||s.pts.length<8||Date.now()-s.moved<700)return;
 const p=s.pts,xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=x1-x0,h=y1-y0,size=Math.max(w,h);
 if(size<40)return;let out;const len=p.reduce((t,q,i)=>i?t+dist(q,p[i-1]):0,0);
 if(dist(p[0],p.at(-1))/len>.93)out=[p[0],p.at(-1)];
 else if(dist(p[0],p.at(-1))<size*.3){const c=[(x0+x1)/2,(y0+y1)/2];
  const oval=p.reduce((t,q)=>t+Math.abs(Math.hypot((q[0]-c[0])/(w/2),(q[1]-c[1])/(h/2))-1),0)/p.length;
  const edge=p.reduce((t,q)=>t+Math.min(q[0]-x0,x1-q[0],q[1]-y0,y1-q[1]),0)/p.length/size;
  if(edge<.04)out=[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]];
  else if(oval<.15)out=Array.from({length:65},(_,i)=>[c[0]+Math.cos(i/64*6.283)*w/2,c[1]+Math.sin(i/64*6.283)*h/2])}
 if(out){s.pts=out.length<10?out.flatMap(q=>[[...q],[...q]]):out;s.done=true;render()}},150);
let pair2;
function twoHands(all){
 const pinched=h=>Math.hypot(h[4].x-h[8].x,h[4].y-h[8].y)<Math.hypot(h[9].x-h[0].x,h[9].y-h[0].y)*cfg.pinch;
 if(all.length<2||!all.every(pinched))return pair2=null,false;
 const [a,b]=all.map(h=>h[8]).sort((p,q)=>q.x-p.x),d=Math.hypot(a.x-b.x,a.y-b.y),ang=Math.atan2(b.y-a.y,a.x-b.x);
 if(pair2){const z=$('#zoom');z.value=+z.value*d/pair2.d;z.oninput({target:z});window.zoom3d=Math.min(3,Math.max(.4,(window.zoom3d||1)*d/pair2.d));window.spin=(window.spin||0)+ang-pair2.ang}
 pair2={d,ang};lift();window.gesture='two hands';$('#state').textContent='Two hands: zoom and rotate';return true}
const ask=async mode=>{const r=await fetch('/api/recognize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:flat(),mode})}),d=await r.json();if(!r.ok)throw Error(d.error);return d};
const tools=$('.tools'),note=el('p','',$('#studio section'));
btn('Solve maths',tools,async()=>{const out=$('#result');out.textContent='Solving…';try{const d=await ask('maths');out.replaceChildren();el('h2',d.label,out);el('p',d.explanation,out).style.whiteSpace='pre-line'}catch(e){out.textContent=e.message}});
async function replay(record){
 if(window.busy||!strokes.length)return;lift();window.busy=true;const full=strokes;strokes=[];let rec2,chunks=[];
 try{if(record){rec2=new MediaRecorder(cv.captureStream(30));rec2.ondataavailable=e=>chunks.push(e.data);
   rec2.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:rec2.mimeType}));a.download='timelapse.'+(rec2.mimeType.includes('mp4')?'mp4':'webm');a.click()};rec2.start()}
  for(const s of full){const c={...s,pts:[]};strokes.push(c);for(let i=0;i<s.pts.length;i+=3){c.pts.push(...s.pts.slice(i,i+3));render();await new Promise(requestAnimationFrame)}}
  await new Promise(r=>setTimeout(r,600));
 }finally{rec2?.stop();strokes=full;window.busy=false;render()}}
btn('Replay',tools,()=>replay(false));btn('Export video',tools,()=>replay(true));
const words=['apple','house','fish','star','tree','car','cup','sun','key','umbrella'];let round;
el('h2','Drawing guessing game',games);
btn('Start a 60 second round',games,()=>{clearInterval(round);const word=words[Math.random()*words.length|0],end=Date.now()+60000;let n=0,waiting=false,guess='';
 strokes=[];redo=[];lift();render();show('studio');
 round=setInterval(async()=>{const left=Math.ceil((end-Date.now())/1000);note.textContent=`Draw: ${word}. ${left}s left. ${guess}`;
  if(left<=0){clearInterval(round);note.textContent=`Time is up. The word was ${word}.`;return}
  if(++n%12||waiting||!strokes.length)return;waiting=true;const mine=round;
  try{const d=await ask();if(mine===round&&Date.now()<end){guess='AI guesses: '+d.label;if(d.label.toLowerCase().includes(word)){clearInterval(round);note.textContent=`AI guessed ${word} with ${left}s left.`}}}catch(e){guess=e.message}waiting=false},1000)});
const guide=el('canvas','',$('#wrap'));guide.id='guide';guide.width=1280;guide.height=800;const gx=guide.getContext('2d');let target=[];
const shapes={Circle:Array.from({length:33},(_,i)=>[640+250*Math.cos(i/32*6.283),400+250*Math.sin(i/32*6.283)]),Triangle:[[640,150],[920,620],[360,620],[640,150]],'Letter A':[[440,650],[640,150],[840,650],[765,462],[515,462]]};
el('h2','Accuracy tracing',learn);const pickShape=el('select','',learn);for(const k in shapes)el('option',k,pickShape);
btn('Trace it',learn,()=>{const v=shapes[pickShape.value];target=[];for(let i=1;i<v.length;i++)for(let t=0;t<1;t+=.02)target.push([0,1].map(k=>v[i-1][k]+(v[i][k]-v[i-1][k])*t));
 gx.clearRect(0,0,1280,800);gx.fillStyle='#ffffff55';for(const q of target)gx.fillRect(q[0]-3,q[1]-3,6,6);strokes=[];redo=[];lift();render();show('studio');note.textContent='Trace the dotted shape, then press Score trace.'});
btn('Score trace',tools,()=>{const mine=[];for(const s of strokes)if(s.brush!=='eraser')for(let i=1;i<s.pts.length;i++)for(let t=0;t<1;t+=.1)mine.push([0,1].map(k=>s.pts[i-1][k]+(s.pts[i][k]-s.pts[i-1][k])*t));
 if(!target.length||!mine.length)return note.textContent='Pick a shape in Learning and trace it first.';
 const near=(a,b)=>a.filter(p=>b.some(q=>dist(p,q)<30)).length/a.length;
 note.textContent=`Trace score: ${Math.round(50*(near(mine,target)+near(target,mine)))} out of 100`;gx.clearRect(0,0,1280,800);target=[]});
