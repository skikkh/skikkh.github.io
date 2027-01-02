// 来場者サービス施設の共通部品。外側の建具、窓越しの室内、ガラス、印刷面を同じ局所座標で作る。
// 局所座標は u=正面から見て左→右、y=高さ、z=手前。枠 O,R,F は会場座標の原点・右・手前。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {fixedPrint} from './static-memory.js'
import {recordText} from './ext-common-l-record.js'
import {typeface,inkGeometry,inkMaterial} from './outline-type.js'
import outlines from './ext-l-glyphs.js'
const glyphs=typeface(outlines)
const TAU=2*Math.PI,{cos,sin,hypot,min,max}=Math

const litVert='attribute vec4 serviceLit;varying vec4 glow;\n'+vert.replace('void main(){','void main(){glow=serviceLit*2.55;')
const head=varying+air+`
varying vec4 glow;
uniform float captureFloor;
float lampOn(){return max(night,smoothstep(.022,.792,after));}
vec3 facing(vec3 view){vec3 n=normalize(toolNormal);return dot(n,view)<0.?-n:n;}
`
// glow.x=昼の明るさ、glow.y=点灯後の明るさ、glow.z=仕上げ（0無地、1まだらの床、2発光、3木目、4帯状の偏光）。
const roomFragment=head+`
float cell(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float mottle(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(cell(i),cell(i+vec2(1.,0.)),f.x),mix(cell(i+vec2(0.,1.)),cell(i+1.),f.x),f.y);
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=facing(view),base=col;
  float dist=length(cameraPosition-P),on=lampOn(),kind=floor(glow.z*10.+.5);
  float fine=1.-smoothstep(9.,34.,dist);
  if(kind==1.){
    float m=mottle(P.xz*2.7)*.55+mottle(P.xz*9.3+7.)*.45;
    base*=1.+(m-.5)*.34*fine;
  }else if(kind==3.){
    float g=mottle(vec2(dot(P.xz,vec2(.7,.71))*3.,P.y*3.)*vec2(1.,14.));
    base*=1.+(g-.5)*.16*fine;
  }else if(kind==4.){
    // 見る向きで色が移る偏光板。
    float k=dot(view,n)*3.1+P.y*.9+dot(P.xz,vec2(.31,.23));
    base=mix(base,.62+.38*cos(6.2832*(k+vec3(0.,.33,.67))),.5);
  }
  float level=mix(glow.x*.86,glow.y,on);
  float form=kind==2.?1.:.86+.12*n.y+.06*dot(n,normalize(vec3(.35,.2,.42)));
  vec3 result=base*level*form*mix(vec3(1.),vec3(1.03,1.,.955),on*(kind==2.?.3:1.));
  if(kind==1.)result+=vec3(.05,.052,.055)*level*pow(1.-sat(dot(n,view)),3.);
  if(any(isnan(result)))result=vec3(0.);
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);
}`
const printFragment=head+`
uniform sampler2D servicePrint;
void main(){
  if(P.y<captureFloor)discard;
  vec4 ink=texture2D(servicePrint,U);
  if(ink.a<.012)discard;
  vec3 result=ink.rgb/ink.a*col*mix(glow.x,glow.y,lampOn());
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.)*ink.a,ink.a);
}`
// glow.x=膜や曇りの濃さ、glow.y=映り込みの倍率。
// 大屋根リング（中心は原点、外周の柱 r=337.6m）の外側90m以内に建つ棟だけ、木の格子が映る。
const glassFragment=head+`
float knot(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec4 timberRing(vec3 ray){
  float a=dot(ray.xz,ray.xz),b=dot(P.xz,ray.xz),c=dot(P.xz,P.xz)-113974.,d=b*b-a*c;
  if(c<0.||b>0.||d<0.)return vec4(0.);
  float t=(-b-sqrt(d))/max(a,1e-4);
  vec3 q=P+ray*t;
  float y=q.y,u=atan(q.z,q.x)*337.6/1.2,top=17.5;
  vec2 g=vec2(u,y/.95),i=floor(g),f=fract(g);
  float k=knot(i),w=.12+.3*fract(k*7.),hole=step(.5,k)*step(abs(f.x-.45),w)*step(abs(f.y-.5),.13+.2*fract(k*13.))*step(2.4,y);
  float post=smoothstep(.40,.46,abs(fract(u/3.)-.5));
  vec3 wood=vec3(.64,.31,.185)*(.3+.7*smoothstep(1.5,6.5,y))*(.84+.2*post+.1*knot(vec2(i.x,7.)));
  wood=mix(wood,vec3(.74,.76,.8),hole*.86);
  return vec4(wood,(1.-smoothstep(top-.4,top,y))*(1.-smoothstep(60.,95.,t))*step(0.,y));
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=facing(view),ray=reflect(-view,n);
  float on=lampOn(),edge=pow(1.-sat(dot(n,view)),4.);
  vec3 floorLight=mix(vec3(.262,.252,.238),vec3(.026,.027,.035),on);
  vec3 env=mix(floorLight,atmosphere(ray)*mix(.7,.42,on),smoothstep(-.07,.13,ray.y));
  vec4 ring=timberRing(ray);
  env=mix(env,ring.rgb*mix(vec3(1.),vec3(.34,.27,.2),on),ring.a);
  float reflectance=(mix(.36,.09,on)+mix(.58,.47,on)*edge)*glow.y;
  float a=reflectance+(1.-reflectance)*glow.x;
  vec3 result=mix(col*mix(.62,.7,on),env,sat(reflectance/max(a,.001)));
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),a);
}`

export const sans='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
export const round='"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif'
// 一行の文字。width を渡すとその幅に収める（字送りは詰めるだけで伸ばさない）。
export function line(c,text,x,y,size,color='#222',{weight=600,align='center',width,font=sans,spread=0}={}){
  c.font=`${weight} ${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
  if('letterSpacing'in c)c.letterSpacing=spread+'px'
  if(width)c.fillText(text,x,y,width);else c.fillText(text,x,y)
  if('letterSpacing'in c)c.letterSpacing='0px'
}
export function rounded(c,x,y,w,h,r){
  c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r)
  c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h)
  c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()
}
// 平らな数列 [x,y,x,y…] を閉じた輪郭として置く。box=[元の幅,元の高さ]。
export function outline(c,loops,x,y,w,h,box=[1,1]){
  c.beginPath()
  for(const p of loops){
    for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](x+p[i]/box[0]*w,y+p[i+1]/box[1]*h)
    c.closePath()
  }
}

// 会場の広場に置かれた、黒い枠に6枚の木の板を渡した長椅子。u,z=中心、a=長手の向き。
export function slatBench(k,u,z,a,{w=1.5,d=.4,h=.43,frame:iron=0x37383d,wood=0xb0713f}={}){
  const c=cos(a),s=sin(a),at=(i,j)=>[u+c*i-s*j,z+s*i+c*j],bar=(i,j,p,q,y,t,hex)=>k.turned(...at(i,j),p,q,y,t,a,hex)
  for(const j of [-1,1])bar(0,j*(d/2-.02),w,.04,h-.07,h,iron)
  for(const i of [-1,1]){
    bar(i*(w/2-.03),0,.06,d-.08,h-.07,h,iron)
    for(const j of [-1,1]){bar(i*(w/2-.03),j*(d/2-.028),.06,.056,0,h-.07,iron);bar(i*(w/2-.075),j*(d/2-.028),.03,.04,h-.12,h-.07,iron)}
  }
  const n=6,p=(d-.08)/n
  for(let i=0;i<n;i++)bar(0,-d/2+.04+p*(i+.5),w-.12,p-.011,h-.032,h-.004,wood)
}

export function frame(x,z,dx,dz){
  // 右向き(dx,dz)に対する手前は、右を時計回りに90°回した向き。
  const s=1/hypot(dx,dz);dx*=s;dz*=s
  return {O:[x,z],R:[dx,dz],F:[-dz,dx]}
}

// 縦筋の入った鋼板。筋は位置から計算し、1画素より細かくなる距離では平均の明るさへ戻す。
export function ribbed(m,pitch){
  m.userData.ribs=pitch
  m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
  if(abs(n.y)<.5){
    float rib=dot(P.xz,normalize(vec2(-n.z,n.x)))/${pitch.toFixed(4)},ribW=max(fwidth(rib),.001),ribF=fract(rib);
    float groove=smoothstep(.0,.06+ribW,ribF)*(1.-smoothstep(.34,.4+ribW,ribF));
    base*=mix(1.,1.1-.31*groove,1.-smoothstep(.28,.75,ribW));
  }`)
  return m
}
function freeAtlas(tex){return ()=>{tex.dispose();tex.image.width=tex.image.height=1}}
export function serviceKit(meshes,light,name,place,{venue,slot,kind=9,size=2048,mobile=false,pitch=.137}={}){
  let {O,R,F}=place
  const color=new T.Color()
  const P=(u,y,z=0)=>[O[0]+R[0]*u+F[0]*z,y,O[1]+R[1]*u+F[1]*z]
  const bucket=()=>({pos:[],col:[],nor:[],lit:[],uv:[]})
  const parts={skin:bucket(),ribs:bucket(),room:bucket(),glass:bucket(),inside:bucket(),outside:bucket()}
  let lit=[.45,.82,0]
  const cells=[]
  function tint(hex){color.setHex(hex).convertLinearToSRGB();return [color.r,color.g,color.b]}
  // 面の向きは頂点順か、与えた法線から決める。
  function face(b,pts,c,ns,gain){
    let n=ns
    if(!n){
      const [p,q,r]=pts,ax=q[0]-p[0],ay=q[1]-p[1],az=q[2]-p[2],bx=r[0]-p[0],by=r[1]-p[1],bz=r[2]-p[2]
      const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=hypot(x,y,z)
      if(l<1e-9)return
      const one=[x/l,y/l,z/l];n=[one,one,one]
    }
    for(let i=0;i<3;i++){
      const g=gain?gain[i]:1
      b.pos.push(...pts[i]);b.col.push(...c);b.nor.push(...n[i]);b.lit.push(lit[0]*g,lit[1]*g,lit[2]/10,0)
    }
  }
  function solid(b){
    const s={
      // 会場座標の四隅。gain は隅ごとの明るさの倍率。
      quad(p,q,r,t,hex,gain){
        const c=tint(hex)
        face(b,[p,q,r],c,null,gain&&[gain[0],gain[1],gain[2]]);face(b,[r,t,p],c,null,gain&&[gain[2],gain[3],gain[0]])
        return s
      },
      panel(l,r,y,h,z,hex,gain){return s.quad(P(l,y,z),P(r,y,z),P(r,h,z),P(l,h,z),hex,gain)},
      // 水平面。y の高さに u,z の矩形。
      slab(l,r,y,a,d,hex,gain){return s.quad(P(l,y,d),P(r,y,d),P(r,y,a),P(l,y,a),hex,gain)},
      // 奥行方向の壁。
      side(u,y,h,a,d,hex,gain){return s.quad(P(u,y,a),P(u,y,d),P(u,h,d),P(u,h,a),hex,gain)},
      box(l,r,y,h,a,d,hex,{back=false,top=true,bottom=true}={}){
        s.panel(l,r,y,h,d,hex);if(back)s.quad(P(r,y,a),P(l,y,a),P(l,h,a),P(r,h,a),hex)
        s.side(l,y,h,a,d,hex);s.quad(P(r,y,d),P(r,y,a),P(r,h,a),P(r,h,d),hex)
        if(top)s.slab(l,r,h,a,d,hex);if(bottom)s.quad(P(l,y,a),P(r,y,a),P(r,y,d),P(l,y,d),hex)
        return s
      },
      // u,z 平面で回した箱。c=中心、a=向き(rad)。
      turned(cu,cz,w,d,y,h,a,hex){
        const ca=cos(a),sa=sin(a),q=(i,j,k)=>P(cu+ca*i*w/2-sa*j*d/2,k,cz+sa*i*w/2+ca*j*d/2)
        const ring=[[-1,1],[1,1],[1,-1],[-1,-1]]
        for(let i=0;i<4;i++){const [m,n]=ring[i],[o,p]=ring[(i+1)%4];s.quad(q(m,n,y),q(o,p,y),q(o,p,h),q(m,n,h),hex)}
        s.quad(...ring.map(([m,n])=>q(m,n,h)),hex)
        return s
      },
      // 点列 [u,y,z] に沿う丸管。
      tube(points,radius,hex,n=8){
        const c=tint(hex),v=points.map(p=>new T.Vector3(...P(...p))),rings=[]
        let side
        for(let i=0;i<v.length;i++){
          const t=v[min(i+1,v.length-1)].clone().sub(v[max(i-1,0)]).normalize()
          if(!side)side=new T.Vector3(0,1,0).cross(t),side.lengthSq()<.01&&side.set(1,0,0).cross(t)
          side.addScaledVector(t,-side.dot(t)).normalize()
          const up=t.clone().cross(side),r=Array.isArray(radius)?radius[i]:radius
          rings.push(Array.from({length:n},(_,j)=>{
            const a=j*TAU/n,d=side.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a))
            return [v[i].clone().addScaledVector(d,r).toArray(),d.toArray()]
          }))
        }
        for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
          const a=rings[i-1][j],b0=rings[i-1][(j+1)%n],d=rings[i][j],e=rings[i][(j+1)%n]
          face(b,[a[0],b0[0],e[0]],c,[a[1],b0[1],e[1]]);face(b,[e[0],d[0],a[0]],c,[e[1],d[1],a[1]])
        }
        return s
      },
      // 縦軸まわりの回転体。profile は [半径,高さ] を下から。
      lathe(u,z,profile,hex,n=16){
        const c=tint(hex),[X,,Z]=P(u,0,z)
        for(let i=1;i<profile.length;i++){
          const [r,y]=profile[i-1],[q,h]=profile[i],l=hypot(q-r,h-y)||1,ny=(r-q)/l,nr=(h-y)/l
          for(let j=0;j<n;j++){
            const a=j*TAU/n,e=(j+1)*TAU/n,pt=(k,t,v)=>[X+k*cos(t),v,Z+k*sin(t)],nn=t=>[nr*cos(t),ny,nr*sin(t)]
            if(r>1e-5)face(b,[pt(r,a,y),pt(q,e,h),pt(r,e,y)],c,[nn(a),nn(e),nn(e)])
            if(q>1e-5)face(b,[pt(r,a,y),pt(q,a,h),pt(q,e,h)],c,[nn(a),nn(a),nn(e)])
          }
        }
        return s
      },
      // 正面を向く輪郭板。loops=[外周,穴…]、各点は [u,y] の平らな数列。厚みは z から z+d。
      plate(loops,z,d,hex,{edge=hex,map=(u,y,k)=>P(u,y,k)}={}){
        const vs=loops.map(q=>{const o=[];for(let i=0;i<q.length;i+=2)o.push(new T.Vector2(q[i],q[i+1]));return o})
        const all=vs.flat(),c=tint(hex),e=tint(edge)
        const tri=T.ShapeUtils.triangulateShape(vs[0],vs.slice(1))
        for(const t of tri){
          let q=t.map(i=>all[i])
          if((q[1].x-q[0].x)*(q[2].y-q[0].y)-(q[1].y-q[0].y)*(q[2].x-q[0].x)<0)q=[q[0],q[2],q[1]]
          face(b,q.map(v=>map(v.x,v.y,z+d)),c)
        }
        if(d>.001)for(const q of vs)for(let i=0;i<q.length;i++){
          const m=q[i],k=q[(i+1)%q.length]
          face(b,[map(m.x,m.y,z),map(k.x,k.y,z),map(k.x,k.y,z+d)],e);face(b,[map(k.x,k.y,z+d),map(m.x,m.y,z+d),map(m.x,m.y,z)],e)
        }
        return s
      },
      disc(u,y,r,z,d,hex,n=28,ry=r){return s.plate([Array.from({length:n},(_,i)=>[u+r*cos(i*TAU/n),y+ry*sin(i*TAU/n)]).flat()],z,d,hex)},
      // 回転を持たない楕円体。
      ball(u,y,z,a,h,d,hex,n=14,m=9){
        const c=tint(hex),q=(i,j)=>{
          const t=i*TAU/n,p=j*Math.PI/m-Math.PI/2,x=cos(p)*cos(t),v=sin(p),w=cos(p)*sin(t)
          const nx=x/a,ny=v/h,nz=w/d,l=hypot(nx,ny,nz)
          return [P(u+a*x,y+h*v,z+d*w),[(R[0]*nx+F[0]*nz)/l,ny/l,(R[1]*nx+F[1]*nz)/l]]
        }
        for(let j=0;j<m;j++)for(let i=0;i<n;i++){
          const a0=q(i,j),a1=q(i+1,j),b0=q(i,j+1),b1=q(i+1,j+1)
          if(j)face(b,[a0[0],b1[0],a1[0]],c,[a0[1],b1[1],a1[1]])
          if(j<m-1)face(b,[a0[0],b0[0],b1[0]],c,[a0[1],b0[1],b1[1]])
        }
        return s
      }
    }
    return s
  }
  const skin=solid(parts.skin),ribs=solid(parts.ribs),room=solid(parts.room)
  // 印刷の原稿。w,h は画素、draw(ctx,w,h) は左上を原点に描く。
  function cell(w,h,draw,fine=1){
    const k=fine*(mobile?.7:1),c={w:Math.ceil(w*k),h:Math.ceil(h*k),k,draw,W:w,H:h};cells.push(c);return c
  }
  // 印刷面。place は [l,r,y,h,z] または四隅（左下、右下、右上、左上）の会場座標。
  function print(c,where,{outside=true,tint:hex=0xffffff,span=[0,1,0,1]}={}){
    const b=outside?parts.outside:parts.inside
    const [p,q,r,s]=typeof where[0]==='number'?[P(where[0],where[2],where[4]),P(where[1],where[2],where[4]),P(where[1],where[3],where[4]),P(where[0],where[3],where[4])]:where
    const t=tint(hex),[a,d,e,f]=span
    for(const [pts,uv]of [[[p,q,r],[a,e,d,e,d,f]],[[r,s,p],[d,f,a,f,a,e]]]){
      const n=b.pos.length;face(b,pts,t);if(b.pos.length>n)b.uv.push([c,uv])
    }
  }
  function glass(l,r,y,h,z,{film=0,tint:hex=0xdfe6e4,mirror=1}={}){
    pane([P(l,y,z),P(r,y,z),P(r,h,z),P(l,h,z)],{film,tint:hex,mirror})
  }
  function pane([p,q,r,s],{film=0,tint:hex=0xdfe6e4,mirror=1}={}){
    const keep=lit;lit=[film,mirror,0]
    face(parts.glass,[p,q,r],tint(hex));face(parts.glass,[r,s,p],tint(hex));lit=keep
  }
  function atlas(){
    // 高い原稿から棚に詰める。縁は4画素あけてミップのにじみを避ける。
    const pad=4,side=Math.round(size*(mobile?.7:1)),list=[...cells].sort((a,b)=>b.h-a.h)
    let x=pad,y=pad,row=0
    for(const c of list){
      if(x+c.w+pad>side){x=pad;y+=row+pad;row=0}
      c.x=x;c.y=y;x+=c.w+pad;row=max(row,c.h)
    }
    const height=y+row+pad,canvas=document.createElement('canvas')
    canvas.width=side;canvas.height=Math.ceil(height/4)*4
    const ctx=canvas.getContext('2d'),type=recordText(ctx,glyphs)
    for(const c of cells){
      ctx.save();ctx.beginPath();ctx.rect(c.x,c.y,c.w,c.h);ctx.clip()
      ctx.translate(c.x,c.y);ctx.scale(c.k,c.k);c.draw(type.ctx,c.W,c.H);ctx.restore()
    }
    const tex=new T.CanvasTexture(canvas)
    tex.premultiplyAlpha=true;tex.anisotropy=mobile?4:8
    fixedPrint(tex)
    return {tex,w:side,h:canvas.height,runs:type.runs}
  }
  function geometry(b,extra){
    const g=new T.BufferGeometry(),n=b.pos.length/3
    g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(Uint8Array.from(b.col,v=>Math.round(255*v)),3,true))
    g.setAttribute('normal',new T.Int8BufferAttribute(Int8Array.from(b.nor,v=>Math.round(127*max(-1,min(1,v)))),3,true))
    if(extra==='venue')g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(venue),1))
    else if(extra)g.setAttribute('serviceLit',new T.Uint8BufferAttribute(Uint8Array.from(b.lit,v=>min(255,Math.round(100*v))),4,true))
    return g
  }
  function add(g,mat,label,order=0){
    const m=new T.Mesh(g,mat);m.name=name+' '+label;m.renderOrder=order;m.matrixAutoUpdate=false;meshes.push(m);return m
  }
  const shader=(fragmentShader,uniforms={},more={})=>new T.ShaderMaterial({
    vertexShader:litVert,fragmentShader,uniforms:{...light.uniforms,...uniforms},vertexColors:true,side:T.DoubleSide,...more
  })
  function veil(m){m.allowOverride=false;m.forceSinglePass=true;return m}
  function done(){
    if(parts.skin.pos.length){
      if(venue==null)add(geometry(parts.skin),light.material(kind,null,[1,1,1],true),'建具')
      else add(geometry(parts.skin,'venue'),light.material(0,null,[1,1,1],true,true,slot),'建具')
    }
    if(parts.ribs.pos.length)add(geometry(parts.ribs),ribbed(light.material(5,null,[1,1,1],true),pitch),'折板')
    if(parts.room.pos.length)add(geometry(parts.room,true),shader(roomFragment),'室内')
    if(parts.inside.pos.length||parts.outside.pos.length){
      const {tex,w,h,runs}=atlas(),mat=veil(shader(printFragment,{servicePrint:{value:tex}},{transparent:true,depthWrite:false,premultipliedAlpha:true}))
      mat.addEventListener('dispose',freeAtlas(tex))
      for(const [key,order]of [['inside',-3],['outside',-1]]){
        const b=parts[key];if(!b.pos.length)continue
        const g=geometry(b,true),uv=new Float32Array(b.pos.length/3*2);let i=0
        for(const [c,q]of b.uv)for(let j=0;j<6;j+=2){uv[i++]=(c.x+c.w*q[j])/w;uv[i++]=1-(c.y+c.h*(1-q[j+1]))/h}
        g.setAttribute('uv',new T.BufferAttribute(uv,2))
        add(g,mat,key==='inside'?'室内の掲示':'掲示',order)
        // 字は画像に入れず、輪郭から塗る。拡大しても縁がぼけない。
        const ink=inkGeometry(g,runs,glyphs,[w,h])
        if(ink.count){const m=veil(inkMaterial(mat,ink.texture,{sample:'texture2D(servicePrint,U)',premultiplied:true}));m.premultipliedAlpha=true;add(ink.geometry,m,key==='inside'?'室内の掲示の字':'掲示の字',order+.5)}
        else ink.texture.dispose()
        // 掲示の奥にある物の陰が、掲示の上へ透けて出ないように、塗り終えた面の奥行きだけを残す。
        const back=veil(shader(printFragment.replace('ink.a<.012','ink.a<.5'),{servicePrint:{value:tex}},{transparent:true,colorWrite:false}));add(g,back,key==='inside'?'室内の掲示の奥行き':'掲示の奥行き',order+.8)
      }
    }
    if(parts.glass.pos.length)add(geometry(parts.glass,true),veil(shader(glassFragment,{},{transparent:true,depthWrite:false})),'ガラス',-2)
  }
  // 同じ部品の中で、別の面の枠へ持ち替える。
  const aim=p=>{({O,R,F}=p)}
  return {P,aim,skin,ribs,room,print,cell,glass,pane,done,on(day,night=day,kind=0){lit=[day,night,kind]},get O(){return O},get R(){return R},get F(){return F}}
}
