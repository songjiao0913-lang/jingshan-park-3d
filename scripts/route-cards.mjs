// Capture the same download as the mobile guide. Use the photo route in the
// QR codes so a second phone need not download the 3D assets on site.
import {mkdir} from 'node:fs/promises'
import {launch} from '../tests/browser-path.mjs'
const base=new URL(process.env.JINGSHAN_URL||'http://127.0.0.1:5183/')
if(!['127.0.0.1','localhost','[::1]'].includes(base.hostname))
  throw new Error('Use the local preview to regenerate the public route images')
await mkdir('docs/routes',{recursive:true})
const browser=await launch()
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  await page.goto(new URL('?lite=1&route=axis',base).href)
  await page.waitForSelector('#save-plan')
  for(const id of ['axis','ridge','garden','grand']){
    await page.locator('[data-trail="'+id+'"]').click()
    for(const outside of await page.locator('#outside').count()?[false,true]:[false]){
      if(outside)await page.locator('#outside').check()
      await page.locator('#save-plan').click()
      const saved=page.waitForEvent('download')
      await page.locator('#download-plan').click()
      const file=await saved
      const path='docs/routes/'+id+(outside?'-outside':'')+'.png'
      await file.saveAs(path)
      console.log(path,file.suggestedFilename())
      await page.locator('#back-card').click()
    }
  }
}finally{
  await browser.close()
}
