// B18-1 未来型チャレンジショップ。座標は event-walls の u（北）、高さ、v（東）。
// Mori-51 と来場者の写真 310809275・313710901 等で確認した、東の非開口部だけを扱う。
import * as T from './lib/three.module.min.js'
import {red,rim,potato} from './farm-letter.js'

export function farmEnd(ctx,section,words,sample){
  const {face,info}=ctx
  // 庇以外は、下端のコンクリート、踏板、床を含めない。離れた同名の店や別版の面を消さない。
  const tops=section(ctx,18,t=>t.every(([x,y,z])=>x>=3.92&&x<=4.044&&y>=2.51&&y<=2.80&&z>=-3.37&&z<=4.36)
    &&Math.max(...t.map(q=>q[2]))-Math.min(...t.map(q=>q[2]))>1.66,16)
  const slats=section(ctx,18,t=>t.every(([u,y,v])=>u>4.024&&u<4.037&&v>4.39&&v<6.24&&(y>.5&&y<2.96||y>3.24&&y<5.67)),4)
  const edge=section(ctx,18,t=>t.every(([u,y,v])=>u>3.95&&u<4.82&&v>7.538&&v<7.81&&y>-.04&&y<1.37)
    &&t.some(p=>p[1]>.31),176)
  const wall=section(ctx,18,t=>t.every(([u,y,v])=>u>4.16&&u<8.79&&Math.abs(v-6.387)<.016&&y>.27&&y<5.93)
    &&t.some(p=>p[0]>8.7)&&t.some(p=>p[0]<4.19),2)
  if(!tops||!slats||!edge||!wall)return
  const g=ctx.meshes.find(m=>m.userData.label==='3-18-0').geometry
  if(![tops,slats,edge,wall].every(part=>part.rows.every(([j])=>g.attributes.venue.getX(g.index.getX(j))===info.venue)))return
  const groups=info.farm=[]
  const end=id=>groups.push([info.count(),id])
  for(const [,t]of tops.rows)face(...t,t.some(q=>q[1]>2.77)?0xb82f40:0x922636)
  end(0)
  container(ctx,end)
  rail(ctx,end,edge.rows)
  signs(ctx,words,end)
  foliage(ctx,sample)
  end(8)
  for(const part of [tops,slats,edge,wall])part.remove()
  return true
}

// 薄い鋼の枠・留め。頂点は正面、面取り、側面の順。面の内側に入る裏蓋は省く。
function casing({quad},l,r,b,t,z,d,w,color,bevel,side){
  const ring=(a,h)=>[[l+a,b+a,h],[r-a,b+a,h],[r-a,t-a,h],[l+a,t-a,h]]
  const outer=ring(0,d-w),inner=ring(w,d),back=ring(0,z)
  quad(...inner,color)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    quad(outer[i],outer[j],inner[j],inner[i],bevel)
    quad(back[i],back[j],outer[j],outer[i],side)
  }
}

function container(ctx,end){
  const {front,block,quad}=ctx
  front(4.179,8.765,.279,5.912,6.388,0x17171c)
  // 既設の基礎と妻壁との間を鋼板の折返しで閉じる。
  quad([4.179,.279,6.382],[4.179,.279,6.401],[8.765,.279,6.401],[8.765,.279,6.382],0x1f1d22)
  end(0)
  // 正面は波形の貨物コンテナではなく、上下二段・左右各二面、各面の中央にも細い合わせ目。
  for(const [l,r]of [[4.298,6.373],[6.562,8.643]])for(const [b,t]of [[.281,2.971],[3.158,5.779]]){
    const m=(l+r)/2
    for(const [x,X]of [[l+.026,m-.007],[m+.007,r-.026]]){
      casing(ctx,x,X,b+.01,t-.015,6.386,6.401,.004,0x28272c,0x323137,0x151419)
    }
  }
  end(1)
  for(const [l,r]of [[4.298,6.373],[6.562,8.643]])for(const [b,t]of [[.281,2.971],[3.158,5.779]]){
    const m=(l+r)/2
    for(const x of [l+.02,m-.024,m+.024,r-.02])casing(ctx,x-.01,x+.01,b,t,6.387,6.412,.003,0x2d2b30,0x3e3d41,0x151418)
    for(const x of [l+.008,r-.008])block(x-.008,x+.008,b,t,6.386,6.421,0x1e1e23)
  }
  for(const [l,r]of [[4.18,4.298],[6.373,6.562],[8.643,8.765]])for(const [b,t]of [[.279,2.97],[3.158,5.779]]){
    casing(ctx,l,r,b,t,6.373,6.446,.006,0x222227,0x393940,0x18181d)
    if(l===6.373)front(6.465,6.47,b,t,6.447,0x15151a)
  }
  for(const [b,t]of [[2.97,3.158],[5.779,5.912]]){
    casing(ctx,4.179,8.765,b,t,6.372,6.47,.007,0x25252b,0x37373d,0x17171b)
    front(6.465,6.47,b+.007,t-.007,6.471,0x19191e)
  }
  // 端部の黒い見切りと上下の横羽板。上下とも焼付けの縞の元の面を外し、奥板との間を空ける。
  for(const [b,t]of [[.504,2.95],[3.247,5.665]]){
    const a=4.396,v=6.227
    block(4.025,4.049,b,t,a,v,0x1c191b)
    for(const q of [a,v-.034])block(3.995,4.062,b,t,q,q+.034,0x30282a)
    const pitch=(t-b)/23
    for(let j=0;j<23;j++){
      const y=b+(j+.52)*pitch
      const p=[[3.978,y-.036],[3.991,y+.03],[4.048,y+.036],[4.048,y-.022]]
      const A=p.map(([x,y])=>[x,y,a+.034]),B=p.map(([x,y])=>[x,y,v-.034])
      for(let i=0;i<3;i++){
        const n=[0,1,3][i],k=(n+1)%4
        quad(A[n],B[n],B[k],A[k],[0x865747,0xa97b64,0x4e3029][i])
      }
    }
  }
  end(2)
  for(const x of [4.891,7.841]){
    casing(ctx,x-.144,x+.144,2.612,2.89,6.397,6.452,.009,0x1c1a20,0x333037,0x141316)
    // 傾斜する本体。上側の折り返し、下面の縁、内側の拡散板。
    const points=[[.176,2.881,6.453],[.178,2.876,6.536],
      [.192,2.628,6.619],[.197,2.604,6.622],[.197,2.6,6.428],[.176,2.867,6.428]]
    const p=(i,s)=>[x+points[i][0]*s,points[i][1],points[i][2]]
    for(const [a,b,color]of [[0,1,0x37363a],[1,2,0x252327],[2,3,0x303035],[4,5,0x19181c],[5,0,0x26262c]]){
      quad(p(a,-1),p(a,1),p(b,1),p(b,-1),color)
    }
    for(const s of [-1,1])for(let i=1;i<=4;i++)ctx.face(p(0,s),p(i,s),p(i+1,s),0x1c1b20)
    const lens=[[-.171,6.594],[.171,6.594],[.171,6.463],[-.171,6.463]].map(([u,v])=>[x+u,2.61,v])
    const outer=[p(3,-1),p(3,1),p(4,1),p(4,-1)]
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      quad(outer[i],outer[j],lens[j],lens[i],0x18171b)
    }
    end(2)
    quad(...lens,0xd6ceba)
    end(3)
  }
}

function rail(ctx,end,rows){
  // 古い白い枠と黒い管を交換。段の投影外にある柱底・笠木と、斜めに下がる戻り付きの細い握り。
  const {block,quad}=ctx
  for(const [l,r]of [[4.177,4.26],[4.531,4.618]]){
    casing(ctx,l,r,.129,1.308,7.634,7.804,.005,0x854936,0x9c624b,0x613629)
    quad([l,.129,7.634],[r,.129,7.634],[r,1.308,7.634],[l,1.308,7.634],0x794131)
  }
  casing(ctx,4.17,4.625,1.308,1.359,7.628,7.809,.005,0x854936,0x995e49,0x6e3f30)
  quad([4.17,1.308,7.628],[4.625,1.308,7.628],[4.625,1.359,7.628],[4.17,1.359,7.628],0x794131)
  // 右脚を基礎までつなぐ旧面は踏板以下を原位置で継ぐ。既存の踏板・正面の幕板には重ねない。
  for(const [,tri]of rows)if(tri.some(p=>p[1]<0)){
    const [a,b,c]=tri.slice().sort((p,q)=>p[1]-q[1])
    const t=(b[1]-a[1])/(c[1]-a[1])
    ctx.face(a,b,a.map((v,i)=>v+(c[i]-v)*t),0x6c3b30)
  }
  end(4)
  // 東側の斜行する管。端の曲がりと支えは元の金具の取付高さから。
  const path=[[4.009,1.062],[4.009,1.15],[4.021,1.19],[4.047,1.217],[4.082,1.234],[4.137,1.24],
    [4.675,1.162],[4.705,1.152],[4.728,1.134],[4.744,1.111],[4.751,1.078],[4.751,1.015]]
  const tube=path.map(([u,y],i)=>{
    const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)],angle=Math.atan2(d-b,c-a)
    return Array.from({length:10},(_,j)=>{
      const th=Math.PI*j/5,r=.021*Math.cos(th)
      return [u+r*Math.sin(angle),y-r*Math.cos(angle),7.589+.021*Math.sin(th)]
    })
  })
  for(let i=1;i<tube.length;i++)for(let j=0;j<10;j++){
    const k=(j+1)%10
    quad(tube[i-1][j],tube[i-1][k],tube[i][k],tube[i][j],0x4f4947)
  }
  for(const [i,[u,y]]of path.entries())if(i===0||i===path.length-1)for(let j=0;j<10;j++)ctx.face([u,y,7.589],tube[i][j],tube[i][(j+1)%10],0x423e3d)
  for(const x of [4.224,4.575]){
    const h=1.24-(x-4.137)*.145
    block(x-.014,x+.014,h-.103,h,7.577,7.602,0x474241)
    block(x-.014,x+.014,h-.103,h-.08,7.599,7.637,0x514c4a)
  }
  end(2)
}

// 赤文字、白縁、芋と両脇の白い輪郭、英字を同じ座標から立体と縮小用の被覆率に展開する。
// 小口を含め建物の共通の一描画に収め、縮小用には写真もフォントも使わない。
function signs(ctx,words,end){
  const {face,quad,info}=ctx
  const canvas=globalThis.document?.createElement?.('canvas')
  if(canvas){canvas.width=384;canvas.height=768}
  const mask=canvas?.getContext?.('2d',{alpha:false})
  if(mask){mask.fillStyle='#000';mask.fillRect(0,0,384,768);info.farmMask=canvas}
  const contour=(sets,xy,id,color,z,back,edge)=>{
    for(const paths of sets){
      const loops=paths.map(a=>{
        const list=[]
        for(let i=0;i<a.length;i+=2)list.push(new T.Vector2(...xy(a[i],a[i+1])))
        return list
      })
      const tris=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),pts=loops.flat().map(p=>[p.x,p.y,z])
      if(mask){
        mask.fillStyle=id===5?'#f00':id===7?'#00f':'#0f0'
        mask.beginPath()
      }
      for(const loop of loops){
        for(let i=0;i<loop.length;i++){
          const p=loop[i],q=loop[(i+1)%loop.length]
          if(mask){
            const x=(p.x-4.34)*200,y=768-(p.y-.9-(id===7?0:1.1))*200
            if(i)mask.lineTo(x,y)
            else mask.moveTo(x,y)
          }
          quad([p.x,p.y,back],[q.x,q.y,back],[q.x,q.y,z],[p.x,p.y,z],edge)
        }
        if(mask)mask.closePath()
      }
      end(9)
      for(const [i,j,k]of tris){
        const [a,b,c]=[pts[i],pts[j],pts[k]]
        if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>2e-8)face(a,b,c,color)
      }
      end(id)
      if(mask)mask.fill('evenodd')
    }
  }
  const label=(x,y)=>[4.571+x*.001459,5.513-y*.001477]
  contour(rim,label,6,0xfff8eb,6.497,6.401,0x827973)
  contour(red,label,5,0xd51a2d,6.506,6.497,0x922630)
  contour(potato,(x,y)=>[4.524+x*.001665,5.527-y*.00146],10,0xfffbef,6.497,6.401,0x998f84)
  // 左の三つと右の大小二つは遠望と接写で一致する外形のみ。露出で消えた中の細線は足さない。
  for(const [x,y,w,h,a]of [[4.981,5.39,.078,.097,-.39],[4.847,5.279,.066,.068,-.3],
    [4.983,5.225,.073,.08,.21],[5.723,5.34,.097,.098,.27],[5.624,5.19,.066,.069,-.38]]){
    const oval=r=>Array.from({length:22},(_,i)=>[r*Math.cos(i*Math.PI/11),r*Math.sin(i*Math.PI/11)]).flat()
    contour([[oval(1),oval(.79)]],(u,v)=>[x+u*w*Math.cos(a)-v*h*Math.sin(a),y+u*w*Math.sin(a)+v*h*Math.cos(a)],
      10,0xfffaed,6.497,6.401,0x998f84)
  }
  for(const [word,right,h,H]of [['Sweet Potato',6.012,2.293,2.518],['& Strawberry',5.987,1.991,2.217],
    ['& Apple',5.399,1.714,1.934],['Lapoppo farm',6.063,1.420,1.649],['to the table',5.813,1.181,1.389]]){
    const [w,k,items]=words[word]
    contour(items,(x,y)=>[4.511+x/w*(right-4.511),H-y/k*(H-h)],7,0xfffbf4,6.423,6.401,0xa59e95)
  }
}

// Mori-51 の 5 度ごとの内径、外径、明度。接写で見える上左をつなぎ、文字の先端に逃げを取る。
// 暗い奥の葉群、手前に伸びる枝葉、円い実と芋を別々の奥行きに置く。
function foliage({quad,face},sample){
  const n=sample.length,tau=Math.PI*2,cx=5.345,cy=4.769
  let seed=1801138
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>8)/16777216
  const point=(a,r,z)=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z]
  const profile=i=>sample[(i+n)%n]||[724,997,66]
  const sections=sample.map((_,i)=>{
    const [lo,hi]=profile(i),[l,h]=profile(i-1),[L,H]=profile(i+1)
    const inner=Math.max(i>=10&&i<=28?.859:i>=28&&i<=36?.792:.748,(2*lo+l+L)*.00025)
    const outer=Math.max(inner+.186,(2*hi+h+H)*.00025)
    return [inner,outer]
  })
  const rings=sections.map(([lo,hi],i)=>{
    const angle=i*tau/n
    return [[lo+.016,6.405],[lo,6.463],[lo+.021,6.514],[lo*.57+hi*.43,6.537+rand()*.013],
      [hi-.037,6.52],[hi,6.474],[hi-.024,6.403]].map(([r,z])=>point(angle,r,z))
  })
  const dark=[0x102715,0x18371d,0x214924,0x254424,0x1e3d20,0x142b18]
  const mid=[0x224b28,0x2c602e,0x3f7137,0x35682f,0x568036,0x416e33,0x255431,0x627e34]
  const pale=[0x416937,0x467b3b,0x65914d,0x578744,0x76994a,0x638840,0x387144,0x94a852]
  for(let i=0;i<n;i++){
    const here=rings[i],next=rings[(i+1)%n]
    for(let k=0;k<6;k++)quad(here[k],here[k+1],next[k+1],next[k],dark[k])
  }
  // 葉の中央の折れ目。両面は同じ稜を共有して色が切り替わる。
  function leaf(o,t,w,f){
    const [x,y,z]=o,[u,v,d]=t,k=w/Math.hypot(u-x,v-y)
    const a=x*.52+u*.48,b=y*.52+v*.48,c=(z+d)*.5
    const ridge=[a,b,c+w*.47],l=[a-(v-y)*k,b+(u-x)*k,c],r=[2*a-l[0],2*b-l[1],c]
    quad(o,r,ridge,l,mid[f]);quad(ridge,r,t,l,pale[f])
  }
  for(let i=0;i<n;i++){
    const [lo,hi]=sections[i],lit=profile(i)[2]
    for(let j=0;j<4;j++){
      const a=(i+rand())*tau/n,r=lo+(hi-lo)*(.132+.217*j)
      const tilt=a+(rand()-.5)*1.8+(j===0?Math.PI*.78:0)
      const sa=Math.sin(tilt),ca=Math.cos(tilt)
      const [x,y,z]=point(a,r,j===0||j===3?6.487:6.527)
      const length=.105+.077*rand(),lift=.04+rand()*.036
      function p(s,offset,rise=0){
        let u=x+s*ca*length-sa*offset,h=y+s*sa*length+ca*offset
        const radius=Math.hypot(u-cx,h-cy),limit=lo-(i>=10&&i<=37?.002:.028)
        const fit=Math.min(hi+.036,Math.max(limit,radius))
        u=cx+(u-cx)*fit/radius;h=cy+(h-cy)*fit/radius
        return [u,h,z+lift*s+rise]
      }
      quad(p(0,-.004),p(0,.004),p(.87,.002),p(.87,-.002),0x566032)
      for(let k=0;k<3;k++)for(const side of [-1,1]){
        const s=k*.233+.054*rand()+.071
        const f=(Math.floor(rand()*5)+(lit<55?0:lit>79?3:1))%8
        leaf(p(s,0),p(s+.26+.15*rand(),side*(.034+.028*rand()),rand()*.024),.013+.012*rand(),f)
      }
      leaf(p(.65,0),p(1.04,0,.02),.019,Math.floor(rand()*8))
    }
  }
  // 正面近くの写真で採った実の角度。奥の隠れた個数や銘柄を補わない。
  function fruit(deg,ratio,kind,turn=0){
    const a=deg*tau/360,[lo,hi]=sections[Math.round(deg*n/360)%n]
    const [x,y,z]=point(a,lo+(hi-lo)*ratio,6.574)
    const tuber=kind===1,r=kind===2?.035:tuber?.029:.047
    const height=tuber?.193:r*1.91,co=Math.cos(turn),si=Math.sin(turn)
    function map(s,v,w){return [x+s*co-v*si,y+s*si+v*co,z+w]}
    const bands=tuber?[[-.51,.038],[-.35,.58],[-.1,.97],[.21,.89],[.405,.44],[.51,.04]]
      :[[-.424,.28],[-.317,.716],[-.06,.982],[.207,1],[.424,.67],[.355,.177]]
    const shell=bands.map(([h,w])=>Array.from({length:9},(_,j)=>{
      const t=tau*j/9,rad=r*w*(1+.055*Math.cos(3*t+h))
      return map(rad*Math.cos(t)+(tuber?.029*(.22-3*h*h):0),h*height,rad*Math.sin(t))
    }))
    const dye=[[0x771722,0x9e1f24,0xc12628,0xd83d31,0xbb3527],[0x55232c,0x67202d,0x832d41,0x98415a,0xad6d5d],[0x996040,0xc68843,0xe0b765,0xf8d893,0xe0bd77]][kind]
    for(let j=0;j<9;j++){
      const k=(j+1)%9
      for(let m=0;m<5;m++)quad(shell[m][j],shell[m][k],shell[m+1][k],shell[m+1][j],dye[m])
      face(shell[0][j],shell[0][k],map(tuber?-.016:0,-height*.442,0),dye[0])
      face(shell[5][k],shell[5][j],map(tuber?-.016:0,height*(tuber?.52:.302),0),dye[4])
    }
    if(!tuber){
      quad(map(-.004,.025,0),map(.004,.025,0),map(.007,.059,0),map(.001,.06,0),0x695020)
      leaf(map(.003,.044,0),map(.047,.066,.014),.012,2)
    }
  }
  for(const [deg,k]of [[0,.44],[19,.73],[47,.17],[66,.74],[94,.69],[145,.67],[180,.18],[203,.49],
    [227,.23],[242,.62],[290,.63],[326,.34],[331,.75]])fruit(deg,k,0)
  for(const [deg,k,t]of [[28,.72,-.55],[30,.55,-.36],[94,.38,-.77],[128,.55,.27],[131,.7,1.26],
    [150,.22,-.27],[164,.4,.66],[254,.27,-.36],[257,.31,.28],[310,.52,-.25],[314,.42,.35],[346,.59,-.09]])fruit(deg,k,1,t)
  for(const [deg,k]of [[54,.65],[87,.22],[193,.73],[267,.43],[332,.26]])fruit(deg,k,2)
}

// 遠くで一画が画素より細くなるとき、同じ輪郭の面積を下の壁にも分配する。
// 元の表示との二重描画や、距離で文字が急に消える切替を作らない。
const finish=`
  vec2 farmDelta=P.xz-vec2(-32.331,-156.347);
  float farmU=dot(farmDelta,vec2(.08318684,-.99653397));
  float farmV=dot(farmDelta,vec2(.99653397,.08318684));
  int farmPart=int(U.x+.5);
  float farmOn=max(night,smoothstep(.02,.96,after));
  float farmHi=step(3.1,P.y);
  vec2 farmUV=vec2((farmU-4.34)/1.92,(P.y-.90-1.1*farmHi)/3.84);
  vec3 farmInk=texture2D(tex,farmUV).rgb;
  vec2 farmPx=fwidth(vec2(farmU,P.y));
  float farmFar=smoothstep(.0045,.015,max(farmPx.x,farmPx.y));
  float farmDrop=max(0.,2.601-P.y);
  float farmDx=min(abs(farmU-4.891),abs(farmU-7.841));
  float farmSoft=1.-smoothstep(.0,.24+.46*farmDrop,farmDx);
  float farmWash=farmOn*farmSoft*smoothstep(.01,.17,farmDrop)*(1.-smoothstep(.58,2.55,farmDrop));
  vec3 farmRed=vec3(1.24,.024,.054)*farmOn;
  vec3 farmWhite=vec3(1.22,1.16,1.04)*farmOn;
  if(farmPart==3)result+=vec3(1.51,1.32,.99)*farmOn;
  if(farmPart==5)result=max(result,vec3(.604,.041,.061)*(1.-farmOn))+farmRed;
  if(farmPart==6||farmPart==10)result=max(result,vec3(.645,.614,.547)*(1.-farmOn))+farmWhite*(farmPart==6?.42:1.);
  if(farmPart==7)result=max(result,vec3(.58,.56,.525)*(1.-farmOn));
  if(farmPart==8)result=max(result,col*(.44-.28*farmOn));
  if(farmV>6.37&&farmV<6.43&&farmU>4.3&&farmU<8.66)result+=base*vec3(.76,.694,.576)*farmWash;
  if(farmPart==4){
    float farmGrain=sin(156.*farmU+1.8*sin(13.*P.y)+farmV*183.);
    result*=1.+.063*farmGrain*(1.-farmFar);
  }
  if(farmU>4.34&&farmU<6.26&&farmV>6.38&&farmV<6.52&&
     ((P.y>1.025&&P.y<2.565)||(P.y>3.995&&P.y<5.72))&&farmPart!=8){
    vec3 ink=farmInk;
    float fill=min(1.,ink.r+ink.g+ink.b);
    vec3 farmGround=vec3(.14,.14,.157)*(.666+.25*vis-.46*farmOn+.58*farmWash);
    vec3 steady=farmGround*(1.-fill);
    steady+=ink.r*(vec3(.755,.051,.094)*(1.-farmOn)+farmRed);
    steady+=ink.g*(vec3(.835,.815,.782)*(1.-farmOn)+farmWhite*mix(.44,1.,smoothstep(5.05,5.16,P.y)));
    steady+=ink.b*vec3(.96,.937,.897)*(.815-.609*farmOn+.62*farmWash);
    float change=(farmPart>=5)?1.:smoothstep(.0,.13,fill);
    result=mix(result,steady,farmFar*change);
  }
`

export function farmFinish(geometry,material,info){
  const n=geometry.attributes.position.count,tags=new Uint8Array(n*2)
  let i=0
  for(const [end,id]of info.farm)for(;i<end;i++)tags[i*2]=id
  geometry.setAttribute('uv',new T.BufferAttribute(tags,2))
  // ここは全て8ビットの指定色。WebGLでは小さいまま、WebGPUでは転送時に正規化される。
  const rgb=Uint8Array.from(geometry.attributes.color.array,c=>Math.round(255*c))
  geometry.setAttribute('color',new T.BufferAttribute(rgb,3,true))
  const shader=material.fragmentShader
  if(!shader)return
  const grit='if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);'
  const hook='if(any(isnan(result))'
  if(!shader.includes(hook))return
  if(info.farmMask){
    const tex=new T.CanvasTexture(info.farmMask)
    tex.name='らぽっぽ東妻壁の文字の被覆率'
    tex.minFilter=T.LinearMipmapLinearFilter
    tex.magFilter=T.LinearFilter
    tex.anisotropy=4
    material.uniforms.tex.value=tex
    material.addEventListener('dispose',()=>tex.dispose())
  }
  const code=info.farmMask?finish:finish.replace(/float farmFar=[^;]+;/,'float farmFar=0.;')
  material.fragmentShader=shader.replace(grit,'base*=.986+.028*sampleGrit.g;').replace(hook,code+hook)
}
