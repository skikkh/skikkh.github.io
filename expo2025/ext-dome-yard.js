// 白いドームと黒い長い棟のあいだの庭、舞台の裏の黒いアスファルト、トイレの戸口まで届く点字の線。
// 輪郭は大阪市の2025年の空中写真（1画素約0.4m）、草の姿と縁の砂利は協会の360度実写 292-0〜4・293-0。誤差は0.5m前後。
// 写真に写る仮設のトレーラー、テント、駐車した車は、置かれた時期が分からないため作らない。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {frontIslands,domeFront} from './ext-dome-front.js'
const N=40
const beds=[
  // 名前, 輪郭, 丈cm, 丈のばらつきcm, 詰まり具合(0〜63), 盛り上がりcm
  ['ドームの北の弧',[[-729.4,-312.9],[-727.1,-315.2],[-723.6,-317.4],[-720.1,-318.6],[-716.6,-318.8],[-713.1,-317.8],[-710.3,-315.7],[-708.6,-313.6],[-707.9,-311.6],[-710.7,-309.8],[-711.4,-311.2],[-713.2,-313.3],[-715.9,-314.8],[-718.7,-315.2],[-722.2,-314.5],[-724.6,-313],[-725.9,-310.5],[-726.8,-310.7]],16,22,50,34],
  ['ドームの南の弧',[[-707.9,-299.3],[-709.6,-295.8],[-712.4,-292.6],[-715.9,-290.3],[-720.1,-289],[-724.3,-289.2],[-727.8,-290.9],[-730.3,-293.2],[-729.2,-295],[-728.5,-296.1],[-726.4,-294.4],[-722.9,-292.8],[-719.4,-293],[-715.9,-294.4],[-713.1,-296.8],[-711,-300.7]],16,22,50,34],
  ['ドームの西の庭',[[-730.3,-293.2],[-733.4,-294],[-736.9,-295.8],[-738.8,-298.9],[-739.2,-302.4],[-738,-305.6],[-735.9,-308.7],[-733.4,-310.8],[-731,-311.3],[-728.5,-310.1],[-729.6,-306.6],[-728.8,-304.5],[-729.3,-301],[-728.9,-296.8]],20,34,56],
  ['棟の角の芝',[[-720.6,-330.1],[-719.1,-329],[-718.7,-327.3],[-717.3,-326.2],[-714.5,-325.5],[-713.2,-323.8],[-714.2,-322.4],[-716.6,-323.1],[-720.1,-322.9],[-722.6,-324],[-723.8,-324.8],[-723.3,-325.9],[-721.2,-328.3]],9,9,60],
  ['棟に沿う芝',[[-717.3,-335],[-715.2,-338.1],[-711,-344.4],[-707.9,-349.3],[-705,-350],[-707.6,-346.5],[-711,-341.6],[-713.8,-337.1],[-714.5,-333.2],[-716.2,-332.9]],9,9,44]]
// 芝と舗装の境に続く、赤みのある砕石の帯。
const chips=[[[-720.6,-330.1],[-721.2,-328.3],[-723.3,-325.9],[-723.9,-324.7],[-722.6,-323.9],[-720.1,-322.8],[-716.6,-323],[-714.2,-322.3]]]
// ドームを囲む三つの床の、通路側の縁。升目の段差が見えないよう、滑らかな線で土の帯を敷く。
const smooth=p=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<4;k++){const t=k/4;o.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t)))}}o.push(p[p.length-1]);return o}
chips.push(smooth(beds[0][1].slice(0,9)),smooth(beds[1][1].slice(0,8)),smooth(beds[2][1].slice(0,10)))
// この範囲にある元の植え床の升は、上の輪郭に置き換える。
const old=[[-731.6,-312.5],[-727.8,-317],[-722.5,-319.8],[-716,-320],[-710,-317.6],[-706.3,-312.5],[-705.8,-305.5],[-706.3,-298.5],[-711,-292],[-717.5,-288.2],[-725,-288],[-731.5,-291.6],[-738.5,-294.6],[-741,-300],[-740,-307],[-735,-312.4]]
const old2=[[-721.4,-331.4],[-718,-331.2],[-717.2,-327.4],[-712,-326],[-711.4,-323],[-713.6,-321],[-724,-322.2],[-725,-325]]
const old3=[[-718.6,-335.5],[-708.5,-351.2],[-703.8,-351.2],[-712.8,-336.5],[-713.4,-332.1],[-717,-331.8]]
const inside=(p,x,z)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
// 弧の外側、幅1〜2mに残る元の測量の土も、舗装に戻す（ドームの中心から17.8mまで）。
const skirt=(x,z)=>{const d=Math.hypot(x+718.7,z+304);return d>11.5&&d<17.8&&x>-731&&Math.abs(z+304)>4.5}
const rim=(p,x,z)=>{
  let d=9
  for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[j],u=p[i][0]-a,v=p[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-t*u,z-b-t*v))}
  // 縁から0.6mは、測量値のある所も高さ1cmの平らな土にし、土の帯の下に納める。
  const t=Math.max(0,Math.min(1,(d-.6)/1.3));return t*t*(3-2*t)
}
const bedAt=(x,z)=>beds.find(b=>inside(b[1],x,z))
// 前庭の草の島4つ（ext-dome-front.js）の側は、そちらに任せる。
const front=(x,z)=>z>-290.2&&x>-734.6||x>-709.2&&z>-298.7||x>-709.7&&z<-312.4
const own=(x,z)=>(!front(x,z)||!!bedAt(x,z))&&(skirt(x,z)||inside(old,x,z)||inside(old2,x,z)||inside(old3,x,z))
// last は、測量の高さが入った後の2回目。1回目は高さに触れず、測量値が先に入るようにする。
export function domeBeds(cells,key,last){
  // 元の測量で土がなかった区画にも、床を敷けるように配列を用意する。
  for(let a=-93;a<=-88;a++)for(let b=-44;b<=-36;b++){
    const old=cells.get(key(a,b));if(old&&!old.shadowOnly)continue
    let any=false;for(let i=0;i<N*N&&!any;i+=3)any=!!bedAt(8*a+i%N/5+.1,8*b+Math.floor(i/N)/5+.1)
    if(any)cells.set(key(a,b),{x:8*a,z:8*b,data:new Uint8Array(4*N*N),contact:old?.contact??new Uint8Array(N*N),interior:new Uint8Array(N*N)})
  }
  for(const t of cells.values()){
    if(t.shadowOnly||t.x+8<-742||t.x>-702||t.z+8<-352||t.z>-287)continue
    let any=false
    for(let i=0;i<N*N;i++){
      const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1
      const k=4*i
      if(!own(x,z))continue
      any=true
      const bed=bedAt(x,z)
      // 弧の床は通路側の測量値と同じ高さ（最大0.34m）まで、縁から1.9mかけて盛り上げる。奥の測れていない所も同じ高さで続ける。
      if(!bed||!bed[5])t.data[k+2]=0;else if(last)t.data[k+2]=Math.max(1,Math.round(Math.max(t.data[k+2],bed[5])*rim(bed[1],x,z)))
      if(t.grass)t.grass[i]=0
      if(!bed){
        if(t.data[k]||last)(t.interior??=new Uint8Array(N*N))[i]=2
        t.data[k]=t.data[k+1]=t.data[k+3]=0
        continue
      }
      // 丈のむらは2〜3mのまとまりと、升ごとの差の二つ。
      const f=.5+.25*Math.sin(x*1.9+z*.7)+.25*Math.sin(z*2.3-x*.6),g=(Math.imul(Math.round(x*5),73856093)^Math.imul(Math.round(z*5),19349663))>>>0
      t.data[k]=bed[4]<<2|3
      t.data[k+1]=Math.round(bed[2]+bed[3]*f*(.55+.45*(g%97)/96))
      t.data[k+3]=20
      ;(t.interior??=new Uint8Array(N*N))[i]=1
    }
    if(!any)continue
    // 元の測量値から作った盛り土の株だけを外す。芝の升から作る株は残す。
    if(t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(!own(t.bank[i],t.bank[i+2]))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
  frontIslands(cells,key,last)
}
const yard=[[-734,-340.9],[-739.7,-329.8],[-727.2,-322],[-741.6,-298.8],[-753.2,-283.2],[-781,-302.2],[-840,-339.6],[-850,-346],[-840,-363],[-822,-388.4],[-816,-396.2],[-808.2,-390.8],[-803.6,-377],[-797,-370],[-770,-355],[-759.5,-344.6],[-750,-346.3],[-741,-347]]
export function domeYard(scene,light,ground){
  domeFront(scene,light,ground)
  const P=[],U=[],C=[],J=[]
  const put=(x,z,y,k,stones=0)=>{P.push(x,ground(x,z)+y,z);C.push(...k);U.push(11+x*.001+stones,z);return P.length/3-1}
  const up=(a,b,c)=>{const v=i=>[P[3*i],P[3*i+2]],[p,q,r]=[v(a),v(b),v(c)];J.push(a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[b,c]:[c,b]))}
  const from=yard.map(([x,z])=>put(x,z,.006,[.252,.268,.287]))
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(yard.map(p=>new T.Vector2(...p)),[]))up(from[a],from[b],from[c])
  for(const [n,line] of chips.entries()){
    // 棟の角の芝だけ、幅約0.5mの赤みのある砕石（292-1）。ドームの三つの床は、舗装のきわまで黒い土と草（292-0）。
    const bed=n&&beds[n-1][1],tone=n?[.32,.335,.30]:[.60,.565,.525]
    let last
    line.forEach(([x,z],i)=>{
      const [a,b]=line[Math.max(0,i-1)],[c,d]=line[Math.min(line.length-1,i+1)],l=Math.hypot(c-a,d-b),u=(b-d)/l,v=(c-a)/l
      const t=n&&inside(bed,x-u*.3,z-v*.3)?-1:1,far=n?.12:.24,near=n?1:.24
      const now=[put(x-t*u*far,z-t*v*far,.012,tone,n?0:3),put(x+t*u*near,z+t*v*near,n?.055:.012,tone,n?0:3)]
      if(last){up(last[0],now[0],now[1]);up(last[0],now[1],last[1])}
      last=now
    })
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
  g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
  const m=accessMaterials(light).pavement
  // 広い面で骨材の画像の繰り返しが見えないよう、近くだけ粒を出し、遠くは大きな濃淡だけにする。
  m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float yardFar=smoothstep(2.,11.,length(cameraPosition-P));
    vec2 yardTurn=mat2(.829,.559,-.559,.829)*P.xz;
    base*=1.+(1.-yardFar)*(.30*(grit-.548)+.12*(texture2D(grain,yardTurn*.71).g-.47))+.16*(.6*texture2D(grain,yardTurn*.0231).g+.4*texture2D(grain,yardTurn.yx*.0587).r-.47);
    // 棟の角の芝の縁の砕石。2〜5cmの角のある石を一つずつ描き、遠くでは平均の色に溶かす。
    if(U.x>12.&&U.x<14.5){
      vec2 q=P.xz*41.+.35*vec2(sin(P.z*23.),sin(P.x*19.)),cell=floor(q);float one=9.,two=9.;vec2 id=cell;
      for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=cell+vec2(float(i),float(j)),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*437.58);vec2 e=abs(c+.12+.76*h-q);float d=max(e.x*.87+e.y*.5,e.y);if(d<one){two=one;one=d;id=c;}else two=min(two,d);}
      float tint=fract(sin(dot(id,vec2(41.3,289.1)))*917.3),blur=smoothstep(.25,1.1,fwidth(q.x)+fwidth(q.y));
      vec3 stone=mix(vec3(.66,.62,.60),vec3(1.32,1.34,1.36),tint*tint*.6+tint*.4)*mix(.30,1.,smoothstep(.0,.34,two-one))*(1.24-.5*one);
      base*=mix(stone,vec3(.88),blur);
    }`)
  m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
  const floor=new T.Mesh(g,m);floor.name='舞台の裏のアスファルトと芝の縁の砕石';scene.add(floor)
  return floor
}
