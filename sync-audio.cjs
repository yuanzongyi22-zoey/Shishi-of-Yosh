const fs=require('fs'),path=require('path');
const songs=require('./archive.json').songs;
const source=process.env.SHISHI_AUDIO_DIR||'E:/YoshShishi/assets/audio';
const destination=path.join(__dirname,'public','media','audio');
const manifest={};
const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[\s_\-—–·.（）()《》【】\[\]]/g,'');
const folders=[source,path.join(source,'单曲音频')].filter((folder,index,all)=>all.indexOf(folder)===index&&fs.existsSync(folder));
const candidates=folders.flatMap(folder=>fs.readdirSync(folder,{withFileTypes:true}).filter(e=>e.isFile()&&/\.(mp3|m4a|wav|flac|ogg)$/i.test(e.name)).map(e=>({folder,name:e.name})));
const canonical=stem=>normalize(stem.replace(/^于适\s*[-–—]\s*/,'').replace(/\s*\([^)]*\)/g,'').replace(/\s*_[A-Za-z]+$/,'').replace(/\+$/,'').replace(/\s*\(Live\)$/i,''));
fs.mkdirSync(destination,{recursive:true});
for(const song of songs){
 const matches=candidates.filter(file=>{
  const stem=path.parse(file.name).name;
  return canonical(stem)===normalize(song.title)||new RegExp('^(?:0*'+song.id+')(?:[ _.-]|$)').test(stem);
 });
 if(!matches.length)continue;
 const selected=matches.find(file=>!path.parse(file.name).name.includes('+'))||matches[0];
 const {name,folder}=selected,extension=path.extname(name).toLowerCase(),target=String(song.id).padStart(2,'0')+extension;
 const origin=path.join(folder,name),output=path.join(destination,target),sourceStat=fs.statSync(origin);
 if(!fs.existsSync(output)||fs.statSync(output).size!==sourceStat.size)fs.copyFileSync(origin,output);
 manifest[song.id]='/media/audio/'+target;
}
fs.writeFileSync(path.join(__dirname,'audio-index.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('音频索引：'+Object.keys(manifest).length+' 首');
