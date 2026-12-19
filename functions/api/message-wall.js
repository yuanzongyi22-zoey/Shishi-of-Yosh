const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(value,status=200,extra={})=>new Response(JSON.stringify(value),{status,headers:{...headers,...extra}});
const validId=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value);
export async function onRequest({request,env}){
 if(!['GET','POST'].includes(request.method))return json({error:'method_not_allowed'},405,{Allow:'GET, POST'});
 if(!env.MESSAGES_DB)return json({error:'留言服务暂未连接，请稍后再试'},503);
 try{
  if(request.method==='GET'){
   const cursor=new URL(request.url).searchParams.get('cursor');let before=null;
   if(cursor){try{before=JSON.parse(atob(cursor));if(!Array.isArray(before)||before.length!==2||typeof before[0]!=='string'||!validId(before[1]))throw Error()}catch{return json({error:'invalid_cursor'},400)}}
   const query=before?env.MESSAGES_DB.prepare('SELECT id,name,body,time FROM messages WHERE hidden=0 AND (time < ? OR (time = ? AND id < ?)) ORDER BY time DESC,id DESC LIMIT 201').bind(before[0],before[0],before[1]):env.MESSAGES_DB.prepare('SELECT id,name,body,time FROM messages WHERE hidden=0 ORDER BY time DESC,id DESC LIMIT 201');
   const {results}=await query.all(),items=results.slice(0,200),last=items.at(-1);
   return json({messages:items,nextCursor:results.length>200?btoa(JSON.stringify([last.time,last.id])):null});
  }
  const origin=request.headers.get('Origin'),url=new URL(request.url);
  if((origin&&origin!==url.origin)||request.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'origin_not_allowed'},403);
  if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'json_required'},415);
  if(Number(request.headers.get('Content-Length'))>24000)return json({error:'too_large'},413);
  const reader=request.body?.getReader();if(!reader)return json({error:'invalid_body'},400);
  const chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>24000){await reader.cancel();return json({error:'too_large'},413)}chunks.push(value)}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
  let value;try{value=JSON.parse(new TextDecoder().decode(bytes))}catch{return json({error:'invalid_json'},400)}
  const {name,body,requestId,visitorId,website}=value||{};
  if(typeof name!=='string'||typeof body!=='string'||!name.trim()||!body.trim()||name.length>80||body.length>4000||!validId(requestId)||!validId(visitorId)||website)return json({error:'invalid_message'},400);
  const existing=await env.MESSAGES_DB.prepare('SELECT id,name,body,time,visitor FROM messages WHERE id=?').bind(requestId).first();
  if(existing){if(existing.visitor!==visitorId||existing.name!==name||existing.body!==body)return json({error:'conflict'},409);delete existing.visitor;return json(existing)}
  const item={id:requestId,name,body,time:new Date().toISOString()};
  // Atomic check + insert: a retry cannot duplicate a message or lose another visitor's post.
  const result=await env.MESSAGES_DB.prepare('INSERT OR IGNORE INTO messages(id,name,body,time,visitor) SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM messages WHERE visitor=? AND time>?)<5').bind(item.id,name,body,item.time,visitorId,visitorId,new Date(Date.now()-60000).toISOString()).run();
  if(!result.meta.changes){const saved=await env.MESSAGES_DB.prepare('SELECT id,name,body,time FROM messages WHERE id=? AND visitor=?').bind(requestId,visitorId).first();if(saved)return json(saved);return json({error:'留言发送较频繁，请稍等一分钟再试'},429,{'Retry-After':'60'})}
  return json(item,201);
 }catch(error){console.error('Message storage unavailable',error?.message);return json({error:'留言暂时无法保存，请稍后重试'},503)}
}
