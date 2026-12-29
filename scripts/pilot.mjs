/** Browser player for SkyKit. The level oracle is produced by a separate Python solver. */
import {chromium, chrome, mac} from './browser.mjs'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const [job,src]=process.argv.slice(2),dir=resolve(src)
const browser=await chromium.launch({executablePath:chrome,args:mac&&process.env.STUDIO_METAL!=='0'?['--use-gl=angle','--use-angle=metal','--enable-gpu']:[]})
const read=f=>JSON.parse(readFileSync(join(dir,f),'utf8')),save=(name,o)=>writeFileSync(join(dir,name),JSON.stringify(o,null,2))
const issues=[],report={status:'running',browser:browser.version(),issues,assertions:[],steps:0,levels:[]}
const {routes}=read('plan.json'),brief=read('design.json'),url=pathToFileURL(join(dir,'index.html')).href
let page,encoder
const open=async(film=false)=>{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.setDefaultTimeout(15000)
 await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort())
 p.on('pageerror',e=>issues.push(e.message.slice(0,300)))
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,400))})
 await p.goto(url+(film?'?studio-film':''));await p.waitForFunction(()=>typeof window.studioState==='function')
 return p
}
const check=(condition,label)=>{if(!condition)throw Error(label);report.assertions.push(label)}
const state=()=>page.evaluate(()=>window.studioState())
const press=k=>page.keyboard.press(k)
const shot=name=>page.screenshot({path:join(dir,'captures',name+'.png')})
const wait=async()=>await page.waitForFunction(()=>!window.studioState().busy)
const eq=(a,b)=>a.x===b.x&&a.z===b.z&&a.open===b.open&&String([...a.got].sort())===String([...b.got].sort())
async function play(variant){
 page=await open()
 for(const [i,route] of routes.entries()){
  let init=await state(),rows=brief.levels[i].rows
  const path=route[variant],k=path[0].key
  check(init.stage===i&&init.mode==='play'&&rows[init.z][init.x]==='S'&&!init.got.length,'spawn '+i)
  if(variant==='path'){
   await shot('level-'+i)
   await press('h')
   check((await page.locator('#notice').textContent()).endsWith(({ArrowRight:'→',ArrowLeft:'←',ArrowUp:'↑',ArrowDown:'↓'})[k]),'hint direction '+i)
   await press('Escape');const paused=await state();await press(k);await page.waitForTimeout(140)
   const hold=await state()
   check(hold.mode==='pause'&&hold.time===paused.time&&eq(hold,init),'pause freezes '+i)
   await press('Escape')
   const bad=Object.entries({ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}).find(([, [x,z]])=>'. =L'.includes(rows[init.z+z]?.[init.x+x]||' '))
   if(bad){await press(bad[0]);await wait();check(eq(await state(),init),'collision '+i)}
   await press(k);await wait();check(eq(await state(),path[0]),'valid movement '+i)
   await page.waitForTimeout(1400);await shot('moved-'+i);await press('z');check(eq(await state(),init),'undo '+i)
   await press(k);await wait();await press('r');check(eq(await state(),init),'retry '+i)
   if(i){await page.reload();await page.waitForFunction(()=>!!window.studioState);check((await state()).stage===i,'resume checkpoint '+i)}
   await page.evaluate(()=>{window.times=[];let last;const f=n=>{if(last)window.times.push(n-last);last=n;requestAnimationFrame(f)};requestAnimationFrame(f)})
  }
  for(const [j,expected] of path.entries()){
   await press(expected.key);await wait()
   const actual=await state()
   check(eq(actual,expected)&&actual.stage===i&&actual.steps===j+1,'step '+i+'/'+j+' '+expected.tile+' '+variant)
   if(variant==='alternative'&&['*','!'].includes(expected.tile)){
    await press('z')
    const rewind=await state()
    check(eq(rewind,path[j-1]||init)&&rewind.steps===j,'undo '+expected.tile+' '+i+'/'+j)
    await press(expected.key);await wait()
    check(eq(await state(),expected),'redo '+expected.tile+' '+i+'/'+j)
   }
   report.steps++
  }
  const done=await state()
  check(done.mode===(i===routes.length-1?'end':'chapter')&&done.total===done.got.length,'delivered '+i)
  if(variant==='path'){
   const v=await page.evaluate(()=>window.times.slice().sort((a,b)=>a-b))
   check(v.length>1&&done.draws>0&&done.triangles>0,'render '+i)
   report.levels.push({stage:i,steps:done.steps,differentPickupOrder:route.differentPickupOrder,draws:done.draws,triangles:done.triangles,ms95:+v[Math.ceil(v.length*.95)-1].toFixed(2),frames:v.length})
   await shot('delivered-'+i)
  }
  await press('Enter')
 }
 check((await state()).stage===0&&(await state()).mode==='play','restart after ending')
 await page.close()
}
async function shoot(){
 page=await open(true)
 const plan=read('shots.json'),fps=24
 const args=['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0']
 if(existsSync(join(dir,'mix.mp3')))args.push('-stream_loop','-1','-i',join(dir,'mix.mp3'),'-af','afade=t=out:st='+(plan.at(-1).end/fps-1.6)+':d=1.5','-c:a','aac','-b:a','160k')
 args.push('-t',String(plan.at(-1).end/fps),'-pix_fmt','yuv420p','-vcodec','libx264','-preset','veryfast','-crf','17','-movflags','+faststart',join(dir,'trailer.mp4'))
 encoder=spawn(process.env.STUDIO_FFMPEG||'ffmpeg',args,{stdio:['pipe','ignore','inherit']})
 let finished=once(encoder,'close').catch(e=>{issues.push(e.message);return [1]})
 encoder.stdin.on('error',e=>issues.push(e.message))
 let level=-1
 for(const s of plan){
  if(s.stage!==level){if(level>=0)await press('Enter');level=s.stage}
  for(let n=s.first;n<s.end;n++){
   const k=s.keys[n-s.first];if(k)await press(k)
   const u=(n-s.first)/(s.end-s.first),shot={angle:s.angle+s.drift*u,el:s.el,follow:s.follow,zoom:s.zoom+.06*u,card:Math.min(1,Math.max(0,(n-plan.at(-1).end+42)/17))}
   const data=await page.evaluate(([dt,shot])=>window.studioFrame(dt,shot),[1/fps,shot])
   if(encoder.exitCode!==null||!encoder.stdin.writable)throw Error('encoder stopped before frame '+n)
   await new Promise((ok,fail)=>encoder.stdin.write(Buffer.from(data,'base64'),e=>e?fail(e):ok()))
  }
  if(s.final){const st=await state();check(st.stage===level&&['chapter','end'].includes(st.mode),'film reaches delivery '+level)}
 }
 encoder.stdin.end();if((await finished)[0]!==0)throw Error('encoder failed')
}
try{
 if(job==='test'){
  mkdirSync(join(dir,'captures'),{recursive:true})
  await play('path');await play('alternative')
 }else if(job==='film')await shoot()
 else throw Error('test or film required')
}catch(e){
 issues.push(e.message.slice(0,900))
 if(page&&!page.isClosed())await page.screenshot({path:join(dir,'failure.png'),timeout:2500}).catch(()=>{})
 if(encoder)encoder.kill()
}finally{
 report.status=issues.length?'failed':'verified'
 save(job==='test'?'pilot.json':'filming.json',report)
 await browser.close()
 console.log(report.status,report.steps,issues.slice(0,3))
 if(issues.length)process.exitCode=1
}
