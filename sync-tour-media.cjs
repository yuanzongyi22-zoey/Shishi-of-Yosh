const fs=require('fs'),path=require('path');
const archive=require('./archive.json');
const root=process.env.SHISHI_TOUR_DIR||'E:/YoshShishi/assets/tour';
const folders=['01hefei','02hefei','03chengdu','04chengdu','05shanghai','06shanghai','07xian','08xian','09dalian','10nanjing','11nanjing'];
const index={},frames={},aftershow={};
const publicOnly=process.argv.includes('--public');
const imagesOnly=process.argv.includes('--images');
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s_\-—–·.（）()《》【】]/g,'');
const viewOf=relative=>{const name=path.basename(relative);if(name==='舞台.txt')return 'stage';if(name!=='直拍.txt')return null;const parent=path.dirname(relative);return /看台/.test(parent)?'stand':/自拍/.test(parent)?'self':'floor'};
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{const file=path.join(dir,entry.name);return entry.isDirectory()?walk(file):[file]});
const identify=(concertId,relative)=>{
 const folder=relative.split(path.sep)[0]||'';
 const talking=/(?:talking|谈话)\s*(\d+)/i.exec(folder);
 if(talking)return `${concertId}-talking${talking[1]}`;
 if(/band\s*intro|乐队介绍/i.test(folder))return concertId+'-bandintro';
 if(/intro/i.test(folder))return `${concertId}-intro`;
 if(/solo|间奏/i.test(folder))return `${concertId}-interlude`;
 if(/band\s*intro|乐队介绍/i.test(folder))return `${concertId}-bandintro`;
 const title=normalize(folder.replace(/^\d+[\s.\-]*/,''));
 const performance=archive.performances.find(p=>p.concertId===concertId&&normalize(archive.songs.find(s=>s.id===p.songId)?.title||'')===title);
 return performance?.id||null;
};
const parse=(content)=>{
 const url=content.replace(/(?:src=["'])\/\//g,'src="https://').match(/https?:\/\/[^\s<>"“”]+/i)?.[0]?.replace(/[，。；;、]+$/,'');
 if(!url)return null;
 let host;try{host=new URL(url).hostname.toLowerCase()}catch{return null}
 const author=content.match(/(?:作者|原作者|UP主)\s*[:：]\s*([^\r\n]+)/)?.[1]?.trim()||null;
 const base={url,author};
 if(host==='bilibili.com'||host.endsWith('.bilibili.com')||host==='b23.tv'){
  const bvid=url.match(/BV[0-9A-Za-z]{10}/)?.[0];
  if(!bvid)return {...base,platform:'bilibili',embed:null};
  const parsed=new URL(url),p=Number(parsed.searchParams.get('p'))||1,t=Number(parsed.searchParams.get('t'))||0;
  const params=new URLSearchParams({bvid,autoplay:'0',danmaku:'false',poster:'true'});
  params.set('p',String(p));if(parsed.searchParams.get('cid'))params.set('cid',parsed.searchParams.get('cid'));if(t>0)params.set('t',String(t));
  return {...base,platform:'bilibili',bvid,p,t,embed:'https://player.bilibili.com/player.html?'+params};
 }
 if(host==='weibo.com'||host.endsWith('.weibo.com')||host==='weibo.cn'||host.endsWith('.weibo.cn')||host==='t.cn')return {...base,platform:'weibo',embed:null};
 return {...base,platform:host,embed:null};
};
for(const [i,folder] of folders.entries()){
 const base=path.join(root,folder);if(!fs.existsSync(base))continue;
 for(const [kind,name] of [['live','演唱会后直播.txt'],['documentary','演唱会纪录片.txt']]){
  const file=path.join(base,name);if(!imagesOnly&&!publicOnly&&fs.existsSync(file)){const item=parse(fs.readFileSync(file,'utf8'));if(item)(aftershow[i+1]??={})[kind]=item}
 }
 for(const file of walk(base)){
  if(!process.argv.includes('--links-only')&&/\.(jpe?g|png|webp)$/i.test(file)&&path.relative(base,file).includes(path.sep)){
   const id=identify(i+1,path.relative(base,file));
   if(id&&!frames[id]){const ext=path.extname(file).toLowerCase(),name=`frame-${id}${ext}`,target=path.join(__dirname,'public','media',name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(file,target);frames[id]='/media/'+name}
  }
  if(imagesOnly)continue;
  const relative=path.relative(base,file),view=viewOf(relative);if(!view)continue;
  if(publicOnly&&(folder!=='08xian'||!relative.startsWith('02-而立之年'+path.sep)))continue;
  const id=identify(i+1,relative);if(!id)continue;
  const content=fs.readFileSync(file,'utf8');const urls=[...new Set(content.match(/(?:https?:)?\/\/[^\s<>"“”]+/g)||[])];const sources=urls.map(u=>parse((u.startsWith('//')?'https:':'')+u)).filter(Boolean);const item=sources[0];if(!item)continue;if(sources.length>1)item.alternates=sources.map(v=>({...v}));
  (index[id]??={})[view]=item;
 }
}
if(!imagesOnly){const overrides=path.join(__dirname,'tour-media-overrides.json');if(fs.existsSync(overrides))for(const [key,value]of Object.entries(JSON.parse(fs.readFileSync(overrides,'utf8'))))index[key]={...index[key],...value};fs.writeFileSync(path.join(__dirname,'tour-media-index.json'),JSON.stringify(index,null,2)+'\n');}
if(!process.argv.includes('--links-only'))fs.writeFileSync(path.join(__dirname,'tour-frame-images.json'),JSON.stringify(frames,null,2)+'\n');
if(!imagesOnly)fs.writeFileSync(path.join(__dirname,'aftershow-media.json'),JSON.stringify(aftershow,null,2)+'\n');
console.log(`平台视频索引：${Object.values(index).reduce((n,views)=>n+Object.keys(views).length,0)} 条`);
