import React,{useMemo,useState} from 'react';
import data from './archive.json';
import './score-library.css';

const kinds=[['chords','吉他和弦'],['tabs','吉他六线谱'],['staff','五线谱'],['piano','钢琴谱']];

export function Sheet({song,kind}){
 const [selection,setSelection]=useState({})
 const types=kind==='guitar'?['chords','tabs','guitar']:kind==='tabs'?['tabs','guitar']:[kind]
 const files=types.flatMap(type=>(song.scores||[]).filter(x=>x?.url&&x.type===type))
 const key=song.id+':'+kind
 const index=Math.min(selection[key]||0,Math.max(0,files.length-1))
 const file=files[index]
 return <div className="scores-sheet">
 {files.length>1&&<div className="sheet-switch" role="group" aria-label="切换乐谱">{files.map((x,i)=><button key={x.url} aria-pressed={i===index} onClick={()=>setSelection({...selection,[key]:i})}>{({chords:'和弦谱',tabs:'六线谱',guitar:'吉他谱'})[x.type]||'乐谱'}{x.label?' · '+x.label:''}</button>)}</div>}
 {file?<div className="sheet-preview">{/\.pdf($|[?#])/i.test(file.url)?<object data={file.url} type="application/pdf"><a href={file.url}>打开乐谱</a></object>:<a href={file.url} target="_blank" rel="noreferrer" title="查看原图"><img src={file.url} alt={song.title+'乐谱'}/></a>}</div>:<p>此类乐谱尚未上传</p>}
 </div>
}

function SongBook({songs}){
 const [page,setPage]=useState(0)
 const [direction,setDirection]=useState(0)
 const song=songs[page]
 const next=(page+direction+songs.length)%songs.length
 function face(index,step){
  const song=songs[index]
  return <span className={'paper '+(step<0?'verso':'recto')}>
    <small>{step<0?'适 诗':'Y O S H'}</small>
    {step<0&&song.cover?<img src={song.cover} alt=""/>:<span className="staves" aria-hidden="true">𝄞</span>}
    <small>{step<0?'〈 ':''}{index*2+(step<0?1:2)}{step>0?' 〉':''}</small>
  </span>
 }
 function turn(step){
  if(direction)return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){setPage(i=>(i+step+songs.length)%songs.length);return}
  setDirection(step);
 }
 return <figure className="folio">
  <div className="spread">
   {[-1,1].map(step=><button key={step} aria-label={step<0?'上一页':'下一页'} onClick={()=>turn(step)}>
    {face(direction?(direction>0?(step>0?next:page):(step<0?next:page)):page,step)}
   </button>)}
   {direction!==0&&<div className={'book-leaf '+(direction<0?'book-leaf--back':'')} onAnimationEnd={e=>{if(e.target===e.currentTarget){setPage(next);setDirection(0)}}} aria-hidden="true">{face(direction>0?page:next,1)}{face(direction>0?next:page,-1)}</div>}
  </div>
  <figcaption aria-live="polite"><a href={'#/scores/'+song.id}>{song.title}</a></figcaption>
 </figure>
}
export default function ScoreLibrary({songId}){
 const songs=data.songs;
 const [query,setQuery]=useState('');
 const [kind,setKind]=useState('chords');
 const selected=songs.find(song=>song.id===songId);
 const results=useMemo(()=>songs.filter(song=>song.title.includes(query.trim())),[query]);
 return <main className="scores-page"><a className="scores-back" href={selected?`#/song/${selected.id}`:'#/'}>〈 返回{selected?'歌曲':'首页'}</a><div className="scores-heading"><span>YOSH / MUSIC SCORES</span><h1><a href="#/scores">于适歌曲乐谱</a></h1><p>打开一本歌，寻找下一段旋律。</p></div>{selected?<section className="scores-detail"><div className="scores-detail-head"><span>SONG / {String(selected.id).padStart(2,'0')}</span><h2>{selected.title}</h2></div><div className="scores-kind-tabs" role="tablist" aria-label="乐谱类型">{kinds.map(([id,label])=><button key={id} role="tab" aria-selected={kind===id} onClick={()=>setKind(id)}>{label}</button>)}</div><Sheet song={selected} kind={kind}/></section>:<><SongBook songs={songs}/><section className="scores-search"><label htmlFor="score-search">查找歌曲</label><input id="score-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="输入歌曲名称" autoComplete="off"/><div className="scores-results">{results.map(song=><a key={song.id} href={`#/scores/${song.id}`}><span>{String(song.id).padStart(2,'0')}</span>{song.title}<span>〈</span></a>)}</div></section></>}</main>
}
