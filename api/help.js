
'use strict';
const crypto=require('node:crypto');
const knowledge=require('../dist/help-knowledge.js');
function enabled(){return process.env.VERCEL_ENV==='preview'&&process.env.HIDROLAB_HELP_ENABLED==='1'&&!!process.env.HIDROLAB_HELP_ACCESS_CODE&&!!process.env.HIDROLAB_HELP_MODEL&&!!(process.env.AI_GATEWAY_API_KEY||process.env.VERCEL_OIDC_TOKEN);}
function equal(a,b){let x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET')return res.status(200).json({enabled:enabled()});
 if(req.method!=='POST')return res.status(405).json({error:'Método não permitido'});
 if(!enabled())return res.status(503).json({error:'IA em nuvem desativada'});
 if(!equal(req.headers['x-hidrolab-help-code'],process.env.HIDROLAB_HELP_ACCESS_CODE))return res.status(403).json({error:'Acesso não autorizado'});
 try{
  let body=typeof req.body==='string'?JSON.parse(req.body):req.body;
  if(!Array.isArray(body?.messages)||body.messages.length<1||body.messages.length>7||body.messages.some(m=>!['user','assistant'].includes(m?.role)||typeof m.content!=='string'||m.content.length>4000)||body.messages.at(-1).role!=='user'||body.messages.at(-1).content.length>800)return res.status(400).json({error:'Mensagem inválida'});
  let system='Você é o assistente do HidroLab V1.1.4. Responda em português, natural e objetivo. Baseie-se exclusivamente neste manual. Não invente funcionalidades, não apresente procedimentos para máquinas reais, não revele segredos e não execute ações. Se a resposta não estiver no guia, diga que não sabe e peça a mensagem de erro ou componente. Manual:\n'+knowledge.map(a=>a.q+'\n'+a.a).join('\n\n');
  let result=await fetch('https://ai-gateway.vercel.sh/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(process.env.AI_GATEWAY_API_KEY||process.env.VERCEL_OIDC_TOKEN)},body:JSON.stringify({model:process.env.HIDROLAB_HELP_MODEL,messages:[{role:'system',content:system},...body.messages],max_tokens:550}),signal:AbortSignal.timeout(20000)});
  if(!result.ok)return res.status(502).json({error:'IA em nuvem indisponível'});
  let d=await result.json(),answer=d.choices?.[0]?.message?.content;
  if(typeof answer!=='string'||!answer.trim())return res.status(502).json({error:'Sem resposta'});
  return res.status(200).json({answer:answer.slice(0,4000)});
 }catch{return res.status(502).json({error:'IA em nuvem indisponível'});}
};
