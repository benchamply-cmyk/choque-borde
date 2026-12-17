// Reproducible inventory of the published app. No network at build time.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const digest=b=>createHash('sha256').update(b).digest('hex');
function files(dir=''){
  return readdirSync(join(root,dir),{withFileTypes:true}).flatMap(f=>{
    const name=dir+f.name;
    return f.isDirectory()?files(name+'/'):f.isFile()?[name]:[];
  });
}
const assets=files().filter(p=>!['sw.js','offline-manifest.js'].includes(p)&&!p.split('/').some(s=>s.startsWith('.'))).sort().map(path=>{
  const data=readFileSync(join(root,path));
  return {path,bytes:data.length,sha256:digest(data)};
});
const release=digest(JSON.stringify(assets)+digest(readFileSync(join(root,'sw.js')))).slice(0,24);
const body='globalThis.CB_OFFLINE='+JSON.stringify({schema:1,release,assets})+';\n';
const output=join(root,'offline-manifest.js');
if(process.argv.includes('--check')){
  if(readFileSync(output,'utf8')!==body)throw Error('Inventaire hors ligne périmé : npm run offline:manifest');
}else writeFileSync(output,body);
console.log('Offline manifest '+release+' : '+assets.length+' assets, '+assets.reduce((n,a)=>n+a.bytes,0)+' bytes');
