import React,{useEffect,useMemo,useState} from 'react';
import platformIndex from './tour-media-index.json';
import localIndex from './tour-local-media.json';

const labels={floor:'直拍',stand:'看台',stage:'舞台',self:'自拍'};
export default function MediaPlayer({nodeKey}){
 const views=useMemo(()=>{
  const found={...platformIndex[nodeKey]};
  if(import.meta.env.DEV&&!found.floor&&localIndex[nodeKey])found.floor={platform:'local',url:'/local-tour-media/'+nodeKey,author:null};
  return found;
 },[nodeKey]);
 const available=['floor','stage'];
 const [angle,setAngle]=useState(available[0]||null);
 useEffect(()=>{setAngle(available[0]||null)},[nodeKey]);
 const item=views[angle];
 const choose=key=>setAngle(key);
 return <><div className="screen media-screen">{item?item.platform==='local'?<video key={nodeKey+angle} src={item.url} controls playsInline preload="metadata"/>:item.embed?<iframe key={nodeKey+angle} src={item.embed} title={`${labels[angle]} · ${item.platform}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<a className="media-open-source" href={item.url} target="_blank" rel="noopener noreferrer">前往{item.platform==='weibo'?'微博':'原视频'}观看 ↗</a>:null}</div>{available.length>0&&<div className="angles media-angles">{available.map(key=><button key={key} className={angle===key?'active':''} onClick={()=>choose(key)} aria-pressed={angle===key}>{labels[key]}</button>)}{item&&<div className="media-source"><span>{item.platform==='bilibili'?'哔哩哔哩':item.platform==='weibo'?'微博':item.platform==='local'?'本地影像':item.platform}</span>{item.author&&<span> · {item.author}</span>}{item.platform!=='local'&&<a href={item.url} target="_blank" rel="noopener noreferrer">原视频 ↗</a>}</div>}</div>}</>;
}


