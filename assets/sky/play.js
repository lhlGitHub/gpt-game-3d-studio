const $=id=>document.getElementById(id), film=location.search.includes('studio-film')
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:film})
document.body.appendChild(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=game.exposure||1.14
const cam=new T.OrthographicCamera(-9,9,7,-7,.1,110)
let scene,lvl,robot,tower,stepWorld,stage=0,mode='play',t=0,walk=null,queue=[],past=[],keys=[],bump=0,toast=0,bridge=0,doneTimer=0
let state,goods,bridges,switches,stars,burst,sky,mixers,halo,letters,score,muted=false,ctx
const levels=game.levels,models={},save='studio.sky.'+game.id,dirs={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
const position=(x,z)=>new T.Vector3((x-(lvl.rows[0].length-1)/2)*1.6,.02,(z-(lvl.rows.length-1)/2)*1.6)
const mesh=(geo,color,pos,mat={})=>{let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,...mat}));m.position.copy(pos);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function fit(){
 let a=innerWidth/innerHeight,h=Math.max(14.5,15/a)
 renderer.setPixelRatio(film?1:Math.min(devicePixelRatio,game.dpr||1.5))
 renderer.setSize(innerWidth,innerHeight)
 cam.top=h/2;cam.bottom=-h/2;cam.right=h*a/2;cam.left=-cam.right;cam.updateProjectionMatrix()
}
window.onresize=fit;fit()
function soundOn(){
 if(muted||film)return
 if(!window.AudioContext)return
 if(!ctx)ctx=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 if(game.music&&!score){score=new Audio(game.music);score.volume=.36;score.loop=true}
 if(score&&score.paused&&mode!=='pause')score.play().catch(()=>{})
}
// Short mechanical clicks: high-pass filtered noise, no melodic content.
function click(loud=1){
 if(!ctx||muted)return
 let n=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.13),ctx.sampleRate),a=n.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*Math.exp(-i/a.length*8)*.16*loud
 let b=ctx.createBufferSource(),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=900*loud;b.buffer=n;b.connect(f);f.connect(ctx.destination);b.start()
}
function inform(msg){$('notice').textContent=msg;toast=t+1.35}
function progress(){
 $('par').textContent='步数 '+state.steps+'   ·   最短 '+lvl.par
}
function hint(){
 // Solve from the actual board, including mistakes and partially collected items.
 const q=[[state.x,state.z,state.open,state.got,null]],seen=new Set()
 for(let n=0;n<q.length&&n<100000;n++){
   const [x,z,on,got,key]=q[n]
   for(let [k,[dx,dz]] of Object.entries(dirs).sort(([a],[b])=>['ArrowRight','ArrowUp','ArrowLeft','ArrowDown'].indexOf(a)-['ArrowRight','ArrowUp','ArrowLeft','ArrowDown'].indexOf(b))){
     const X=x+dx,Z=z+dz,y=lvl.rows[Z]?.[X],id=Z*100+X
     if(!y||'. '.includes(y)||(y==='='&&!on))continue
     if(y==='L'){
       if(got.length===letters)return inform('下一步  '+({ArrowRight:'→',ArrowLeft:'←',ArrowUp:'↑',ArrowDown:'↓'}[key||k]))
       continue
     }
     const next=y==='*'&&!got.includes(id)?[...got,id].sort():got,open=y==='!'?!on:on
     const label=[X,Z,open,...next].join('/')
     if(!seen.has(label)){seen.add(label);q.push([X,Z,open,next,key||k])}
   }
 }
 inform('试试撤销上一步')
}
function update(){
 progress()
 $('place').textContent='0'+(stage+1)+'   /   '+lvl.name
 $('bag').textContent='✉  '+state.got.length+' / '+letters
 $('hint').textContent=state.got.length===letters?'信件齐了，前往红顶信塔。':lvl.hint
 $('veil').style.display=mode==='play'?'none':'grid'
 const end=mode==='end',paused=mode==='pause'
 $('head').textContent=paused?'歇一会儿':end?'投递完成':lvl.name+' · 已送达'
 $('mark').textContent=mode==='pause'?game.subtitle:state.steps===lvl.par?'★  最短路线  ·  '+state.steps+' 步':'投递里程  ·  '+state.steps+' 步'
 $('desc').textContent=paused?lvl.hint:end?game.ending:(lvl.message||'下一站，'+(levels[stage+1]?.name||'家')+'。')
 $('go').textContent=paused?'继续游戏':end?'重新出发':'前往下一站'
 $('reset').hidden=end
 keys=[];queue=[]
 if(paused)score?.pause()
}
function create(role,fallback,size){
 if(!models[role])return fallback(T)
 const model=window.SkyKit.clone(models[role].scene),group=new T.Group()
 model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone()}})
 const box=new T.Box3().setFromObject(model),s=box.getSize(new T.Vector3())
 const scale=size/Math.max(s.x,s.y,s.z)
 model.position.sub(box.getCenter(new T.Vector3()));model.position.y+=role==='letter'?0:s.y/2
 group.add(model);group.scale.setScalar(scale)
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 let anim=models[role].animations
 if(anim.length){let mix=new T.AnimationMixer(model);mix.clipAction(anim.find(c=>/walk/i.test(c.name))||anim[0]).play();mixers.push(mix)}
 return group
}
function start(i){
 if(scene){
  for(const item of Object.values(models))item.scene.removeFromParent()
  scene.traverse(m=>{m.geometry?.dispose();if(Array.isArray(m.material))m.material.forEach(x=>x.dispose());else m.material?.dispose?.();m.skeleton?.dispose?.();if(m.isInstancedMesh||m.isLight)m.dispose?.()})
 }
 stage=i;lvl=levels[i];mode='play';t=0;bump=toast=bridge=0;walk=null;past=[];letters=0;mode='play'
 state={x:0,z:0,got:[],open:false,steps:0};mixers=[];goods=[];bridges=[];switches=[]
 try{if(!film)localStorage.setItem(save,String(i))}catch{}
 scene=new T.Scene()
 const b=lvl.biome,night=b===2,pal=[['#59afcf','#fff1ce','#bfe6de'],['#da8377','#ffe7ac','#ffd2a4'],['#16224f','#8b81c6','#656eaf']][b]
 document.body.classList.toggle('dark',night)
 sky='linear-gradient('+pal[0]+','+pal[1]+')'
 scene.background=new T.Color(pal[2]);scene.fog=new T.Fog(pal[2],27,62)
 let skyQuad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,depthTest:false,
 uniforms:{a:{value:new T.Color(pal[0])},b:{value:new T.Color(pal[1])}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:'varying vec2 v;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,v.y)+.11*pow(max(0.,1.-length(v-vec2(.24,.7))),5.),1.);\n#include <colorspace_fragment>\n}'}))
 skyQuad.frustumCulled=false;skyQuad.renderOrder=-9999;scene.add(skyQuad)
 scene.add(new T.HemisphereLight(night?0x95c6ff:0xfffaff,night?0x604e9f:0x98b3ba,night?1.12:1.55))
 let sun=new T.DirectionalLight([0xffedd0,0xffc48a,0xb3d6ff][b],night?1.62:2.27)
 sun.position.set(-7,12,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:.1,far:40})
 sun.shadow.mapSize.setScalar(game.shadow||1536);sun.shadow.normalBias=.023;sun.shadow.bias=-.0002;scene.add(sun)
 let rim=new T.DirectionalLight(night?0xe59eff:0xffe6a3,1.56);rim.position.set(1,4,-7);scene.add(rim)
 stepWorld=world(T,scene,lvl,game.seed)
 robot=create('courier',courier,1.6);tower=create('beacon',beacon,3);scene.add(robot,tower)
 tower.rotation.y=.4
 lvl.rows.forEach((row,z)=>[...row].forEach((q,x)=>{
  const p=position(x,z)
  if(q==='S'){state.x=x;state.z=z;robot.position.copy(p);robot.rotation.y=.4}
  if(q==='L'){tower.position.copy(p);halo=new T.PointLight(0xff9f33,5,4);halo.position.copy(p);halo.position.y=1.84;scene.add(halo)}
  if(q==='*'){
    let m=create('letter',letter,.95)
    m.position.copy(p);if(lvl.rows[z-1]?.[x]==='!')m.position.z+=.36;m.rotation.x=-.38;scene.add(m)
    const ring=mesh(new T.TorusGeometry(.44,.03,6,36),0xffd66c,p,{emissive:0xffae22,emissiveIntensity:1.2});ring.rotation.x=Math.PI/2;ring.position.y=.12
    goods.push({m,ring,id:z*100+x});letters++
  }
  if(q==='!'){
    const base=mesh(new T.CylinderGeometry(.6,.65,.14,8),0xb17132,p,{metalness:.5})
    const ring=mesh(new T.TorusGeometry(.41,.069,8,24),0xff950a,p,{emissive:0xff5115,emissiveIntensity:1.4})
    ring.rotation.x=Math.PI/2;ring.position.y=.16;switches.push(ring)
    const cross=mesh(new T.BoxGeometry(.52,.12,.14),0xffe7a6,p);cross.position.y=.14
  }
  if(q==='='){
   for(const dx of [-1,1]){
    let shore=lvl.rows[z][x+dx]
    if(!shore||' .= '.includes(shore))continue
    for(const side of [-1,1]){
      const foot=p.clone();foot.x+=.92*dx;foot.z+=side*.55;foot.y=.21
      mesh(new T.CylinderGeometry(.062,.098,.42,8),0x926031,foot)
      foot.y+=.21;mesh(new T.OctahedronGeometry(.115),0xffd675,foot,{emissive:0xd3681a})
    }
   }
   let g=new T.Group();scene.add(g)
   for(let j=0;j<5;j++){
    const plank=mesh(new T.BoxGeometry(.29,.19,1.37),j%2?0xa64e27:0xd59244,p,{roughness:.65})
    plank.position.x+=(j-2)*.318;plank.position.y=-.09;g.add(plank)
   }
   for(let d of [-1,1]){let rail=mesh(new T.BoxGeometry(1.61,.12,.09),0xffca4e,p);rail.position.z+=d*.68;g.add(rail)}
   bridges.push(g)
  }
 }))
 stars=[]
 let starGeo=new T.OctahedronGeometry(.044),sm=new T.MeshBasicMaterial({color:night?0x98fdff:0xfff4a8})
 for(let j=0;j<58;j++){let s=new T.Mesh(starGeo,sm);stars.push(s);scene.add(s)}
 burst=0;update();render(0)
}
function cmd(key){
 if(key==='m'){muted=!muted;$('sound').textContent=muted?'×':'♫';if(muted)score?.pause();else soundOn();return}
 if(key==='r'){start(stage);return}
 if(key==='Escape'&&(mode==='play'||mode==='pause')){mode=mode==='pause'?'play':'pause';update();if(mode==='play')soundOn();return}
 if(key==='Enter'&&mode!=='play'){if(mode==='pause')cmd('Escape');else start((stage+1)%levels.length);return}
 if(mode!=='play')return
 if(key==='h'){hint();return}
 if(key==='z'&&past.length){state=past.pop();walk=null;robot.position.copy(position(state.x,state.z));update();click();return}
 if(!dirs[key])return
 if(walk){if(queue.length<2)queue.push(key);return}
 const [dx,dz]=dirs[key],x=state.x+dx,z=state.z+dz,q=lvl.rows[z]?.[x]
 robot.rotation.y=Math.atan2(dx,dz)
 if(!q||'. '.includes(q)||(q==='='&&!state.open)||(q==='L'&&state.got.length!==letters)){
  bump=t+.15;click(.42)
  if(q==='=')inform('先踩亮铜开关')
  if(q==='L')inform('还有信件散落在岛上')
  return
 }
 past.push(structuredClone(state))
 const to=position(x,z)
 if(q==='L'){
  // Stop against the brass plinth rather than putting the courier inside it.
  to.x+=.38;to.z+=.98
 }
 walk={x,z,q,from:position(state.x,state.z),to,at:t}
}
function land(){
 let {x,z,q}=walk;state.x=x;state.z=z;state.steps++;walk=null;progress()
 if(q==='!'){state.open=!state.open;inform(state.open?'云桥已升起':'云桥已落下');click(2)}
 if(q==='*'&&!state.got.includes(z*100+x)){state.got.push(z*100+x);burst=t+.6;click(3);$('bag').textContent='✉  '+state.got.length+' / '+letters
 if(state.got.length===letters)$('hint').textContent='信件齐了，前往红顶信塔。'}
 else click(.7)
 if(q==='L'){robot.rotation.y=.48;burst=t+.6;mode=stage===levels.length-1?'end':'chapter';update();if(mode==='end'&&!film)try{localStorage.removeItem(save)}catch{}}
}
function render(dt,shot){
 if(mode!=='pause'){
  t+=dt
  if(walk){
   let u=Math.min((t-walk.at)/.29,1)
   robot.position.lerpVectors(walk.from,walk.to,u*u*(3-2*u));robot.position.y+=Math.sin(Math.PI*u)*.12
   if(u===1)land()
  }
  if(!walk&&mode==='play'&&(queue.length||keys.length))cmd(queue.shift()||keys[keys.length-1])
  bridge+=((state.open?1:0)-bridge)*Math.min(1,dt*13)
 }
 robot.userData.animate?.(t,walk?(t-walk.at)*Math.PI*2/.29:0,walk?1:0)
 robot.rotation.z=bump>t?Math.sin((bump-t)*20)*.12:0
 for(const m of mixers)m.update(mode==='pause'?0:dt)
 tower.userData.animate?.(t,state.got.length===letters)
 halo.intensity=state.got.length===letters?9:2
 for(let {m,ring,id} of goods){
  m.visible=ring.visible=!state.got.includes(id)
  m.position.y=.9+.12*Math.sin(t*2+id);m.rotation.y=.38+.25*Math.sin(t*1.6+id)
 }
 for(let g of bridges){g.position.y=(bridge-1)*2.1;g.visible=bridge>.01}
 for(let m of switches)m.material.emissive.setHex(state.open?0x12fca9:0xff7010)
 for(let j=0;j<stars.length;j++){
  const s=stars[j],u=(t*.16+j*.718)%1
  if(burst>t&&j<24){let d=1-(burst-t)/.6;s.position.copy(robot.position);s.position.x+=Math.sin(j*3.4)*d*1.8;s.position.z+=Math.cos(j*3.4)*d*1.8;s.position.y+=1+Math.sin(d*3)*1.4;s.scale.setScalar(3*(1-d))}
  else{s.position.set(7*Math.sin(40*j)+Math.sin(t*.6+j),u*5-1,6*Math.cos(22*j)+u);s.scale.setScalar(Math.sin(Math.PI*u))}
 }
 stepWorld?.(t)
 $('notice').style.display=toast>0&&t<toast?'block':'none'
 let focus=new T.Vector3(0,-.55,0),x=.46,el=.62,zoom=1
 if(shot){focus.lerp(robot.position,shot.follow);focus.y+=.56;x=shot.angle;el=shot.el;zoom=shot.zoom}
 cam.position.set(Math.sin(x)*20,20*Math.tan(el),Math.cos(x)*20).add(focus);cam.lookAt(focus)
 cam.zoom=zoom;cam.updateProjectionMatrix();renderer.render(scene,cam)
}
const normalize=k=>({w:'ArrowUp',a:'ArrowLeft',d:'ArrowRight',s:'ArrowDown'}[k]||k)
window.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 let k=normalize(e.key.length===1?e.key.toLowerCase():e.key)
 if(!dirs[k]&&!['r','m','z','h','Escape','Enter'].includes(k))return
 e.preventDefault();soundOn();if(dirs[k]&&mode==='play')keys.push(k);cmd(k)
})
window.addEventListener('keyup',e=>keys=keys.filter(k=>k!==normalize(e.key.length===1?e.key.toLowerCase():e.key)))
window.addEventListener('blur',()=>{keys=[];queue=[];if(!film&&mode==='play'&&robot)cmd('Escape')})
$('go').onclick=()=>{soundOn();cmd('Enter')};$('pause').onclick=()=>cmd('Escape');$('reset').onclick=()=>cmd('r');$('sound').onclick=()=>cmd('m')
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{soundOn();cmd(b.dataset.k)})
$('brand').textContent=document.title=game.title;$('sub').textContent=game.subtitle
const read=()=>({...structuredClone(state),stage,mode,busy:!!walk,time:t,total:letters,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles})
async function boot(){
 for(const [role,data] of Object.entries(game.embedded||{})){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  models[role]=await loader.parseAsync(Uint8Array.from(atob(data),s=>s.charCodeAt(0)).buffer,'')
 }
 let saved=0;try{if(!film)saved=Number(localStorage.getItem(save))||0}catch{}
 start(levels[saved]?saved:0)
 window.studioState=read
 if(film){
  $('hud').hidden=true
  const title=document.createElement('canvas');title.width=innerWidth;title.height=innerHeight
  const gfx=title.getContext('2d')
  window.studioFrame=(delta,shot)=>{
    render(delta,shot)
    if(shot.card){
      const w=title.width,h=title.height
      gfx.drawImage(renderer.domElement,0,0)
      gfx.fillStyle='rgba(8,28,54,'+(.63*shot.card)+')';gfx.fillRect(0,0,w,h)
      gfx.globalAlpha=shot.card;gfx.textAlign='center';gfx.fillStyle='#ffedcd'
      gfx.font='bold 80px "Songti SC",serif';gfx.fillText(game.title,w/2,h*.51)
      gfx.font='bold 20px sans-serif';gfx.fillText([...game.subtitle].join('  '),w/2,h*.59);gfx.globalAlpha=1
    }
    return (shot.card?title:renderer.domElement).toDataURL('image/jpeg',.92).split(',')[1]
  }
 }else{
  let now=performance.now()
  const tick=n=>{render(Math.max(0,Math.min(.06,(n-now)/1000)));now=n;requestAnimationFrame(tick)}
  requestAnimationFrame(tick)
 }
}
boot().catch(e=>{document.body.textContent='加载失败 '+e.message;console.error(e)})
