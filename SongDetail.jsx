import {Sheet} from './ScoreLibrary';
import React,{useEffect,useRef,useState} from 'react';
import publication from './song-publication.json';
import audioIndex from './audio-index.json';
import lyricsIndex from './lyrics-index.json';
import dapingIndex from './daping-index.json';
import NightSea from './NightSea';
import './song-detail.css';

const clock=seconds=>{if(!Number.isFinite(seconds))return '0:00';const n=Math.floor(seconds);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
export default function SongDetail({song,performances,concerts,onBack}){
 const info=publication[song.id]||{},audioSrc=audioIndex[song.id];
 const disc=useRef(null),audio=useRef(null),spin=useRef(null),rate=useRef(0),raf=useRef(0);
 const [playing,setPlaying]=useState(false),[time,setTime]=useState(0),[duration,setDuration]=useState(0),[sheet,setSheet]=useState('lyrics'),[storyOpen,setStoryOpen]=useState(false);
 useEffect(()=>{const animation=disc.current?.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:10000,iterations:Infinity,easing:'linear'});if(animation){animation.pause();spin.current=animation}return()=>{cancelAnimationFrame(raf.current);audio.current?.pause();animation?.cancel();spin.current=null;rate.current=0}},[song.id]);
 const ramp=destination=>{cancelAnimationFrame(raf.current);const tick=()=>{const next=rate.current+(destination-rate.current)*.075;rate.current=Math.abs(next-destination)<.012?destination:next;if(spin.current){spin.current.playbackRate=rate.current;if(rate.current>0&&spin.current.playState==='paused')spin.current.play();if(rate.current===0)spin.current.pause()}if(rate.current!==destination)raf.current=requestAnimationFrame(tick)};tick()};
 const toggle=()=>{if(playing){audio.current?.pause();setPlaying(false);ramp(0)}else{if(audio.current)audio.current.play().catch(()=>{});setPlaying(true);ramp(1)}};
 const daping=dapingIndex[song.id];
 const lyrics=lyricsIndex[song.id]||song.lyrics;
 const scoreFor=kind=>song.scores?.find(score=>typeof score==='object'&&score.type===kind);
 return <main className="detail song-detail">
  <a className="song-back" href="#/" onClick={onBack}><span className="chevron chevron-left"/> 返回唱片</a>
  <section className="song-disc-layout"><div className="song-disc-column">
   <button className="song-disc-button" ref={disc} onClick={toggle} aria-label={playing?'暂停 '+song.title:'播放 '+song.title} aria-pressed={playing}>
    <span className="song-disc-metal"><span className="song-disc-print" style={song.cover?{backgroundImage:'url("'+song.cover+'")'}:undefined}>{!song.cover&&<span>{song.title}</span>}</span><span className="song-disc-hub"><i/></span></span>
   </button>
   {audioSrc&&<div className="song-audio-progress"><span>{clock(time)}</span><input type="range" min="0" max={duration||1} value={time} step=".1" aria-label="播放进度" onChange={e=>{if(audio.current){audio.current.currentTime=Number(e.target.value);setTime(Number(e.target.value))}}}/><span>{clock(duration)}</span></div>}
   {audioSrc&&<audio ref={audio} src={audioSrc} preload="metadata" onLoadedMetadata={e=>setDuration(e.currentTarget.duration)} onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onEnded={()=>{setPlaying(false);ramp(0)}}/>}
  </div><div className={'song-editorial song-book'+(storyOpen?' song-book--open':'')}>
   <div className="song-book-page song-book-story" aria-hidden={!storyOpen}><span className="song-kicker">创作手记</span><h2>{song.title}</h2><p>{song.creationStory}</p></div>
   <div className="song-book-page song-book-cover">
   <span className="song-kicker">适诗 · 单曲</span><h1>{song.title}</h1>
   <dl><div><dt>演唱</dt><dd>{info.artist||song.artist}</dd></div>{info.released&&<div><dt>发行</dt><dd>{info.released}</dd></div>}{info.album&&<div><dt>作品</dt><dd>{info.album}</dd></div>}</dl>
   </div>
   <button className="song-story-toggle" onClick={()=>setStoryOpen(value=>!value)} aria-label={storyOpen?'合上创作手记':'翻开创作手记'}>{storyOpen?'合上':'翻页'} <span className="chevron chevron-right" aria-hidden="true"/></button>
  </div></section>
  <section className="song-reading"><div className="reading-row"><div className="song-reading-tabs" role="tablist" aria-label="歌词与乐谱">{[["lyrics","歌词"],["guitar","吉他谱"],["piano","钢琴谱"],...(daping?[["daping","大屏影像"]]:[])].map(([key,label])=><button key={key} role="tab" aria-selected={sheet===key} onClick={()=>setSheet(key)}>{label}</button>)}</div><a href="#/scores">于适歌曲乐谱 〉</a></div><div className="song-reading-content" role="tabpanel">{sheet==="daping"&&daping?<div className="song-daping"><video controls playsInline preload="none" poster={daping.poster} src={daping.src} aria-label={song.title+"大屏视频"}/></div>:sheet==="lyrics"?lyrics?<div className="song-lyrics-columns">{(()=>{const lines=lyrics.split(/\r?\n/),mid=Math.ceil(lines.length/2);return [lines.slice(0,mid),lines.slice(mid)].map((part,i)=><pre key={i}>{part.join("\n")}</pre>)})()}</div>:null:<Sheet song={song} kind={sheet}/>}</div></section>
  {performances.length>0&&<section className="song-live-section"><h2>同一首歌，不同的夜晚。</h2><NightSea performances={performances} concerts={concerts}/></section>}
 </main>
}


