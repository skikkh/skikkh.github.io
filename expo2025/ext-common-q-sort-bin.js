// 色付きの7分別の箱（再生プラスチックの板、TERRACYCLE・P&G）の手本と置き場所。箱ごとに半歩ずつ前へずれて並ぶ。
// 寸法と位置は公式VR8枚（527、528、551〜553、611〜613）の箱の角をまとめて解き、並びの間隔は76番柱の測量と一致。絵は協会の完成図。裏の絵は ext-common-q-sort-art.js の輪郭で、画像は使わない。
// 局所座標: x=正面から見て左から右、y=上、z=手前。原点は左端の箱の左後ろの足元。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import art from './ext-common-q-sort-art.js'
import {captions,glyph,iconOf,mesh,circle,roundRect,rect,inside,digits} from './ext-common-q-bins.js'

export const W=.474,D=.584,H=1.54
// 色は、隣の白いごみ箱との明るさの比。公式VRの527、528、553、613、685（正面）、518、527、552、612（背面）、551、611（裏の絵）、歩行動画（2025年10月21日、曇り）、製作元の会場写真（TerraCycle）、360度動画（2025年4月19日）の、違うカメラの平均
const BLUE=[0x8bb2cb,0x4076ab],LIGHT=[0x8bc2b4,0x8bac77],DEEP=[0x246b61,0x428259]   // [板, 札]
const KIND=[[BLUE,[1]],[LIGHT,[2]],[DEEP,[3]],[BLUE,[4]],[LIGHT,[5,6]],[DEEP,[9]],[BLUE,[8]]]
const TINT=[1.22,1.177,1.143]   // 白いごみ箱と同じ
const PLAIN=0xabb8be,ART=0xe0e3e6,DARK=0x24282c,WHITE=0xf2f4f3
const FX=W/285,FY=H/985   // 完成図の正面は285×985画素
const at=(x,y)=>new T.Vector2(x*FX,H-y*FY)
function mouths(j){
  const disc=(x,y,r,n=20)=>circle(x*FX,H-y*FY,r,n)
  if(j<2){                // 丸と斜めの長丸がつながった口
    const c=at(135,365),r=.105,a=at(55,408),b=at(222,305),e=.052,out=[],n=96,hit=(x,y)=>{
      const k=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(y-a.y)*(b.y-a.y))/a.distanceToSquared(b)))
      return Math.hypot(x-c.x,y-c.y)<r||Math.hypot(x-a.x-k*(b.x-a.x),y-a.y-k*(b.y-a.y))<e}
    for(let i=0;i<n;i++){const t=i*2*Math.PI/n;let u=0,v=.3;for(let k=0;k<14;k++){const m=(u+v)/2;if(hit(c.x+m*Math.cos(t),c.y+m*Math.sin(t)))u=m;else v=m}out.push(new T.Vector2(c.x+u*Math.cos(t),c.y+u*Math.sin(t)))}
    return [out]
  }
  if(j<4){const c=at(140,334);return [roundRect(c.x,c.y,.317,.15,.0749)]}
  if(j===4)return [disc(86,390,.05),disc(193,312,.077)]
  if(j===5){              // 上の小さい丸と下の大きい丸が重なった口
    const c=[W*.5,1.1,.062,.968,.09],out=[],e=Math.acos(((c[1]-c[3])**2+c[4]**2-c[2]**2)/(2*(c[1]-c[3])*c[4])),f=Math.acos(((c[1]-c[3])**2+c[2]**2-c[4]**2)/(2*(c[1]-c[3])*c[2])),q=Math.PI/2
    for(let k=0;k<=24;k++){const t=q+e+(2*Math.PI-2*e)*k/24;out.push(new T.Vector2(c[0]+c[4]*Math.cos(t),c[3]+c[4]*Math.sin(t)))}
    for(let k=1;k<16;k++){const t=-q+f+(2*Math.PI-2*f)*k/16;out.push(new T.Vector2(c[0]+c[2]*Math.cos(t),c[1]+c[2]*Math.sin(t)))}
    return [out]
  }
  return [disc(138,275,.036),disc(198,340,.048),disc(78,368,.066)]
}
// 裏の絵。面ごとに下から塗り重ねる三角形 [色, u,v ×3…]（u=後ろから手前へ0〜1、v=上から下へ0〜1）
let panels=null
function pictures(){
  if(panels)return panels
  return panels=art.map(list=>list.map(([hex,...rings])=>{
    const loops=rings.map(s=>{let i=0,x=0,y=0;const q=[];const n=()=>{let v=0,b=0,d;do{d=digits.indexOf(s[i++]);v|=(d&31)<<b;b+=5}while(d&32);return v&1?-(v>>1):v>>1}
      while(i<s.length){x+=n();y+=n();q.push(new T.Vector2(x,y))}return q}).filter(q=>q.length>2)
    const deep=loops.map((q,i)=>loops.reduce((k,o,m)=>k+(m!==i&&inside(q[0],o)?1:0),0)),flat=[]
    loops.forEach((o,i)=>{
      if(deep[i]&1)return
      const h=loops.filter((q,m)=>deep[m]===deep[i]+1&&inside(q[0],o)),all=[o,...h].flat()
      for(const f of T.ShapeUtils.triangulateShape(o.slice(),h.map(q=>q.slice()))){
        const p=f.map(k=>all[k]);if(T.ShapeUtils.area(p)>0)p.reverse()
        for(const k of p)flat.push(k.x/2320,k.y/6440)
      }
    })
    return [parseInt(hex.slice(1),16),flat]
  }))
}
// tags: 後から貼った札 [箱, 左, 右, 下, 上, 色]。箱6の 'art' は二次元コードの上の横長の札。どれも字は読めないので地だけ
export function sortGeometry(px,pz,tags){
  const body=mesh(),ink=mesh(),shapes=[]
  for(const [j,[[board,plate],codes]]of KIND.entries()){
    const x=j*px,z=j*pz,v=(a,b,c)=>[x+a,b,z+c]
    const quad=(p,hex)=>body.poly(p.map(q=>v(...q)),hex),lo=.012
    quad([[W-.02,0,.02],[W-.02,lo,.02],[W-.02,lo,D-.02],[W-.02,0,D-.02]].reverse(),DARK);quad([[.02,0,.02],[.02,0,D-.02],[.02,lo,D-.02],[.02,lo,.02]],DARK)
    quad([[.02,0,D-.02],[W-.02,0,D-.02],[W-.02,lo,D-.02],[.02,lo,D-.02]],DARK);quad([[W-.02,0,.02],[.02,0,.02],[.02,lo,.02],[W-.02,lo,.02]],DARK)
    quad([[0,lo,0],[0,lo,D],[0,H,D],[0,H,0]],ART)
    quad([[W,lo,D],[W,lo,0],[W,H,0],[W,H,D]],PLAIN)
    quad([[W,lo,0],[0,lo,0],[0,.92,0],[W,.92,0]],PLAIN);quad([[W,.92,0],[0,.92,0],[0,.928,0],[W,.928,0]],0x5d6973);quad([[W,.928,0],[0,.928,0],[0,H,0],[W,H,0]],PLAIN)
    // 天板は正面と同じ色の厚い板で、小口が四方に見える。絵の板の小口は正面と背面の端に白く出る（製作元の写真）
    quad([[0,H,D],[W,H,D],[W,H,0],[0,H,0]],board)
    const e=.0012,t=H-.022;quad([[W+e,t,D],[W+e,t,0],[W+e,H,0],[W+e,H,D]],board);quad([[W,t,-e],[0,t,-e],[0,H,-e],[W,H,-e]],board)
    quad([[W,t-.003,-e],[0,t-.003,-e],[0,t,-e],[W,t,-e]],0x3a4044);quad([[0,t-.003,D+e],[W,t-.003,D+e],[W,t,D+e],[0,t,D+e]],0x3a4044)
    quad([[.016,lo,-e],[0,lo,-e],[0,t,-e],[.016,t,-e]],ART);quad([[.019,lo,-e],[.016,lo,-e],[.016,t,-e],[.019,t,-e]],0x2a2e31)
    quad([[0,lo,D+e],[.012,lo,D+e],[.012,t,D+e],[0,t,D+e]],ART)
    const face=rect(0,W,lo,H),holes=mouths(j),all=[face,...holes].flat()
    for(const f of T.ShapeUtils.triangulateShape(face.slice(),holes.map(q=>q.slice().reverse())))body.poly(f.map(k=>[face,...holes.map(q=>q.slice().reverse())].flat()[k]).map(p=>v(p.x,p.y,D)),board)
    for(const q of holes){
      q.forEach((p,i)=>{const n=q[(i+1)%q.length];body.poly([v(p.x,p.y,D),v(n.x,n.y,D),v(n.x,n.y,D-.018),v(p.x,p.y,D-.018)],board);body.poly([v(p.x,p.y,D-.018),v(n.x,n.y,D-.018),v(n.x,n.y,D-.2),v(p.x,p.y,D-.2)],0x15181b)})
      const c=q.map(p=>v(p.x,p.y,D-.2));for(const f of T.ShapeUtils.triangulateShape(q.slice(),[]))body.poly(f.map(k=>c[k]),0x0c0e10)
    }
    // 裏の絵。左の側面に塗り重ねる
    ink.poly([[-.0005,lo,0],[-.0005,lo,D],[-.0005,H,D],[-.0005,H,0]].map(p=>v(...p)),ART)
    for(const [hex,p]of pictures()[j])for(let i=0;i<p.length;i+=6)ink.tri(v(-.0005,H-p[i+1]*H,p[i]*D),v(-.0005,H-p[i+3]*H,p[i+2]*D),v(-.0005,H-p[i+5]*H,p[i+4]*D),hex)
    ink.poly([[-.0005,H-.025,0],[-.0005,H-.025,D],[-.0005,H-.022,D],[-.0005,H-.022,0]].map(p=>v(...p)),0x5a6064);ink.poly([[-.0005,H-.022,0],[-.0005,H-.022,D],[-.0005,H,D],[-.0005,H,0]].map(p=>v(...p)),board)
    // 正面の札
    const Z=D+.0005,flat=(q,hex)=>ink.poly(q.map(p=>v(p.x,p.y,Z)),hex),lt=new T.Vector2(.01,.847),rb=new T.Vector2(.464,.543)
    flat(rect(lt.x,rb.x,rb.y,lt.y),plate)
    const text=(s,cx,y,size,weight,max)=>{const g=[...s].map(c=>glyph(weight,c)),w=g.reduce((n,q)=>n+q.w,0)*size,k=Math.min(1,max/w);let u=cx-w*k/2
      for(const q of g){for(const f of q.f)ink.poly(f.map(p=>v(u+p.x*size*k,y+p.y*size,Z)),WHITE);u+=q.w*size*k}}
    const cx=(lt.x+rb.x)/2
    codes.forEach((i,n)=>{
      const two=codes.length>1,X=cx+(two?(n?.105:-.105):0),k=two?.00095:.00112,[ja,en]=captions[i]
      for(const [f,hex]of iconOf(i))for(const t of f)ink.poly([t[0],t[2],t[1]].map(p=>v(X+p.x*k,.75-p.y*k,Z)),hex===0x16181c?WHITE:plate)
      text(ja,X,.622,.036,700,two?.19:.4);text(en,X,.585,.02,400,two?.19:.38)
    })
    for(const [k,l,r,b,t,hex]of tags)if(k===j)flat(rect(l,r,b,t),hex)
      else if(k==='art'&&j===6)ink.poly([[-.0005,b,l],[-.0005,b,r],[-.0005,t,r],[-.0005,t,l]].map(p=>v(...p)),hex)
    shapes.push([x+W/2,z+D/2,W,D])
  }
  return {body:body.done(),ink:ink.done(),shapes}
}

// ---- 置き場所 [左端の左後ろの角のX,Z, 正面の向き(rad、東から南へ), 横の送り, 前への送り, 貼った札]
const YELLOW=0xecd15a,CARD=0xe0e5e8,CODE=0xb4b7bb
export const sortRows=[
  [-280.298,-162.806,2.8204,0.4881,0.5568,[[1,.18,.46,1.31,1.53,CODE],[1,.06,.18,1.157,1.387,YELLOW],[3,.017,.145,1.181,1.387,YELLOW],[3,.155,.44,1.181,1.392,CARD],[5,.205,.355,1.224,1.406,CARD],['art',.215,.555,1.353,1.483,CODE]]] /* 551 552 553 */,
  [312.461,-87.246,-1.1562,0.4813,0.5470,[[1,.035,.16,1.31,1.511,YELLOW],[3,.16,.3,1.339,1.511,CARD],[5,.155,.29,1.349,1.521,CARD]]] /* 611 612 613 */,
  [-154.810,-285.297,0.2662,0.4713,0.5477,[[1,.04,.16,1.253,1.473,YELLOW],[3,.03,.16,1.272,1.492,YELLOW],[3,.19,.32,1.301,1.483,CARD]]] /* 527 528 */,
  [227.061,227.021,-0.0826,0.4784,0.5484,[]] /* 76番の測量 */
]
export function sortBins(scene,light,list=sortRows){
  const board=light.material(10,null,TINT,true),paint=light.material(10,null,TINT,true)
  board.vertexColors=paint.vertexColors=true
  const line='if(kind==10||kind==11){',start='void main(){'
  if(!board.fragmentShader.includes(line)||!board.fragmentShader.includes(start))throw Error('再生板のまだらを入れる行が無い')
  // 1cmほどの破片を固めた板。破片が画素より小さくなる距離では平均の色にする
  board.fragmentShader=board.fragmentShader.replace(start,`float sortHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float sortNoise(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(sortHash(i),sortHash(i+vec2(1,0)),f.x),mix(sortHash(i+vec2(0,1)),sortHash(i+vec2(1,1)),f.x),f.y);}
`+start).replace(line,`{
      vec2 q=vec2(dot(P.xz,vec2(.83,.71)),P.y+dot(P.xz,vec2(.21,-.17)));
      float wide=max(fwidth(q.x),fwidth(q.y));
      float a=sortNoise(q*mat2(.8,.6,-.6,.8)*vec2(85.,140.)),b=sortNoise(q*mat2(.6,-.8,.8,.6)*vec2(180.,110.)+7.);
      float near=1.-smoothstep(.003,.011,wide),pale=smoothstep(.66,.9,a);
      base=base*(1.+near*(.10*pale-.17*smoothstep(.62,.9,b)+.05*(a-.5)))+.022*near*pale;
      // 灰色の背面は、色とりどりの破片（赤、青、緑、黄、黒、白）を固めた板。破片は8mmほどで、平均の色は変えない
      float top=max(base.r,max(base.g,base.b)),low=min(base.r,min(base.g,base.b));
      if(near>0.&&low>top*.86&&top<.97){
        vec2 u=q*mat2(.88,.47,-.47,.88)*vec2(105.,215.)+1.1*vec2(b,a),c=floor(u);float h=sortHash(c+3.),k=sortHash(c+41.);
        vec2 o=fract(u)-.5-.35*(vec2(sortHash(c+11.),sortHash(c+23.))-.5);
        vec3 chip=k<.2?vec3(.42,.6,1.15):k<.34?vec3(1.1,.38,.42):k<.48?vec3(.4,.85,.6):k<.6?vec3(1.25,1.05,.4):k<.78?vec3(.3,.3,.34):vec3(1.45);
        base=mix(base*(1.+.05*near),base*chip,near*step(.5,h)*(1.-smoothstep(.05+.16*k*h,.2,dot(o,o)))*.5);
      }
    }
    `+line)
  // 絵と札は本体の後に、三角形の順のまま塗り重ねる。同じ平面なので奥行きは書かない
  paint.depthWrite=false;paint.polygonOffset=true;paint.polygonOffsetFactor=-2;paint.polygonOffsetUnits=-4
  const items=list.map(([x,z,t,px,pz,tags])=>{const s=Math.sin(t),c=Math.cos(t),u=3*px+W/2,w=3*pz+D/2;return {x,z,t,px,pz,tags,cx:x+s*u+c*w,cz:z-c*u+s*w,g:null}})
  return p=>{
    for(const e of items){
      const on=Math.hypot(p.x-e.cx,p.y,p.z-e.cz)<100
      if(on&&!e.g){
        const q=sortGeometry(e.px,e.pz,e.tags),g=e.g=new T.Group();g.name='色付きの7分別の箱';g.position.set(e.x,0,e.z);g.rotation.y=Math.PI/2-e.t
        const a=new T.Mesh(q.body,board),b=new T.Mesh(q.ink,paint);a.name='再生板の箱';b.name='輪郭の絵と札';b.renderOrder=1;g.add(a,b)
        const ao=contacts(g);for(const [x,z,w,l]of q.shapes)ao(x,z,w,l,.57,0,.003,.27);ao.add();scene.add(g)
      }
      if(e.g)e.g.visible=on
    }
  }
}
