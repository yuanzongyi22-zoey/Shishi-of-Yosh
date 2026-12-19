import React,{useEffect,useMemo,useState} from 'react';
import platformIndex from './tour-media-index.json';
import localIndex from './tour-local-media.json';
import aspects from './video-aspects.json';
import VideoFrame from './VideoFrame';

const labels={floor:'直拍',stand:'看台',stage:'舞台',self:'自拍'};
export default function MediaPlayer({nodeKey}){
 const views=useMemo(()=>{
  const found={...platformIndex[nodeKey]};
  if(import.meta.env.DEV&&!found.floor&&localIndex[nodeKey])found.floor={platform:'local',url:'/local-tour-media/'+nodeKey,author:null};
  return found;
 },[nodeKey]);
 const available=['floor','stage'];
 const [angle,setAngle]=useState(Object.keys(views)[0]||'floor');const [clip,setClip]=useState(0);
 useEffect(()=>{setAngle(Object.keys(views)[0]||'floor');setClip(0)},[nodeKey]);
 const source=views[angle];const clips=source?.alternates|| (source?[source]:[]);const item=clips[clip]||source;
 const [orientation,setOrientation]=useState(null);
 const dimensions=aspects[(item?.bvid||item?.embed?.match(/BV[0-9A-Za-z]{10}/)?.[0])+':'+(item?.p||1)];
 const portrait=orientation?orientation==='portrait':dimensions?dimensions.height>dimensions.width:false;
 useEffect(()=>{setOrientation(null)},[nodeKey,angle,clip]);
 const choose=key=>{setAngle(key);setClip(0)};
 return <><VideoFrame portrait={portrait} dimensions={dimensions} enabled={!!item&&(!!item.embed||item.platform==='local')}>{item?item.platform==='local'?<video key={nodeKey+angle+clip} src={item.url} controls playsInline preload="metadata" onLoadedMetadata={e=>setOrientation(e.currentTarget.videoHeight>e.currentTarget.videoWidth?'portrait':'landscape')}/>:item.embed?<iframe sandbox="allow-scripts allow-same-origin allow-presentation" key={nodeKey+angle+clip} src={item.embed} title={`${labels[angle]} · ${item.platform}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<a className="media-open-source" href={item.url} target="_blank" rel="noopener noreferrer">前往{item.platform==='weibo'?'微博':'原视频'}观看 ↗</a>:null}</VideoFrame>{available.length>0&&<div className="angles media-angles">{available.map(key=><button key={key} className={angle===key?'active':''} onClick={()=>choose(key)} aria-pressed={angle===key}>{labels[key]}</button>)}{clips.length>1&&<div className="media-clips" aria-label="同视角视频">{clips.map((v,i)=><button key={v.url} onClick={()=>setClip(i)} aria-pressed={clip===i} className={clip===i?'active':''}>视频 {i+1}</button>)}</div>}{item&&<><button className="media-orientation" aria-label="切换视频横竖方向" onClick={()=>setOrientation(portrait?'landscape':'portrait')}>{portrait?'竖屏':'横屏'}</button><div className="media-source"><span>{item.platform==='bilibili'?'哔哩哔哩':item.platform==='weibo'?'微博':item.platform==='local'?'本地影像':item.platform}</span>{item.author&&<span> · {item.author}</span>}{item.platform!=='local'&&<a href={item.url} target="_blank" rel="noopener noreferrer">原视频 ↗</a>}</div></>}</div>}</>;
}


