const fs=require('fs'),path=require('path');
const root=path.join('E:/YoshShishi/assets/songs','于适_全部吉他谱_40张PNG');
if(!fs.existsSync(root)){console.log('Score folder unavailable');process.exit(0)}
const file=path.join(__dirname,'archive.json'),data=JSON.parse(fs.readFileSync(file,'utf8')),dest=path.join(__dirname,'public/media/scores');
fs.mkdirSync(dest,{recursive:true});
for(const song of data.songs)song.scores=(song.scores||[]).filter(x=>x.source!=='local-guitar');
let count=0,unmatched=[];
for(const name of fs.readdirSync(root)){
 const m=name.match(/^(.*)_(和弦谱|六线谱)\.png$/);if(!m)continue;
 const title=m[1].replace('·Em版',''),song=data.songs.find(x=>x.title===title);
 if(!song){unmatched.push(name);continue}
 fs.copyFileSync(path.join(root,name),path.join(dest,name));
 song.scores.push({type:m[2]==='和弦谱'?'chords':'tabs',url:'/media/scores/'+encodeURIComponent(name),label:m[1].includes('Em版')?'Em版':'',source:'local-guitar'});count++;
}
fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');console.log(JSON.stringify({count,unmatched}));
