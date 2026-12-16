// P83 夢洲の庭。TOTO実例2580、村田啓氏の竣工写真、06OC95993A。
// 植栽床の輪郭は既存の竣工平面。葉のひだ・枝と砂利の微細形は描画近似。
import * as T from './lib/three.module.min.js'

export function plantCourt(court,loop,light){
  const {group,block,update}=court
  const {x:X,z:Z}=group.position
  const p=[],col=[],uv=[],ix=[]
  const V=(x,y,z)=>new T.Vector3(x,y,z)
  const tau=Math.PI*2,up=V(0,1,0)
  let seed=5808
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function put(v,c,k,m=1){
    const i=p.length/3
    p.push(Math.round((v.x-X)*3276.7),Math.round(v.y*3276.7),Math.round((v.z-Z)*3276.7))
    col.push(Math.min(255,(c>>16)*m),Math.min(255,(c>>8&255)*m),Math.min(255,(c&255)*m))
    uv.push(k,0)
    return i
  }
  const tri=(a,b,c)=>ix.push(a,b,c)
  function quad(a,b,c,d){tri(a,b,c);tri(c,b,d)}
  function skin(path,radii,c,sides=6,kind=2,bark=false){
    let prev=null,guide
    for(let j=0;j<path.length;j++){
      const t=path[j]
      const axis=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)]).normalize()
      if(!guide)guide=Math.abs(axis.y)>.88?V(1,0,0):up
      const u=V().crossVectors(axis,guide).normalize()
      guide=V().crossVectors(u,axis)
      const row=[]
      for(let i=0;i<sides;i++){
        const angle=i*tau/sides,d=radii[j]*(bark?.9+random()*.22:1)
        const y=t.clone().addScaledVector(guide,Math.cos(angle)*d).addScaledVector(u,Math.sin(angle)*d)
        row.push(put(y,c,kind,(bark?.69+random()*.48:.84+random()*.22)*(j===0&&path.length>3?.77:1)))
      }
      if(prev)for(let i=0;i<sides;i++){
        const n=(i+1)%sides
        quad(prev[i],prev[n],row[i],row[n])
      }
      prev=row
    }
  }
  const ground=.601,cx=153.024,cz=179.778,r=.779
  const pond=Array.from({length:48},(_,i)=>[cx+r*Math.cos(i*tau/48),cz+r*Math.sin(i*tau/48)])
  const face=q=>q.map(([x,z])=>new T.Vector2(x,z))
  const top=[...loop,...pond],high=[],low=[]
  for(const [x,z] of top){
    high.push(put(V(x,ground,z),0xa2988b,4))
    low.push(put(V(x,.547,z),0x837b72,4))
  }
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(face(loop),[face(pond)]))tri(high[a],high[b],high[c])
  const center=put(V(cx,.58,cz),0x475045,5)
  const rim=pond.map(([x,z])=>put(V(x,.58,z),0x475045,5))
  for(const ring of [loop,pond])for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length,k=ring===pond?loop.length:0
    quad(high[i+k],high[j+k],low[i+k],low[j+k])
    if(k)tri(center,rim[i],rim[j])
  }

  // 掌状葉を持つ木。幹の各断面と葉柄の付け根はそれぞれ測点の高さ層から取る。
  const base=V(152.71,0,182.79)
  const rel=([u,y,v])=>V(base.x+u/100,y/100,base.z+v/100)
  const core=[[0,56,0],[-1,68,1],[-1,93,-1],[-1,142,-2],[2,175,-3],[4,208,-2],[5,237,-1],[4,263,-3],[3,295,1],[8,317,6],[13,341,13],[13,360,14]].map(rel)
  const radius=[.118,.104,.096,.088,.092,.086,.092,.093,.099,.11,.087,.035]
  skin(core,radius,0x513827,13,2,true)
  // 見える葉痕と切れ残る葉柄。起点は幹の内側。
  for(let i=0;i<135;i++){
    const y=.71+i*.0203
    const j=core.findIndex(v=>v.y>y)
    const t=(y-core[j-1].y)/(core[j].y-core[j-1].y)
    const origin=core[j-1].clone().lerp(core[j],t)
    const a=i*2.4+random()*.2
    const out=V(Math.cos(a),0,Math.sin(a)),left=V(-out.z,0,out.x)
    const d=radius[j-1]*(1-t)+radius[j]*t
    const tip=origin.clone().addScaledVector(out,d+.009+random()*.035)
    tip.y+=.015+random()*.115
    const c=i<25?0x70513a:i%3===1?0x4c3123:0x37251c
    const root=origin.clone().addScaledVector(out,d*.52)
    const a0=put(root.clone().addScaledVector(left,.054),c,2)
    const a1=put(root.clone().addScaledVector(left,-.054),c,2)
    const mid=put(origin.clone().addScaledVector(out,d*1.14),c,2,.85)
    const end=put(tip,c,2,1.24)
    tri(a0,a1,mid);tri(a0,mid,end);tri(mid,a1,end)
    if(i<12)continue
    for(let j=0;j<3;j++){
      const u=origin.clone().addScaledVector(out,d*.74).addScaledVector(left,(random()-.5)*.069)
      const f=u.clone().addScaledVector(out,.052).addScaledVector(left,(random()-.5)*.102)
      f.y+=random()*.086
      const t=f.clone().addScaledVector(left,(random()-.5)*.06)
      t.y-=.04+.163*random()
      const a=put(f,c,2,1.29),b=put(f.clone().addScaledVector(left,.008),c,2,1.58)
      tri(put(u,c,2),a,b);tri(a,b,put(t,0x8b6847,2))
    }
  }
  // 水平に張る下葉、下垂、斜上する中段、上部の扇。幾何量はcm。
  const fans=[
    [295,74,294,4,109,254,8,31],[299,-47,303,-9,-81,267,-18,30],
    [299,-23,310,40,-41,278,74,34],[307,61,314,-31,87,286,-64,27],
    [308,37,306,45,58,277,74,24],[310,-19,332,-33,-55,336,-76,33],
    [316,64,343,13,107,350,18,36],[316,-45,337,23,-90,341,31,37],
    [320,41,346,41,82,362,64,38],[326,5,346,53,-7,359,95,37],
    [327,48,349,-24,67,367,-65,31],[328,-22,347,-23,-50,376,-51,36],
    [330,-22,360,26,-49,387,57,34],[331,37,373,14,74,394,34,35],
    [332,39,376,-14,63,403,-31,36],[336,25,374,42,34,407,71,32],
    [341,-1,378,23,-18,406,38,32],[341,11,375,-12,10,434,-43,30],
    [345,-12,386,1,-34,428,-8,30],[348,18,383,11,13,427,13,23]
  ]
  for(const [i,[y,x1,y1,z1,x2,y2,z2,w]]of fans.entries()){
    const j=core.findIndex(v=>v.y>y*.01)
    const o=core[j-1].clone().lerp(core[j],(y*.01-core[j-1].y)/(core[j].y-core[j-1].y))
    const joint=rel([x1,y1,z1]),tip=rel([x2,y2,z2])
    const mid=o.clone().lerp(joint,.5);mid.y+=.045
    skin([o,mid,joint],[.012,.008,.005],0x645730,4,1)
    const axis=tip.clone().sub(joint)
    const dir=tip.clone().sub(o);dir.y=0;dir.normalize()
    const side=V(-dir.z,0,dir.x),normal=V().crossVectors(side,axis).normalize()
    const color=i<5?0x4f6527:[0x728432,0x576f29,0x819534,0x677322][i%4]
    const start=put(joint,color,1,.68)
    const count=22
    let last
    for(let q=0;q<=count;q++){
      const u=2*q/count-1
      const f=Math.sqrt(1-.94*u*u)
      const ray=axis.clone().multiplyScalar(f).addScaledVector(side,u*w/100)
      const fold=normal.clone().multiplyScalar(q%2?.013:-.009)
      const knee=joint.clone().addScaledVector(ray,.55).add(fold);knee.y+=.033
      const k=put(knee,color,1,.87+.08*(q%2))
      if(last){
        tri(start,last.k,k)
        const t=1.01-random()*.17
        const blade=(r,l)=>joint.clone().addScaledVector(r.clone().lerp(l,.074),t)
        const l=blade(last.ray,ray),r=blade(ray,last.ray)
        const droop=(i<6?.075:.031)*(.43+Math.abs(u))
        const point=l.clone().lerp(r,.5).addScaledVector(ray,.153)
        point.y-=droop*1.23
        l.y-=droop*.39;r.y-=droop*.39
        const a=put(l,color,1,1.03),b=put(r,color,1,1.08)
        quad(last.k,k,a,b)
        tri(a,b,put(point,color,1,.98))
      }
      last={k,ray}
    }
  }
  // もう一方の細幹。会期点群の15cm刻みの反射と、葉の少ない2方向の実景。
  // 子の始点は必ず既存の節を共有する。枝先の反射は親枝に沿った描画近似。
  const wood=([x,j,z])=>V(154.77+x*.01,(j-20)*.15,180.565+z*.01)
  function branch(o,nodes,r0,r1){
    const t=nodes.map(wood)
    if(o)t.unshift(o)
    skin(t,t.map((v,i)=>r1+(r0-r1)*Math.pow(1-i/(t.length-1),1.31)),0x83634c,r0>.02?7:4,2)
    return t
  }
  const trunk=branch(null,[[1,23.8,1],[0,28,0],[5,31,-4],[6,34,-4],[12,37,-4],[14,39,-6],[9,42,7],[15,45,8],[11,47,19],[6,49,18],[-17,51,18],[-10,52,19]],.05,.002)
  const sw=branch(trunk[1],[[-17,29,23],[-31,30,37],[-42,32,59],[-44,33,67],[-60,34,82]],.017,.002)
  branch(sw[4],[[-21,34,86],[-9,35,97],[-13,36,109]],.008,.001)
  const se=branch(trunk[2],[[34,33,10],[43,34,20],[58,35,30],[74,36,58],[74,37,66],[70,39,82]],.016,.002)
  branch(se[3],[[96,36,41],[100,38,43]],.008,.001)
  branch(se[3],[[90,37,25]],.006,.001)
  const west=branch(trunk[3],[[-2,36,-2],[-23,37,7],[-32,38,20],[-39,40,24],[-61,43,50],[-65,45,66]],.018,.002)
  branch(west[3],[[-36,39,44],[-35,40,61],[-42,41,71]],.009,.001)
  branch(west[2],[[-43,39,-6],[-53,40,-13],[-56,42,-20],[-59,43,-25],[-61,45,-23]],.012,.002)
  const north=branch(trunk[5],[[-14,42,-56],[-6,43,-93],[-28,45,-95],[-28,46,-100]],.016,.002)
  branch(north[1],[[-53,42,-72],[-23,44,-81],[7,45,-111]],.008,.002)
  const east=branch(trunk[6],[[16,44,5],[2,46,-48],[-6,48,-59]],.012,.002)
  branch(east[1],[[20,46,15],[26,48,28],[9,49,15]],.01,.002)
  // 乏しい先端反射の分岐を輪郭に限定する。
  const ends=[[5,-93,42,-22],[5,-66,42,27],[6,13,43,9],[7,-3,46,-51],[7,39,47,52],[7,72,48,25],[7,28,48,80],[7,-14,48,35],[8,-44,49,-1],[8,8,49,-13],[8,17,49,51],[9,-28,50,12],[9,-36,51,28]]
  for(const [j,x,h,z]of ends){
    const o=trunk[j],t=wood([x,h,z])
    const mid=o.clone().lerp(t,.54)
    mid.y-=.08
    skin([o,mid,t],[.007,.0045,.0028],0x755438,3)
  }
  // 手洗い縁と水際の低木・下草。図面の記号のみで本数は補わない。
  for(const [x,z,h,d]of [[151.62,178.09,.77,.25],[155.66,181.19,1.14,.34]]){
    for(let i=0;i<5;i++){
      const a=i*2.4,dir=V(Math.cos(a),0,Math.sin(a))
      const root=V(x,ground-.021,z).addScaledVector(dir,.058)
      const mid=V(x,.6+h*.47,z).addScaledVector(dir,d*.32)
      const tip=V(x,.6+h*(.69+.31*random()),z).addScaledVector(dir,d*.73)
      skin([root,mid,tip],[.009,.006,.0025],0x64513e,4)
      for(let j=0;j<5;j++){
        const a=mid.clone().lerp(tip,j*.21)
        const b=a.clone().add(V((random()-.5)*.259,.128,(random()-.5)*.259))
        skin([a,b],[.003,.001],0x5b4930,3)
        for(let k=0;k<6;k++){
          const u=a.clone().lerp(b,.19+.159*k)
          const dir=V(Math.cos(2.41*k+i),random()-.25,Math.sin(2.41*k+i))
          const v=V(-dir.z,.12,dir.x).multiplyScalar(.018)
          const t=u.clone().addScaledVector(dir,.071)
          const m=u.clone().lerp(t,.52);m.y+=.012
          const c=[0x55661f,0x75843a,0x485527,0x74853b][(k+i)%4]
          quad(put(u,c,1,.8),put(m.clone().add(v),c,1),put(m.clone().sub(v),c,1,1.14),put(t,c,1))
        }
      }
    }
  }
  const clumps=[
    [151.12,178.93,.53],[151.90,179.15,.21],[153.62,180.08,.27],[154.87,182.72,.14],
    [153.46,180.94,.15],[151.69,182.32,.17],[153.05,182.01,.11],[152.50,180.72,.13],
    [150.97,180.59,.06],[152.14,181.57,.08]
  ]
  for(const [x,z,h]of clumps){
    for(let i=0;i<22;i++){
      const a=i*2.4,m=V(Math.cos(a),0,Math.sin(a)),b=V(-m.z,0,m.x)
      const lo=V(x,ground-.02,z).addScaledVector(m,.084*random())
      const hi=lo.clone().addScaledVector(m,h*(.08+.47*random()))
      hi.y+=h*(.56+.54*random())+.021
      const t=lo.clone().lerp(hi,.5);t.y+=.034
      b.multiplyScalar(h<.1?.028:.005)
      const c=i%3?0x6f7d25:0x3d5221
      const l=put(t.clone().add(b),c,1),r=put(t.clone().sub(b),c,1)
      quad(put(lo.clone().add(b),c,1,.48),put(lo.clone().sub(b),c,1,.49),l,r)
      tri(l,r,put(hi,c,1,1.27))
    }
  }
  // 砕石の露出した角と水際。粒ごとの実測はできないため個々の形と配置は描画近似。
  const full=ix.length
  const stones=[0x716d66,0xa3a1a2,0x87817d,0xb0b1af,0x585960,0x808388,0x797477,0x555553,0x7c756f,0xcabeb1]
  function inside(x,z){
    let value=false
    for(let j=0,k=loop.length-1;j<loop.length;k=j++){
      const a=loop[j],b=loop[k]
      if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])value=!value
    }
    return value
  }
  for(let i=0;i<4360;i++){
    let x,z
    if(i<238){
      const a=i*tau/238,d=r+.003+random()*.048
      x=cx+d*Math.cos(a);z=cz+d*Math.sin(a)
    }else{
      x=149.2+9.4*random();z=174.6+10.63*random()
      if(!inside(x,z)||Math.hypot(x-cx,z-cz)<r+.024)continue
      if(!inside(x-.033,z-.033)||!inside(x+.033,z+.033)||!inside(x+.033,z-.033)||!inside(x-.033,z+.033))continue
    }
    const w=.009+random()*.013,d=w*(.51+random()*.57),a=random()*tau
    const c=stones[Math.floor(random()*stones.length)]
    const ax=V(Math.cos(a),0,Math.sin(a)),az=V(-ax.z,0,ax.x)
    const ring=[]
    for(let j=0;j<5;j++){
      const phi=tau*(j+random()*.45)/5
      ring.push(put(V(x,ground-.003,z).addScaledVector(ax,Math.cos(phi)*w).addScaledVector(az,Math.sin(phi)*d),c,3,.82))
    }
    const h=w*(.43+random()*.58)
    const l=put(V(x,ground+h,z).addScaledVector(ax,-w*.46),c,3,1.16)
    const t=put(V(x,ground+h*.83,z).addScaledVector(ax,w*.4),c,3,1.09)
    tri(l,ring[1],ring[2]);tri(l,ring[2],ring[3]);tri(l,ring[3],t)
    tri(t,ring[3],ring[4]);tri(t,ring[4],ring[0]);tri(t,ring[0],ring[1]);tri(t,ring[1],l)
  }
  const complete=ix.length
  const geo=new T.BufferGeometry()
  // 局所±10m、1段約0.31mm。材質5は画面微分の面法線を使う。
  geo.setAttribute('position',new T.Int16BufferAttribute(p,3,true))
  geo.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
  geo.setAttribute('uv',new T.Uint8BufferAttribute(uv,2))
  geo.setIndex(ix)
  const normal=new Int8Array(p.length)
  for(let i=1;i<normal.length;i+=3)normal[i]=127
  geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  const mat=light.material(5,null,[1,1,1],true)
  mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
    if(U.x>3.5){
      // 粒の大きさ、割れ面、隙間の細砂。投影面積が小さくなると面内の平均へ近づける。
      bool pool=U.x>4.5;
      vec3 rough=texture2D(grain,P.xz*1.86).rgb;
      vec3 g=texture2D(grain,P.xz*.27).rgb;
      vec2 q=(P.xz-vec2(153.,180.))*35.5;
      if(pool)q-=view.xz*1.3;
      float blur=smoothstep(1.,6.6,length(fwidth(q)));
      q+=(rough.rg-.5)*.217+(g.rg-.5)*.34;
      float tone=.762,warm=.15;
      if(blur<.999){
        vec2 r=fract(q)-.5,v=floor(q);
        float height=-.6,shadow=.0;
        vec2 facet=vec2(0.);
        for(int i=0;i<9;i++){
          vec2 k=vec2(i%3,i/3)-1.;
          vec3 rnd=fract((v.x+k.x)*vec3(.1143,.1371,.1251)+(v.y+k.y)*vec3(.1635,.1383,.1031));
          rnd+=dot(rnd,rnd.yzx+29.61);
          rnd=fract((rnd.xxy+rnd.yzz)*rnd.zyx);
          vec2 d=r-k-(rnd.xy-.5)*.98;
          vec2 ax=normalize(fract(rnd.yz*15.81)-.501);
          vec2 t=abs(vec2(dot(d,ax),dot(d,vec2(-ax.y,ax.x))))*(.782+.517*fract(rnd.zx*2.4));
          float dd=max(max(t.x,t.y),dot(t,vec2(.701,.831)));
          float h=.411+.233*fract(rnd.x*7.87)-dd;
          if(h>height){
            shadow=height;
            height=h;
            tone=.553+.539*rnd.z;
            warm=pow(fract(rnd.y*9.25),11.);
            facet=d;
          }else shadow=max(shadow,h);
        }
        float lightFace=.92+.62*facet.x-.47*facet.y;
        float chips=tone*lightFace*mix(.59,1.,smoothstep(.0,.126,height))
                   *mix(.66,1.,smoothstep(.0,.128,height-shadow));
        tone=mix(.164+.58*rough.b,chips,smoothstep(-.075,.025,height));
      }
      float contact=min(length(P.xz-vec2(152.71,182.79)),length(P.xz-vec2(154.78,180.57)));
      float edge=length(P.xz-vec2(153.024,179.778));
      vec3 stoneColor=mix(vec3(.528,.553,.605),vec3(.617,.53,.45),warm);
      base=stoneColor*mix(tone,.73,blur)*(.41+g.r*.27+rough.g*.818)
        *mix(.49,1.,smoothstep(.073,.318,contact));
      gloss=.043;
      if(pool){
        // 池の浅い底に透ける砂利と、正面の2本の幹の反射を局所的に近似する。
        vec3 ripple=(texture2D(grain,P.xz*.89).rgb-.5)*.115;
        vec3 ray=reflect(-view,normalize(n+ripple));
        float glint=.068+.92*pow(1.-max(dot(n,view),0.),4.);
        vec3 sky=atmosphere(ray);
        float reflection=.0;
        for(int j=0;j<2;j++){
          vec2 d=(j==0?vec2(152.71,182.79):vec2(154.78,180.57))-P.xz;
          float f=dot(d,ray.xz)/max(.001,dot(ray.xz,ray.xz));
          float w=j==0?.102:.04;
          float t=length(ray.xz*f-d);
          reflection=max(reflection,step(0.,f)*(1.-smoothstep(w-.026,w+.022,t))*(1.-smoothstep(2.1,2.95,ray.y*f)));
        }
        base=mix(base*vec3(.62,.66,.66)*(.87+.31*rough.r),sky,glint*.65)*(1.-reflection*.59);
        gloss=.83;
      }else base*=mix(.58,1.,smoothstep(.778,.847,edge));
    }else if(U.x>2.5){
      base*=.52+.78*texture2D(grain,(P.xz+P.yy*.42)*1.75).b;
      gloss=.045;
    }else if(U.x<1.5){
      base*=.89+sampleGrit.g*.33;
      base*=1.+.36*max(0.,dot(-n,sun));
      gloss=.067;
    }else{
      vec3 bark=texture2D(grain,vec2(P.x+P.z,P.y*.26)*2.1).rgb;
      float along=(P.x+P.z*.68)*205.;
      float fiber=sin(along*6.+P.y*12.+bark.r*8.);
      base*=.57+bark.g*.87;
      if(P.x<153.1&&P.z>182.48){
        float age=1.-smoothstep(.61,1.68,P.y);
        float bands=sin(83.*P.y+sin(along*.23)+bark.b*3.4);
        base*=1.+(.11*fiber+.07*bands)*max(.0,1.-dist*.16);
        base=mix(base,vec3(.441,.352,.225)*(.41+.91*bark.g+.052*fiber+.165*bands),age*.66);
      }
      gloss=.032;
    }`)
  const plot=new T.Mesh(geo,mat)
  plot.name='夢洲の庭・植栽床'
  plot.scale.setScalar(10)
  group.add(plot)
  court.block=(x,z)=>{
    if(block(x,z))return true
    if(x<149||x>159||z<174||z>186)return false
    return inside(x,z)
  }
  court.update=p=>{
    update(p)
    const near=(p.x-153)**2+(p.z-181)**2+(p.y-2)**2
    const count=near<25*25?complete:full
    if(geo.drawRange.count!==count)geo.setDrawRange(0,count)
  }
  return court
}
