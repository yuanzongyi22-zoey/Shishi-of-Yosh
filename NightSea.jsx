import React,{useEffect,useRef} from 'react';
import './night-sea.css';

export default function NightSea({performances,concerts,songId}){
 const sea=useRef(null),boat=useRef(null);
 const spacing=205,height=Math.max(650,performances.length*spacing+300);
 useEffect(()=>{
  if(!performances.length)return;
  let frame=0,targetY=95,currentY=95,currentX=innerWidth*.5;
  const animate=()=>{
   const root=sea.current,ship=boat.current;if(!root||!ship)return;
   const rect=root.getBoundingClientRect(),targetX=rect.width*(.5+Math.sin(targetY/rect.height*Math.PI*2.5)*.05);
   currentY+=(targetY-currentY)*.18;currentX+=(targetX-currentX)*.18;
   const t=currentY/rect.height;
   ship.style.transform=`translate3d(${currentX}px,${currentY}px,0) translate(-50%,-50%) rotate(${180+Math.cos(t*Math.PI*2.5)*7}deg)`;
   if(Math.abs(targetY-currentY)>.3||Math.abs(targetX-currentX)>.3)frame=requestAnimationFrame(animate);else frame=0;
  };
  const update=()=>{
    const root=sea.current;
    if(!root)return;
    const rect=root.getBoundingClientRect();
    targetY=Math.max(95,Math.min(rect.height-120,-rect.top+innerHeight*.43));
    root.querySelectorAll('.sea-stop').forEach((stop,i)=>stop.classList.toggle('is-lit',targetY>=220+i*spacing-60));
    if(!frame)frame=requestAnimationFrame(animate);
  };
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
  return()=>{cancelAnimationFrame(frame);removeEventListener('scroll',update);removeEventListener('resize',update)};
 },[performances.length,height]);
 if(!performances.length)return <p className="empty">现场演绎待收录</p>;
 return <div className="night-sea" ref={sea} style={{height}}>
  <div className="sea-water" aria-hidden="true"/>
  <div className="sea-boat" ref={boat} aria-hidden="true"><div className="sea-vessel"/></div>
  {performances.map((p,i)=>{const c=concerts.find(c=>c.id===p.concertId)||{};const label=p.venue||c.city,date=p.date||c.date;return <a key={p.id} className={`sea-stop ${i%2?'right':'left'}`} style={{top:220+i*spacing}} onClick={()=>sessionStorage.setItem('shishi-live-origin',JSON.stringify({songId,scrollY:window.scrollY,route:p.custom?'#/rendition/'+songId+'/'+p.id:'#/live/'+p.id}))} href={p.custom?'#/rendition/'+songId+'/'+p.id:'#/live/'+p.id} aria-label={`${date} ${label} 现场演绎`}><span className="sea-beacon"/><span className="sea-stop-copy"><strong><time>{date}</time> · {label}</strong></span></a>})}
  <span className="sea-end">日出日落，循环往复，祝大家成为自己的太阳</span>
 </div>;
}
