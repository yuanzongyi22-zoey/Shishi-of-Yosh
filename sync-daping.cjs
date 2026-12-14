const fs=require('fs'),path=require('path');
const songs=require('./archive.json').songs;
const source=process.env.SHISHI_DAPING_DIR||'E:/YoshShishi/assets/songs/vidio-daping';
const destination=path.join(__dirname,'public','media','daping');
const index={};
const copy=(from,to)=>{const stat=fs.statSync(from);if(fs.existsSync(to)){const old=fs.statSync(to);if(old.size===stat.size&&Math.abs(old.mtimeMs-stat.mtimeMs)<1000)return}fs.copyFileSync(from,to);fs.utimesSync(to,stat.atime,stat.mtime)};
fs.mkdirSync(destination,{recursive:true});
for(const song of songs){
 const video=path.join(source,song.title+'.mp4');
 if(!fs.existsSync(video))continue;
 const name=String(song.id).padStart(2,'0');
 copy(video,path.join(destination,name+'.mp4'));
 const poster=path.join(source,song.title+'封面.jpg');
 if(fs.existsSync(poster))copy(poster,path.join(destination,name+'.jpg'));
 index[song.id]={src:'/media/daping/'+name+'.mp4',...(fs.existsSync(poster)?{poster:'/media/daping/'+name+'.jpg'}:{})};
}
fs.writeFileSync(path.join(__dirname,'daping-index.json'),JSON.stringify(index,null,2)+'\n');
console.log('大屏视频索引：'+Object.keys(index).length+' 首');
