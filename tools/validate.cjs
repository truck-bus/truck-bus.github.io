const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = fs.existsSync('dist/media/truck-bus.png') ? 'dist' : '.';
const files = new Set(fs.readdirSync(root,{recursive:true}).map(name=>name.replaceAll('\\','/')));
const read = name => fs.readFileSync(root+'/'+name,'utf8');
for(const script of ['app.js','gallery.js']) new vm.Script(read(script));
const {topics,albums} = require('./stories.cjs');
const projects = require('./projects.cjs');
const refs=new Set(), photos=new Set(), used=new Set(), linkMap = new Map();
const redirects=new Set(['work-48.html']);
const pages=[...files].filter(file=>file.endsWith('.html')&&!file.includes('/')&&!redirects.has(file));
assert.equal(Object.keys(projects).length,20);
assert.equal(Object.keys(topics).length,13);
assert.equal(pages.length,44);
const ids=new Map();
for (const page of pages){
  const html=read(page);
  const keys=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  ids.set(page,new Set(keys));
  assert.equal(keys.length,ids.get(page).size,'Duplicate id in '+page);
  assert(html.includes('name="robots" content="noindex,follow"'));
  assert(!/\b(?:undefined|NaN)\b|data-(?:library|article|sources)|архів|джерела та дані|усі матеріали|archive\.|content\.js/i.test(html),'Invalid content in '+page);
  const data=JSON.parse(html.match(/<script id="albums" type="application\/json">(.+?)<\/script>/)?.[1]||'{}');
  for(const [,id,index] of html.matchAll(/data-album="(\d+)"(?: data-photo="(\d+)")?/g)){
    assert(data[id]?.images[index||0]&&data[id].title,'Bad album on '+page);used.add(id);
    for(const path of data[id].images){refs.add(decodeURIComponent(path));photos.add(path)}
  }
}
for(const id of Object.keys(albums))assert(used.has(id),'Missing album '+id);
for(const page of pages){
 const links=new Set();linkMap.set(page,links);
 for(const [,ref] of read(page).matchAll(/(?:src|href)="([^"]+)"/g)) {
   if(/^(?:https?:|tel:|mailto:|viber:|\/)/.test(ref))continue;
   const url=new URL(ref,'https://truck-bus.github.io/'+page);
   assert(url.origin==='https://truck-bus.github.io','Outside project root: '+ref);
   const name=decodeURIComponent(url.pathname.slice(1))||'index.html';
   refs.add(name);
   if(name.endsWith('.html'))links.add(name);
   if(url.hash)assert(ids.get(name)?.has(url.hash.slice(1)),'Missing anchor '+ref);
 }
}
const reachable=new Set(['index.html']);
for(const from of reachable)for(const to of linkMap.get(from)||[])reachable.add(to);
for(const page of pages)if(page!=='404.html')assert(reachable.has(page),'Orphan page '+page);
for(const [,file] of read('style.css').matchAll(/url\(([^)]+)\)/g))refs.add(file);
for(const file of refs)assert(files.has(file),'Missing or case mismatch: '+file);
console.log({pages:pages.length,projects:Object.keys(projects).length,photos:photos.size,references:refs.size,syntax:'passed',links:'passed'});
