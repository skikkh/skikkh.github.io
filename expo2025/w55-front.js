// 西ゲート施設 東棟2（W55）の広場側。協会360度実写 West-46（963-2・3）と West-47（964-2・3）の
// 二地点から逆算した位置と、entry-runs.js の会期中点群の断面を合わせる。u は壁の長手、d は壁面から室内へ。
// 外装は同じ仕様の西棟2を日中に写した来場写真でも確かめた、横に流れる濃灰の石目調。
import {elevation} from './gate-room-kit.js'
// 正午の日射は暖色に寄るため、外壁は実写の無彩色（日中の西棟2 約#5a5c5c～#777572）になるよう青みを補う。
export const tone={
  wall:0x656974,parapet:0x6a6e79,trim:0x1c1c1f,soffit:0x3b3a3c,flash:0x9b9994,roof:0x6f7070,
  steel:0x4a525c,base:0x6c6e72,door:0x46505a,leaf:0x4b5661,beige:0xa89c88,beigeDark:0x8c8172,ceiling:0xcfcac0,black:0x17181b
}
// 建物は入隅をもつL字形。軒の外形は元の測量の輪郭。壁は、広場側と翼棟の先端で軒から約90cm、
// 入隅側で約60cm、両横と背面で約40cm引っ込む（963・964 の壁の端と自販機の背面から）。
const eaves={right:24.204,back:-11.39,left:-24.14,wing:18.9,inner:-13.656,front:.897}
const walls={right:23.84,back:-10.94,left:-23.69,wing:18,inner:-14.25,front:0}
// 案内板の左右端。点群にある開口の幅を物差しにした、二地点の平均。上端は開口の上端とそろう。
export const boards=[[2.05,2.66],[5.48,6.08],[12.55,13.14]]
export const mural=[15.29,18.85,.45,2.55]
// 翼棟の入隅側にある黒い鋼製扉（壁からの距離）。奥は関係者用なので閉じた姿だけ。
export const staffDoor=[1.95,2.95]
// 天井灯 [u0,u1,d0,d1,y0,y1]。女性用と男性用の入口は、開口の上に2つ並ぶ灯具が両地点から見える。
export const lamps=[
  ...[3.46,10.66].flatMap(u=>[[u+.13,u+.4,.36,.48,2.1,2.15],[u+.67,u+.94,.36,.48,2.1,2.15]]),
  [-12.4,-12.02,.5,.62,2.1,2.15],[22.8,23.22,1.6,1.72,2.1,2.15],
  // 翼棟の正面、門扉の上に見える横長の白い灯具。
  [-19.5,-18.85,-18.09,-18,2.4,2.49]
]
// 入隅から時計回りに、元の外形へ置き換える範囲を判定する。
export function outline(u,d){
  const w=-d
  return u>-24.35&&u<24.36&&w>-11.56&&w<1.08||u>-24.35&&u<-13.4&&w>-11.56&&w<19.1
}
export function facade(kit,o,pos){
  const {side,front}=elevation(kit,{pos})
  const {head,cap,opening}=o
  const p3=(u,d,y)=>{const [x,z]=pos(u,d);return [x,y,z]}
  const e=eaves,q=walls,at2=(u,w)=>pos(u,-w)
  // u一定またはw一定の壁を、外側の面が指定位置に来るように置く。n は外向き。
  function run(a,b,n,y0,y1,t,col,kind){
    const s=[a,b].map(([u,w])=>at2(u-n[0]*t/2,w-n[1]*t/2))
    kit.strip(s[0],s[1],y0,y1,t,col,kind)
  }
  const ring=(c)=>[
    [[c.inner,c.front],[c.right,c.front],[0,1]],[[c.right,c.front],[c.right,c.back],[1,0]],
    [[c.right,c.back],[c.left,c.back],[0,-1]],[[c.left,c.back],[c.left,c.wing],[-1,0]],
    [[c.left,c.wing],[c.inner,c.wing],[0,1]],[[c.inner,c.wing],[c.inner,c.front],[1,0]]]
  const lip=head+.1
  for(const [a,b,n] of ring(e)){
    // 軒の立ち上がり、天端の笠木、下端の黒い見切り。
    run(a,b,n,lip,cap-.03,.3,tone.parapet,'石目')
    const grow=([u,w],k)=>[u+n[0]*k,w+n[1]*k]
    run(grow(a,.014),grow(b,.014),n,cap-.03,cap+.012,.33,tone.trim,'扉')
    run(a,b,n,head,lip,.07,tone.trim,'普通')
  }
  // 軒裏と屋上。屋上面は元の測量の高さ3.71m。
  const roof=[[e.inner-.1,e.front-.1],[e.right-.1,e.front-.1],[e.right-.1,e.back+.1],[e.left+.1,e.back+.1],[e.left+.1,e.wing-.1],[e.inner-.1,e.wing-.1]].map(v=>at2(...v))
  kit.slab(roof,head+.02,head+.075,tone.soffit)
  kit.slab(roof,3.64,3.71,tone.roof)
  // 広場側以外の壁。入隅側の扉だけを開ける。
  const lower=(a,b,n,y0=null)=>run(a,b,n,y0??-.03,head+.02,.1,tone.wall,'石目')
  lower([q.right,q.front-.123],[q.right,q.back],[1,0]);lower([q.right,q.back],[q.left,q.back],[0,-1])
  lower([q.left,q.back],[q.left,q.wing],[-1,0]);lower([q.left,q.wing],[q.inner,q.wing],[0,1])
  const [da,db]=staffDoor
  lower([q.inner,q.wing],[q.inner,db],[1,0]);lower([q.inner,da],[q.inner,q.front],[1,0])
  run([q.inner,db],[q.inner,da],[1,0],opening,head+.02,.1,tone.wall,'石目')
  run([q.inner-.07,db],[q.inner-.07,da],[1,0],0,opening,.05,tone.black,'扉')
  for(const w of [da,db])kit.strip(at2(q.inner-.12,w),at2(q.inner+.012,w),0,opening,.05,tone.steel,'鋼板')
  kit.pipe(p3(q.inner-.03,-da-.1,1),p3(q.inner-.03,-da-.24,1),.011,0x9a9b9a,'鋼板',8)
  for(const [a,b,n] of [[[q.right,-.1],[q.right,q.back],[1,0]],[[q.left,q.wing],[q.inner,q.wing],[0,1]],[[q.inner,q.wing],[q.inner,db],[1,0]],[[q.inner,da],[q.inner,0],[1,0]]])
    run([a[0]+n[0]*.012,a[1]+n[1]*.012],[b[0]+n[0]*.012,b[1]+n[1]*.012],n,.01,.06,.03,tone.flash,'扉')
  // 背面の3連の開口。元の測量の位置に閉じた黒い鋼板戸だけを置く。
  for(const [a,b] of [[-21.2,-19.9],[-19.84,-17.92],[-17.86,-16.15]])run([a,q.back-.02],[b,q.back-.02],[0,-1],.3,2.4,.05,0x33363b,'扉')
  const l=q.inner,end=q.right
  const holes=o.mouths.map(([a,b])=>[a,b])
  let at=l
  for(const [a,b] of [...holes,[end,end]]){
    if(a-at>.01){
      front(at,a,.061,null,opening,tone.wall,.122,'石目')
      // 足元の灰色の巾木（来場者の昼の写真で高さ約11cm）と、舗装に接する暗い目地。
      front(at,a,-.022,.01,.115,tone.base,.044,'扉');front(at,a,-.004,.115,.125,0x2a2a2c,.012)
      front(at,a,-.004,-.02,.01,0x4a4846,.02)
    }
    at=b
  }
  front(l,end,.061,opening,head+.02,tone.wall,.122,'石目')
  o.mouths.forEach((m,i)=>recess(m,i))
  function frame(a,b,depth){
    for(const [u,k] of [[a,1],[b,-1]])side(u+k*.018,-.014,depth,0,opening,tone.steel,.036,'扉')
    front(a,b,depth/2-.007,opening-.036,opening,tone.steel,depth+.014,'扉')
  }
  function recess([a,b,d,left,right,back],i){
    const lo=left??a,hi=right??b,room=d>.6
    kit.slab([pos(lo,-.012),pos(hi,-.012),pos(hi,d),pos(lo,d)],-.029,.009,room?0x7d7970:0x716f6b,'床')
    if(!room){
      // 多目的室の引戸。閉まった姿だけを再現し、室内は作らない。
      frame(a,b,d-.05)
      const flip=i===3?-1:1,c=(a+b)/2,w=b-a,at=u=>c+flip*u*w
      front(a+.036,b-.036,d-.02,.012,opening-.036,tone.door,.045,'扉')
      front(a+.036,b-.036,d-.049,opening-.16,opening-.036,tone.leaf,.02,'扉')
      const bar=at(.435)
      kit.pipe(p3(bar,d-.095,.72),p3(bar,d-.095,1.32),.014,0xb8b8b6,'鋼板',10)
      for(const y of [.76,1.28])kit.pipe(p3(bar,d-.095,y),p3(bar,d-.043,y),.009,0xb8b8b6,'鋼板',8)
      // 取っ手の上の白い表示と四角い札、下の錠。戸の下の通気の羽板。
      const f=d-.046,near=at(.36),mark=(u,y,w,h,col)=>front(u-w/2,u+w/2,f,y-h/2,y+h/2,col,.01,'扉')
      mark(bar,1.68,.05,.1,0xdfe1e0);mark(bar,1.47,.07,.08,0x9aa0a5);mark(bar,1.47,.045,.055,tone.door)
      mark(bar,.61,.05,.075,0xe2e3e2);mark(bar,.53,.045,.05,0x8c5a50)
      for(let j=0;j<7;j++){const y=.085+j*.046,l=flip>0?a+.13:a+.2;front(l,l+.44,f-.004,y,y+.014,0x2f363d,.012,'扉');front(l,l+.44,f-.01,y+.014,y+.03,tone.leaf,.014,'扉')}
      return
    }
    // 袖壁から中は明るいベージュ。点群で面を確認した範囲だけを囲む。
    frame(a,b,.13)
    const h=opening+.02
    if(lo<a)front(lo,a,.155,null,h,tone.beige,.05,'室内')
    if(hi>b)front(b,hi,.155,null,h,tone.beige,.05,'室内')
    side(lo-.03,.13,d,null,h,tone.beige,.06,'室内')
    side(hi+.03,.13,d,null,h,tone.beigeDark,.06,'室内')
    front(lo,hi,(back??d)+.03,null,h,tone.beige,.06,'室内')
    front(lo,hi,(back??d)-.004,0,.07,0x55504a,.012)
    for(const [u,k] of [[lo,1],[hi,-1]])side(u+k*.004,.14,d,0,.07,0x55504a,.012)
    kit.slab([pos(lo,.13),pos(hi,.13),pos(hi,d),pos(lo,d)],h,h+.05,tone.ceiling,'室内')
    if(i===4){
      // 男性用の入口の左の壁。板の継ぎ目、灯りの受け、赤い丸札、青い札（絵は読めないので無地）。来場者の写真から。
      const wall=(z,y,w,t,col,e=.012)=>side(lo+e/2,z-w/2,z+w/2,y-t/2,y+t/2,col,e,'室内')
      for(const z of [1.45,3.19])wall(z,1.08,.006,2.1,0x8f8371,.003)
      wall(.61,1.85,.12,.11,0xb9ad93);wall(.905,1.86,.14,.13,0xb9ad93);wall(3.04,1.68,.16,.13,0x9f9a90)
      kit.pipe(p3(lo,.7,.93),p3(lo+.008,.7,.93),.075,0xb9222a,'室内',20)
      wall(1.67,1.27,.2,.13,0x1f4fb0,.006);for(const [z,y]of [[1.11,1.08],[2.29,1.46]])kit.pipe(p3(lo,z,y),p3(lo+.02,z,y),.014,0x55504a,'室内',10)
    }
  }
  return {side,front,p3}
}
// 外壁の石目。横方向に長い濃淡を三つの周期で重ね、近距離だけ細かな凹凸を足す。
export const stone=`
    vec2 f=vec2(P.x*n.z-P.z*n.x,P.y);
    float broad=texture2D(grain,f*vec2(.083,.61)).g;
    float layer=texture2D(grain,f*vec2(.29,2.37)+vec2(.17,.43)).r;
    float chip=texture2D(grain,f*vec2(1.13,6.1)+vec2(.61,.09)).b;
    float near=1.-smoothstep(5.,26.,dist);
    float wide=1.-smoothstep(45.,120.,dist);
    base*=1.+wide*(.34*(broad-.5)+.52*(layer-.5))+near*.46*(chip-.5);
    float course=abs(fract(P.y/.455+.31)-.5)*.455;
    base*=1.-near*.13*(1.-smoothstep(.0011,.0042+fwidth(P.y),.2275-course));
    gloss=.062;`
export const finishes={
  石目:stone,
  扉:`
    base*=.94+.12*texture2D(grain,vec2(P.x+P.z,P.y)*.7).g;
    gloss=.21;`,
  室内:`
    base*=.95+.08*sampleGrit.g;
    gloss=.12;`,
  床:`
    base*=.82+.3*sampleGrit.b;
    gloss=.088;`
}
// 仕上げごとにシェーダーを分けると、地上へ降りた最初の一枚の準備が長くなる。
// 全部を一つのソースに入れ、番号の uniform で切り替えて同じプログラムを使う。
let shared=null
export function dress(item,maps=[finishes]){
  const list=shared??=maps.flatMap(m=>Object.entries(m))
  const code=list.map(([,body],i)=>`if(w55Finish==${i}){${body}}`).join('else ')
  const lit=key=>list.findIndex(([k])=>k===key)
  for(const [i,[key]] of list.entries()){
    const mat=item.group.getObjectByName(key)?.material
    if(!mat)continue
    mat.uniforms.w55Finish={value:i}
    mat.fragmentShader='uniform int w55Finish;\n'+mat.fragmentShader.replace('base*=.89+tile*.237;',code)
      // 会期中の外壁の下端に緑の付着は写っていない。
      .replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
      // 入口の内側は夜、天井灯に照らされる。
      .replace('gl_FragColor=vec4(clamp(haze(result,P)',`if(w55Finish==${lit('室内')}||w55Finish==${lit('床')})
        result=max(result,base*vec3(1.,.93,.79)*(w55Finish==${lit('床')}?.4:.74)*max(night,smoothstep(.022,.792,after)));
      gl_FragColor=vec4(clamp(haze(result,P)`)
  }
  return item
}
