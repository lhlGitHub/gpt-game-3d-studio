// Orthographic cloud panorama. Build lit banks once, then shear the wisps with slow winds.
let panorama=[], breeze, moonshine, footprint, trail, target, targetUntil, follow, sparkle
function canvasTexture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
const bloom=canvasTexture(128,128,c=>{
 const r=c.createRadialGradient(64,64,0,64,64,64)
 for(const [d,a] of [[0,1],[.12,.8],[.27,.42],[.55,.14],[1,0]])r.addColorStop(d,'rgba(255,255,255,'+a+')')
 c.fillStyle=r;c.fillRect(0,0,128,128)
})
function backdrop(b){
 if(!panorama[b])panorama[b]=canvasTexture(2400,1440,(c,W,H)=>{
  let seed=971+b*214,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  let colors=[
   ['#51b5d7','#9bdded','#ffefc0','#83c2db','#d4e9ec','#fffdf0'],
   ['#cb757f','#ffa880','#ffdb93','#bf7487','#ffb681','#fff0bc'],
   ['#142254','#484d9f','#ba87bf','#303a83','#675da6','#aab4f0']
  ][b]
  let g=c.createLinearGradient(0,0,0,H);[0,.53,1].forEach((a,i)=>g.addColorStop(a,colors[i]));c.fillStyle=g;c.fillRect(0,0,W,H)
  const disc=(x,y,r,s)=>{c.fillStyle=s;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  if(b===2)for(let i=0;i<650;i++){
   let x=rand()*W,y=rand()*H,r=rand()**4*2.7+.6
   c.globalAlpha=rand()*.72+.2;disc(x,y,r,'#fffada')
   if(r>2.8){c.fillRect(x-1,y-3*r,2,6*r);c.fillRect(x-r*2,y-1,r*4,2)}
  }
  c.globalAlpha=1
  const x=b===2?1766:721,y=b===2?206:304
  const solar=c.createRadialGradient(x,y,0,x,y,b===2?394:955)
  solar.addColorStop(0,b===2?'#cdf8ffb5':'#fff8d8dc');solar.addColorStop(1,'#ffeebc00')
  disc(x,y,W,solar)
  if(b===2){disc(x,y,69,'#fffae5');disc(x-16,y-21,63,'#7c85be')}
  if(b===1)disc(x,y,95,'#fff7cd')
  // Soft scalloped contours, banks at several scales and altitudes.
  const outer=c,layer=document.createElement('canvas');layer.width=W;layer.height=H
  function bank(X,Y,R,a){
   c=layer.getContext('2d');c.clearRect(0,0,W,H)
   c.globalAlpha=1
   const spheres=[]
   for(let j=0;j<20;j++){
    const u=j/19*2-1, r=R*(1-u*u*.7)*(.34+.68*rand())
    spheres.push([X+2.55*u*R,Y-r*.48,r]);if(j===19)spheres.sort((a,b)=>a[2]-b[2])
   }
   for(let [x,y,r] of spheres)disc(x,y,r+3,colors[5])
   for(let [x,y,r] of spheres){
    let sh=c.createRadialGradient(x+.17*r,y+.55*r,r*.12,x+.2*r,y+.54*r,r*1.52)
    sh.addColorStop(0,colors[3]);sh.addColorStop(.63,colors[4]);sh.addColorStop(.99,colors[5])
    disc(x,y+3,r,sh)
   }
   let sh=c.createLinearGradient(0,Y-.42*R,0,Y+R)
   sh.addColorStop(0,colors[4]+'00');sh.addColorStop(.42,colors[4]);sh.addColorStop(1,colors[3])
   c.fillStyle=sh;c.beginPath();c.ellipse(X,Y+R*.21,2.52*R,R*.62,0,0,Math.PI*2);c.fill()
   c=outer;c.globalAlpha=a;c.drawImage(layer,0,0);c.globalAlpha=1
  }
  for(let i=0;i<48;i++){
   const X=rand()*W,Y=rand()*H*.48+45
   c.fillStyle=colors[5]+'44';c.beginPath();c.ellipse(X,Y,rand()*220+55,rand()*5+1,-.05,0,Math.PI*2);c.fill()
  }
  for(let i=0;i<8;i++)bank(rand()*W,rand()*610+348,35+rand()*74,.12)
  for(let [x,y,r,a] of [[116,498,154,.44],[2230,435,149,.4],[1030,867,228,.6],[65,913,224,.8],[2320,939,249,.84],[768,1088,245,.74],[1640,1230,255,.92],[185,1358,276,.99],[2300,1378,267,1],[1040,1650,342,1]])bank(x,y,r,a)
  c.globalAlpha=1
  let veil=c.createLinearGradient(0,0,0,H);veil.addColorStop(.22,colors[2]+'00');veil.addColorStop(.63,colors[1]+'55');veil.addColorStop(1,colors[5]+'64')
  c.fillStyle=veil;c.fillRect(0,0,W,H)
 })
 const base=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,depthTest:false,
 uniforms:{wind:breeze={value:0},art:{value:panorama[b]},aspect:{value:1}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:'varying vec2 v;uniform sampler2D art;uniform float wind,aspect;void main(){vec2 p=(v-.5)*vec2(min(1.,aspect),min(1.,1./aspect))+.5; p.x+=.014*sin(wind*.09+p.y*9.)+.002*sin(wind*.13+p.y*44.);p.y+=.001*sin(p.x*35.+wind*.12);p=p*.96+.02;gl_FragColor=texture2D(art,p);\n#include <colorspace_fragment>\n}'}))
 base.onBeforeRender=()=>base.material.uniforms.aspect.value=innerWidth/innerHeight*.6
 base.frustumCulled=false;base.renderOrder=-9999;scene.add(base)
}
function effects(){
 footprint=new T.Mesh(new T.PlaneGeometry(1.34,.9),new T.MeshBasicMaterial({map:bloom,color:0x201624,transparent:true,opacity:.66,depthWrite:false}))
 footprint.rotation.x=-Math.PI/2;scene.add(footprint)
 moonshine=new T.Sprite(new T.SpriteMaterial({map:bloom,color:0xffb345,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 moonshine.position.copy(tower.position);moonshine.position.y=2;scene.add(moonshine)
 target=new T.Mesh(new T.TorusGeometry(.57,.05,6,40),new T.MeshBasicMaterial({color:0x18bf9c,toneMapped:false}))
 target.rotation.x=-Math.PI/2;target.visible=false;scene.add(target)
 trail=new T.InstancedMesh(new T.SphereGeometry(.074,10,6),new T.MeshBasicMaterial({color:0x16a486,toneMapped:false}),100)
 trail.count=0;trail.frustumCulled=false;scene.add(trail)
 follow=robot.position.clone();targetUntil=0
}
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
let journal=[]
function receipt(){
 const strip=$('album');strip.replaceChildren()
 if(mode!=='end')return
 for(const [i,l] of levels.entries()){
  const entry=document.createElement('span'),name=document.createElement('strong')
  name.textContent=l.name
  const best=journal[i]===l.par
  if(best)entry.className='gold'
  entry.append(name,document.createTextNode((best?'★ ':'')+(journal[i]||'—')+' 步'));strip.append(entry)
 }
 if(journal.length===levels.length&&levels.every((l,i)=>journal[i]>=l.par)){
  let total=journal.reduce((a,b)=>a+b,0)
  $('mark').textContent=levels.every((l,i)=>l.par===journal[i])?'★ 全程最短 · '+total+' 步':'三站投递 · '+total+' 步'
 }
}
const position=(x,z)=>new T.Vector3((x-(lvl.rows[0].length-1)/2)*1.6,.02,(z-(lvl.rows.length-1)/2)*1.6)
const mesh=(geo,color,pos,mat={})=>{let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,...mat}));m.position.copy(pos);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function fit(){
 const factor=lvl?Math.max(1,lvl.rows.length/6,lvl.rows[0].length/7):1
 let a=innerWidth/innerHeight,h=Math.max(14.75,16.3/a)*factor
 renderer.setPixelRatio(film?(game.filmHeight||1080)/720:Math.min(devicePixelRatio,game.dpr||1.5))
 renderer.setSize(innerWidth,innerHeight)
 cam.top=h/2;cam.bottom=-h/2;cam.right=h*a/2;cam.left=-cam.right;cam.updateProjectionMatrix()
}
window.onresize=fit;fit()
function soundOn(){
 if(muted||film)return
 if(!window.AudioContext)return
 if(!ctx)ctx=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 if(game.music&&!score){score=new Audio(game.music);score.volume=.48;score.loop=true}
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
       if(got.length===letters){
        const [u,v]=dirs[key||k];markTile(state.x+u,state.z+v,1.6)
        return inform('下一步  '+({ArrowRight:'→',ArrowLeft:'←',ArrowUp:'↑',ArrowDown:'↓'}[key||k]))
       }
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
 $('veil').dataset.mode=mode
 progress()
 $('place').textContent='0'+(stage+1)+'   /   '+lvl.name
 $('bag').textContent=state.got.length+' / '+letters
 $('hint').textContent=state.got.length===letters?'信件齐了，前往红顶信塔。':lvl.hint
 $('veil').style.display=mode==='play'?'none':'grid'
 const end=mode==='end',paused=mode==='pause'
 $('head').textContent=paused?'歇一会儿':end?'投递完成':lvl.name+' · 已送达'
 $('mark').textContent=mode==='pause'?game.subtitle:state.steps===lvl.par?'★  最短路线  ·  '+state.steps+' 步':'投递里程  ·  '+state.steps+' 步'
 $('desc').textContent=paused?lvl.hint:end?game.ending:(lvl.message||'下一站，'+(levels[stage+1]?.name||'家')+'。')
 $('go').textContent=paused?'继续游戏':end?'重新出发':'前往下一站'
 receipt();$('reset').hidden=end
 keys=[];queue=[];trail.count=0;targetUntil=0;toast=0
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
 stage=i;lvl=levels[i];fit();journal=journal.slice(0,i);mode='play';t=0;bump=toast=bridge=0;walk=null;past=[];letters=0;mode='play'
 state={x:0,z:0,got:[],open:false,steps:0};mixers=[];goods=[];bridges=[];switches=[]
 try{if(!film)localStorage.setItem(save,String(i))}catch{}
 scene=new T.Scene()
 const b=lvl.biome,night=b===2,pal=[['#59afcf','#fff1ce','#bfe6de'],['#da8377','#ffe7ac','#ffd2a4'],['#16224f','#8b81c6','#656eaf']][b]
 document.body.classList.toggle('dark',night)
 scene.background=new T.Color(pal[2]);scene.fog=new T.Fog(pal[2],28,57)
 backdrop(b)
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
    goods.push({m,ring,baseScale:m.scale.x,id:z*100+x});letters++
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
 let starGeo=new T.OctahedronGeometry(.045),sm=new T.MeshBasicMaterial({color:night?0x98fdff:0xfff4a8})
 sparkle=new T.InstancedMesh(starGeo,sm,74);sparkle.frustumCulled=false;scene.add(sparkle)
 for(let j=0;j<sparkle.count;j++)stars.push(new T.Object3D())
 effects();burst=0;update();render(0)
}
function cmd(key){
 if(key==='m'){muted=!muted;try{localStorage.setItem('skypost.mute',String(muted))}catch{};$('sound').dataset.muted=String(muted);if(muted)score?.pause();else soundOn();return}
 if(key==='r'){start(stage);soundOn();return}
 if(key==='Escape'&&(mode==='play'||mode==='pause')){mode=mode==='pause'?'play':'pause';update();if(mode==='play')soundOn();return}
 if(key==='Enter'&&mode!=='play'){if(mode==='pause')cmd('Escape');else start((stage+1)%levels.length);return}
 if(mode!=='play')return
 if(key==='h'){if(walk){queue=[];inform('停稳后再试一次');return}hint();return}
 if(key==='z'&&!past.length){inform('已经在起点了');return}
 if(key==='z'&&past.length){state=past.pop();walk=null;robot.position.copy(cell(state.x,state.z));burst=0;for(let g of goods)g.at=null;update();click();return}
 if(!dirs[key])return
 if(walk){if(queue.length<2)queue.push(key);return}
 const [dx,dz]=dirs[key],x=state.x+dx,z=state.z+dz,q=lvl.rows[z]?.[x]
 const facing=Math.atan2(dx,dz)
 if(!q||'. '.includes(q)||(q==='='&&!state.open)||(q==='L'&&state.got.length!==letters)){
  if(t<bump)return;bump=t+.22;click(.42)
  if(q==='=')inform(tiles()[state.z][state.x]==='!'?'先离开开关，再踩一次':'先踩亮铜开关')
  if(q==='L')inform('还有信件散落在岛上')
  return
 }
 past.push(structuredClone(state))
 const to=cell(x,z)
 if(q==='L'){
  // Stop against the brass plinth rather than putting the courier inside it.
  to.x+=-.98*dx-.38*dz;to.z+=-.98*dz+.38*dx
 }
 let delta=facing-robot.rotation.y
 walk={x,z,q,from:robot.position.clone(),to,at:t,begin:robot.rotation.y,turn:Math.atan2(Math.sin(delta),Math.cos(delta))}
}
function land(){
 let {x,z,q}=walk;state.x=x;state.z=z;state.steps++;walk=null;progress()
 if(q==='!'){state.open=!state.open;inform(state.open?'云桥已升起':'云桥落下了，离开再踩可升起');rustle('bridge')}
 if(q==='*'&&!state.got.includes(z*100+x)){state.got.push(z*100+x);burst=t+.6;goods.find(g=>g.id===100*z+x).at=t;rustle('paper');$('bag').textContent=state.got.length+' / '+letters
 if(state.got.length===letters)$('hint').textContent='信件齐了，前往红顶信塔。'}
 else click(.7)
 if(q==='L'){
  journal[stage]=state.steps
  if(!film)try{localStorage.setItem('skypost.routes.'+game.id,JSON.stringify(journal))}catch{}
  doneTimer=t;rustle('stamp');burst=t+.6;mode=stage===levels.length-1?'end':'chapter';update();if(mode==='end'&&!film)try{localStorage.removeItem(save)}catch{}}
}
function render(dt,shot){
 if(mode!=='pause'){
  t+=dt
  if(walk){
   let u=Math.min((t-walk.at)/.29,1)
   robot.position.lerpVectors(walk.from,walk.to,u*u*(3-2*u));robot.position.y+=Math.sin(Math.PI*u)*.065
   const turn=Math.min(1,u*1.65)
   robot.rotation.y=walk.begin+walk.turn*turn*turn*(3-2*turn)
   if(u===1)land()
  }
  if(!walk&&mode==='play'&&(queue.length||keys.length))cmd(queue.shift()||keys[keys.length-1])
  if(mode==='end'||mode==='chapter')robot.rotation.y+=Math.atan2(Math.sin(.46-robot.rotation.y),Math.cos(.46-robot.rotation.y))*Math.min(1,dt*7)
  bridge=T.MathUtils.clamp(bridge+(state.open?dt:-dt)*3.95,0,1)
  if(trail.count||queue.length)trace()
 }
 robot.userData.animate?.(t,walk?(t-walk.at)*Math.PI*2/.29:0,walk?1:0)
 robot.rotation.z=bump>t?Math.sin((bump-t)*20)*.12:walk?-.028*walk.turn*Math.sin(Math.PI*(t-walk.at)/.29):0
 for(const m of mixers)m.update(mode==='pause'?0:dt)
 tower.userData.animate?.(t,state.got.length===letters)
 halo.intensity=state.got.length===letters?9:2
 for(let {m,ring,id,at,baseScale} of goods){
  ring.visible=!state.got.includes(id)
  const u=at==null?1:Math.min(1,(t-at)/.48)
  m.visible=ring.visible||u<1
  m.scale.setScalar(baseScale*(ring.visible?1:1-u*u))
  if(!ring.visible){m.position.y=1+u*1.15;m.rotation.y=.42+u*5;continue}
  m.position.y=.9+.12*Math.sin(t*2+id);m.rotation.y=.38+.25*Math.sin(t*1.6+id)
 }
 bridges.forEach((g,i)=>{
  let u=T.MathUtils.clamp(bridge*1.35-i*.16,0,1)
  g.position.y=-((1-u)**2)*2.35;g.visible=u>.01
 })
 for(let m of switches)m.material.emissive.setHex(state.open?0x12fca9:0xff7010)
 for(let j=0;j<stars.length;j++){
  const s=stars[j],u=(t*.16+j*.718)%1
  if(burst>t&&j<24){let d=1-(burst-t)/.6;s.position.copy(robot.position);s.position.x+=Math.sin(j*3.4)*d*1.8;s.position.z+=Math.cos(j*3.4)*d*1.8;s.position.y+=1+Math.sin(d*3)*1.4;s.scale.setScalar(3*(1-d))}
  else{s.position.set(7*Math.sin(40*j)+Math.sin(t*.6+j),u*5-1,6*Math.cos(22*j)+u);s.scale.setScalar(Math.sin(Math.PI*u)*(stage===2?1.32:1))}
  s.updateMatrix();sparkle.setMatrixAt(j,s.matrix)
 }
 sparkle.instanceMatrix.needsUpdate=true
 target.visible=t<targetUntil
 target.scale.setScalar(1+Math.sin(t*7)*.043)
 breeze.value=t
 footprint.position.copy(robot.position);footprint.position.y=lvl.rows[state.z][state.x]==='!'?.224:.038
 moonshine.scale.setScalar(state.got.length===letters?4+.5*Math.sin(t*4):1.55)
 stepWorld?.(t)
 $('notice').style.display=toast>0&&t<toast?'block':'none'
 let focus=new T.Vector3(0,-.55,.18),x=.46,el=.62,zoom=1
 if(shot)[x,el,zoom]=direct(focus,dt,shot)
 cam.position.set(Math.sin(x)*20,20*Math.tan(el),Math.cos(x)*20).add(focus);cam.lookAt(focus)
 cam.zoom=zoom;cam.updateProjectionMatrix();renderer.render(scene,cam)
}
const ray=new T.Raycaster(),floorPlane=new T.Plane(new T.Vector3(0,1,0),-.04)
const tiles=()=>lvl.rows
const cell=(x,z)=>{let p=position(x,z);if(tiles()[z]?.[x]==='!')p.y=.224;return p}
function pick(e){
 if(!robot||mode!=='play')return null
 const v=new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(v,cam)
 const p=ray.ray.intersectPlane(floorPlane,new T.Vector3())
 let x=Math.round(p.x/1.6+(tiles()[0].length-1)/2),z=Math.round(p.z/1.6+(tiles().length-1)/2)
 const hit=ray.intersectObjects([...goods.filter(g=>!state.got.includes(g.id)).map(g=>g.m),tower],true)[0]
 if(hit){
  let n=hit.object;while(n.parent&&n.parent!==scene)n=n.parent
  x=Math.round(n.position.x/1.6+(tiles()[0].length-1)/2);z=Math.round(n.position.z/1.6+(tiles().length-1)/2)
 }
 const q=tiles()[z]?.[x]
 return q&&!' .'.includes(q)?{x,z,q}:null
}
function route({x,z},through=false){
 let sx=walk?.x??state.x,sz=walk?.z??state.z
 const open=walk?.q==='!'?!state.open:state.open
 let q=[[sx,sz,[]]],seen=new Set([100*sz+sx])
 for(const [a,b,path] of q){
  if(x===a&&z===b)return path
  for(const [k,[u,v]] of Object.entries(dirs)){
   const X=a+u,Z=b+v,id=100*Z+X,c=tiles()[Z]?.[X]
   if(!c||seen.has(id)||' .'.includes(c)||c==='='&&(!open||through)||(c==='L'||(!through&&c==='!'))&&(X!==x||Z!==z))continue
   seen.add(id);q.push([X,Z,[...path,k]])
  }
 }
 if(!through)return route({x,z},true)
}
function markTile(x,z,seconds,ok=true){
 const p=cell(x,z);p.y+=.055
 target.position.copy(p);target.material.color.setHex(ok?0x08b998:0xf25232);targetUntil=t+seconds
}
function trace(){
 let x=walk?.x??state.x,z=walk?.z??state.z;trail.count=0
 for(const k of queue){
  const [dx,dz]=dirs[k]
  for(let f of [.5,1]){
   const p=position(x+dx*f,z+dz*f);p.y=.093
   trail.setMatrixAt(trail.count++,new T.Matrix4().makeTranslation(p.x,p.y,p.z))
  }
  x+=dx;z+=dz
 }
 trail.instanceMatrix.needsUpdate=true
}
const surface=renderer.domElement
surface.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||!robot||film)return
 const v=pick(e);surface.style.cursor=v?'pointer':'default'
 if(!walk&&!queue.length){if(v)markTile(v.x,v.z,1.5,!!route(v));else targetUntil=0}
})
surface.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||film)return
 const v=pick(e);if(!v)return
 soundOn()
 const {x,z,q}=v,path=route(v)
 const missing=q==='L'&&state.got.length!==letters
 if(!path||missing){
  inform(missing?'还差 '+(letters-state.got.length)+' 封信':state.open?'先走到铜开关，再选下一段路':tiles()[state.z][state.x]==='!'?'先离开开关，再踩一次':'先点铜开关，升起云桥')
  markTile(x,z,.6,false);click(.45);return
 }
 queue=path;keys=[];toast=0;markTile(x,z,path.length*.29+.4)
 if(!walk&&queue.length)cmd(queue.shift())
 trace()
})
function manual(k){
 if(!film&&mode==='play'&&(dirs[k]||k==='h'||k==='z')){queue=[];targetUntil=toast=0;trail.count=0}
 cmd(k)
}
function rustle(kind){
 if(!ctx||muted)return
 const pulses=kind==='bridge'?[[0,320,.09],[.09,510,.09],[.19,400,.15]]:kind==='stamp'?[[0,220,.19],[.04,1600,.05],[.16,550,.14]]:[[0,4700,.16],[.09,3100,.22]]
 for(let [delay,hz,duration] of pulses){
  const buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate),a=buf.getChannelData(0)
  for(let i=0;i<a.length;i++){let u=i/a.length;a[i]=(Math.random()-.5)*(hz>2000?.07*Math.sin(Math.PI*u)**2:.42*Math.exp(-6*u))}
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter();src.buffer=buf;f.type='bandpass';f.frequency.value=hz;src.connect(f);f.connect(ctx.destination);src.start(ctx.currentTime+delay)
 }
}

const normalize=k=>({w:'ArrowUp',a:'ArrowLeft',d:'ArrowRight',s:'ArrowDown'}[k]||k)
window.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 let k=normalize(e.key.length===1?e.key.toLowerCase():e.key)
 if(!dirs[k]&&!['r','m','z','h','Escape','Enter'].includes(k))return
 e.preventDefault();soundOn();if(dirs[k]&&mode==='play')keys.push(k);manual(k)
})
window.addEventListener('keyup',e=>keys=keys.filter(k=>k!==normalize(e.key.length===1?e.key.toLowerCase():e.key)))
window.addEventListener('blur',()=>{keys=[];queue=[];if(!film&&mode==='play'&&robot)cmd('Escape')})
$('go').onclick=()=>{soundOn();cmd('Enter')};$('pause').onclick=()=>cmd('Escape');$('reset').onclick=()=>cmd('r');$('sound').onclick=()=>cmd('m')
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{soundOn();manual(b.dataset.k)})
$('brand').textContent=document.title=game.title;$('sub').textContent=game.subtitle
const read=()=>({...structuredClone(state),stage,mode,busy:!!walk,time:t,total:letters,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles})
// A take follows a gameplay event. Frame numbers come from the actual route.
function direct(focus,dt,shot){
 const {opening,last,w,curve}=shot
 if(shot.local===0)follow.copy(robot.position)
 follow.lerp(robot.position,1-Math.exp(-dt*5.2))
 focus.set(0,0,0).lerp(follow,shot.follow);focus.y=shot.height
 if(opening)focus.z-=.36*w
 if(last){focus.y-=.24*curve;focus.x-=.21*curve}
 return [shot.angle,shot.el,shot.zoom]
}
function plate(g,w,h,shot){
 const alpha=shot.card
 const W=1280,H=720
 g.save();g.scale(w/W,h/H)
 const vignette=g.createRadialGradient(640,342,244,640,342,745)
 vignette.addColorStop(0,'rgba(9,24,44,0)');vignette.addColorStop(1,'rgba(9,23,48,.26)')
 g.fillStyle=vignette;g.fillRect(0,0,W,H)
 g.textAlign='center'
 if(alpha){
  g.fillStyle='rgba(6,23,47,'+(.78*alpha)+')';g.fillRect(0,0,W,H)
  g.globalAlpha=alpha;g.translate(640,345+16*(1-alpha));g.fillStyle='#ffedcd'
  g.font='900 83px "Songti SC",serif';g.fillText([...game.title].join(' '),0,35,1100)
  g.fillStyle='#f9cd87';g.font='600 18px Georgia,serif';g.fillText([...(game.subtitle||'')].join('  '),0,87,182)
  for(const sign of [-1,1])g.fillRect(98*sign,80,74*sign,1.6)
  g.rotate(-.16);g.translate(14,-99);g.strokeStyle='#ffdc96';g.lineWidth=3
  g.strokeRect(-34,-21,68,42);g.beginPath();g.moveTo(-34,-21);g.lineTo(0,3);g.lineTo(34,-21);g.moveTo(-34,21);g.lineTo(-11,-5);g.moveTo(34,21);g.lineTo(11,-5);g.stroke()
  g.beginPath();g.arc(0,1,7,0,Math.PI*2);g.fillStyle='#fa7343';g.fill()
 }else{
  const line=lvl.caption, duration=Math.min(96,shot.duration)
  if(shot.first&&line&&shot.local<duration){
   g.globalAlpha=Math.min(1,shot.local/11,(duration-shot.local)/11)
   let shade=g.createLinearGradient(0,538,0,720)
   shade.addColorStop(0,'rgba(5,22,44,0)');shade.addColorStop(1,'rgba(5,22,44,.8)');g.fillStyle=shade;g.fillRect(0,538,W,182)
   g.font='900 37px "Songti SC",serif';g.fillStyle='#fff9e4';g.shadowBlur=6;g.shadowColor='#18283c';g.shadowOffsetY=2
   g.fillText(line,640,655,1150)
  }
 }
 g.restore()
}

async function boot(){
 for(const [role,data] of Object.entries(game.embedded||{})){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  models[role]=await loader.parseAsync(Uint8Array.from(atob(data),s=>s.charCodeAt(0)).buffer,'')
 }
 let saved=0;try{if(!film)saved=Number(localStorage.getItem(save))||0}catch{}
 try{muted=localStorage.getItem('skypost.mute')==='true'}catch{}
 $('sound').dataset.muted=String(muted)
 try{const savedRoutes=JSON.parse(localStorage.getItem('skypost.routes.'+game.id));if(!film&&Array.isArray(savedRoutes))journal=savedRoutes}catch{}
 start(levels[saved]?saved:0)
 window.studioState=read
 if(film){
  $('hud').hidden=true
  const title=document.createElement('canvas');title.width=renderer.domElement.width;title.height=renderer.domElement.height
  const gfx=title.getContext('2d')
  window.studioFrame=(delta,shot)=>{
    render(delta,shot)
    gfx.drawImage(renderer.domElement,0,0)
    plate(gfx,title.width,title.height,shot)
    return title.toDataURL('image/jpeg',.94).split(',')[1]
  }
 }else{
  let now=performance.now()
  const tick=n=>{render(Math.max(0,Math.min(.06,(n-now)/1000)));now=n;requestAnimationFrame(tick)}
  requestAnimationFrame(tick)
 }
}
boot().catch(e=>{document.body.textContent='加载失败 '+e.message;console.error(e)})
