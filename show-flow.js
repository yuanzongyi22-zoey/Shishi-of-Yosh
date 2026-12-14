const hefei1='而立之年|时来运转|万象大道上船长大药房里有你要的药方|TALKING 1|夕阳之歌|车站|飞鸟之歌|世间最美的约定|月光|INTERLUDE|青烟之歌|理想之歌|礁石之歌|TALKING 2|蚂蚁之歌|将进酒|梦幻泡影|TALKING 3|一瞬间|光|BAND INTRO|TALKING 4|穿梭|观山|冬天|TALKING 5|乘船|如何来到这里|悬停的箭选择垂直|TALKING 6|虎口脱险|一直在路上|何时再相逢'.split('|');
const hefei2='而立之年|时来运转|万象大道上船长大药房里有你要的药方|TALKING 1|夕阳之歌|车站|飞鸟之歌|世间最美的约定|月光|INTERLUDE|青烟之歌|理想之歌|礁石之歌|TALKING 2|蚂蚁之歌|将进酒|梦幻泡影|TALKING 3|一瞬间|TALKING 4|光|BAND INTRO|穿梭|飞来的你|船锚|乘船|如何来到这里|悬停的箭选择垂直|乌兰巴托的夜|爱的代价|一直在路上|何时再相逢'.split('|');
const acoustic=new Set(['穿梭','观山','冬天','飞来的你','船锚','乘船','如何来到这里','悬停的箭选择垂直','乌兰巴托的夜','爱的代价']);
const extra=(title,concertId,sequence)=>({id:`event-${concertId}-${sequence}`,concertId,sequence,type:title.startsWith('TALKING')?'TALKING':title,title:title==='INTERLUDE'?'换装间奏 · 乐队 Solo':title==='BAND INTRO'?'乐队介绍':title.toLowerCase(),songCount:0});
export function buildShowFlow(concert,performances,songs){
 const lookup=new Map(songs.map(s=>[s.title,s]));const byId=new Map(songs.map(s=>[s.id,s]));
 const songNodes=performances.map(p=>({id:p.id,concertId:concert.id,type:'SONG',title:byId.get(p.songId)?.title||'曲目待核实',songId:p.songId,performance:p,mode:acoustic.has(byId.get(p.songId)?.title)?'不插电':'插电',songCount:1}));
 let tokens;
 if(concert.id===1||concert.id===2)tokens=(concert.id===1?hefei1:hefei2).map(name=>name.startsWith('TALKING')||name==='INTERLUDE'||name==='BAND INTRO'?name:lookup.get(name)?name:null).filter(Boolean);
 else {tokens=[];songNodes.forEach((node,i)=>{tokens.push(node.title);if(i===2)tokens.push('TALKING 1');if(node.title==='月光')tokens.push('INTERLUDE');if(node.title==='礁石之歌')tokens.push('TALKING 2');if(node.title==='梦幻泡影')tokens.push('TALKING 3');if(node.title==='光')tokens.push('BAND INTRO');if(i===Math.floor(songNodes.length*.7))tokens.push('TALKING 4')})}
 const queues=new Map();songNodes.forEach(node=>{const q=queues.get(node.title)||[];q.push(node);queues.set(node.title,q)});
 return [extra('INTRO',concert.id,0),...tokens.map((token,i)=>queues.get(token)?.length?queues.get(token).shift():extra(token,concert.id,i+1))].map((node,i)=>({...node,sequence:i}));
}

