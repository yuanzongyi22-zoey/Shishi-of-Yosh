import React,{useEffect,useRef,useState} from 'react';
import aspects from './video-aspects.json';
import './player-mobile.css';
export default function VideoFrame({children,embed,portrait:chosen,dimensions:known,enabled=true,className=''}){
 const dimensions=known||aspects[(embed?.match(/BV[0-9A-Za-z]{10}/)?.[0])+':'+(new URLSearchParams(embed?.split('?')[1]).get('p')||1)];
 const portrait=chosen??(dimensions?dimensions.height>dimensions.width:false);
 const ratio=dimensions&&(dimensions.height>dimensions.width)===portrait?dimensions.width+'/'+dimensions.height:portrait?'9/16':'16/9';
 const frame=useRef(null),toggle=useRef(null);const [expanded,setExpanded]=useState(false);
 async function close(){if(document.fullscreenElement===frame.current)try{await document.exitFullscreen()}catch{}setExpanded(false);toggle.current?.focus({preventScroll:true})}
 async function open(){setExpanded(true);try{if(document.fullscreenEnabled&&frame.current?.requestFullscreen){await frame.current.requestFullscreen();try{await window.screen.orientation?.lock?.(portrait?'portrait':'landscape')}catch{}}}catch{}}
 useEffect(()=>{if(!expanded)return;const y=scrollY,body=document.body,previous={overflow:body.style.overflow,position:body.style.position,top:body.style.top,width:body.style.width};Object.assign(body.style,{overflow:'hidden',position:'fixed',top:-y+'px',width:'100%'});const escape=e=>{if(e.key==='Escape')close()},change=()=>{if(!document.fullscreenElement)setExpanded(false)};document.addEventListener('keydown',escape);document.addEventListener('fullscreenchange',change);return()=>{Object.assign(body.style,previous);window.scrollTo({top:y,behavior:'instant'});document.removeEventListener('keydown',escape);document.removeEventListener('fullscreenchange',change);try{window.screen.orientation?.unlock?.()}catch{}}},[expanded]);
 useEffect(()=>{const element=frame.current;return()=>{if(document.fullscreenElement===element)document.exitFullscreen?.().catch(()=>{})}},[]);
 return <div ref={frame} className={'screen media-screen '+(portrait?'media-portrait':'media-landscape')+(expanded?' media-expanded':'')+' '+className} style={{'--media-ratio':ratio}}>{children}{enabled&&<>{expanded&&<button className="media-close-expanded" onClick={close} aria-label="退出放大观看">〈 返回</button>}<button ref={toggle} className="media-expand" onClick={expanded?close:open} aria-label={expanded?'缩小视频':portrait?'竖屏放大观看':'横屏放大观看'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg></button></>}</div>
}
