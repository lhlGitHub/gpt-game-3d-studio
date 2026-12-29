/** A full pointer and touch replay for the three original, unchanged Sky Post maps. */
import {chromium,chrome,mac} from '../scripts/browser.mjs'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
const project=resolve(process.argv[2])
const entry=JSON.parse(readFileSync(join(project,'candidate.json'),'utf8')).entry
const browser=await chromium.launch({executablePath:chrome,args:mac&&process.env.STUDIO_METAL!=='0'?['--use-gl=angle','--use-angle=metal','--enable-gpu']:[]})
const check=(v,m)=>{if(!v)throw Error(m)}
try{
 for(const touch of [true,false]){
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:720},hasTouch:touch})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(join(project,entry)).href)
  await p.waitForFunction(()=>!!window.studioState)
  const read=()=>p.evaluate(()=>studioState())
  const click=async(x,z,y=.02,expect=true)=>{
   const [u,v]=await p.evaluate(([x,z,y])=>{
    let point=position(x,z);point.y=y;point.project(cam)
    return [(point.x+1)*innerWidth/2,(1-point.y)*innerHeight/2]
   },[x,z,y])
   if(touch)await p.touchscreen.tap(u,v);else await p.mouse.click(u,v)
   await p.waitForTimeout(70)
   await p.waitForFunction(()=>!studioState().busy)
   let r=await read()
   if(expect)check(x===r.x&&z===r.z,JSON.stringify({x,z,r}))
  }
  await click(5,0,1.4,false);check((await read()).steps===0,'missing mail')
  await click(1,2,.95);await click(4,1,.95);await click(5,0,1.6)
  await p.click('#go')
  await click(6,1,.95,false);check((await read()).steps===0,'locked')
  await click(2,5,.95);await click(1,1,.95);await click(2,3,.18)
  await p.click('[data-k=z]');check(!(await read()).open,'undo')
  await click(2,3,.18);await click(6,1,.95);await click(5,0,1.6)
  await p.click('#go')
  await p.reload();await p.waitForFunction(()=>!!window.studioState)
  check((await read()).stage===2,'stored stage')
  await click(2,4,.9);await click(2,0,.9);await click(2,2,.19)
  await click(6,2,.02,false);check(!(await read()).open,'bridge stays shut')
  await click(2,1);await click(2,2,.19);await click(6,2);await click(6,3,.19)
  await click(6,4,.9);await click(6,3,.19);await click(6,1,.9);await click(6,0,1.6)
  check((await read()).mode==='end','end')
  const stamps=await p.locator('#album span.gold').allTextContents()
  check(stamps.length===3&&stamps.every((s,j)=>s.includes([8,18,19][j]+' 步')),'album')
  await p.click('#go');check((await read()).stage===0,'new game')
  check(!errors.length,errors.join(','))
  console.log(touch?'touch':'mouse',stamps)
  await p.close()
 }
}finally{await browser.close()}
