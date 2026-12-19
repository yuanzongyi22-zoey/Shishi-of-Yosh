import React,{useRef,useEffect,useState} from 'react';
import DepthText from './reactbits/DepthText';
import data from './archive.json';
import introAudio from './intro-audio.json';
import homeSongOrder from './home-song-order.json';
import homeGallery from './home-tour-gallery.json';
import './entry.css';
const shouts=['只要出发就必到达','努力却得不到结果的日子我们把它叫做扎根','向外观十年如一日，向内观日日如新生','此心光明，亦复何言','干就完了','与其焦虑，不如学习','骤雨不终日，飘风不终朝','内敛锋芒，不喧哗自有声','Be water, my friend','只要脚步不停，希望就不会熄灭'];

export default function Entry({onEnter}){
 const [progress,setProgress]=useState(0),[ready,setReady]=useState(false),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0),[sensor,setSensor]=useState(false);
 const music=useRef(null),silent=useRef(false);
 const [musicOn,setMusicOn]=useState(false),[moved,setMoved]=useState(false);
 const sensorRequested=useRef(false),interactionPoint=useRef(null);
 const startMusic=()=>{if(!silent.current)music.current?.play().catch(()=>setMusicOn(false))};
 useEffect(()=>{const audio=music.current;startMusic();const unlock=e=>{if(!e.target?.closest?.('.entry-audio-toggle'))startMusic()};window.addEventListener('pointerdown',unlock,{capture:true});window.addEventListener('keydown',unlock);return()=>{window.removeEventListener('pointerdown',unlock,{capture:true});window.removeEventListener('keydown',unlock);audio?.pause();if(audio)audio.currentTime=0}},[]);
 const mobile=matchMedia('(pointer:coarse)').matches;
 const dragging=useRef(false),suppress=useRef(0);
 useEffect(()=>{
  let cancelled=false;
  const images=new Set();
  const collect=value=>{if(typeof value==='string'&&/^\//.test(value)&&/\.(png|jpe?g|webp|svg)(?:[?#]|$)/i.test(value))images.add(value);else if(value&&typeof value==='object')Object.values(value).forEach(collect)};
  collect(data.logo);collect(data.songs.filter(s=>homeSongOrder.includes(s.title)).map(s=>s.cover));collect(homeGallery.map(x=>x.image));collect(['/media/shishi-brush.png','/media/persimmon.png','/media/shishi-header-v2.png']);
  let done=0,errors=0;
  const tasks=[...images].map(url=>()=>new Promise(resolve=>{const image=new Image();image.onload=()=>image.decode().catch(()=>{}).then(resolve);image.onerror=()=>{errors++;resolve()};image.src=url}));
  tasks.push(async()=>{try{await Promise.all([...document.fonts].map(font=>font.load()));await document.fonts.ready}catch{errors++}});
  const total=tasks.length;const worker=async()=>{while(tasks.length&&!cancelled){await tasks.shift()();done++;if(!cancelled)setProgress(Math.floor(done/total*100))}};
  Promise.all(Array.from({length:6},worker)).then(()=>{if(!cancelled){setFailed(errors>0);setReady(errors===0)}});
  return()=>{cancelled=true};
 },[attempt]);
 useEffect(()=>{
  if(!mobile)return;
  if(typeof window.DeviceOrientationEvent?.requestPermission!=='function')setSensor(true);
  const request=()=>{if(sensorRequested.current)return;sensorRequested.current=true;try{if(typeof window.DeviceOrientationEvent?.requestPermission==='function')window.DeviceOrientationEvent.requestPermission().then(value=>setSensor(value==='granted')).catch(()=>setSensor(false));else setSensor(true)}catch{setSensor(false)}};
  window.addEventListener('pointerdown',request,{capture:true});
  let origin=null;
  const motion=e=>{if(e.beta==null||e.gamma==null)return;origin??={beta:e.beta,gamma:e.gamma};const angle=(screen.orientation?.angle||0)*Math.PI/180,dx=(e.gamma-origin.gamma)/30,dy=(e.beta-origin.beta)/30;window.dispatchEvent(new CustomEvent('entry-tilt',{detail:{x:Math.max(-1,Math.min(1,dx*Math.cos(angle)+dy*Math.sin(angle))),y:Math.max(-1,Math.min(1,dy*Math.cos(angle)-dx*Math.sin(angle)))}}))};
  window.addEventListener('deviceorientation',motion);return()=>{window.removeEventListener('deviceorientation',motion);window.removeEventListener('pointerdown',request,{capture:true})}
 },[mobile]);

 const enter=(keyboard=false)=>{if(ready&&(!mobile||moved||keyboard===true)&&!dragging.current&&performance.now()>suppress.current){music.current?.pause();onEnter()}};
 const field=useRef(null),cursor=useRef(null),last=useRef(null),lastTime=useRef(0),lastShout=useRef(0),shoutIndex=useRef(0);
 const move=e=>{
  const box=field.current?.getBoundingClientRect();if(!box)return;
  if(cursor.current){cursor.current.style.left=`${e.clientX-box.left}px`;cursor.current.style.top=`${e.clientY-box.top}px`;cursor.current.style.opacity='1'}
  const previous=interactionPoint.current;interactionPoint.current={x:e.clientX,y:e.clientY};if(previous&&Math.hypot(e.clientX-previous.x,e.clientY-previous.y)>2)setMoved(true);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const now=performance.now();if(now-lastTime.current<28)return;lastTime.current=now;
  const old=last.current;last.current={x:e.clientX,y:e.clientY};if(!old)return;
  const dx=e.clientX-old.x,dy=e.clientY-old.y;if(Math.hypot(dx,dy)<2)return;
  for(let i=0;i<7;i++){const node=document.createElement('i');node.className='red-particle';node.style.left=`${e.clientX-box.left-22+Math.random()*6}px`;node.style.top=`${e.clientY-box.top-4+(Math.random()-.5)*14}px`;node.style.setProperty('--dx',`${-18-Math.random()*82+dx*.4}px`);node.style.setProperty('--dy',`${(Math.random()-.5)*75+dy*.35}px`);node.style.setProperty('--size',`${2+Math.random()*9}px`);field.current.append(node);node.addEventListener('animationend',()=>node.remove(),{once:true})}
  if(now-lastShout.current>1100){lastShout.current=now;const node=document.createElement('span');node.className='entry-shout';node.textContent=shouts[shoutIndex.current++%shouts.length];node.style.left=`${e.clientX-box.left-36}px`;node.style.top=`${e.clientY-box.top-28}px`;field.current.append(node);node.addEventListener('animationend',()=>node.remove(),{once:true})}
 };
 return <div className="entry" data-sensor-active={sensor} ref={field} tabIndex="0" onClick={enter} onPointerMove={e=>{if(!mobile||dragging.current)move(e)}} onPointerLeave={()=>{last.current=null;if(!mobile&&cursor.current)cursor.current.style.opacity='0'}} onKeyDown={e=>{if(e.key==='Enter'&&e.target===e.currentTarget)enter(true)}}><audio ref={music} src={introAudio.src} loop autoPlay preload="auto" onPlaying={()=>setMusicOn(!silent.current&&!!music.current&&!music.current.muted&&music.current.volume>0)} onPause={()=>setMusicOn(false)} onWaiting={()=>setMusicOn(false)} onError={()=>setMusicOn(false)} onVolumeChange={()=>setMusicOn(!!music.current&&!music.current.paused&&!music.current.muted&&music.current.volume>0)}/><DepthText text={<span className="entry-mark"><span className="glyph glyph-first"><img src={data.logo} alt=""/></span><span className="glyph glyph-second"><img src={data.logo} alt=""/></span></span>} layers={28} depth={2.4} tilt={10} perspective={1050} autoOrbit={false} shadow={false} className="entry-depth"/><span className="entry-cursor" ref={cursor} role={mobile?'button':undefined} aria-label={mobile?'拖动喇叭':undefined} onPointerDown={e=>{if(!mobile)return;e.stopPropagation();dragging.current=true;interactionPoint.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerUp={e=>{if(!mobile)return;e.stopPropagation();dragging.current=false;suppress.current=performance.now()+400}} onPointerCancel={()=>{dragging.current=false;suppress.current=performance.now()+400}} onClick={e=>e.stopPropagation()}><svg viewBox="0 0 42 42"><path d="M4 13 25 18v7L4 30Z" fill="#ecebe6" stroke="#252525" strokeWidth="2"/><path d="M25 18h10v7H25Z" fill="#d0d0cd" stroke="#252525" strokeWidth="2"/><path d="m17 27 5 12h6l-3-13" fill="#bcbcb8" stroke="#252525" strokeWidth="2"/></svg></span><div className="entry-loading" aria-live="polite"><span>{progress}%</span><button className="entry-audio-toggle" aria-label={musicOn?'关闭声音':'开启声音'} title={musicOn?'关闭声音':'开启声音'} aria-pressed={musicOn} onClick={e=>{e.stopPropagation();if(musicOn){silent.current=true;setMusicOn(false);music.current?.pause()}else{silent.current=false;startMusic()}}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>{musicOn?<><path d="M15 8a6 6 0 0 1 0 8"/><path d="M18 5a10 10 0 0 1 0 14"/></>:<path d="m16 9 6 6m0-6-6 6"/>}</svg></button><p>{failed?'部分资源加载失败':!moved?'尝试移动喇叭':ready?'点击屏幕进入适诗':'正在准备音乐与图像'}</p>{failed&&<button onClick={e=>{e.stopPropagation();setFailed(false);setProgress(0);setAttempt(x=>x+1)}}>重新加载</button>}</div></div>
}
