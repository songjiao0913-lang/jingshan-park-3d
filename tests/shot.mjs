import {launch} from './browser-path.mjs'
import fs from 'node:fs'
fs.mkdirSync('.test',{recursive:true})
const browser=await launch()
try {
const page=await browser.newPage({viewport:{width:+process.argv[3]||1440,height:+process.argv[4]||900},reducedMotion:'reduce'})
page.on('console',m=>{if(['error','warning'].includes(m.type())&&!m.text().includes('ReadPixels'))console.log(m.text().slice(0,1000))})
page.on('pageerror',e=>console.log(e.stack))
await page.goto('http://127.0.0.1:5183/?inspect')
await page.waitForSelector('body[data-ready=true]',{timeout:80000})
console.log('First frame:',await page.evaluate(()=>{const {renderer,scene}=parkView;return [renderer.info.render,...scene.children.map(m=>[m.name||m.type,m.geometry?.index?.count/3||0,m.count||1,m.children.map(c=>c.geometry?.index?.count/3)])]}))
const files=process.argv.slice(5)
if(!files.length)files.push('0')
for(const spec of files){
  await page.evaluate(async spec=>{
    const {nav,light}=parkView
    if(spec==='map')document.querySelector('#map').click()
    else if(spec.startsWith('s')){await light.change(+spec.slice(1));nav.invalidate()}
    else nav.go(parseInt(spec),spec.includes('w'))
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  },spec)
  const file='.test/'+process.argv[2]+spec+'.png'
  await page.screenshot({path:file,timeout:70000});console.log(file)
}
}finally{await browser.close()}
