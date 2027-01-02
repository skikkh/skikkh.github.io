import {mirageFar,mirageNear} from './ext-w-mirage-far.js'
import {guideBoard,mirageMap,mirageSize} from './ext-w-guide-maps.js'
import {buildVenueNormals} from './normal-fast.js'
import {readModel} from './resources.js'
// ウォータープラザ側トイレ7。構成は竣工時の配置図、幅は建物形状と点群から。
// 切り取る三角形番号を保持し、隣棟・null²と共有のファイルも同じ順で読めるようにする。
import * as T from './lib/three.module.min.js'
import {wallKit} from './joinery.js'
import {channel} from './fixtures.js'
import {batch} from './scenery.js'
import {air,vert,varying} from './light.js'
const V=(...v)=>new T.Vector3(...v),pi=Math.PI
const ash=0xd2d2cc,steel=0x979a9c,rim=0x75797b,black=0x181d22,graphite=0x3c4145
// 手の届く距離にある図記号を線材と円弧に分解する。平面の看板写真は使用しない。
function lines(kit,x0,y0,z0,scale=1,color=black){
  const {pipe,box}=kit
  const pt=(x,y)=>V(x0+x*scale,y0+y*scale,z0)
  const dot=(x,y,r,c=color)=>pipe(...pt(x,y).toArray(),r*2*scale,.0012,r*2*scale,c,0,pi/2)
  function line(p,q,w,c=color){
    const [u,v]=p,[x,y]=q
    box(...pt((u+x)*.5,(v+y)*.5).toArray(),Math.hypot(x-u,y-v)*scale+.00014,w*scale,.0012,c,0,0,Math.atan2(y-v,x-u))
  }
  function curve(w,a,c=color){for(let i=1;i<a.length;i++)line(a[i-1],a[i],w,c)}
  return {dot,line,curve}
}
function pictogram(kit,k,u,h,z,m=1,c=black){
  const {dot,line,curve}=lines(kit,u,h,z,m*.001,c)
  if(k===0){
    dot(-17,45,10)
    const arc=[]
    for(let i=0;i<=21;i++){
      const a=(.83+i*1.06/21)*pi
      arc.push([-9+33*Math.cos(a),-17+33*Math.sin(a)])
    }
    curve(7,arc);curve(8,[[-17,35],[-13,2],[20,2],[36,-32],[49,-28]])
    line([-15,17],[6,17],7)
  }else if(k===1){
    for(const j of [-1,1]){
      dot(j*27,40,8);line([j*27,27],[j*27,j>0?0:-44],13)
      curve(6,[[j*26,27],[j*16,16],[j*6,14]])
    }
    line([0,17],[0,-7],16);dot(0,23,7)
    curve(13,[[29,3],[11,3],[8,-36]])
    curve(7,[[47,2],[42,-18],[22,-18],[20,-38]])
  }else if(k===2){
    dot(1,37,9);line([0,25],[0,-5],24)
    for(const j of [-1,1]){
      line([j*6,-17],[j*6,-48],8)
      curve(8,[[j*9,23],[j*20,9],[j*15,3]])
    }
    dot(-34,-1,8);curve(10,[[-21,-3],[-5,2],[13,-2],[24,7],[35,-4]])
    line([-48,-14],[48,-14],7)
  }else if(k===3){
    dot(0,37,11)
    line([0,13],[0,-42],52);line([0,19],[0,11],39)
    dot(7,-23,9,ash)
    for(let i=0;i<4;i++)line([7,-23],[7+Math.cos(i*pi*.5)*8,-23+Math.sin(i*pi*.5)*8],5,ash)
  }else{
    for(const s of [-1,1]){
      dot(s*21,39,9);line([s*21,25],[s*21,-7],19)
      for(const j of [-1,1])line([s*21+j*5,-5],[s*21+j*5,-40],7)
      if(s>0)for(let j=0;j<4;j++)line([9-j*2,10-6*j],[33+j*2,10-6*j],7)
    }
  }
}
function plan(kit,group,light){
  const x=.523,h=1.529,z=.031,r=.283
  kit.panel(x,h,z,.568,.568,.031,0xc4c4bd)
  kit.panel(x,h,z+.002,.558,.558,.002,0xe7e7df)
  // 字、間取り、図記号は、案内図の昼の写真から読んで描く。
  const o=z+.0062
  group.add(guideBoard(light,[[x-r,h-r,o],[x+r,h-r,o],[x+r,h+r,o],[x-r,h+r,o]],mirageSize,mirageMap,'トイレ7の案内図'))
  for(let sx of [-1,1])for(let sy of [-1,1])kit.bolt(x+sx*.269,h+sy*.268,z+.002,.0052,.003,.0052,steel,0,pi/2)
}
function openings(container,light,letters,row){
  const [key,x,z,nx,nz,w,top]=row
  const first=key===0,access=first||key===6,hardware=key===89
  const kit=wallKit(container,light,[x,0,z],[nx,nz],access?'バリアフリートイレ'+(first?1:2):'オールジェンダートイレ',14)
  const {group,box,panel,pipe,bolt}=kit
  const type=channel(group,letters,light),ink=light.material(5,null,[.109,.12,.131])
  const rubber=0x4d5154,white=0xd7d7d4
  const breaks=first?[0,.465,1.419,1.447,2.483,w]:key===6?[0,.204,1.24,1.938,w]:hardware?[0,.221,.920,2.028,2.727,w]:[0,1.088,1.787,2.808,3.707,w]
  const lintel=first?2.18:key===6?2.15:hardware?2.084:2.18
  function cladding(a,b,lo,hi,d=.003,c=ash){
    if(b-a<.004||hi-lo<.005)return
    panel((a+b)/2,(lo+hi)/2,d,b-a,hi-lo,.067,c)
  }
  if(access){
    for(const u of (first?[.46,1.421]:[.184,1.326]))panel(u,top*.5,.00355,.00184,top,.00055,0xb9baba)
    panel(first?.72:1.614,1.984,.00361,first?1.44:.672,.00189,.00061,0xb4b6b6)
  }
  // 下張りも開口部ごとに分け、細い目地越しに外が透けないようにする。
  let door=0
  for(let i=1;i<breaks.length;i++){
    const a=breaks[i-1],b=breaks[i],dx=b-a,u=(a+b)/2
    const open=first?i===4:key===6?i===2:i===2||i===4
    const h=key===105&&i===4?2.373:lintel
    const fringe=0xbfc1c0
    if(!open){
      panel(u,top*.5,-.064,dx,top,.018,0xb0b3b1)
      if(access){
        cladding(a,b,0,1.984)
        cladding(a,b,1.984,top)
      }else cladding(a,b,0,top)
      panel(u,.012,.009,dx,.023,.006,0xb5b5b0)
      continue
    }
    door++
    cladding(a,b,h,top)
    panel(u,(top+h)*.5,-.064,dx,top-h,.018,0xb0b3b1)
    const pass=key===105&&door===2
    const gauge=pass?-.68:hardware?-.039:-.136
    const e=.017
    // 扉の四周をくり抜いてから見込み、レール、見切材、戸当たりを取り付ける。
    box(u,h+.007,(gauge-.03)/2,dx,.061,.045-gauge,rim)
    box(u,h-.005,-.047,dx,.024,.096,fringe)
    for(let s of [-1,1]){
      const xx=u+s*(dx-e)*.5
      panel(xx,(h-.025)*.5,.009,e,h-.025,.017-gauge,fringe)
      panel(xx-s*.009,h*.5,gauge+.012,.008,h-.003,.027,rubber)
      panel(xx,h*.5,.013,.013,h,.004,0xe4e0d6)
    }
    panel(u,h-.026,gauge+.009,dx-.033,.042,.04,rubber)
    box(u,.007,gauge*.5,dx-.031,.014,.086-gauge,rim)
    // 中庭側の通路を開放し、枠と敷居だけを残す。
    if(pass)continue
    panel(u,(h-.021)/2,gauge,dx-.04,h-.067,.038,0xc7c7c5)
    const handle=b-(hardware?.089:.065)
    if(hardware){
      for(let j of [.153,.331,1.694,1.879])pipe(a+.018,j,.014,.019,.109,.019,rubber)
      pipe(handle,1.003,.002,.043,.078,.043,rubber,0,pi/2)
      pipe(handle-.111,1.003,.046,.02,.237,.02,graphite,0,0,pi*.5)
      if(door===1){
        pictogram(kit,4,u,1.623,gauge+.002,1.37,black)
        for(const [t,y]of [['オールジェンダー',1.508],['ALL GENDER',1.456]])type(t,V(u,y,gauge+.001),V(0,0,1),.296,.034,.001,ink)
      }
    }else{
      const post=access?.625:.16
      for(const y of [1.006-post*.408,1.006+post*.408]){
        pipe(handle,y,gauge+.003,.052,.006,.052,graphite,0,pi*.5)
        pipe(handle,y,gauge+.041,.023,.074,.023,rim,0,pi*.5)
      }
      if(access){
        pipe(handle,1.006,gauge+.08,.037,post,.037,0x464441)
        for(let s of [-1,1])pipe(handle,1.006+s*post/2,gauge+.08,.038,.011,.038,steel)
      }else pipe(handle-.075,1.006,gauge+.079,.027,.162,.027,steel,0,0,pi*.5)
      // 水切り付きの片持ち庇。低い位置からも支持金物が見える。
      const span=dx+(access?.158:.216)
      box(u,h+.012,.3,span,.018,.6,0xbebdb8,0,.0034)
      for(let f of [-1,1])box(u+f*(span-.009)*.5,h+.02,.304,.009,.036,.597,fringe)
      box(u,h+.012,.598,span,.031,.006,steel)
      for(let j=0;j<4;j++){
        const b=u+(.1+j*.8/3-.5)*span
        box(b,h+.033,.081,.018,.026,.159,rim)
        box(b,h+.069,.019,.018,.087,.027,steel)
        box(b,h+.066,.075,.014,.011,.127,fringe,0,.592)
      }
    }
    pipe(handle,.572,gauge+.004,.031,.011,.031,rim,0,pi*.5)
    panel(handle,.572,gauge+.011,.004,.021,.003,black)
  }
  for(const edge of [.009,w-.009])panel(edge,top*.5,.012,.015,top,.02,steel)
  panel(w/2,top,.015,w,.019,.055,0xbdbdbb)
  const xLight=first?.308:key===6?1.607:hardware?1.40:.504
  pipe(xLight,2.355,.008,.137,.016,.137,graphite,0,pi*.5)
  pipe(xLight,2.355,.046,.159,.062,.159,rim,0,pi*.5)
  pipe(xLight,2.355,.08,.147,.007,.147,0x83868a,0,pi*.5)
  for(let s of [-1,1])bolt(xLight+s*.061,2.355,.084,.006,.003,.006,rim,0,pi*.5)
  if(access){
    const u=first?1.218:1.429
    panel(u,2.107,.018,.121,.129,.016,steel)
    panel(u,2.107,.021,.108,.115,.003,0xbcb3a3)
    panel(u-.024,2.115,.022,.019,.082,.002,0x6b6e6f)
    for(let j=0;j<4;j++)pictogram(kit,j,u,1.916-j*.163,.005,j===2?1.24:1.18)
    const num=first?1:2
    type('バリアフリー'+num,V(u,1.297,.004),V(0,0,1),.273,.039,.0013,ink)
    type('ACCESSIBLE'+num,V(u,1.249,.004),V(0,0,1),.272,.035,.0013,ink)
    if(first)plan(kit,group,light)
    if(first)for(const a of [.42,1.965])for(let j=0;j<9;j++)for(let k=0;k<4;k++){
      pipe(a+(j-4)*.069,.0041,.083+k*.07,.023,.006,.023,0xb1b2a9)
      pipe(a+(j-4)*.069,.0077,.083+k*.07,.016,.002,.016,0xdddcca)
    }
  }
  const start=first?.157:.088,end=first?w-.15:w-.088
  const mount=q=>V(q,2.283,.422).applyMatrix4(group.matrixWorld).toArray()
  kit.finish()
  light.rig.line(mount(start),mount(end),[1.66,1.59,1.359],4.116,.63,.67)
}

// 積層樹脂のパネルは、曲げた薄板の表裏・頂部を作り、積層線は投影面積で減衰。
function cladding(root,light,arr,far){
  const metal=light.material(10,null,[1,1,1])
  const bolt=batch(root,metal,new T.CylinderGeometry(.5,.5,1,10))
  const bar=batch(root,metal)
  const vertices=[],idx=[],uv=[]
  const sheet=new T.ShaderMaterial({
    side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+`
      uniform float captureFloor;
      void main(){
        if(P.y<captureFloor)discard;
        vec3 n=normalize(toolNormal);
        vec3 eye=normalize(cameraPosition-P);
        float facing=abs(dot(n,eye));
        float rim=pow(1.-facing,3.7);
        vec3 ray=reflect(-eye,n);
        vec3 sky=mix(vec3(.74,.755,.79),vec3(.40,.455,.545),smoothstep(-.08,.75,ray.y));
        float roof=1.-smoothstep(.005,.016,min(abs(P.y-2.21),abs(P.y-1.225)));
        float rib=.921+.079*sin(29.*U.x);
        float vis=smoothstep(.0,.64,P.y);
        float grain=1.-smoothstep(.022,.215,fwidth(U.x));
        float layer=sin(P.y*1704.+.34*sin(U.x*16.))*(1.-smoothstep(.0007,.0036,fwidth(P.y)));
        float mirror=smoothstep(.046,.19,ray.y);
        vec3 env=mix(vec3(.30,.305,.308),sky,mirror);
        vec3 scatter=mix(vec3(.43,.445,.455),vec3(.655,.675,.685),vis);
        // 内側の横の梁が板ごしに揺れて透ける。1.45〜1.62mの明るい帯と、その下のくもり。
        float seenY=P.y+.05*sin(U.x*13.8+1.7*sin(U.x*2.3));
        float beam=smoothstep(1.42,1.455,seenY)*(1.-smoothstep(1.60,1.635,seenY));
        scatter*=mix(.90,1.05,smoothstep(1.40,1.46,seenY))*(1.+.13*beam);
        scatter*=.724+.269*abs(dot(sun,n))+.152*vis;
        vec3 day=mix(scatter,env,.235+.62*rim)*(.927-.19*roof)*rib;
        // 積層の横すじで、太陽の映り込みが縦に長く伸びる。向きの水平の成分だけで、波の稜線に細い白い筋を出す。
        vec2 half2=normalize(normalize(eye.xz)+normalize(sun.xz)+vec2(1e-4)),n2=normalize(n.xz+vec2(1e-5));
        float turn=1.-abs(dot(n2,half2)),fine=max(fwidth(turn),1e-5);
        float streak=(1.-smoothstep(.0012,.0012+max(.0030,fine*1.4),turn))*min(1.,.012/fine)+.16*exp(-turn*42.);
        day+=vec3(1.,.985,.96)*streak*(.62+.38*sin(P.y*3.1+U.x*2.7))*1.05;
        // 空の明るさも稜線と谷に細い筋で映る。太陽の筋より弱い。
        float glint=1.-abs(dot(n2,normalize(eye.xz+vec2(1e-5)))),fine2=max(fwidth(glint),1e-5);
        day+=vec3(.95,.985,1.)*(.30*(1.-smoothstep(.0010,.0010+max(.0024,fine2*1.4),glint))*min(1.,.012/fine2)+.05*exp(-glint*30.))*(.55+.45*sin(P.y*2.3-U.x*3.9));
        float sill=smoothstep(0.,.66,P.y)*(.76+.24*vis);
        // 室内の側の面は、外の光を白くにじませる。太陽や空の筋は出ない（uvの縦が負の面）。
        float inside=step(U.y,-.5);
        vec3 glow=vec3(.70,.715,.725)*(.84+.16*abs(dot(n2,normalize(vec2(.6,.8)))))*mix(.94,1.04,vis)*(1.-.05*roof);
        day=mix(day,glow,inside);
        vec3 warm=vec3(.375,.348,.294)*sill*(.58+.412*facing)-.056*roof;
        warm+=vec3(.087,.135,.21)*rim+vec3(.425,.352,.275)*smoothstep(2.3,2.759,P.y);
        vec3 outColor=mix(day,warm,max(after,night));
        outColor+=(1.-inside)*(.02+.20*rim)*pow(.5+.5*cos(U.x*87.6),12.)*grain;
        outColor*=.85+.15*smoothstep(0.,.17,P.y)+.094*layer;
        gl_FragColor=vec4(haze(max(vec3(.003),outColor),P),1.);
      }`
    ,uniforms:light.uniforms
  })
  for(const [k,x,z,nx,nz,w,h]of arr){
    const a=Math.atan2(nx,nz)
    const pt=(u,y,v)=>V(x+u*nz+nx*v,y,z-u*nx+nz*v)
    const count=Math.max(1,Math.round(w/.456))
    const step=w/count,cycles=far?10:32
    for(let j=0;j<count;j++){
      function position(i,r,d){
        const t=i/cycles
        // 板ごとに、稜線が高さで寄ったり離れたりする（納入事例と動画の光の筋の形から）。板の両端では隣とそろえる。
        const free=Math.sin(pi*t),sway=free*(.075*Math.sin(r*5.1+j*2.4+k)+.035*Math.sin(r*11.3+j*4.1))
        const wave=2*pi*(t-.082+.037*Math.sin(r*pi*1.61+k+j*.34)+sway)
        const offset=-.069+.076*Math.cos(wave)+.034*Math.cos(wave*2+.52+1.1*free*Math.sin(r*4.3+j*1.7))+.018*Math.cos(r*pi*.87+j)
        const f=Math.min(1,Math.min(j+t,count-j-t)*7)
        return pt((j+t)*step,.004+r*(h-.004),offset*f-.039*(1-f)+d)
      }
      const start=vertices.length/3,stride=cycles+1,levels=far?7:14
      for(let side=0;side<(far?1:2);side++){
        for(let l=0;l<=levels;l++)for(let i=0;i<=cycles;i++){
          const v=position(i,l/levels,side?-.014:0)
          const b=vertices.length/3
          vertices.push(...v.toArray())
          uv.push((i/cycles+j)*step,l/levels-side*2)
          if(i&&l){
            const a=b-1,c=b-stride,d=c-1
            if(side)idx.push(d,c,b,d,b,a)
            else idx.push(d,b,c,d,a,b)
          }
        }
      }
      const gap=stride*(levels+1)
      function seal(a,b){if(!far)idx.push(a,b,b+gap,a,b+gap,a+gap)}
      for(let i=0;i<cycles;i++){
        seal(start+i,start+i+1);seal(start+levels*stride+i+1,start+levels*stride+i)
      }
      for(let l=0;l<levels;l++){
        const b=start+l*stride
        seal(b+stride,b);seal(b+cycles,b+cycles+stride)
      }
      if(!far)for(let y of [.174,1.225,h-.154]){
        const u=position(1,y/h,.004)
        bolt(...u.toArray(),.017,.024,.017,rim,a,pi*.5)
      }
    }
    for(let y of [.27,1.226,h-.192])bar(...pt(w*.5,y,-.211).toArray(),w,.022,.025,steel,a)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  buildVenueNormals(geo)
  const wall=new T.Mesh(geo,sheet)
  wall.name='トイレ7　湾曲樹脂壁'
  root.add(wall)
  if(!far)bolt.add()
  bar.add()
}
export async function terrace(scene,light,letters,byGroup){
  const info=await readModel('model/terrace.json')
  for(const row of info){
    const group=new T.Group()
    group.visible=false;scene.add(group)
    for(const item of row.openings)openings(group,light,letters,item)
    cladding(group,light,row.resin)
    row.group=group
    // 離れて見る時も、同じ波形の板を少ない分割で出す。
    const far=row.far=new T.Group();far.name='トイレ7の離れて見る形';scene.add(far)
    mirageFar(row.key,byGroup[row.key].lo,light,far,row.openings)
    cladding(far,light,row.resin,true)
  }
  return {
    split(key,meshes){
      const slot=info.find(s=>s.key===key)
      if(!slot)return
      const mesh=meshes.find(m=>m.userData.label===slot.label)
      if(!mesh)throw Error('水辺の壁面を特定できません')
      const idx=mesh.geometry.index
      for(const id of slot.removed){
        const i=id*3
        if(i+2>=idx.count)throw Error('壁面番号の不一致')
        idx.array[i+2]=idx.array[i+1]=idx.array[i]
      }
      idx.needsUpdate=true
      if(mirageNear(key,mesh,light,slot.near?null:slot.group))slot.near=true
    },
    update(groups){
      for(const row of info)row.far.visible=!(row.group.visible=!!groups.find(g=>g.key===row.key)?.hi)
    }
  }
}
