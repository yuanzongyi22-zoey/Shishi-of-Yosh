const fs=require('fs'),path=require('path');
const songs=require('./archive.json').songs;
const source=process.env.SHISHI_LYRICS_DIR||'E:/YoshShishi/assets/songs/YoshShishi_lyrics';
const normalize=value=>value.normalize('NFKC').replace(/[\s《》·（）()]/g,'');
const files=fs.existsSync(source)?fs.readdirSync(source).filter(name=>name.toLowerCase().endsWith('.txt')):[];
const index={};
for(const song of songs){
 const file=files.find(name=>normalize(path.parse(name).name)===normalize(song.title));
 if(file)index[song.id]=fs.readFileSync(path.join(source,file),'utf8').replace(/^\uFEFF/,'').trim();
}
fs.writeFileSync(path.join(__dirname,'lyrics-index.json'),JSON.stringify(index,null,2)+'\n');
console.log('歌词索引：'+Object.keys(index).length+' 首');
