import React,{useRef} from 'react';
import DepthText from './reactbits/DepthText';
import data from './archive.json';
import './entry.css';
const shouts=['只要出发就必到达','努力却得不到结果的日子我们把它叫做扎根','向外观十年如一日，向内观日日如新生','此心光明，亦复何言','干就完了','与其焦虑，不如学习','骤雨不终日，飘风不终朝','内敛锋芒，不喧哗自有声','Be water, my friend','只要脚步不停，希望就不会熄灭'];

export default function Entry({onEnter}){
 const field=useRef(null),cursor=useRef(null),last=useRef(null),lastTime=useRef(0),lastShout=useRef(0),shoutIndex=useRef(0);
 const move=e=>{
  const box=field.current?.getBoundingClientRect();if(!box)return;
  if(cursor.current){cursor.current.style.left=`${e.clientX-box.left}px`;cursor.current.style.top=`${e.clientY-box.top}px`;cursor.current.style.opacity='1'}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const now=performance.now();if(now-lastTime.current<28)return;lastTime.current=now;
  const old=last.current;last.current={x:e.clientX,y:e.clientY};if(!old)return;
  const dx=e.clientX-old.x,dy=e.clientY-old.y;if(Math.hypot(dx,dy)<2)return;
  for(let i=0;i<7;i++){const node=document.createElement('i');node.className='red-particle';node.style.left=`${e.clientX-box.left-22+Math.random()*6}px`;node.style.top=`${e.clientY-box.top-4+(Math.random()-.5)*14}px`;node.style.setProperty('--dx',`${-18-Math.random()*82+dx*.4}px`);node.style.setProperty('--dy',`${(Math.random()-.5)*75+dy*.35}px`);node.style.setProperty('--size',`${2+Math.random()*9}px`);field.current.append(node);node.addEventListener('animationend',()=>node.remove(),{once:true})}
  if(now-lastShout.current>1100){lastShout.current=now;const node=document.createElement('span');node.className='entry-shout';node.textContent=shouts[shoutIndex.current++%shouts.length];node.style.left=`${e.clientX-box.left-36}px`;node.style.top=`${e.clientY-box.top-28}px`;field.current.append(node);node.addEventListener('animationend',()=>node.remove(),{once:true})}
 };
 return <div className="entry" ref={field} tabIndex="0" onClick={onEnter} onPointerMove={move} onPointerLeave={()=>{last.current=null;if(cursor.current)cursor.current.style.opacity='0'}} onKeyDown={e=>{if(e.key==='Enter')onEnter()}}><DepthText text={<span className="entry-mark"><span className="glyph glyph-first"><img src={data.logo} alt=""/></span><span className="glyph glyph-second"><img src={data.logo} alt=""/></span></span>} layers={28} depth={2.4} tilt={10} perspective={1050} autoOrbit={false} shadow={false} className="entry-depth"/><span className="entry-cursor" ref={cursor} aria-hidden="true"><svg viewBox="0 0 42 42"><path d="M4 13 25 18v7L4 30Z" fill="#ecebe6" stroke="#252525" strokeWidth="2"/><path d="M25 18h10v7H25Z" fill="#d0d0cd" stroke="#252525" strokeWidth="2"/><path d="m17 27 5 12h6l-3-13" fill="#bcbcb8" stroke="#252525" strokeWidth="2"/></svg></span><p>点击任意处进入</p></div>
}
