import raw from './assets/songs/歌曲不同演奏顺序.txt?raw';
export function orderedRenditions(song,original){
 let active=false,result=[];
 for(const line of raw.split(/\r?\n/)){const t=line.trim();if(!t||t.startsWith('#'))continue;if(t.startsWith('[')){active=t==='['+song.title+']';continue}if(!active)continue;const [id,date,venue,url]=t.split('|').map(x=>x.trim());if(!id)continue;const found=original.find(p=>p.id===id);result.push({...found,id,date,venue,url,songId:song.id,custom:!found})}
 return result.length?result:original;
}
