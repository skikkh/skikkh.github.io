// W41 トイレ5。平面図の輪郭を会期中の点群に合わせる。
// 符号は出入口が開く向き。四方の個室と共用の大屋根は別の構造。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {washFittings} from './ext-w-fabric-wash.js'
import {boothMap} from './ext-w-booth-map.js'
import {boothDetails,drains,wallMap} from './ext-w-booth-frame.js'
const X=76.227977,Z=-371.036441,a=.0538549245,b=.0159691291
const scale=Math.hypot(a,b),t=Math.atan2(b,a)
const world=(x,z)=>[X+a*x-b*z,Z+b*x+a*z]
const rel=p=>world(...p)
const local=(x,z)=>[((x-X)*a+(z-Z)*b)/scale**2,((z-Z)*a-(x-X)*b)/scale**2]
const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
// 赤、橙、金は、TOTO（トートー）の納入事例2584と建築映像 rYwmpEQDfbc（どちらも昼）の両方で、緑と青の比がこの向きにずれていた。
const red=0xc93b39,orange=0xd76538,gold=0xebab42,blue=0x145277,navy=0x13416b,ink=0x28262a,goldWall=0xeba03f
const modules=[
 [46,390,73,451,'e',4,red],[78,339,138,366,'s',4,red],[142,390,168,451,'w',4,navy],[73,475,100,536,'e',4,orange],
 [209,402,238,461,'w',3,red],[168,493,216,536,'e',1,gold],[259,339,301,387,'s',1,gold],[301,493,350,536,'w',1,blue],
 [334,322,393,351,'s',3,red],[321,418,350,477,'e',3,orange],[424,354,455,419,'w',3,gold],[424,493,483,522,'n',3,red],
 [513,375,542,435,'e',3,navy],[541,461,570,520,'e',3,orange],[562,345,626,376,'s',3,red],[626,461,689,493,'n',3,blue],
 [663,370,692,430,'e',3,orange]
]
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ5・独立した個室群',90,-342,28,ground)
  const {strip,box,pipe,collide,slab,surface}=kit
  // 小便器はトイレ3と同じ、下が細くなる1つの形。
  const ware=washFittings(kit,(x,z)=>[x,z],q=>q)
  const rectangle=(x1,z1,x2,z2)=>[[x1,z1],[x2,z1],[x2,z2],[x1,z2]]
  // 地表直上の反射色による舗装境界。個室の間の灰色の通路は共通の面。
  const pavement=[0xacb1b5,0xc2645b,0xd96a49,0xe7bf74,0x358fc3]
  for(const [x,z,u,v,k]of [
   [25,332,150,374,4],[150,332,249,376,3],[249,332,324,400,1],
   [324,319,413,377,4],[413,319,497,353,2],[497,319,559,365,1],[559,319,638,399,4],[638,319,724,443,3],
   [25,374,94,461,2],[135,376,249,400,1],[135,400,246,472,1],
   [288,400,362,483,3],[413,353,495,446,2],[495,366,559,447,3],
   // 南の2棟のまわりの広い塗り分けは、開幕日から会期中までの別々の動画（adF-_VybvEk、FmFEPGSrXI8、Ptq8Zeu2X3c、-Ze89rrcNXA）で共通。
   [25,461,114,577,1],[145,472,241,577,4],[272,483,371,568,1],[399,478,503,568,3],
   [503,447,577,561,1],[610,443,719,560,2]
  ]){
    const pts=rectangle(x,z,u,v).map(([i,j])=>pt(i,.012,j))
    surface(pts,[0,2,1,0,3,2],pavement[k])
  }
  // 断面で確認できる鉄骨の縁とポリカーボネートの面。
  function frame(from,to,r,color){
    const [x,y,z]=from,[u,h,v]=to
    const w=Math.hypot(x-u,z-v)
    if(Math.abs(y-h)<.002&&w>.001)box((x+u)/2,y,(z+v)/2,w,r,r,Math.atan2(v-z,u-x),color)
    else pipe(from,to,r*.58,color,'普通',4)
  }
  function roof(at,w,d,h0,h1,n,m,color,bottom,r,wide){
    const p=(j,k,y)=>{const [x,z]=at(j*w,k*d);return pt(x,y??h0+(h1-h0)*k,z)}
    const cor=[p(0,0),p(1,0),p(1,1),p(0,1)]
    surface(cor,[0,2,1,0,3,2],0xe9eae6,'透光板')
    for(let j=0;j<=n;j++)frame(p(j/n,0),p(j/n,1),r,color)
    for(let k=0;k<=m;k++)frame(p(0,k/m),p(1,k/m),k===0||k===m?r:r*.53,color)
    for(const [i,j,k,l,div]of [[0,0,1,0,n],[1,0,1,1,m],[1,1,0,1,n],[0,1,0,0,m]]){
      const a=p(i,j,bottom),b=p(k,l,bottom)
      frame(a,b,r,color)
      if(Math.max(h0+(h1-h0)*j,h0+(h1-h0)*l)-bottom>.041){
        surface([a,b,p(k,l),p(i,j)],[0,1,2,0,2,3],0xdfe1df,'透光板')
        // 赤い大屋根の斜めの側面だけは等間隔でない（TOTOの外観と、建築映像の33秒）。
        const cuts=color===red&&i===k?(l>j?[0,.5,.84]:[0,.16,.5]):Array.from({length:div},(_,q)=>q/div)
        for(const q of cuts){
          const u=i+(k-i)*q,v=j+(l-j)*q
          const a=p(u,v,bottom),b=p(u,v)
          if(Math.abs(a[1]-b[1])>.012)frame(a,b,r*.71,color)
        }
      }
    }
    if(wide){
      // 高い方の立上がりは三段。両側の桟は勾配に沿って短くなる。
      const edge=h0>h1?0:1
      for(const k of [1,2]){
        const h=bottom+(Math.max(h0,h1)-bottom)*k/3
        // 桟は波板の後ろにあり、塗装の色がくすんで透ける。
        const dull=color===red?0xad6a6e:color===blue?0x5c7f97:0xb79f6c
        frame(p(0,edge,h),p(1,edge,h),.022,dull)
        for(const i of [0,1])frame(p(i,edge,h),p(i,(h-h0)/(h1-h0),h),.022,dull)
      }
      // 高さ約3.9mの反射線と各ユニット端を結ぶ。
      const u=color===red?[25/141,66/141,110/141]:color===blue?[24/121,61/121,98/121]:[23/131,66/131,107/131]
      const v=color===red?[25/143,72/143,120/143]:color===blue?[23/120,61/120,98/120]:[23/133,66/133,108/133]
      for(const i of u)frame(p(i,0,bottom),p(i,1,bottom),r*.91,color)
      for(const j of v)frame(p(0,j,bottom),p(1,j,bottom),r*.91,color)
      for(const i of [u[0],u[2]])for(const j of [v[0],v[2]]){
        const [x,z]=at(i*w,j*d)
        const [xx,zz]=world(x,z)
        box(xx,(bottom+3.75)/2,zz,.111,bottom-3.75,.111,t,color)
        frame(p(i,j,bottom),p(u[1],v[1],bottom),.048,color)
      }
    }
  }
  // 平面図の壁からの出。正は入口側、負は背面側。10・14・15は地表まで連続する。
  const overhang=[-20,18,20,19,20,12,10,11,19,-19,-24,-19,-20,19,-24,-24,20]
  // 橙の屋根は、昼の日なた（645）で橙、夕方の日陰（647、649）で空を映した桃色。間の、少し彩度の低い橙にする。
  const tileOrange=0xd0714a
  const roofPaint=[red,blue,gold,navy,navy,tileOrange,tileOrange,gold,blue,red,gold,tileOrange,tileOrange,red,red,blue,gold]
  const slopes=[]
  // 個室の高窓の板。後ろの柱が透けて見え、大屋根の白い板より暗い（別々の4台のカメラで共通）。
  const haze=0xa5a7a9
  function canopy(P,span,depth,div,index,steep){
    const over=overhang[index],paint=roofPaint[index]
    const high=over<0?depth:0,low=over<0?over:depth+over
    // 横桟は波板の後ろにあり、塗装の色がくすんで透ける（adF-_VybvEk、Ptq8Zeu2X3c、HeqRcG2FgZc）。
    const dull=[16,8,0].reduce((v,k)=>v|Math.round((paint>>k&255)*.42+(haze>>k&255)*.58)<<k,0)
    const top=3.75,base=2.55,end=steep?.046:base
    const q=(u,v,h=top+(end-top)*v)=>P(u*span,high+(low-high)*v,h)
    const sheet=(a,b,c,d)=>surface([a,b,c,d],[0,1,2,0,2,3],haze,'透光板')
    // 塗装された一枚勾配の面、流れに沿った継ぎ材、天端と軒先。
    // 紺の軒の2棟（3番と4番）の屋根は、塗った板ではなく透ける波板。明るさは見る向きで灰から濃い灰まで変わる（phqHqKp3jQY、HeqRcG2FgZc、649）。
    const clear=index===3||index===4,seams=clear?4:div
    surface([q(0,0),q(1,0),q(1,1),q(0,1)],[0,1,2,0,2,3],clear?0x6f7b80:paint,'縦板')
    for(let i=0;i<=seams;i++){const end=i===0||i===seams;frame(q(i/seams,0),q(i/seams,1),end?.089:clear?.03:.042,clear&&!end?0x2c3238:paint)}
    frame(q(0,0),q(1,0),.083,paint)
    frame(q(0,1),q(1,1),.079,steep?0x474549:paint)
    if(!steep){
      const wall=over>0?depth:0
      frame(P(0,wall,base),P(span,wall,base),.102,paint)
    }
    sheet(q(0,0,base),q(1,0,base),q(1,0),q(0,0))
    for(let i=0;i<=div;i++)frame(q(i/div,0,base),q(i/div,0),.082,paint)
    for(let k=0;k<3;k++){
      const h=base+(top-base)*k/3
      frame(q(0,0,h),q(1,0,h),k?.022:.102,k&&!steep?dull:paint)
    }
    for(const u of [0,1]){
      if(steep){
        // 側板の下辺と中桟。背後に直立した箱を残さない。
        surface([q(u,0,.009),q(u,0),q(u,1,.009)],[0,1,2],paint===gold?goldWall:paint,'縦板')
        for(const k of [1,2]){
          const h=top*k/3
          frame(q(u,0,h),q(u,1-k/3,h),.059,paint)
        }
        frame(q(u,0,end),q(u,1),.069,paint)
      }else{
        surface([q(u,0,base),q(u,0),q(u,1)],[0,1,2],haze,'透光板')
        frame(q(u,0,base),q(u,1),.102,paint)
        for(const k of [1,2])frame(q(u,0,base+(top-base)*k/3),q(u,1-k/3),.022,dull)
      }
    }
  }
  // 平面図の各ブース。左から4つの開いたユニットは壁掛小便器16台。
  for(const [index,[x0,z0,x1,z1,f,n,color]] of modules.entries()){
    const along=f==='e'||f==='w'
    const span=along?z1-z0:x1-x0,depth=along?x1-x0:z1-z0
    const at=(d,r)=>f==='e'?[x0+r,z0+d]:f==='w'?[x1-r,z1-d]:f==='s'?[x1-d,z0+r]:[x0+d,z1-r]
    const p=(d,r)=>rel(at(d,r)),P=(d,r,y)=>{const [x,z]=at(d,r);return pt(x,y,z)}
    const h=2.5,steep=index===10||index===14||index===15
    // 金色の壁の波板は、枠や屋根より茶に寄る（adF-_VybvEk、FmFEPGSrXI8、Ptq8Zeu2X3c、rYwmpEQDfbc の壁の緑÷赤は .37〜.58、柱は .48〜.59）。
    const divide=(a,b,w=.072,c=color,kind='普通')=>strip(p(...a),p(...b),.008,h,w,c===gold&&kind==='縦板'?goldWall:c,kind,true)
    if(steep){
      const lo=overhang[index]
      for(const k of [0,span])collide(p(k,lo),p(k,depth),.08)
      collide(p(0,lo),p(span,lo),.08)
      const [u,v]=at(0,lo),[x,z]=at(span,depth)
      slopes.push([Math.min(u,x),Math.min(v,z),Math.max(u,x),Math.max(v,z)])
      for(let j=0;j<=n;j++){
        const k=j*span/n
        strip(p(k,depth-1),p(k,depth),.008,h,.08,color,'普通',true)
      }
      // 赤と青の斜めの屋根の留めねじ。板3枚に横7個ずつ、11段の頭が白く点に見える（rYwmpEQDfbc、JUJ6MMFU-uk、-Ze89rrcNXA）。
      if(index!==10){const v=[],f=[],y=r=>3.75+(.046-3.75)*(depth-r)/(depth-lo),e=.019/scale
        for(let j=0;j<3;j++)for(let i=0;i<7;i++)for(let m=0;m<11;m++){
          const k=span*(j+.10+.8*i/6)/3,r=depth+(lo-depth)*(m+.6)/11,o=v.length
          v.push(P(k-e,r-e,y(r-e)+.012),P(k+e,r-e,y(r-e)+.012),P(k+e,r+e,y(r+e)+.012),P(k-e,r+e,y(r+e)+.012));f.push(o,o+1,o+2,o,o+2,o+3,o,o+2,o+1,o,o+3,o+2)
        }
        surface(v,f,0xe9eaed)
      }
    }else{
      divide([0,0],[span,0],.072,color,'縦板')
      for(let j=0;j<=n;j++)divide([j*span/n,0],[j*span/n,depth],.08,color,j===0||j===n?'縦板':'普通')
    }
    const fine=boothDetails(kit,{p,P,pt,scale,span,depth,n,color,index,steep,slope:steep?r=>3.75+(.046-3.75)*(depth-r)/(depth-overhang[index]):null})
    if(index<4){
      // 小便器の扉は内開き。開いた映像に合わせ、戸先を各間仕切りの内側に収める。
      for(let j=0;j<n;j++){
        const k=span*j/n+.055/scale
        const width=span/n-2.22
        strip(p(k,depth-.7-width),p(k,depth-.7),.039,2.23,.032,color,'普通',true)
      }
      strip(p(0,.773),p(span,.773),.017,1.11,.018,color)
      const [a,b]=[p(span,0),p(0,0)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/L,(b[1]-a[1])/L]
      for(let j=0;j<n;j++){
        const m=L*(j+.5)/n
        const at=(d,y,r)=>[a[0]+e[0]*(m+d)-e[1]*(r+.051),y,a[1]+e[1]*(m+d)+e[0]*(r+.051)]
        ware.urinal(at,0);const l=at(-.173,0,.205),r=at(.173,0,.205);collide([l[0],l[2]],[r[0],r[2]],.41)
      }
    }else if(n===1||index===16){
      for(let j=0;j<n;j++){
        const a=j*span/n+.83,b=(j+1)*span/n-.83
        const single=n===1,reverse=index===7
        const w=single?1.082/scale:b-a
        const l=single?(reverse?a+.65:b-w-.65):a,m=l+w
        const face=depth-(single?[.16,.14,.13][index-5]/scale:0)
        if(single){
          // 広い扉は片寄せ。袖壁から引き込んだ両側の見込みと上枠を閉じる。
          divide([0,depth],[l,depth],.057,color,'縦板')
          divide([m,depth],[span,depth],.057,color,'縦板')
          for(const k of [l,m])divide([k,face-.7],[k,depth],.054)
          if(!reverse){
            // 入口右の上下二つの取付部。表示の文字や図は加えない。
            const s=l-2.13
            for(const [y,w]of [[1.95,.82],[1.16,.56]]){
              strip(p(s-w,depth+.69),p(s+w,depth+.69),y-.057,y+.057,.025,0xded9cc)
              strip(p(s-w*.58,depth+.94),p(s+w*.58,depth+.94),y-.033,y+.033,.009,0xadaaa3)
            }
          }
          const step=(depth-face)*scale
          strip(p(l,(depth+face)*.5),p(m,(depth+face)*.5),2.244,h,step+.04,color)
        }else strip(p(l,depth),p(m,depth),2.244,h,.056,color)
        strip(p(l,face-.7),p(m,face-.7),.021,2.244,.029,ink,'普通',!single)
        strip(p(l+.2,face),p(m-.2,face),.037,2.225,.03,color,'普通',single)
        if(single)fine.doorSigns(l,m,face)
        const u0=single&&!reverse?m-1.96:l+1.96
        pipe(P(u0,face+.89,.826),P(u0,face+.89,1.168),.012,0xafa79a,'鋼板')
        for(const y of [.826,1.168])pipe(P(u0,face+.25,y),P(u0,face+.89,y),.012,0xafa79a,'鋼板')
      }
    }
    canopy(P,span,depth,n===1?2:n,index,steep)
  }
  roof((j,k)=>[48+k,426+j],141,143,4.035,5.565,4,6,red,3.895,.115,true)
  roof((j,k)=>[326+j,395+k],121,120,4.028,5.54,4,4,blue,3.897,.115,true)
  roof((j,k)=>[519+j,353+k],131,133,5.566,4.017,4,4,gold,3.914,.115,true)
  // 床の丸い印（直径約15cm）。床と同じ色を淡くしたもの。位置は rYwmpEQDfbc の空撮と adF-_VybvEk の地上から解いた物だけ。FmFEPGSrXI8 にも同じ印が写る。
  for(const [u,v,c]of [[650.7,387.5,3],[651,371.8,3],[495.5,389.8,2],[495.1,368.7,2],[362.2,534.8,1],[374.4,528.9,1],[715.2,526.4,2],[697.8,527.4,2],[714.8,441.8,2],[39.8,564.7,1],[52.7,556.6,1],[52.7,548.7,1],[52.6,526.9,1],[52.1,509.1,1],[51.8,495.7,1],[52,485.7,1],[45.4,459.5,2]]){
    const pale=[16,8,0].reduce((a,k)=>a|Math.round((pavement[c]>>k&255)*.6+255*.4*(k?.86:1))<<k,0)
    pipe(pt(u,.008,v),pt(u,.021,v),.075,pale,'普通',18)
  }
  // 濃い灰色の砕石。斜めの屋根の足元3か所と、車道側の柵の内側の帯（rYwmpEQDfbc、JUJ6MMFU-uk）。割れた石の角を立てる。
  {let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
    const shade=[0x4b4e54,0x5c5f65,0x6d7076,0x3b3e44],heap=shade.map(()=>[[],[]])
    const gravel=(loop,density,size)=>{
      surface(loop.map(([u,v])=>pt(u,.02,v)),loop.length===4?[0,1,2,0,2,3,0,2,1,0,3,2]:T.ShapeUtils.triangulateShape(loop.map(q=>new T.Vector2(...q)),[]).flatMap(([a,b,c])=>[a,b,c,a,c,b]),0x44474d)
      const U=loop.map(q=>q[0]),V=loop.map(q=>q[1]),x0=Math.min(...U),x1=Math.max(...U),z0=Math.min(...V),z1=Math.max(...V),n=(x1-x0)*(z1-z0)*scale*scale*density
      const inside=(u,v)=>{let c=false;for(let i=0,j=loop.length-1;i<loop.length;j=i++){const [a,b]=loop[i],[d,e]=loop[j];if((b>v)!==(e>v)&&u<(d-a)*(v-b)/(e-b)+a)c=!c}return c}
      for(let k=0;k<n;k++){const u=x0+rnd()*(x1-x0),v=z0+rnd()*(z1-z0),g=heap[Math.floor(rnd()*4)];const w=size*(.6+.8*rnd()),t=rnd()*6.283,h=.026+w*(.35+.4*rnd());if(!inside(u,v))continue
        const ring=[0,1,2,3].map(i=>{const a=t+i*1.571+rnd()*.7,q=w/scale*(.45+.25*rnd());return pt(u+q*Math.cos(a),.018,v+q*Math.sin(a))}),top=pt(u+(rnd()-.5)*w*.5/scale,h,v+(rnd()-.5)*w*.5/scale)
        for(let i=0;i<4;i++){const o=g[0].length;g[0].push(ring[(i+1)%4],ring[i],top);g[1].push(o,o+1,o+2)}
      }
    }
    for(const i of [10,14,15]){const [x0,z0,x1,z1,f]=modules[i],a=overhang[i],b=a-.36/scale,at=(d,r)=>f==='e'?[x0+r,z0+d]:f==='w'?[x1-r,z1-d]:[x1-d,z0+r],span=f==='s'||f==='n'?x1-x0:z1-z0
      gravel(f==='n'?[[x0,z1-b],[x1,z1-b],[x1,z1-a],[x0,z1-a]]:[at(0,b),at(span,b),at(span,a),at(0,a)],230,.075)}
    gravel([[185,303.5],[650,303.5],[650,318.5],[394.5,318.5],[394.5,320.8],[331,320.8],[331,334],[226,334],[226,350],[185,350]],75,.10)
    heap.forEach(([v,f],i)=>surface(v,f,shade[i]))
    // 砕石の中の低い白い丸いふた
    for(const [u,v]of [[622.1,316.8],[599.2,316],[575,316.9],[557.6,316],[487.3,316],[354.2,318.1],[296.4,320],[188.1,324],[193.3,324.2]])pipe(pt(u,.01,v),pt(u,.075,v),.09,0xd9dad8,'普通',18)
  }
  // 端の壁の上に付く丸い灰色の器具（直径約16cm、高さ約2.1m）。
  for(const [u,v,du,dv]of [[439,354,0,-1],[393,329.6,1,0],[326,418,0,-1]])pipe(pt(u+du*.7,2.12,v+dv*.7),pt(u+du*2.6,2.12,v+dv*2.6),.08,0x9b9da0,'普通',18)
  // 東の端の棟の横に立つ、銀色の戸2枚の箱。上に黒い小窓2つ、足元に低い段。
  {const metal=0xb4b8bc,cab=(a,b,v0,v1,y0,y1,c,stop)=>strip(rel([a,(v0+v1)/2]),rel([b,(v0+v1)/2]),y0,y1,(v1-v0)*scale,c,'普通',stop)
    cab(668,688.4,366.6,369.6,.0,1.96,metal,true)
    cab(673.5,688,363.4,366.6,.0,.17,0xa6a9ac)
    cab(678.1,678.35,366.45,366.65,.12,1.94,0x5b5e62)
    for(const a of [670,674.2]){cab(a,a+2.9,366.42,366.65,1.52,1.80,0x1c1d20)}
    for(const a of [676.6,687])cab(a-.5,a+.5,366.3,366.6,.92,1.06,0xd8dadc)
  }
  // 壁面を向いたときの右方向、屋外側。平面の取付位置は点群と会期の映像を照合。
  const taps=[
    [168,440,0,-1,1],
    [73,482,0,1,1],[73,497,0,1,1],[73,512,0,1,1],[87,536,1,0,1],
    [168,502,0,1,1],[168,524,0,1,.71],[350,525,0,-1,1],[350,504,0,-1,.71],
    [435,522,1,0,1],[454,522,1,0,1],[473,522,1,0,1],
    [513,386,0,1,1],[513,405,0,1,1],[513,425,0,1,1]
  ]
  const points=[],faces=[]
  for(const [x,z,u,v,h] of taps){
    const vertex=(a,b,c)=>pt(x+(a*u-b*v)/scale,h+c,z+(a*v+b*u)/scale)
    // 取付座から曲がりまで断面を共有。内部で接する円盤は作らない。
    function tube(rings,n=6){
      const start=points.length
      for(const [i,[a,b,c,r,angle=0]] of rings.entries()){
        const k=start+i*n
        for(let j=0;j<n;j++){
          const t=j*2*Math.PI/n,s=r*Math.sin(t)
          points.push(vertex(a+r*Math.cos(t),b+s*Math.sin(angle),c+s*Math.cos(angle)))
          if(i){
            const m=k+j,next=k+(j+1)%n
            faces.push(m-n,next-n,next,m-n,next,m)
          }
        }
        if(i===0||i===rings.length-1)for(let j=1;j<n-1;j++){
          if(i===0)faces.push(k,k+j+1,k+j)
          else faces.push(k,k+j,k+j+1)
        }
      }
    }
    const down=Math.PI/2
    tube([[0,.033,0,.031],[0,.057,0,.03],[0,.062,0,.011],[0,.212,0,.011],
      [0,.237,-.011,.011,down/2],[0,.247,-.036,.011,down],[0,.247,-.063,.012,down]],10)
    tube([[.119,.033,0,.03],[.119,.064,0,.029],[.119,.09,0,.018]],8)
    tube([[.119,.087,0,.006,down],[.119,.087,-.081,.006,down]])
    tube([[-.147,.033,.04,.014],[-.147,.093,.04,.014]])
    tube([[-.147,.09,.076,.009,down],[-.147,.09,.047,.009,down],
      [-.147,.09,.045,.026,down],[-.147,.09,-.114,.026,down]],8)
  }
  surface(points,faces,0xc8c7bc,'鋼板')
  drains(kit,taps,scale,rel)
  // 軒下の灯り。個室ごとに1つ、低い軒の内側。647と649の夕方の写真で点いている。
  for(const [index,[x0,z0,x1,z1,f,n]]of modules.entries()){
    const over=overhang[index];if(over<=0)continue
    const along=f==='e'||f==='w',span=along?z1-z0:x1-x0,depth=along?x1-x0:z1-z0,r=depth+over*.42
    const at=d=>f==='e'?[x0+r,z0+d]:f==='w'?[x1-r,z1-d]:f==='s'?[x1-d,z0+r]:[x0+d,z1-r]
    const P=(d,y)=>{const [x,z]=at(d);return pt(x,y,z)}
    for(let j=0;j<n;j++)pipe(P(span*(j+.5)/n,2.515),P(span*(j+.5)/n,2.497),.055,0xfff0cf,'発光面',14)
    const a=P(span*.5/n,2.47),b=P(span*(n-.5)/n+(n===1?.6:0),2.47)
    light.rig.line(a,b,[5.2*Math.sqrt(n),3.9*Math.sqrt(n),2.3*Math.sqrt(n)],5.2,.4,.85,[0,-1,0])
  }
  // 南の列の背面。中央の縦桟と掲示。649番の写真からカメラを解いて測った。図は建築映像 rYwmpEQDfbc の51.7秒から。金色の壁の小さい掲示は秋の写真だけにあり、読めないので地だけ（未確認）。
  for(const [x0,x1,color,papers]of [[168,216,gold,[[1.99,1.705,.44,.35]]],[301,350,blue,[]]]){
    const A=rel([x0,536]),B=rel([x1,536]),L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L]
    const on=(l,d)=>[A[0]+u[0]*l-u[1]*d,A[1]+u[1]*l+u[0]*d]
    wallMap(kit,on,color===gold?.675:2.06,1.40)
    for(const [l,y,w,h]of papers)strip(on(l-w/2,.045),on(l+w/2,.045),y-h/2,y+h/2,.008,0xdcdde0)
  }
  // 北の列の間の低い箱。橙の枠に金茶の波板が3枚、高さ1.6m。建築映像 rYwmpEQDfbc、phqHqKp3jQY、動画 HeqRcG2FgZc の3本に写る。用途は不明。
  {
    const [x0,x1,z0,z1,H]=[165.3,232.2,358,365,1.6],brown=0xb0743a
    for(const [a,b] of [[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]])strip(rel(a),rel(b),.02,H-.02,.03,brown,'縦板')
    surface([pt(x0,H-.02,z0),pt(x1,H-.02,z0),pt(x1,H-.02,z1),pt(x0,H-.02,z1)],[0,2,1,0,3,2],brown,'縦板')
    for(const z of [z0,z1]){
      for(let i=0;i<4;i++){const x=x0+(x1-x0)*i/3;frame(pt(x,.004,z),pt(x,H,z),i%3?.07:.10,orange)}
      frame(pt(x0,H,z),pt(x1,H,z),.075,orange);frame(pt(x0,.05,z),pt(x1,.05,z),.07,orange)
    }
    for(const x of [x0,x1])frame(pt(x,H,z0),pt(x,H,z1),.075,orange)
    collide(rel([x0,(z0+z1)/2]),rel([x1,(z0+z1)/2]),(z1-z0)*scale)
  }
  let map
  // 赤い案内台。白い傾いた天板と前の札。点字ブロックのT字の横棒のすぐ後ろに立つ（649）。奥行きは647の側面の見え方から。
  {
    const A=[76.526,-332.399],u=[.9746,.2242],W=.98,D=.5
    const q=(l,y,d)=>[A[0]+u[0]*l+u[1]*d,y,A[1]+u[1]*l-u[0]*d]
    const slope=d=>.84+(1.14-.84)*d/D
    const face=(v,out,color)=>{
      const e=[0,1,2].map(i=>v[1][i]-v[0][i]),f=[0,1,2].map(i=>v[2][i]-v[0][i])
      const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],ok=n[0]*out[0]+n[1]*out[1]+n[2]*out[2]>0
      surface(v,ok?[0,1,2,0,2,3]:[0,2,1,0,3,2],color)
    }
    const south=[-u[1],0,u[0]],east=[u[0],0,u[1]],up=[0,1,0],minus=v=>v.map(a=>-a)
    face([q(0,0,0),q(W,0,0),q(W,.84,0),q(0,.84,0)],south,red)
    face([q(0,0,D),q(W,0,D),q(W,1.14,D),q(0,1.14,D)],minus(south),red)
    face([q(0,0,0),q(0,0,D),q(0,1.14,D),q(0,.84,0)],minus(east),red)
    face([q(W,0,0),q(W,0,D),q(W,1.14,D),q(W,.84,0)],east,red)
    face([q(0,.84,0),q(W,.84,0),q(W,1.14,D),q(0,1.14,D)],up,red)
    face([q(.05,slope(.03)+.006,.03),q(W-.05,slope(.03)+.006,.03),q(W-.05,slope(D-.03)+.006,D-.03),q(.05,slope(D-.03)+.006,D-.03)],up,0xe6e8ea)
    map=boothMap(light,q,slope,[.05,W-.05,.03,D-.03])
    face([q(.26,.5,-.008),q(.68,.5,-.008),q(.68,.8,-.008),q(.26,.8,-.008)],south,0xd3cfc6)
    // 枠より暗い波板の側面と、留めねじの頭（649、HeqRcG2FgZc）。
    for(const [l,out] of [[-.0015,minus(east)],[W+.0015,east]])face([q(l,.035,.035),q(l,.035,D-.035),q(l,1.085,D-.035),q(l,.825,.035)],out,0xa02f30)
    face([q(.035,.035,-.0015),q(W-.035,.035,-.0015),q(W-.035,.805,-.0015),q(.035,.805,-.0015)],south,0xa02f30)
    for(const [l,out] of [[-.003,minus(east)],[W+.003,east]]){
      const dot=(d,y)=>face([q(l,y-.004,d-.004),q(l,y-.004,d+.004),q(l,y+.004,d+.004),q(l,y+.004,d-.004)],out,0xc7b3a8)
      for(let i=0;i<12;i++){const d=.06+i*.034;dot(d,slope(d)-.05)}
      for(const [d,y] of [[.10,.75],[.10,.66],[.25,.71],[.38,.78]])dot(d,y)
    }
    const a=q(.12,0,D/2),b=q(W-.12,0,D/2);collide([a[0],a[2]],[b[0],b[2]],D)
  }
  // 横板の植木箱2つ。中の木は木と草の担当。大きさは647、立ち位置は647と649の向きの交点（誤差は手前の箱が約0.4m、奥が約0.8m）。
  for(const [cx,cz,turn]of [[88.10,-334.06,.087],[74.0,-337.3,.284]]){
    const c=Math.cos(turn),s=Math.sin(turn),R=.68,at=(l,d)=>[cx+c*l-s*d,cz+s*l+c*d]
    const ring=r=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(p=>at(...p))
    slab(ring(R-.035),.07,.625,0x2f2925)
    slab(ring(R-.034),.625,.632,0xa9a49d)
    const faces4=[[[-R,-R],[R,-R]],[[R,-R],[R,R]],[[R,R],[-R,R]],[[-R,R],[-R,-R]]]
    for(const [p,q]of faces4)for(let k=0;k<7;k++)strip(at(...p),at(...q),.085+k*.082,.085+k*.082+.064,.034,k%3===1?0xbba48c:0xc6b098)
    for(const l of [-.52,0,.52])strip(at(l,-R+.02),at(l,R-.02),.004,.085,.1,0x6d5d4f)
    collide(at(-R,0),at(R,0),2*R)
  }
  const item=kit.end()
  const steel=item.group.getObjectByName('鋼板').geometry,marks=item.group.getObjectByName('印')
  const extra=faces.length,update=item.update
  item.update=p=>{
    update(p)
    const near=(p.x-90)**2+(p.z+342)**2+p.y**2<46*46
    marks.visible=near
    steel.setDrawRange(0,steel.index.count-(near?0:extra))
  }
  // 縦の細い折りは、1画素を下回るときは陰影を平均して遠景のちらつきを抑える。
  for(const m of item.group.children)if(m.name==='縦板'){
    m.material.fragmentShader=m.material.fragmentShader.replace('base*=.89+tile*.237;',`
      // 方位を固定し、隣接画素の法線の丸めが波板の位相に入るのを避ける。
      vec2 u=vec2(.95873935,.28428658),v=vec2(-u.y,u.x);
      vec2 along=abs(dot(n.xz,u))>abs(dot(n.xz,v))?v:u;
      float l=dot(P.xz-vec2(90.,-342.),along)/.032;
      float weight=(1.-smoothstep(.20,.46,fwidth(l)))*smoothstep(.09,.26,length(n.xz));
      float ridge=6.2831853*fract(l);
      base*=.914+.124*tile+weight*(.085*cos(ridge)-.02);
      // 立つ壁の波板は、溝が影になり、平らな柱より暗く見える。
      base*=1.-.28*smoothstep(.75,.95,length(n.xz));
      // 留めねじの列。横は波9つおき、縦は46cmおき。明るい小さな頭と、その下の影。
      vec2 screw=vec2((fract(l/9.)-.5)*.288,(fract(P.y/.46+.35)-.5)*.46);
      float seen=weight*(1.-smoothstep(9.,16.,dist))*step(P.y,2.45);
      base=mix(base,vec3(.42,.40,.38),seen*(1.-smoothstep(.0045,.0065,length(screw))));
      base*=1.-.35*seen*(1.-smoothstep(.004,.011,length(screw+vec2(0.,.010))));
      n=normalize(n+vec3(along.x,0.,along.y)*(.13*weight*sin(ridge)));`)
  }
  // 軒下の灯りは、昼は消えた器具の色、夜だけ光る。
  for(const m of item.group.children)if(m.name==='発光面'){
    const last='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
    if(!m.material.fragmentShader.includes(last))throw Error('軒下の灯りの式が見つかりません')
    m.material.fragmentShader=m.material.fragmentShader.replace(last,`
      result+=(1.-smoothstep(60.,95.,dist))*(.10+power*2.2)*vec3(1.,.80,.50);
      ${last}`)
  }
  for(const m of item.group.children)if(m.name==='透光板'){
    const mat=m.material
    // 奥行きを書かないと、裏の骨組みの陰だけが板の上に汚れのように出る。
    mat.transparent=false
    mat.depthWrite=true
    mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
      vec2 board=vec2(P.x+P.z*.81,P.y);
      float flute=cos(board.x*366.)*(1.-smoothstep(.006,.021,fwidth(board.x)));
      // 乳白の板は裏からの光も通すので、日陰側も空に近い明るさになる（645の朝、647・649の夕方で共通）。
      base*=vec3(1.60,1.58,1.64)*(.91+.056*flute);
      gloss=.187;`)
  }
  // 写真集の5・17枚目に写る東側の軒下と高窓。個室の内側と軒先からの
  // 回り込みを区別し、手前の青い急勾配と金具には光を通さない。
  for(const m of item.group.children){
    if(m.name==='鋼板')continue
    const mat=m.material,glass=m.name==='透光板'
    const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),'
    mat.fragmentShader=mat.fragmentShader.replace(end,`
    if(power>.001){
      vec2 rel=P.xz-vec2(76.227977,-371.036441);
      vec2 plan=vec2(dot(rel,vec2(.95873935,.28428658)),dot(rel,vec2(-.28428658,.95873935)))/.0561727;
      float u=plan.x,v=plan.y;
      float upper=smoothstep(3.76,3.89,P.y);
      float yellow=smoothstep(509.,516.,u)*(1.-smoothstep(652.,663.,u));
      float blue=smoothstep(315.,326.,u)*(1.-smoothstep(451.,459.,u));
      float front=(1.-smoothstep(31.,36.,abs(v-490.5)))*smoothstep(535.,540.,u)*(1.-smoothstep(591.,603.,u));
      float side=(1.-smoothstep(31.,34.,abs(u-453.5)))*smoothstep(468.,472.,v)*(1.-smoothstep(523.,533.,v));
      float left=(1.-smoothstep(25.,39.,abs(v-514.)))*smoothstep(279.,288.,u)*(1.-smoothstep(353.,371.,u));
      float back=yellow*(1.-smoothstep(445.,463.,v))+blue*(1.-smoothstep(455.,482.,v));
      float high=smoothstep(2.46,2.6,P.y);
      ${glass?`
      float cell=max(max(front,side),max(.80*left,.77*back));
      float trans=mix(cell,blue*.43+yellow*.70,upper);
      float strength=trans*(1.-.31*abs(n.y))*(.76+.34*(1.-smoothstep(2.6,3.75,P.y)));
      vec3 warm=mix(vec3(1.,.70,.48),vec3(1.,.89,.75),upper*blue);
      result+=power*warm*strength*1.13;`:`
      float line=front*exp(-.018*(u-573.)*(u-573.));
      float openings=front*smoothstep(550.,570.,u)+side*smoothstep(507.,522.,v);
      float roofFace=smoothstep(.12,.58,n.y)*high;
      float hood=front*high*smoothstep(.03,.47,-n.y);
      float cover=(yellow*.48+blue*.25)*upper;
      float wall=mix(.44,1.,smoothstep(.08,2.58,P.y));
      float enclosure=front+side*.68+left*.66+back*.46;
      float shade=mix(enclosure*.23+openings*.44+line*.27+hood*.69,cover,upper);
      float floorLight=(1.-smoothstep(.03,.12,P.y))*(.077+.29*(1.-smoothstep(.0,1.,length((plan-vec2(565.,505.))/vec2(92.,65.))))+.38*(1.-smoothstep(.1,1.,length((plan-vec2(430.,521.))/vec2(83.,60.)))));
      float bounce=shade*mix(wall,.094,roofFace)+floorLight;
      vec3 warm=mix(vec3(1.69,.80,.349),vec3(1.16,1.015,.72),smoothstep(.02,.15,P.y));
      float warmLine=line*exp(-6.*abs(P.y-2.52))*(1.-roofFace);
      float blueSlope=smoothstep(606.,625.,u)*smoothstep(445.,460.,v);
      float skyTint=blueSlope*(.35+.44*max(n.y,0.))*smoothstep(.02,.6,P.y);
      float scatter=blueSlope*max(n.y,0.)*.130*smoothstep(.10,.95,P.y);
      float taps=side*smoothstep(506.,522.,v)*max(0.,-dot(n.xz,vec2(.28428658,-.95873935)));
      float ribs=(.5+.5*cos((v-461.)*.319485))*line;
      result+=power*(base*(warm*(bounce+.12*ribs+.22*taps)+vec3(.89,.72,.61)*skyTint)+vec3(1.,.60,.28)*warmLine*(.86+.97*ribs)+vec3(1.,.92,.85)*scatter);`}
    }
    `+end)
  }
  // 低い屋根の背面も室の内側。周縁には通常の歩行半径を適用。
  const blocked=item.block
  item.block=(x,z)=>{
    if(blocked(x,z))return true
    if(Math.abs(x-96)>15||Math.abs(z+341)>13)return false
    const [u,v]=local(x,z)
    return slopes.some(([l,t,r,b])=>u>=l&&u<=r&&v>=t&&v<=b)
  }
  map.position.copy(item.group.position).negate()
  item.group.add(map)
  item.passage=(x,z)=>{
    if(Math.abs(x-90)>23||Math.abs(z+342)>17)return false
    const [u,v]=local(x,z)
    return u>24&&u<725&&v>308&&v<578
  }
  return item
}
export const blocks={groups:[2],build,replaces(x,y,z){return x>69.7&&x<109&&z> -352&&z< -332&&y<6.07}}
