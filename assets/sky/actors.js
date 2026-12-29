// Moving joints stay separate. Rigid enamel, bronze and light pieces are batched
// by finish within each joint, including the raised lettering and rivets.
const TAU=Math.PI*2
const brass=0xf5b858, ivory=0xffefc6, brassHi=0xffdf8b, patina=0x247676,
      iron=0x22343a, shade=0x553535, scarlet=0xe83025, amber=0xff7910
function forge(T){
  const finishes=[
    new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.09}),
    new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.47}),
    new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
    new T.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0})
  ]
  function part(parent,name,x=0,y=0,z=0){
    const g=new T.Group()
    g.position.set(x,y,z);g.name=name;parent?.add(g)
    return g
  }
  function put(g,geo,color,x,y,z,f=0){
    const m=new T.Mesh(geo,finishes[f])
    m.position.set(x,y,z);m.userData.pigment=color;g.add(m)
    return m
  }
  function seal(g){
    const bins=new Map()
    for(const node of [...g.children]){
      if(!node.isMesh || node.userData.pigment===undefined)continue
      node.updateMatrix()
      const m=node.material
      if(!bins.has(m))bins.set(m,{p:[],n:[],c:[],i:[]})
      const {p,n,c,i}=bins.get(m), base=p.length/3, geo=node.geometry
      geo.applyMatrix4(node.matrix)
      const col=new T.Color(node.userData.pigment)
      const {position,normal}=geo.attributes
      for(const value of position.array)p.push(value)
      for(const value of normal.array)n.push(value)
      for(let j=0;j<position.count;j++)c.push(col.r,col.g,col.b)
      if(geo.index)for(const value of geo.index.array)i.push(base+value)
      else for(let j=0;j<position.count;j++)i.push(base+j)
      g.remove(node);geo.dispose()
    }
    for(const [m,{p,n,c,i}] of bins){
      const geo=new T.BufferGeometry()
      for(const [k,v] of [['position',p],['normal',n],['color',c]])geo.setAttribute(k,new T.Float32BufferAttribute(v,3))
      geo.setIndex(i)
      const surface=new T.Mesh(geo,m)
      surface.name=g.name+['.enamel','.metal','.light','.cloth'][finishes.indexOf(m)]
      surface.receiveShadow=surface.castShadow=m!==finishes[2];g.add(surface)
    }
    return g
  }
  function bead(g,col,x,y,z,w,h=w,d=w,f=0){
    const m=put(g,new T.SphereGeometry(1,16,10),col,x,y,z,f)
    m.scale.set(w,h,d);return m
  }
  function drum(g,col,x,y,z,top,bottom,h,f=1,sides=20){
    return put(g,new T.CylinderGeometry(top,bottom,h,sides),col,x,y,z,f)
  }
  function rail(g,col,a,b,r,f=1){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5)
    const m=drum(g,col,mid.x,mid.y,mid.z,r,r,start.distanceTo(end),f,8)
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
    return m
  }
  function plate(g,col,x,y,z,w,h,d,r=.02,f=0){
    const a=w/2,b=h/2,s=new T.Shape()
    s.moveTo(a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r)
    s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
    s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b)
    const v=Math.min(d*.22,r*.38)
    const geo=new T.ExtrudeGeometry(s,{depth:d-2*v,bevelSegments:2,bevelThickness:v,bevelSize:v,curveSegments:4})
    geo.translate(0,0,v-d/2)
    return put(g,geo,col,x,y,z,f)
  }
  function turn(g,col,pts,f=0){
    return put(g,new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),32),col,0,0,0,f)
  }
  return {part,bead,rail,drum,plate,seal,turn}
}

export function courier(T){
  const {part,bead,rail,drum,plate,seal}=forge(T)
  const root=part(null,'Courier'),body=part(root,'Windup chest',0,.41)
  const head=part(body,'Flying post cap',0,.665),boots=[],knees=[],arms=[],eyes=[]
  // Lacquered helmet with a broad lip, navy smoked visor and aviator ear caps.
  bead(head,amber,0,.013,0,.396,.345,.359)
  plate(head,ivory,0,-.021,.16,.68,.424,.255,.19)
  plate(head,iron,0,-.017,.223,.62,.365,.202,.16,1)
  plate(head,0x0b2632,0,-.014,.27,.578,.307,.14,.136)
  const brim=drum(head,0x9b411b,0,.164,.118,.417,.412,.041,0,32)
  brim.scale.z=.91
  drum(head,brassHi,0,.185,.115,.412,.414,.021,1,32).scale.z=.91
  bead(head,amber,0,.183,0,.372,.184,.333)
  drum(head,brass,0,.36,0,.063,.078,.032)
  // Winged postal badge.
  for(const s of [-1,1]){
    for(let i=0;i<2;i++)rail(head,ivory,[0,.236+i*.04,.332],[s*(.123+.027*i),.262+i*.04,.29],.015)
    bead(head,iron,s*.367,-.013,-.012,.079,.159,.155)
    bead(head,brass,s*.394,-.013,-.012,.067,.137,.134,1)
    bead(head,patina,s*.451,-.013,-.012,.021,.081,.081)
    bead(head,brassHi,s*.47,-.013,-.012,.013,.028,.028,1)
    const eye=part(head,'Optical lens',s*.122,.005,.345)
    bead(eye,0x77fffa,0,0,0,.039,.079,.015,2)
    eyes.push(seal(eye))
  }
  bead(head,brass,0,.267,.335,.059,.059,.021,1)
  rail(head,iron,[-.295,.146,-.015],[-.36,.429,-.1],.017)
  bead(head,0xff4630,-.36,.429,-.1,.051,.051,.051,2)
  seal(head)
  drum(body,iron,0,.02,0,.169,.16,.137)
  drum(body,amber,0,.189,0,.229,.182,.276,0)
  drum(body,brass,0,.086,0,.207,.196,.034)
  plate(body,ivory,0,.19,.199,.208,.142,.037,.036)
  bead(body,patina,0,.192,.22,.047,.047,.017,1)
  // Satchel with rolled flap, leather straps and a protruding cream letter.
  plate(body,0x733e29,0,.162,-.238,.413,.357,.182,.052)
  plate(body,ivory,.017,.336,-.238,.301,.104,.035,.01).rotation.z=.15
  plate(body,0xc96a32,0,.235,-.328,.414,.168,.049,.043)
  for(const s of [-1,1]){
    plate(body,0x683524,s*.127,.163,-.36,.044,.314,.02,.012)
    plate(body,brass,s*.127,.148,-.378,.061,.064,.017,.013,1)
    const arm=part(body,'Glove',s*.258,.255,0)
    bead(arm,brass,0,0,0,.081,.085,.081,1)
    rail(arm,iron,[0,-.026,0],[s*.049,-.229,.028],.049)
    drum(arm,amber,s*.026,-.143,.016,.072,.077,.113,0)
    drum(arm,brassHi,s*.028,-.197,.02,.08,.08,.028)
    bead(arm,iron,s*.029,-.266,.051,.082,.084,.093)
    bead(arm,iron,s*.018,-.255,.122,.042)
    arms.push(seal(arm))
    const thigh=part(root,'Hip joint',s*.109,.405)
    drum(thigh,patina,0,-.078,0,.074,.065,.158)
    const shin=part(thigh,'Knee piston',0,-.144,0)
    bead(shin,brass,0,0,0,.077,.072,.073,1)
    drum(shin,iron,0,-.083,0,.061,.075,.13)
    plate(shin,0x344047,0,-.166,.041,.178,.139,.269,.046)
    plate(shin,0x1a292f,0,-.226,.042,.184,.049,.277,.02)
    plate(shin,amber,0,-.169,.145,.165,.083,.086,.036)
    boots.push(seal(thigh));knees.push(seal(shin))
  }
  drum(body,scarlet,0,.34,0,.251,.254,.118,3)
  bead(body,0xff4230,.156,.329,.15,.113,.083,.088)
  const tail=part(body,'Silk scarf',.123,.337,-.173)
  plate(tail,scarlet,0,.004,-.163,.169,.053,.359,.025,3)
  const tip=part(tail,'Hem',0,0,-.328)
  plate(tip,0xf33320,0,0,-.137,.163,.046,.289,.019,3)
  plate(tip,0xffb33e,0,0,-.209,.162,.048,.03,.014,3)
  seal(tip);seal(tail);seal(body)
  // Keep the stance foot on the ground through pitch and toe-off.
  // Search only sole vertices in shin-local space, never world-space scene bounds.
  const sole=[]
  for(const node of knees[0].children){
    const a=node.geometry.attributes.position
    for(let i=0;i<a.count;i++)if(a.getY(i)<-.19)sole.push([a.getY(i),a.getZ(i)])
  }
  root.userData.animate=(t,p,m)=>{
    const gait=Math.sin(p)*m,bob=.046*m*Math.sin(p)**2
    body.position.y=.41+bob+.009*Math.sin(t*3)
    body.rotation.set(.095*m, .118*gait, -.049*gait)
    head.rotation.set(-.21+.047*Math.sin(t*2.7)-.119*m,-.075*gait+.116*Math.sin(t*1.6)*(1-m),-.041*Math.cos(t*2.8))
    const blink=t%3.59
    for(let i=0;i<2;i++){
      const s=i*2-1, swing=s*gait, lift=m*Math.max(0,Math.cos(p)*s)
      eyes[i].scale.y=1-.93*Math.exp(-((blink-1.6)**2)/.0025)
      arms[i].rotation.set(.62*swing-.11,0,s*(.092+.127*lift))
      boots[i].rotation.x=-.54*swing-.32*lift
      knees[i].rotation.x=.64*lift
      const pitch=boots[i].rotation.x+knees[i].rotation.x
      const co=Math.cos(pitch),si=Math.sin(pitch)
      let low=0
      for(const [y,z] of sole)low=Math.min(low,co*y-si*z)
      boots[i].position.y=.144*Math.cos(boots[i].rotation.x)-low+.068*lift+.002
    }
    tail.rotation.set(.264+.195*m+.227*Math.sin(t*5),-.29+.19*Math.sin(t*3.1),-.12)
    tip.rotation.set(.316*Math.sin(t*5-1.2),.218*Math.sin(t*4.3),0)
  }
  root.userData.animate(0,0,0)
  return root
}

export function letter(T){
  const {part,bead,plate,rail,seal}=forge(T)
  const g=part(null,'Sun letter')
  plate(g,0xffac20,0,0,0,.812,.522,.109,.045)
  for(const s of [-1,1]){
    plate(g,0xfff3c3,0,0,.065*s,.749,.454,.022,.03,2)
    for(const x of [-1,1]){
      rail(g,0xdb8126,[x*.352,.206,s*.082],[0,-.061,s*.082],.019,0)
      rail(g,0xffbd53,[x*.352,-.218,s*.082],[x*.088,.003,s*.082],.01,0)
    }
    bead(g,scarlet,0,-.058,s*.087,.087,.085,.033)
    bead(g,0xff8030,0,-.058,s*.117,.049,.048,.009)
  }
  return seal(g)
}

export function beacon(T){
  const {part,turn,rail,bead,drum,plate,seal}=forge(T)
  const root=part(null,'The last post')
  // Stone steps, tapering ceramic tower, weathered bronze gallery.
  turn(root,0xe8c99e,[[0,0],[.806,0],[.806,.104],[.756,.158],[.7,.158],[.7,.232],[.655,.271],[0,.271]])
  turn(root,patina,[[.631,.247],[.641,.31],[.598,.407],[.55,.427],[.49,1.386],[.65,1.588],[.65,1.63],[0,1.63]],1)
  turn(root,ivory,[[.58,.351],[.571,.456],[.493,1.31],[.496,1.391],[.46,1.414]])
  for(const [r,y] of [[.648,.317],[.572,.492],[.508,1.313],[.632,1.549],[.661,1.609],[.457,1.714],[.506,2.214]])
    drum(root,brass,0,y,0,r,r,.039)
  for(let i=0;i<8;i++){
    const angle=(i+.5)*TAU/8, x=Math.sin(angle),z=Math.cos(angle)
    rail(root,0xc17a43,[x*.566,.446,z*.566],[x*.493,1.39,z*.493],.022)
    rail(root,brass,[x*.511,1.309,z*.511],[x*.633,1.563,z*.633],.034)
    rail(root,iron,[x*.426,1.63,z*.426],[x*.426,2.22,z*.426],.032)
    rail(root,brass,[x*.426,1.677,z*.426],[x*.426,1.79,z*.426],.042)
    rail(root,brass,[x*.616,1.638,z*.616],[x*.616,1.857,z*.616],.014)
    bead(root,brassHi,x*.616,1.86,z*.616,.031,.031,.031,1)
  }
  const railTop=putRing(T,root,brass,.616,.019,1.856)
  railTop.material.metalness=.45
  // Wide projecting brass mailbox surround, dark opening and waxed letter.
  const box=part(root,'Mail slot',0,.929,.543)
  box.rotation.x=-.158
  plate(box,patina,0,0,0,.766,.858,.205,.168)
  plate(box,brass,0,0,.09,.713,.801,.088,.148,1)
  plate(box,iron,0,.241,.15,.57,.115,.039,.037)
  const mark=part(box,'Postal crest',0,-.104,.147)
  plate(mark,patina,0,0,.022,.49,.33,.045,.04)
  for(const x of [-1,1])rail(mark,brassHi,[x*.17,-.07,.062],[0,.087,.062],.029)
  seal(mark)
  seal(box)
  // Fluted gently curved tile roof, rolled eaves, brass ribs and finial.
  turn(root,0x842a20,[[0,2.184],[.678,2.184],[.713,2.219],[.657,2.287],[0,2.287]])
  const profile=[[.709,2.222],[.675,2.258],[.541,2.29],[.373,2.388],[.21,2.511],[.065,2.705],[0,2.722]]
  turn(root,scarlet,profile)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    const point=([r,y])=>[Math.sin(a)*r,y,Math.cos(a)*r]
    for(let n=1;n<profile.length;n++)rail(root,i%3===0?brass:0xff6b43,point(profile[n-1]),point(profile[n]),.012)
  }
  drum(root,brass,0,2.739,0,.043,.091,.156)
  bead(root,brassHi,0,2.836,0,.068,.073,.068,1)
  const vane=part(root,'Post pennant',0,2.877)
  drum(vane,iron,0,0,0,.013,.013,.235)
  plate(vane,0xff562e,.157,.046,0,.299,.122,.018,.009)
  plate(vane,ivory,.097,.046,0,.052,.118,.023,.009)
  seal(vane)
  const lamp=drum(root,ivory,0,1.95,0,.393,.393,.533,2)
  const glass=lamp.material.clone()
  glass.vertexColors=false
  lamp.material=glass
  delete lamp.userData.pigment
  lamp.name='Beacon glass';lamp.castShadow=false
  seal(root)
  const ring=putRing(T,root,0xffe779,.747,.027,.194)
  ring.material.dispose();ring.material=new T.MeshBasicMaterial({color:0xffec8c,toneMapped:false})
  root.userData.animate=(t,unlocked)=>{
    vane.rotation.y=.27+.286*Math.sin(1.7*t)
    glass.color.setHex(unlocked?0xffed86:0x68a6ab)
    if(unlocked)glass.color.multiplyScalar(1.07+.088*Math.sin(5*t))
    ring.visible=unlocked
    ring.position.y=.23+.155*(1+Math.sin(3*t))
    mark.rotation.z=unlocked ? .105*Math.sin(3*t):0
  }
  root.userData.animate(0,false)
  return root
}

function putRing(T,g,color,radius,thickness,y){
  const m=new T.Mesh(new T.TorusGeometry(radius,thickness,6,40),new T.MeshStandardMaterial({color}))
  m.rotation.x=Math.PI/2;m.position.y=y;g.add(m)
  return m
}
