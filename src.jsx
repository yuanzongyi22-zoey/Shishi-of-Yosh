import CoverSongs from './CoverSongs';
import {orderedRenditions} from './song-renditions';
import Entry from './Entry';
import NightSea from './NightSea';
import SongDetail from './SongDetail';
import RecordTransition from './RecordTransition';
import TourFilm from './TourFilm';
import {buildShowFlow} from './show-flow';
import Home from './Home';import MediaPlayer from './MediaPlayer';import ScoreLibrary from './ScoreLibrary';
import React,{useState} from 'react';import{createRoot}from'react-dom/client';import data from './archive.json';import './style.css';import './dark.css';
const MessageWall=React.lazy(()=>import('./MessageWall'));
const {songs,concerts,performances}=data;const getSong=id=>songs.find(s=>s.id===id);const getConcert=id=>concerts.find(c=>c.id===id);const path=()=>location.hash.slice(1)||'/';let previousPath=path();const navigationTrail=[];history.scrollRestoration='manual';const scrollKey=p=>p.startsWith('/messages')?p:p.startsWith('/covers')?p:p.startsWith('/scores')||p.startsWith('/song/')?p:p.startsWith('/tour/')?p:p.startsWith('/live/')||p.startsWith('/event/')?p:'home';
function ShowNavigation({concert,nodeId}){const flow=buildShowFlow(concert,performances.filter(p=>p.concertId===concert.id).sort((a,b)=>a.order-b.order),songs),index=flow.findIndex(n=>n.id===nodeId);return <>{[-1,1].map(step=>{const n=flow[index+step];return index>=0&&n?<a key={step} href={n.type==='SONG'?'#/live/'+n.id:'#/event/'+concert.id+'/'+n.sequence} onClick={()=>sessionStorage.setItem('film-'+concert.id,String(n.sequence))}>{step<0?'上一曲':'下一曲'}</a>:null})}</>}
function App(){const [route,setRoute]=useState(path()),[index,setIndex]=useState(0),[query,setQuery]=useState(''),[selected,setSelected]=useState(0),[angle,setAngle]=useState('floor'),[entered,setEntered]=useState(sessionStorage.getItem('shishi-entered')==='yes'),[transition,setTransition]=useState(null),[lastRecord,setLastRecord]=useState(null);onhashchange=()=>{const next=path();if(previousPath.startsWith('/tour/')&&next.startsWith('/live/'))sessionStorage.removeItem('shishi-live-origin');const from=scrollKey(previousPath),to=scrollKey(next);const priorRoute=previousPath;const parentIndex=navigationTrail.findLastIndex(item=>item.key===to);let saved=0;
if(parentIndex>=0){saved=navigationTrail[parentIndex].y;navigationTrail.splice(parentIndex)}
else if(from!==to){navigationTrail.push({key:from,y:scrollY})}
try{const origin=JSON.parse(sessionStorage.getItem('shishi-live-origin')||'null');if(origin&&next==='/song/'+origin.songId&&'#'+priorRoute===origin.route){saved=origin.scrollY||saved}}catch{}
previousPath=next;setRoute(next);requestAnimationFrame(()=>requestAnimationFrame(()=>{const prior=document.documentElement.style.scrollBehavior;document.documentElement.style.scrollBehavior='auto';scrollTo({top:saved,behavior:'instant'});setTimeout(()=>{scrollTo({top:saved,behavior:'instant'});document.documentElement.style.scrollBehavior=prior},120)}))};const go=p=>location.hash=p;const song=songs[index];const shift=n=>setIndex((index+n+songs.length)%songs.length);const hero=(title,sub)=> <><p className="eyebrow">适诗 / THE LIVING ARCHIVE</p><h1>{title}</h1><p className="latin">{sub}</p></>;const recordRect=i=>{const el=document.querySelector('[data-cc-index="'+i+'"] .circular-carousel__frame');return el?.getBoundingClientRect()||{x:innerWidth/2-150,y:innerHeight/2-150,width:300,height:300}};const openSong=(s,i)=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches){go('/song/'+s.id);return}const rect=recordRect(i);setLastRecord({songId:s.id,rect});setTransition({song:s,rect,direction:'open'});setTimeout(()=>go('/song/'+s.id),1430);setTimeout(()=>setTransition(null),1550)};const closeSong=(s,e)=>{e.preventDefault();sessionStorage.setItem('shishi-return-song-id',String(s.id));if(matchMedia('(prefers-reduced-motion: reduce)').matches){go('/');return}const rect=lastRecord?.songId===s.id?lastRecord.rect:{x:innerWidth/2-150,y:innerHeight/2-150,width:300,height:300};setTransition({song:s,rect,direction:'close'});setTimeout(()=>go('/'),1430);setTimeout(()=>setTransition(null),1550)};let body;
if(route==='/messages')body=<React.Suspense fallback={<main style={{minHeight:'100vh',background:'#090a0b'}}/>}><MessageWall/></React.Suspense>;
else if(route==='/covers')body=<CoverSongs/>;
else if(route==='/scores'||route.startsWith('/scores/'))body=<ScoreLibrary key={route} songId={Number(route.split('/')[2])||null}/>;
else if(route.startsWith('/song/')){const s=getSong(Number(route.split('/')[2]));const live=performances.filter(p=>p.songId===s?.id);body=s?<SongDetail key={s.id} song={s} performances={live} concerts={concerts} onBack={e=>closeSong(s,e)}/>:null}
else if(route.startsWith('/tour/')){const c=getConcert(Number(route.split('/')[2]));const list=performances.filter(p=>p.concertId===c?.id).sort((a,b)=>a.order-b.order);body=c?<TourFilm concert={c} performances={list} songs={songs} onOpen={node=>go(node.type==='SONG'?'/live/'+node.id:'/event/'+c.id+'/'+node.sequence)}/>:null}
else if(route.startsWith('/event/')){const parts=route.split('/'),c=getConcert(Number(parts[2])),flow=c?buildShowFlow(c,performances.filter(p=>p.concertId===c.id).sort((a,b)=>a.order-b.order),songs):[],n=flow[Number(parts[3])];body=n?<main className='player'><a href={'#/tour/'+c.id}>← 返回 {c.city} 胶片</a><p className='eyebrow'>{n.type} / {c.date} / FRAME {n.sequence}</p><h1>{n.title}</h1><MediaPlayer nodeKey={n.type==='TALKING'?`${c.id}-${n.title.replace(/\s+/g,'')}`:n.type==='INTRO'?`${c.id}-intro`:n.type==='INTERLUDE'?`${c.id}-interlude`:n.type==='BAND INTRO'?`${c.id}-bandintro`:`${c.id}-${n.sequence}`}/><div className="player-links"><ShowNavigation concert={c} nodeId={n.id}/></div></main>:null}
else if(route.startsWith('/rendition/')){const parts=route.split('/'),s=getSong(Number(parts[2])),p=s?orderedRenditions(s,performances.filter(x=>x.songId===s.id)).find(x=>x.id===parts[3]):null;let embed=null;try{const u=new URL(p?.url),bv=p.url.match(/BV[0-9A-Za-z]{10}/)?.[0];if(bv&&(u.hostname==='bilibili.com'||u.hostname.endsWith('.bilibili.com')))embed='https://player.bilibili.com/player.html?bvid='+bv+'&autoplay=0&p='+(Number(u.searchParams.get('p'))||1)}catch{}body=p?<main className="player"><a href={'#/song/'+s.id}>〈 返回 {s.title} · 演绎航线</a><p>{p.date} · {p.venue}</p><h1>{s.title}</h1>{embed?<div className="screen"><iframe sandbox="allow-scripts allow-same-origin allow-presentation" src={embed} title={p.venue} allowFullScreen/></div>:null}{p.url&&<a href={p.url} target="_blank" rel="noreferrer">查看原视频</a>}</main>:null}
else if(route.startsWith('/live/')){const p=performances.find(x=>x.id===route.split('/')[2]);const c=getConcert(p?.concertId),s=getSong(p?.songId);body=p?<main className="player">{(()=>{let origin;try{origin=JSON.parse(sessionStorage.getItem('shishi-live-origin')||'null')}catch{}const fromSong=origin?.route==='#'+route;return <a href={fromSong?'#/song/'+origin.songId:'#/tour/'+c.id}>〈 返回 {fromSong?getSong(origin.songId)?.title+' · 演绎航线':c.city+' 曲目单'}</a>})()}<p className="eyebrow">LIVE / {c.date||'日期待补充'} / NO. {p.order}</p><h1>{s.title}</h1><MediaPlayer nodeKey={p.id}/><div className="player-links"><a href={'#/song/'+s.id}>歌曲档案</a><ShowNavigation concert={c} nodeId={p.id}/></div></main>:null}
else if(route==='/about')body=<main className="detail about">{hero('关于这座档案馆','ABOUT THE ARCHIVE')}<p>这是关于于适《适诗》巡回演唱会的非官方数字档案。我们以歌曲与演出为两条线索，保存每一次不同的现场记忆。</p><p>专辑、歌曲、影像及图像版权归相应权利人所有。现有素材仅供本地开发预览；公开发布前需核实来源与授权。内容更正或移除请联系项目维护者。</p><a href="#/">返回首页 ↗</a></main>
else body=<Home onSongOpen={openSong}/>;
return !entered?<Entry onEnter={()=>{sessionStorage.setItem('shishi-entered','yes');setEntered(true)}}/>:<>{body}<RecordTransition scene={transition}/></>}createRoot(document.getElementById('root')).render(<App/>);















