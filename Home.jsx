import React,{useMemo,useRef,useState} from 'react';
import data from './archive.json';
import homeSongOrder from './home-song-order.json';
import CircularCarousel from './reactbits/CircularCarousel';
import InfiniteMenu from './reactbits/InfiniteMenu';
import './cover-songs.css';
import MessageWall from './MessageWall';
import gallery from './home-tour-gallery.json';
import './home.css';

const {songs,concerts,performances}=data;
const cover=s=>s.cover||`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#ddd4c3"/><path d="M40 95h520M40 500h520" stroke="#77695b"/><text x="300" y="310" text-anchor="middle" font-size="32" fill="#843d32">${s.title}</text><text x="300" y="545" text-anchor="middle" font-size="15" fill="#77695b">档案占位 · 非官方封面</text></svg>`)}`;
const poster=c=>c.poster||`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700"><rect width="700" height="700" fill="#d7cabb"/><text x="350" y="340" text-anchor="middle" font-size="86" fill="#843d32">${c.city} D${c.day}</text><text x="350" y="430" text-anchor="middle" font-size="25" fill="#433d35">演出视觉待收录</text></svg>`)}`;
function TourRail({concerts,index,onSelect}){const progress=(index+.5)/concerts.length*100;return <div className="tour-side-timeline" aria-label="巡演时间轴"><button onClick={()=>onSelect(Math.max(0,index-1))} aria-label="上一场">↑</button><div className="tour-side-track"><svg className="tour-river" viewBox="0 0 42 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M10 0 C7 125 14 250 10 375 S14 625 10 750 S14 875 10 1000 L30 1000 C33 875 26 750 30 625 S26 375 30 250 S26 125 30 0 Z"/></svg>{Array.from({length:index},(_,i)=><svg className="tour-river-fish" key={i} style={{top:`${(i+.5)/concerts.length*100}%`}} viewBox="0 0 28 16" aria-hidden="true"><path d="M3 8 0 3v10l3-5c6-6 15-6 22 0-7 6-16 6-22 0Z"/><circle cx="19" cy="6" r="1"/></svg>)}<img className="tour-river-persimmon" src="/media/persimmon.png" alt="" style={{top:`${progress}%`}}/><div className="tour-side-ticks">{concerts.map((c,i)=><button key={c.id} className={i===index?'active':''} onClick={()=>onSelect(i)} title={`${c.city} D${c.day} ${c.date||''}`}>{String(i+1).padStart(2,'0')}</button>)}</div></div><button onClick={()=>onSelect(Math.min(concerts.length-1,index+1))} aria-label="下一场">↓</button></div>}
export default function Home({onSongOpen}){
 const orderedSongs=useMemo(()=>homeSongOrder.map(title=>songs.find(s=>s.title===title)).filter(s=>s?.cover),[]);
 const [songIndex,setSongIndex]=useState(()=>(()=>{const id=Number(sessionStorage.getItem('shishi-return-song-id')||sessionStorage.getItem('shishi-song-id'));const found=orderedSongs.findIndex(s=>s.id===id);return found>=0?found:0})());
 const [tourIndex,setTourIndex]=useState(()=>Math.min(Number(sessionStorage.getItem('shishi-tour-index')||0),concerts.length-1));
 const [targetPhotoIndex,setTargetPhotoIndex]=useState(()=>Number(sessionStorage.getItem('shishi-tour-photo-index')||0));
 const tourTarget=useRef(null);
 const [query,setQuery]=useState(''),[searchOpen,setSearchOpen]=useState(false);

 const songItems=useMemo(()=>orderedSongs.map(s=>({src:cover(s),title:s.title,alt:s.title})),[orderedSongs]);
 const displayGallery=useMemo(()=>concerts.flatMap(c=>{const found=gallery.filter(g=>g.concertId===c.id);return found.length?found:[{concertId:c.id,image:poster(c)}]}),[]);
 const tourItems=useMemo(()=>displayGallery.map(g=>{const c=concerts.find(x=>x.id===g.concertId);return {image:g.image,title:`${c.city} D${c.day}`,description:c.date||'日期待补充'}}),[displayGallery]);
 const song=orderedSongs[songIndex]||orderedSongs[0],tour=concerts[tourIndex]||concerts[0];
 const selectSong=i=>{sessionStorage.setItem('shishi-song-id',String(orderedSongs[i]?.id||''));sessionStorage.removeItem('shishi-return-song-id');setSongIndex(i);sessionStorage.setItem('shishi-song-index',String(i))};
 const selectTour=i=>{tourTarget.current=i;setTourIndex(i);sessionStorage.setItem('shishi-tour-index',String(i));const photoIndex=displayGallery.findIndex(g=>g.concertId===concerts[i].id);if(photoIndex>=0){setTargetPhotoIndex(photoIndex);sessionStorage.setItem('shishi-tour-photo-index',String(photoIndex))}};
 const onTourFocus=(_,i)=>{const index=concerts.findIndex(c=>c.id===displayGallery[i]?.concertId);if(index<0)return;if(tourTarget.current!==null){if(index===tourTarget.current)tourTarget.current=null;else return}setTourIndex(index);sessionStorage.setItem('shishi-tour-index',String(index));sessionStorage.setItem('shishi-tour-photo-index',String(i))};
 return <><header className="site-head"><a href="#songs" className="header-mark" aria-label="适诗首页"><span className="glyph glyph-first"><img src={data.logo} alt=""/></span><span className="glyph glyph-second"><img src={data.logo} alt=""/></span></a><nav><a href="#songs">单曲</a><a href="#tour">巡演</a><a href="#/about">关于</a><button className="search-toggle" onClick={()=>setSearchOpen(!searchOpen)}>搜索</button></nav>{searchOpen&&<div className="global-search"><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索歌曲或演出城市" aria-label="全局搜索"/><div>{query&&<>{songs.filter(s=>s.title.includes(query)).map(s=><a key={'s'+s.id} href={`#/song/${s.id}`}>{s.title}<small>单曲</small></a>)}{concerts.filter(c=>c.city.includes(query)||c.date?.includes(query)).map(c=><a key={'c'+c.id} href={`#/tour/${c.id}`}>{c.city} D{c.day}<small>{c.date}</small></a>)}</>}</div></div>}</header>
 <main><section id="songs" className="archive-section"><div className="archive-heading"><span className="archive-motto-image archive-motto-image--left" role="img" aria-label="全世界都会"/><img src="/media/shishi-brush.png" alt="适诗"/><span className="archive-motto-image archive-motto-image--right" role="img" aria-label="拥抱爱音乐的人"/></div>
 <CircularCarousel initialIndex={songIndex} items={songItems} preset="cylinder" autoplay="off" draggable momentum={0.2} snap cardWidth={300} aspectRatio={1} gap={88} curve={0} tilt={0} parallax={0} cornerRadius={0} fadeColor="#090a0b" captions={false} onChange={selectSong} onItemClick={(_,i)=>{if(i===songIndex)onSongOpen?.(orderedSongs[i],i);else selectSong(i)}} />
 </section><section id="tour" className="journey-section"><div className="journey-title"><p>02 / ON THE ROAD</p><h1>于适和小鱼儿们一起走过春夏秋冬</h1><span className="journey-english">Yosh and the little fish, through spring, summer, autumn and winter</span></div><div className="tour-overlay"><TourRail concerts={concerts} index={tourIndex} onSelect={selectTour}/><div className="tour-side-info"><span>{String(tourIndex+1).padStart(2,'0')} / {String(concerts.length).padStart(2,'0')}</span><h2>{tour.city}</h2><p>D{tour.day} · {tour.date||'日期待补充'}</p><a href={`#/tour/${tour.id}`}>重返现场 ↗</a></div></div><div className="sphere-wrap"><InfiniteMenu items={tourItems} selectedIndex={targetPhotoIndex} count={Math.max(120,tourItems.length)} tileSize={0.7} zoom={0.5} autoplay={0} grayscale={false} dim={0} theme="light" backgroundColor="#090a0b" onActiveChange={onTourFocus} onItemClick={(_,i)=>location.hash=`/tour/${displayGallery[i].concertId}`} showInfo={false}/></div></section><MessageWall embedded/><section className="home-covers"><a href="#/covers">于适翻唱歌曲 <span className="chevron chevron-right" aria-hidden="true"/></a></section></main><footer><span>适诗 · 非官方数字档案馆</span><a href="#/about">关于与素材来源 ↗</a></footer></>
}








