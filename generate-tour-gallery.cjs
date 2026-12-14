const fs=require('fs'),path=require('path');
const root='E:/YoshShishi/assets/tour';
const folders=['01hefei','02hefei','03chengdu','04chengdu','05shanghai','06shanghai','07xian','08xian','09dalian','10nanjing','11nanjing'];
const gallery=[];fs.mkdirSync('public/media/tour-gallery',{recursive:true});
folders.forEach((folder,i)=>{
 const base=path.join(root,folder);if(!fs.existsSync(base))return;const files=fs.readdirSync(base,{withFileTypes:true});
 const photos=[];for(const entry of files){if(entry.isFile()&&/\.jpe?g$/i.test(entry.name)&&entry.name!=='poster.jpg')photos.push(path.join(base,entry.name));if(entry.isDirectory())for(const name of fs.readdirSync(path.join(base,entry.name)))if(/\.jpe?g$/i.test(name))photos.push(path.join(base,entry.name,name));}
 photos.sort((a,b)=>fs.statSync(b).size-fs.statSync(a).size);
 const selected=[...photos,path.join(base,'poster.jpg')].filter(fs.existsSync);
 selected.forEach((file,j)=>{const dest=`tour-gallery/${String(i+1).padStart(2,'0')}-${j+1}.jpg`;fs.copyFileSync(file,path.join('public/media',dest));gallery.push({concertId:i+1,image:'/media/'+dest,source:file})});
});
fs.writeFileSync('tour-gallery.json',JSON.stringify(gallery,null,2));
console.log(`Mapped ${gallery.length} distinct source images across ${folders.length} concerts`);
