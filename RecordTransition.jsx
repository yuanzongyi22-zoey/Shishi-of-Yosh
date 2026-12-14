import React from 'react';
import './record-transition.css';
export default function RecordTransition({scene}){
 if(!scene)return null;
 const {song,rect,direction}=scene;
 const size=window.innerWidth<700?Math.min(window.innerWidth*.8,390):Math.min(window.innerWidth*.4,530);
 const mobile=window.innerWidth<700;
 const gap=Math.max(35,Math.min(window.innerWidth*.07,140));
 const targetX=mobile?window.innerWidth*.5-size*.05:window.innerWidth*.07+(window.innerWidth*.86-gap)*.24-2;
 const targetY=mobile?78+size*.5:65+Math.min(window.innerHeight*.78,720)*.5;
 const dx=targetX+size*.4-(rect.x+rect.width/2),dy=targetY-(rect.y+rect.height/2);
 const scale=size/Math.max(rect.width,1);
 return <div className={'record-transition record-transition--'+direction} aria-hidden="true" style={{'--record-x':rect.x+'px','--record-y':rect.y+'px','--record-w':rect.width+'px','--record-h':rect.height+'px','--record-dx':dx+'px','--record-dy':dy+'px','--record-scale':scale}}>
  <div className="record-transition-stage"><div className="record-transition-back"/><div className="record-transition-disc" style={song.cover?{backgroundImage:'url("'+song.cover+'")'}:undefined}><i/></div><div className="record-transition-lid" style={song.cover?{backgroundImage:'url("'+song.cover+'")'}:undefined}/></div>
 </div>;
}
