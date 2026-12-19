import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Marquee} from './components/magicui/marquee';
import originals from './assets/messages/messages.json';
import './message-wall.css';

const draftKey='shishi-message-draft';
function savedDraft(){try{return JSON.parse(localStorage.getItem(draftKey))||{}}catch{return {}}}
function visitor(){try{let id=localStorage.getItem('shishi-message-visitor');if(!id){id=crypto.randomUUID();localStorage.setItem('shishi-message-visitor',id)}return id}catch{return crypto.randomUUID()}}
function mergeMessages(current,incoming){return [...new Map([...current,...incoming].map(item=>[item.id,item])).values()].sort((a,b)=>b.time.localeCompare(a.time)||b.id.localeCompare(a.id))}
async function readMessages(signal,cursor){const response=await fetch('/api/message-wall'+(cursor?'?cursor='+encodeURIComponent(cursor):''),{signal,cache:'no-store'});if(!response.ok)throw Error();const value=await response.json();if(Array.isArray(value))return {messages:value,nextCursor:null};if(!Array.isArray(value.messages))throw Error();return value}

function Column({items,index,onOpen,manual}){
 const root=useRef(null);
 useEffect(()=>{
  const column=root.current,marquee=column?.firstElementChild,group=marquee?.firstElementChild;if(!group)return;
  const measure=()=>marquee.style.setProperty('--duration',Math.max(80,group.scrollWidth/(15+index))+'s');
  const observer=new ResizeObserver(measure);observer.observe(group);measure();
  [...marquee.children].slice(1).forEach(copy=>{copy.setAttribute('aria-hidden','true');copy.querySelectorAll('button').forEach(button=>button.tabIndex=-1)});
  return()=>observer.disconnect();
 },[items,index]);
 useEffect(()=>{if(manual)root.current?.scrollTo({top:0,left:0,behavior:'instant'})},[manual]);
 return <div className={'wall-column wall-column-'+index} ref={root} tabIndex={0} aria-label={'第'+(index+1)+'行留言，可滚动阅读'}>
 <Marquee pauseOnHover reverse={index===1} repeat={4} className="wall-marquee">
 {items.map(item=><button type="button" className="wall-message" key={item.id} onClick={()=>onOpen(item)} aria-label={'展开'+item.name+'的留言'}><p>{item.body}</p><span>——{item.name}</span></button>)}
 </Marquee></div>
}
export default function MessageWall({embedded=false}){
 const [added,setAdded]=useState([]),[manual,setManual]=useState(()=>matchMedia('(prefers-reduced-motion:reduce)').matches),[selected,setSelected]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[status,setStatus]=useState('');
 const detail=useRef(null),compose=useRef(null),draft=useRef(savedDraft()),visitorId=useRef(visitor()),requestId=useRef(draft.current.requestId||crypto.randomUUID());
 useEffect(()=>{
  const controller=new AbortController();let syncing=false;
  async function load(all=false){if(syncing||document.hidden)return;syncing=true;try{let cursor=null;do{const page=await readMessages(controller.signal,cursor);setAdded(items=>mergeMessages(items,page.messages));cursor=all?page.nextCursor:null}while(cursor&&!controller.signal.aborted)}catch(error){if(error.name!=='AbortError')setStatus('留言暂时无法刷新，请稍后重试')}finally{syncing=false}}
  load(true);const interval=setInterval(()=>load(),30000),refresh=()=>load();document.addEventListener('visibilitychange',refresh);
  return()=>{controller.abort();clearInterval(interval);document.removeEventListener('visibilitychange',refresh)};
 },[]);
 const columns=useMemo(()=>{const result=[[],[],[]];[...added,...originals].forEach((item,i)=>result[i%3].push(item));return result},[added]);
 function open(item){setSelected(item);detail.current.showModal()}
 function write(){setError('');compose.current.showModal()}
 function saveDraft(e){const form=e.currentTarget;requestId.current=crypto.randomUUID();draft.current={name:form.elements.name.value,body:form.elements.body.value,requestId:requestId.current};try{localStorage.setItem(draftKey,JSON.stringify(draft.current))}catch{}}
 async function submit(e){
  e.preventDefault();if(busy)return;const element=e.currentTarget,form=new FormData(element),name=String(form.get('name')||''),body=String(form.get('body')||'');
  if(!name.trim()||!body.trim()){setError('请填写称呼和留言内容');return}
  setBusy(true);setError('');
  try{const response=await fetch('/api/message-wall',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,body,requestId:requestId.current,visitorId:visitorId.current,website:form.get('website')||''})});if(!response.ok)throw Error(response.status===429?'留言发送较频繁，请稍等一分钟再试。':'暂时无法保存，请稍后重试。你的文字仍保留在卡片中。');const item=await response.json();if(!item.id||typeof item.body!=='string')throw Error('留言尚未保存，请稍后重试。');setAdded(items=>mergeMessages(items,[item]));setManual(matchMedia('(prefers-reduced-motion:reduce)').matches);setStatus('留言已保存，已加入滚动展示');compose.current.close();element.reset();draft.current={};requestId.current=crypto.randomUUID();try{localStorage.removeItem(draftKey)}catch{}}catch(error){setError(error.message||'暂时无法保存，请稍后重试。你的文字仍保留在卡片中。')}finally{setBusy(false)}
 }
 const Root=embedded?'section':'main';
 return <Root className={'message-wall'+(embedded?' message-wall--embedded':'')}>
 {!embedded&&<a className="wall-back" href="#/">〈 返回首页</a>}
 <header className="wall-heading"><span>适诗 · 留言</span><h1>把此刻，留在这里。</h1><div className="wall-actions"><button onClick={()=>setManual(value=>!value)} aria-pressed={manual}>{manual?'继续滚动':'暂停 · 手动阅读'}</button><button onClick={write}>撰写留言</button></div><p className="wall-hint">点击留言，展开阅读<span> · 触摸可暂停</span></p><span className="wall-status" role="status">{status}</span></header>
 <section className={'wall-scene'+(manual?' wall-manual':'')+(selected?' wall-dialog-open':'')} aria-label="三行横向留言" onPointerDown={e=>{if(e.pointerType==='touch')setManual(true)}} onFocusCapture={e=>{if(e.target.matches('.wall-column:focus-visible,.wall-message:focus-visible')&&!manual)setManual(true)}}>
 {columns.map((items,i)=><Column key={i} items={items} index={i} onOpen={open} manual={manual}/>)}
 </section>
 <dialog className="wall-dialog" ref={detail} aria-labelledby="wall-detail-title" onClose={()=>setSelected(null)} onClick={e=>{if(e.target===detail.current)detail.current.close()}}><div className="wall-dialog-bar"><h2 id="wall-detail-title">留言</h2><button aria-label="关闭完整留言" onClick={()=>detail.current.close()}>×</button></div>{selected&&<article><p>{selected.body}</p><span>——{selected.name}</span></article>}</dialog>
 <dialog className="wall-dialog" ref={compose} aria-labelledby="wall-compose-title" onClick={e=>{if(e.target===compose.current)compose.current.close()}}><form onSubmit={submit} onChange={saveDraft}><div className="wall-dialog-bar"><h2 id="wall-compose-title">撰写留言</h2><button type="button" aria-label="关闭撰写留言" onClick={()=>compose.current.close()}>×</button></div><label>称呼<input name="name" defaultValue={draft.current.name||''} maxLength={80} required autoComplete="nickname"/></label><label>留言<textarea name="body" defaultValue={draft.current.body||''} maxLength={4000} rows={7} required/></label><div className="wall-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>{error&&<p role="alert">{error}</p>}<button className="wall-submit" type="submit" disabled={busy}>{busy?'保存中…':'留下这段话'}</button></form></dialog>
 </Root>
}
