/** A small, seeded stone garden. Each mesh batch has a single material and shadow policy. */
export function world(T,scene,level,seed=1) {
  const {rows}=level,b=+level.biome||0, W=rows[0].length,H=rows.length, pi=Math.PI,tau=2*pi
  let rng=2166136261
  for(const char of String(seed)+'#'+b) rng=Math.imul(rng^char.charCodeAt(0),16777619)
  function random(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
  const range=(a,d)=>a+(d-a)*random(),pick=arr=>arr[Math.floor(arr.length*random())]
  const set=(strings)=>strings[b%strings.length].split(' ').map(s=>parseInt(s,16))
  const turf=set(['49775b 6c9c4a a5c45c 488867','6b7841 8f9135 c4ab45 b9632c','275064 377883 438b7d 84b6a4'])
  const buds=set(['ffe8d9 fffff7 ffc850 fb9494','ffe2b3 fff6dc fcad34 e95840','bafcff f1d1ff c4cbff 80eeda'])
  const blossom=set(['c95c76 f68e9e ffb5ae ffd2ba','ad3626 e54f1f fa8720 ffbe35','5c4ba7 6776cd 9f94f7 f6b5ec'])
  const strata=set(['2d4652 455d60 547374 6c8481','514357 675050 946962 aa7755','25315c 304575 48649a 668c9f'])
  const tiles=set(['d9cbab e3d9b8 e0d7b9 eadebd','e1bea1 efc998 e9c6a9 f4d3b1','92a8c9 b8c9da b1bdd4 a1c5d5'])
  const brass=0xe7ac4b, verdigris=0x37756d, ash=b===2?0x635982:0x684239
  const V=T.Vector3,v=(...a)=>new V(...a), batches=new Map(), dummy=new T.Object3D(),up=v(0,1,0)
  const style={
    base:new T.MeshStandardMaterial({roughness:.86}),
    trim:new T.MeshStandardMaterial({roughness:.44,metalness:.31}),
    cover:new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide}),
    sky:new T.MeshBasicMaterial(),
    glint:new T.MeshBasicMaterial({side:T.DoubleSide}),
    puff:new T.MeshLambertMaterial({emissive:b===2?0x101229:0x4c4648,transparent:true,opacity:.78,depthWrite:false})
  }
  function shape(verts){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals()
    return g
  }
  function stone(){
    const verts=[],shape=[[-.86,-1],[-1,-.86],[-1,.86],[-.86,1],[.86,1],[1,.86],[1,-.86],[.86,-1]]
    const ring=(w,y)=>shape.map(([x,z])=>[x*w,y,z*w])
    let previous=ring(.47,-1)
    for (const [w,y] of [[.5,-.83],[.5,-.2],[.469,0]]){
      const next=ring(w,y)
      for(let i=0;i<8;i++){
        const j=(i+1)%8
        verts.push(...next[i],...previous[i],...previous[j],...next[i],...previous[j],...next[j])
      }
      previous=next
    }
    for (let i=0;i<8;i++) verts.push(0,0,0,...previous[i],...previous[(i+1)%8])
    return verts
  }
  function grass(){
    const points=[]
    for(let i=0;i<8;i++){
      const a=i*2.4, x=.32*Math.sin(a),z=.32*Math.cos(a),tip=range(.5,1.3)
      points.push(x-z*.29,0,z+x*.29,x+z*.29,0,z-x*.29,x*2.45+.12,tip,z*2.45)
    }
    return shape(points)
  }
  const geo={
    paver:shape(stone()),beam:new T.BoxGeometry(),stone:new T.DodecahedronGeometry(1,0),
    shard:new T.IcosahedronGeometry(1,0),petal:new T.OctahedronGeometry(1),
    drift:new T.SphereGeometry(1,12,8),trunk:new T.CylinderGeometry(.76,1,1,7),
    cliff:new T.CylinderGeometry(1,.7,1,7,1),grass:grass(),
    circle:new T.TorusGeometry(1,.04,4,24),
    wing:shape([0,0,0,-.55,.28,-.05,-1,.16,-.26,0,0,0,-1,.16,-.26,-.46,.11,-.23])
  }
  const animated=[]
  function part(id,x,y,z,sx,sy,sz,color,ry=0,rx=0,rz=0,mat='base',motion=''){
    const key=[id,mat,motion].join('-')
    if(!batches.has(key)) batches.set(key,{id,mat,motion,items:[]})
    dummy.position.set(x,y,z)
    if(ry?.isQuaternion) dummy.quaternion.copy(ry)
    else dummy.rotation.set(rx,ry,rz,'YXZ')
    dummy.scale.set(sx,sy,sz);dummy.updateMatrix()
    batches.get(key).items.push([dummy.matrix.clone(),new T.Color(color)])
  }
  function limb(a,d,r,col=ash,mat='base'){
    const center=a.clone().lerp(d,.5),axis=d.clone().sub(a)
    part('trunk',...center,r,axis.length()+.018,r,col,new T.Quaternion().setFromUnitVectors(up,axis.normalize()),0,0,mat)
  }
  const blade=(x,y,z,s,c)=>part('grass',x,y,z,s,s,s,c,random()*tau,0,0,'cover','grass')
  const rock=(x,y,z,r,c)=>part('shard',x,y,z,r,r*range(.5,1),r*.85,c,random()*tau,0,.2)
  function tree(x,z,h){
    const origin=v(x,0,z),elbow=v(x-.16*h,.38*h,z),crown=v(x+.035*h,.78*h,z-.12*h)
    limb(origin,elbow,h*.085)
    limb(elbow,crown,h*.061)
    for(let a=0;a<tau;a+=1.3) limb(v(x,.23,z),v(x+Math.cos(a)*.38,.03,z+Math.sin(a)*.38),h*.041)
    for(let i=0;i<6;i++){
      const angle=i*2.4, radius=i<5?range(.23,.35):.01
      const center=crown.clone().add(v(radius*Math.cos(angle),i===5?.23:range(-.16,.045),radius*Math.sin(angle)).multiplyScalar(h))
      const knuckle=center.clone().lerp(elbow,.45);knuckle.y-=h*.06
      limb(elbow.clone().lerp(crown,.23),knuckle,h*.033)
      limb(knuckle,center,h*.025)
      const [cx,cy,cz]=center.toArray()
      part('stone',cx,cy,cz,.32*h,.21*h,.29*h,blossom[+ (i>1)],angle,0,.11,'base','crown')
      for(let j=0;j<20;j++){
        const t=j*2.4,w=range(.1,.30)*h,f=random(),m=range(.07,.18)*h
        const yy=cy+(.14-w/h*.34+f*.115)*h
        part('shard',cx+Math.cos(t)*w,yy,cz+Math.sin(t)*w,m,m*.92,m,blossom[f<.45?1:f<.84?2:3],t,t,.2,'base','crown')
        if(j%2===0) part('petal',cx+Math.cos(t)*w*1.41,yy+.03,cz+Math.sin(t)*w*1.41,.054,.04,.067,blossom[3],angle,t,0,'cover','crown')
      }
    }
  }
  function gate(x,z){
    // Weathered aqueduct, with individually cut voussoirs and an embossed cap.
    for(const side of [-1,1]){
      const px=x+side*.59
      for(let j=0;j<4;j++) part('paver',px,.35*(j+1),z,.34,.36,.48,tiles[j],0)
      for(const y of [.24,1.49]) part('paver',px,y,z,.49,.19,.63,tiles[1])
      part('beam',px,1.35,z,.4,.06,.52,brass,0,0,0,'trim')
    }
    for(let i=-3;i<=3;i++){
      const a=i*.45
      part('beam',x+.6*Math.sin(a),1.48+.6*Math.cos(a),z,.303,i?.36:.52,.51,i===0?verdigris:pick(tiles),0,0,-a)
    }
    part('petal',x,2.1,z+.27,.1,.18,.05,brass,0,0,0,'trim')
    for(let i=0;i<7;i++)blade(x-.57,1.5,z+.18,.18,turf[2])
  }
  function rail(x,z){
    for(const side of [-1,1]){
      part('beam',x+side*.56,.28,z,.12,.58,.13,verdigris)
      part('paver',x+side*.56,.64,z,.19,.11,.21,brass,0,0,0,'trim')
    }
    for(const y of [.19,.44])part('beam',x,y,z,1.3,.075,.09,ash)
  }
  function inlay(x,z,major){
    for(const a of [0,pi/2,pi,pi*1.5]){
      const c=Math.cos(a),s=Math.sin(a)
      // Gilded stone corner joints. Small pointed glyphs remain distinct from pickups.
      for(const f of [.33,.52]){
        part('beam',x+.64*c-f*s,.004,z+.64*s+f*c,.025,.009,.19,major?brass:0xb6a787,-a,0,0,'trim')
      }
      if(major) part('petal',x+c*.47,.013,z+s*.47,.135,.015,.045,brass,-a,0,0,'trim')
    }
    if(major)part('circle',x,.006,z,.36,.36,.36,brass,0,pi/2,0,'trim')
    else part('beam',x,.006,z,.13,.01,.13,0xbeaa80,pi/4,0,0,'trim')
    for(let i=0;i<8;i++) {
      const px=x+range(-.62,.62),pz=z+range(-.62,.62)
      part('petal',px,.002,pz,range(.012,.065),.003,range(.012,.038),pick(tiles),random()*tau,0,0,'trim')
    }
  }
  const cell=(c,r)=>rows[r]?.[c]??' ',solid=q=>q!==' '&&q!=='='
  const gardens=[]
  for(let r=0;r<H;r++)for(let c=0;c<W;c++){
    const q=cell(c,r);if(!solid(q))continue
    const x=(c-(W-1)/2)*1.6,z=(r-(H-1)/2)*1.6,garden=q==='.'
    const depth=range(1.7,2.8)+Math.max(0,1.3-Math.hypot(x,z)*.25)
    part('paver',x,-.22,z,1.63,.69,1.62,strata[2])
    part('paver',x,-.62,z,1.58,depth*.53,1.57,strata[1])
    part('cliff',x,-depth*.64,z,1.09,depth*.75,1.09,strata[0],range(0,1))
    part('shard',x,-depth*.90,z,.78,range(.6,1.36),.79,strata[1],0,0,.07)
    if(garden){
      part('paver',x,.036,z,1.61,.39,1.63,turf[0])
      gardens.push([x,z,c,r])
      for(let i=0;i<21;i++){
        const X=x+range(-.69,.69),Z=z+range(-.69,.69),s=range(.09,.29)
        rock(X,.06,Z,s,pick(turf))
        blade(X,.09,Z,range(.14,.37),pick(turf))
        if(i%3===0){
          const color=pick(buds),y=range(.17,.37)
          limb(v(X,.06,Z),v(X,y,Z),.014,turf[1],'cover')
          for(let j=0;j<4;j++) part('petal',X+Math.cos(j*pi/2)*.04,y,Z+Math.sin(j*pi/2)*.04,.05,.032,.052,color,j,0,.13,'cover')
          part('petal',X,y+.023,Z,.034,.03,.034,0xffbe38,0,0,0,'cover')
        }
      }
    }else{
      part('paver',x,0,z,1.57,.28,1.57,pick(tiles))
      inlay(x,z,'S!L*'.includes(q))
    }
    for(const [dx,dz] of [[0,1],[1,0],[-1,0],[0,-1]]){
      const adj=cell(c+dx,r+dz)
      if(!garden&&adj==='.'){
        for(let i=0;i<5;i++){
          const t=range(-.65,.65)
          blade(x+.71*dx+t*dz,0,z+.71*dz+t*dx,.11,pick(turf))
        }
      }
      if(adj!==' ')continue
      const at=(k,t)=>[x+k*dx+t*dz,z+k*dz+t*dx]
      for(let i=-1;i<2;i++){
        const [X,Z]=at(.69,i*.5),h=range(.8,depth*.95)
        part('cliff',X,-.48-h*.5,Z,.34,h,.36,pick(strata),random(),0,.07)
        rock(X,-.48,Z,.34,strata[3])
        const [a,d]=at(.78,i*.51)
        rock(a,-.26,d,.29,turf[0])
        blade(a,-.18,d,.23,turf[1])
        if(random()<.56)continue
        let last=v(a,-.2,d)
        for(let n=0,N=range(5,15);n<N;n++){
          const [px,pz]=at(.99+.07*Math.sin(n*.7),i*.5+.12*Math.sin(n*.5))
          const end=v(px,-.36-n*.16,pz)
          limb(last,end,.021,ash,'cover')
          part('petal',px+(n%2?1:-1)*.063,end.y,pz,.085,.155,.066,pick(turf),n,0,.6,'cover')
          last=end
        }
      }
    }
  }
  // Keep the taller silhouettes on the far lip. Projecting one tile toward
  // the camera must not cover an actionable tile just behind it.
  const available=gardens.filter(([x,z,c,r])=>r<Math.ceil(H*.5)&&!solid(cell(c,r-1))&&!solid(cell(c-1,r-1)))
  const occupied=[]
  for(const [x,z,c,r] of available.sort((a,d)=>Math.abs(d[0])-Math.abs(a[0]))){
    if(occupied.length>=3||occupied.some(([a,d])=>Math.hypot(a-x,d-z)<3.05))continue
    if(occupied.length===1&&available.length>=3)gate(x,z-.12)
    else tree(x,z-.27,range(1.92,2.52))
    occupied.push([x,z])
  }
  for(const [x,z,c,r] of gardens){
    if(occupied.some(([a,d])=>a===x&&d===z))continue
    if(!solid(cell(c,r-1))&&random()<.58)rail(x,z-.35)
    if(random()<.55){
      const h=range(.26,.55)
      rock(x,.29,z,h,strata[3])
      rock(x+.25,.13,z-.21,h*.72,strata[2])
    }
    if(!solid(cell(c,r-1))&&r<3&&random()<.45){
      part('paver',x,.25,z,.67,.22,.71,tiles[0]);part('trunk',x,.7,z,.24,.97,.24,pick(tiles))
      part('paver',x,1.22,z,.58,.13,.61,verdigris)
      part('paver',x,1.31,z,.65,.1,.69,tiles[0])
    }
  }
  // These islands inhabit a separate depth plane, far beyond the pickable map.
  const far=(x,y,n)=>v(.894*x-.248*y-.371*n,.83*y-.557*n,-.447*x-.498*y-.743*n)
  const haze=[0x86bcb5,0xd3988a,0x5979ad][b],hazeLight=[0xbcded0,0xf5c5a1,0x819bd3][b]
  for(const [a,d,n,s] of [[-8,2.8,16,.91],[7.9,3.8,19,.78],[-3.4,6.1,22,.55],[9,-3,20,1.18],[-10,-3,20,1.4],[2.5,5.86,23,.39]]){
    const [x,y,z]=far(a,d,n).toArray()
    for(let i=0;i<6;i++){
      const c=Math.cos(i*1.1),f=Math.sin(i*1.1)
      part('cliff',x+c*s*.71,y-s,z+f*s*.59,.78*s,s*range(1.6,2.7),.68*s,haze,0,0,0,'sky')
      part('stone',x+c*s*.67,y,z+f*s*.54,.87*s,.4*s,.72*s,hazeLight,1,0,0,'sky')
    }
    for(let i=-1;i<=1;i++){
      const h=i?range(.4,.99):2
      part('trunk',x+i*s*.61,y+h*s*.5,z,.23*s,s*h,.25*s,haze,0,0,0,'sky')
      part('cliff',x+i*s*.61,y+h*s,z,.26*s,.17*s,.29*s,hazeLight,0,0,0,'sky')
    }
  }
  const snow=[0xfffdf0,0xffd9b4,0x6b83b4][b]
  for(let i=0;i<16;i++){
    const [x,y,z]=far(range(-12,12),range(-8,8),range(12,21)).toArray()
    const size=range(.7,1.54)
    for(let j=-2;j<=2;j++){
      const h=size*range(.28,.65)*(j===0?1.47:1)
      part('drift',x+size*j*.93,y,z-size*j*.43,size*1.32,h,size*.74,snow,.46,0,0,'puff','clouds')
    }
  }
  for(let i=0;i<6;i++){
    const p=far(-7+i*.48,4.2+Math.sin(i*.68)*.78,9)
    for(const side of [-1,1])part('wing',...p,.235,.275,.225,0x476377,side===1?.4:pi+.4,0,0,'glint',side===1?'wingL':'wingR')
  }
  for(const [name,{id,mat,motion,items}] of batches){
    const mesh=new T.InstancedMesh(geo[id],style[mat],items.length)
    mesh.name='garden-'+name
    mesh.castShadow=mat==='base'
    mesh.receiveShadow=['base','cover','trim'].includes(mat)
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.computeBoundingSphere()
    scene.add(mesh)
    if(motion)animated.push([mesh,motion])
  }
  return function tick(t){
    for(const [mesh,motion] of animated){
      if(motion==='crown')mesh.position.x=.03*Math.sin(t*1.48)+.018*Math.cos(t*2.7)
      if(motion==='grass')mesh.position.x=.016*Math.cos(t*2.7)
      if(motion==='clouds')mesh.position.x=1.27*Math.sin(t*.068)
      if(motion.startsWith('wing')){
        mesh.position.set(1.4*Math.sin(t*.28),.36*Math.sin(t*.68),0)
        const side=motion==='wingL'?1:-1
        const matrix=new T.Matrix4(),p=v(),size=v(),q=new T.Quaternion()
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,matrix);matrix.decompose(p,q,size)
          q.setFromEuler(new T.Euler(0,side>0?.4:pi+.4,.38*Math.sin(t*6.8+i*1.6),'YXZ'))
          mesh.setMatrixAt(i,matrix.compose(p,q,size))
        }
        mesh.instanceMatrix.needsUpdate=true
      }
    }
  }
}
