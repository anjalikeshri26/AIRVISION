const express=require('express'),fs=require('fs'),path=require('path');
try{for(const l of fs.readFileSync(path.join(__dirname,'.env'),'utf8').split(/\r?\n/)){const m=l.match(/^\W*(\w+)\s*=\s*["']?(.*?)["']?\s*$/);if(m)process.env[m[1]]=m[2]}}catch(e){console.log('Could not read .env:',e.message)}
const app=express(),KEY=process.env.GROQ_API_KEY,MODEL=process.env.GROQ_MODEL||'qwen/qwen3.8-27b';
app.use(express.json({limit:'4mb'}),express.static(path.join(__dirname,'public')));
app.get('/api/status',(q,r)=>r.json({ai:!!KEY,image:!!process.env.OPENAI_API_KEY}));
app.post('/api/recognize',async(q,r)=>{
 if(!KEY)return r.status(503).json({error:'Add GROQ_API_KEY to .env and restart.'});
 try{
  const g=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',
   headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json'},
   body:JSON.stringify({model:MODEL,messages:[{role:'user',content:[
    {type:'text',text:q.body.mode==='maths'?'Solve the handwritten maths. Reply with only JSON: {"label":"the expression as read","certainty":"low|medium|high","explanation":"numbered steps, one per line, ending with the answer"}':'Identify this hand drawing (object, letter, number or maths). Reply with only JSON: {"label":"","certainty":"low|medium|high","explanation":"two sentences; solve it if maths"}'},
    {type:'image_url',image_url:{url:q.body.image}}]}]})});
  const d=await g.json();if(!g.ok)throw Error(d.error?.message||'AI request failed');
  r.json(JSON.parse(d.choices[0].message.content.replace(/<think>[\s\S]*?<\/think>/g,'').match(/\{[\s\S]*\}/)[0]));
 }catch(e){r.status(502).json({error:e.message})}
});
app.post('/api/generate',async(q,r)=>{
 const k=process.env.OPENAI_API_KEY;if(!k)return r.status(503).json({error:'Add OPENAI_API_KEY to .env and restart.'});
 try{const f=new FormData();f.append('model',process.env.IMAGE_MODEL||'gpt-image-2');f.append('prompt',q.body.prompt);
  f.append('image',new Blob([Buffer.from(q.body.image.split(',')[1],'base64')],{type:'image/png'}),'sketch.png');
  const g=await fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+k},body:f}),d=await g.json();
  if(!g.ok)throw Error(d.error?.message);r.json({image:'data:image/png;base64,'+d.data[0].b64_json});
 }catch(e){r.status(502).json({error:e.message})}
});
app.listen(3000,'127.0.0.1',()=>console.log('AIRVISION: http://localhost:3000'));
