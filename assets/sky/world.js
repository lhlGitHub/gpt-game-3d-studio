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
    paving:new T.MeshStandardMaterial({roughness:.79}),
    distant:new T.MeshStandardMaterial({roughness:.9,emissive:[0x1d343b,0x44332e,0x0f163f][b]}),
    moss:new T.MeshStandardMaterial({roughness:1}),
    leaf:new T.MeshStandardMaterial({roughness:.84,side:T.DoubleSide})
  }
  // A mottled lime wash, warm mineral seams and dark, rounded worn edges.
  const wind={value:0}
  for (const kind of ['paving','moss','leaf','cover']){
    const m=style[kind]
    m.customProgramCacheKey=()=> 'post-garden-'+kind
    m.onBeforeCompile=shader=>{
      shader.uniforms.uGardenTime=wind
      const moving=kind==='leaf'||kind==='cover'
      shader.vertexShader='varying vec3 vGarden; varying vec3 vLocal;uniform float uGardenTime;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vGarden=(instanceMatrix*vec4(position,1.)).xyz;
        vLocal=position;
        ${moving?`
        float gust=sin(uGardenTime*2.7+vGarden.x*1.35+vGarden.z*.84)*.09+sin(uGardenTime*1.7+vGarden.z)*.07;
        transformed.x+=gust*max(position.y,0.);
        transformed.z+=gust*.53*max(position.y,0.);
        `:''}
      `)
      shader.fragmentShader='varying vec3 vGarden; varying vec3 vLocal;\n'+shader.fragmentShader
      if(moving)return
      shader.fragmentShader=`
        float postHash(vec2 q){
          vec3 a=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
          a+=dot(a,a.yzx+33.33);
          return fract((a.x+a.y)*a.z);
        }
        float postNoise(vec2 p){
          vec2 i=floor(p),u=fract(p);
          u=u*u*(3.-2.*u);
          return mix(mix(postHash(i),postHash(i+vec2(1,0)),u.x),mix(postHash(i+vec2(0,1)),postHash(i+1.),u.x),u.y);
        }
        `+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 pg=vGarden.xz+vGarden.y*vec2(.4,.83);
          float broad=postNoise(pg*5.);
          float grain=postNoise(pg*43.);
          float mineral=postNoise(pg*14.+broad*.8);
          ${kind==='paving'?`
          vec2 uv=abs(vLocal.xz);
          float rim=smoothstep(.35,.47,max(uv.x,uv.y)+.06*(mineral-.5));
          float seam=1.-smoothstep(.004,.045,abs(broad+.18*mineral-.51));
          diffuseColor.rgb*=.914+.10*grain+.096*broad-.23*rim-.11*seam;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.28,.19),rim*smoothstep(.45,.88,broad)*.28);
          `:`
          diffuseColor.rgb*=.74+.21*broad+.28*mineral+.16*grain;
          diffuseColor.rgb*=.55+.45*smoothstep(-.13,.14,vGarden.y);
          `}
        `)
    }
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
    canopy:new T.IcosahedronGeometry(1,1),
    sprig:shape([0,0,0,-.55,.44,.17,0,1,.25,0,0,0,0,1,.25,.55,.44,.17]),
    bell:new T.CylinderGeometry(.13,1,1,10),
    float:new T.SphereGeometry(1,28,12),
    trunk:new T.CylinderGeometry(.76,1,1,7),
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
        part('canopy',cx+Math.cos(t)*w,yy,cz+Math.sin(t)*w,m,m*.92,m,blossom[f<.45?1:f<.84?2:3],t,t,.2,'base','crown')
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
      part('paver',x,.036,z,1.61,.39,1.63,turf[0],0,0,0,'moss')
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
      part('paver',x,0,z,1.57,.28,1.57,pick(tiles),0,0,0,'paving')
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
  // The berm is anchored into the old stone. Copper brackets follow exposed edges.
  for(let r=0;r<H;r++)for(let c=0;c<W;c++){
    const q=cell(c,r)
    if(!solid(q))continue
    const x=(c-(W-1)/2)*1.6,z=(r-(H-1)/2)*1.6
    if(q==='.'){
      for(let j=0;j<7;j++){
        const a=tau*j/7+random()*.2,X=x+.56*Math.cos(a),Z=z+.56*Math.sin(a)
        for(let l=0;l<6;l++){
          const color=turf[(j+l)%4]
          part('sprig',X,.072,Z,.17,range(.18,.42),.2,color,a+l*1.04,range(.33,1.26),.12,'leaf')
        }
      }
      for(let i=0;i<4;i++){
        const angle=i*1.76
        part('stone',x+.37*Math.cos(angle),.037,z+.34*Math.sin(angle),.43,.049,.4,pick(turf),angle,0,0,'moss')
      }
    }
    for(const [dx,dz] of [[0,1],[1,0],[-1,0],[0,-1]]){
      const other=cell(c+dx,r+dz)
      if(other==='.'&&q!=='.'){
        for(let i=0;i<5;i++){
          const f=range(-.63,.63),k=range(.52,.72)
          part('petal',x+k*dx+f*dz,.011,z+k*dz+f*dx,.067,.009,.038,pick(blossom),random()*tau,0,0,'cover')
        }
      }
      if(other!==' ')continue
      const at=(dist,y,w)=>v(x+dx*dist+dz*w,y,z+dz*dist+dx*w)
      if(q!=='.'){
        const angle=Math.atan2(dx,dz)
        part('beam',...at(.813,-.174,0),1.54,.07,.07,0x946432,angle,0,0,'trim')
        for(const y of [-.141,-.215])part('beam',...at(.834,y,0),1.54,.019,.04,brass,angle,0,0,'trim')
        for(const j of [-.61,.61]){
          part('beam',...at(.823,-.184,j),.105,.25,.082,verdigris,angle,0,0,'trim')
          part('petal',...at(.875,-.165,j),.049,.049,.039,0xffdb83,angle,0,0,'trim')
        }
      }
      for(let k=0;k<2;k++){
        let last=at(.64,-.065,range(-.32,.32))
        const size=range(1.7,3.54),dir=random()<.5?1:-1
        for(let j=1;j<=12;j++){
          const u=j/12,thick=.083*(1-u)+.01
          const end=at(.92+.17*Math.sin(u*4)+.065*Math.cos(u*14),-.13-size*u,dir*(Math.sin(u*6+k)*.24+.14*k))
          limb(last,end,thick,b===2?0x4d4a7c:0x76513b,'base')
          if(j<10){
            for(const sign of [-1,1]){
              const a=Math.atan2(dx,dz)+sign*range(.8,1.55)
              part('sprig',...end,.16+thick,.24+thick,.33,pick(turf),a,range(1.5,2.38),-.21,'leaf')
            }
          }
          if(j%3===0)rock(end.x-.09*dx,end.y,end.z-.09*dz,range(.12,.23),strata[2])
          last=end
        }
      }
    }
  }
  // Faceted outer florets with fine sprays of curved leaves around the crown.
  const crownItems=batches.get('canopy-base-crown')?.items||[]
  for(const [m] of crownItems){
    const p=v().setFromMatrixPosition(m),size=v().setFromMatrixScale(m)
    for(let i=0;i<6;i++){
      const angle=i*2.39+range(-.11,.11)
      const P=v(Math.cos(angle)*size.x*.82,range(.14,.57)*size.y,Math.sin(angle)*size.z*.82).add(p)
      part('sprig',...P,.166,.216,.13,blossom[i%2?3:2],pi/2-angle,range(.72,1.58),.24,'leaf','crown')
    }
  }
  // Air routes are aligned with the board's default right/up and depth axes.
  const far=(x,y,n)=>v(.896*x-.258*y-.361*n,.814*y-.581*n-.55,-.444*x-.521*y-.729*n)
  const haze=[0x3e756f,0x985e55,0x3b5280][b],hazeLight=[0x9dcca0,0xd6ac79,0x739ab9][b]
  const roof=[0x386f7b,0x7d4648,0x3d528f][b],wall=[0xebdfc1,0xeba978,0x9eb3ce][b]
  function outpost(a,d,n,s,num) {
    const [x,y,z]=far(a,d,n).toArray()
    const make=(shape,X,Y,Z,w,h,l,col,angle=0)=>part(shape,x+X*s,y+Y*s,z+Z*s,w*s,h*s,l*s,col,angle,0,0,'distant')
    for(let i=0;i<9;i++){
      const c=Math.cos(i*.7),f=Math.sin(i*.7),h=range(1.2,2.6)
      make('cliff',c*.77,-h*.5,f*.65,.54,h,.52,haze,random()*pi)
      make('shard',c*.67,-h+.09,f*.51,.39,range(.6,1.35),.44,haze,i)
      make('stone',c*.78,.02,f*.57,.62,.22,.52,hazeLight,i)
      if(i%2===0){
        make('trunk',c, .35, f*.84,.05,.68,.054,roof)
        make('stone',c,.74,f*.84,.25,.47,.29,haze,i)
      }
    }
    make('stone',0,-1.7,0,.91,1.93,.91,haze)
    make('cliff',0,.025,0,1,.21,1,hazeLight)
    // Terminal towers and wind vanes serve as narrative echoes of the playable post office.
    for(let i=0;i<num;i++){
      const X=i===0?0:i%2?.58:-.58,Z=i===0?-.2:.22, h=i===0?range(1.36,2.2):range(.52,1.11),w=i===0?.37:.25
      make('trunk',X,h*.5,Z,w,h,w,wall)
      make('trunk',X,h,Z,w*1.24,.13,w*1.24,roof)
      make('trunk',X,h+.17,Z,w*.87,.32,w*.87,0x305b65)
      make('bell',X,h+.58,Z,w*1.34,.57,w*1.34,roof)
      for(let j=0;j<5;j++){
        const a=j*1.256
        part('beam',x+s*(X+w*.84*Math.sin(a)),y+s*(h+.17),z+s*(Z+w*.84*Math.cos(a)),.088*s,.18*s,.068*s,0xffdc90,a,0,0,'sky')
      }
      make('trunk',X,h+1.01,Z,.022,.47,.022,roof)
      make('beam',X+.18,h+1.19,Z,.39,.14,.026,b===2?0xd4b1ef:0xd97850)
    }
  }
  for(const island of [[-8.85,-1.36,16,.91,3],[9.05,-2.14,22,.95,2],[-7.22,2.77,25,.59,1],[2.95,6.06,29,.5,2],[-3.4,6.15,32,.31,1],[12,2.68,25,.59,3]])outpost(...island)
  // Remote mail tender, with rigid copper hoops, striped fabric and suspended cabin.
  const ship=far(8.42,3.42,12.5),yaw=.46
  const hull=(id,X,Y,Z,w,h,d,col,rz=0)=>part(id,ship.x+X*.896+Z*.444,ship.y+Y,ship.z-X*.444+Z*.896,w,h,d,col,yaw,0,rz,'distant','mailship')
  hull('float',0,0,0,1.14,.49,.5,wall)
  for(const k of [-.91,-.6,0,.6,.91]){
    const radius=Math.sqrt(1-(k/1.14)**2)
    hull('trunk',k,0,0,radius*.61,.085,radius*.57,roof,pi/2)
  }
  hull('float',-.93,0,0,.27,.325,.335,roof)
  hull('beam',1.06,0,0,.39,.63,.055,roof,.36)
  hull('beam',1.02,0,0,.42,.055,.59,roof)
  for(const side of [-1,1]){
    hull('beam',.34*side,-.45,.24,.033,.411,.04,haze,.28*side)
    hull('beam',.31*side,-.45,-.21,.032,.37,.036,haze,.28*side)
  }
  hull('paver',0,-.55,0,.87,.27,.46,roof)
  hull('paver',0,-.56,0,.77,.13,.47,0xffbc5b)
  for(const i of [-1,0,1])hull('beam',i*.187,-.632,.247,.043,.19,.038,roof)
  for(let i=0;i<6;i++){
    const p=far(-7+i*.48,4.2+Math.sin(i*.68)*.78,9)
    for(const side of [-1,1])part('wing',...p,.235,.275,.225,0x476377,side===1?.4:pi+.4,0,0,'glint',side===1?'wingL':'wingR')
  }
  for(const [name,{id,mat,motion,items}] of batches){
    const mesh=new T.InstancedMesh(geo[id],style[mat],items.length)
    mesh.name='garden-'+name
    mesh.castShadow=mat==='base'||mat==='paving'||mat==='moss'
    mesh.receiveShadow=['base','cover','trim','paving','moss','leaf'].includes(mat)
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.computeBoundingSphere()
    scene.add(mesh)
    if(motion)animated.push([mesh,motion])
  }
  return function tick(t){
    wind.value=t
    for(const [mesh,motion] of animated){
      if(motion==='crown')mesh.position.x=.03*Math.sin(t*1.48)+.018*Math.cos(t*2.7)
      if(motion==='grass')mesh.position.x=.016*Math.cos(t*2.7)
      if(motion==='mailship')mesh.position.set(1.05*Math.sin(t*.134),.18*Math.cos(t*.56),-.52*Math.sin(t*.134))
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
