const fs=require('node:fs'),path=require('node:path');
const source=process.env.SHISHI_STORIES_FILE||'E:/YoshShishi/assets/songs/创作故事.txt';
if(!fs.existsSync(source)){console.log('创作故事源文件未连接，保留已同步文字');process.exit(0)}
const raw=fs.readFileSync(source,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const stories={};let title=null,lines=[];
function save(){if(title)stories[title]=lines.join('\n').trim()}
for(const line of raw.split('\n')){
 const match=/^\s*(?:###\s*\d+\s+(.+)|《([^》]+)》)\s*$/.exec(line);
 if(match){save();title=(match[1]||match[2]).trim();lines=[]}else if(title)lines.push(line);
}
save();if(!Object.keys(stories).length)throw Error('未找到歌曲标题，停止同步');
fs.writeFileSync(path.join(__dirname,'song-creation-stories.json'),JSON.stringify(stories,null,2)+'\n');
console.log('同步创作故事 '+Object.keys(stories).length+' 首：'+Object.keys(stories).join('、'));
