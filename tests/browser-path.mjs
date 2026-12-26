import {chromium} from 'playwright'
import {homedir} from 'node:os'
import fs from 'node:fs'
export async function launch(){
  const dir=homedir()+'/Library/Caches/ms-playwright/'
  let executablePath=process.env.CHROMIUM_PATH||chromium.executablePath()
  if(!fs.existsSync(executablePath)&&fs.existsSync(dir)){
    const folder=dir+fs.readdirSync(dir).filter(s=>s.startsWith('chromium_headless_shell-')).sort().at(-1)
    const bin=folder+'/'+fs.readdirSync(folder).find(s=>s.startsWith('chrome-'))+'/chrome-headless-shell'
    if(fs.existsSync(bin))executablePath=bin
  }
  return chromium.launch({executablePath,headless:true,args:['--enable-unsafe-swiftshader']})
}
