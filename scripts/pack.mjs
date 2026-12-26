import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'

const mime={'.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.hdr':'application/octet-stream','.txt':'text/plain'}
const dist='dist'
const read=file=>fs.readFileSync(dist+file)
const inline=file=>'data:'+mime[path.extname(file)]+';base64,'+read(file).toString('base64')
const files={}
for(const dir of ['assets','data','licenses']){
  for(const name of fs.readdirSync(dist+'/'+dir)){
    if(!mime[path.extname(name)])continue
    const key='/'+dir+'/'+name
    files[key]=inline(key)
    assert.deepEqual(Buffer.from(files[key].split(',')[1],'base64'),read(key))
  }
}
assert.equal(Object.keys(files).length,12)
let html=read('/index.html').toString().replaceAll('/seal.svg',inline('/seal.svg'))
html=html.replace(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/,(_,file)=>'<style>'+read(file)+'</style>')
html=html.replace(/<script type="module"[^>]+src="([^"]+)"><\/script>/,(_,file)=>{
  const js=read(file).toString()
  assert.ok(!/<\/script/i.test(js))
  return '<script>globalThis.jingshanFiles='+JSON.stringify(files)+'</script>\n<script type="module">'+js+'</script>'
})
assert.ok(html.includes('globalThis.jingshanFiles=')&&html.includes('<style>'))
assert.ok(!/<(?:script|link|img)\b[^>]*?(?:src|href)="\//.test(html))
fs.mkdirSync('release',{recursive:true})
fs.writeFileSync('release/景山公园.html',html)
console.log('Offline HTML packed and verified:',Object.keys(files).length,'resources')
