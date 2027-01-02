// 台帳085。列の入口の赤い壁と外側の折返しの間。側面と鼻先は元の形状を残す。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'

// S15。859-3/4、860-0/4、876-2。元の面の区分で塗装と銀縁を分ける。
// 区画36の各連結面を分類。0は元のまま、1は塗装、2は銀縁、3は無彩色の手すり・斜路と遠景の開口。
// 4は回廊と頂点を共有する外壁、5は赤と灰色の境、6は東棟屋根。
const omanRed=[.827,.199,.25]
const omanKeep=[
 9650,9651,9654,9655,9676,9677,9682,9687,9706,9707,9759,9760,9800,9801,9879,9880,
 9900,9903,9930,9931,10013,10014,10024,10025,10035,10036,10074,10075,10116,10117,10122,10123,
 10169,10170,10372,10375,10378,10379,10452,10457,10516,10517,10525,10530,10542,10543,10562,10563,
 10581,10582,10604,10605,10635,10636,10703,10704,10735,10738,10750,10751,10756,10757,10869,10874,
 10890,10891,10929,10930,10958,10959,11065,11066,11085,11090
]
const omanMixed=[
 9678,9679,9784,9785,9837,9838,9915,9916,10106,10107,10157,10158,10167,10168,10364,10365,
 10448,10449,10558,10559,10625,10626,10629,10630,10691,10692,10760,10761,10840,10841,11003,11008,
 11020,11021,11077,11078
]
const omanRims=[9519,9528,9934,9941,10366,10367,10631,10632,10731,10732,10828,10829,10884,10885,10931,10934,10937,10938]
const omanReturns=[9656,9671,9977,10002]

// 近遠ともこの2枚の材質インスタンスだけに適用。共通照明、隣館、開口を作る索引はそのまま。
export function omanExteriorFinish(meshes,near){
 const label=near?'3-67-0':'2-3-0'
 const base=meshes.find(m=>m.userData.group===67&&m.userData.label===label)
 if(!base)return
 const {geometry:g,material:mat}=base
 const {position:p,venue:v}=g.attributes,I=g.index.array
 if(g.attributes.omanFinish||!v||!mat?.defines?.FACADES||
    I.length!==(near?20165:1427)*3||p.count!==(near?27985:2083))return
 const start=near?8683:749,end=near?11155:1331
 const kind=new Uint8Array(end-start)
 const mark=(k,ranges)=>{
  for(let j=0;j<ranges.length;j+=2)kind.fill(k,ranges[j]-start,ranges[j+1]+1-start)
 }
 if(near){
  mark(3,[8683,9510])
  mark(1,[9511,11140])
  mark(0,omanKeep)
  mark(2,omanRims)
  mark(4,omanReturns)
  mark(5,omanMixed)
  mark(6,[10737,10738])
 }else{
  mark(1,[749,1183,1226,1330])
  mark(0,[751,752,815,816])
  mark(6,[1178,1179])
  mark(2,[1200,1225])
  mark(3,[1184,1199])
  mark(5,[1064,1071])
 }
 const tag=new Uint8Array(p.count)
 for(let i=start*3;i<end*3;i++){
  const j=I[i]
  if(v.getX(j)!==36||p.getX(j)<-176.4||p.getX(j)>-155||p.getZ(j)<-44.67||p.getZ(j)>29.06)return
  tag[j]=kind[Math.floor(i/3)-start]
 }
 // 頂点の共有関係が変わっていたら、部分的には適用しない。
 for(let i=start*3;i<end*3;i++)if(tag[I[i]]!==kind[Math.floor(i/3)-start])return
 const sample='if(mapped)base=texture2D(tex,U).rgb;'
 const lamp='fixtures=facadeLight(P,n,view,base,sampleGrit);'
 const glass='base=mix(base,atmosphere(reflect(-view,n)),glass*.21);'
 const lit='vec3 result=base*(light*occ+key*direct);'
 const begin='void main(){'
 if(![sample,glass,lit,lamp].every(s=>mat.fragmentShader.includes(s))||!mat.vertexShader.includes(begin))return
 const surface=`
   if(building==36.&&omanPart>.5){
     float paint=omanPart<1.5?1.:0.;
     if(omanPart==5.){
       // 北側の曲面と段の付け根。隣り合う灰色の仕上げは残す。
       paint=smoothstep(.085,.19,base.r-max(base.g,base.b));
     }else if(omanPart==4.){
       // 内装の回廊は d=-46.27 ～ -1.93。両端の外側だけを対象にする。
       float d=dot(P.xz-vec2(-164.457184,16.687080),vec2(-.01381572,.99990456));
       paint=(d< -46.29||d> -1.91)?1.:0.;
     }else if(omanPart==3.&&P.z>21.&&P.z<29.2&&P.x> -166.&&P.x< -162.&&P.y>mix(.42,.21,clamp((P.z-22.75)/5.85,0.,1.))+.13){
       // 入口の通路の手すり。白く写っていたが、実物はつや消しの暗い灰色の金属（859とHETGALLERYの春の写真）。
       base=vec3(.40,.385,.38);
     }else if(omanPart>1.5&&omanPart<2.5){
       // 空を映す銀色の縁。照り返しの違いを残す。
       base=mix(base,vec3(.70,.735,.77),.46);
     }
     if(paint>0.){
       // 画像中の陰を弱める。面の向き、現時刻の直射と遮蔽は後段で計算。
       float value=.875+.14*smoothstep(.09,.88,base.r);
       base=mix(base,vec3(${omanRed.join(',')})*value,paint);
     }
   }`
 // 859-4 と雨天時の銀縁。既存の反射計算を使い、昼の鉛直面だけ空の映り込みを強める。
 const reflection=glass.replace('glass*.21','(building==36.&&omanPart==2.)?max(glass*.21,.50*(1.-abs(n.y))*(1.-max(night,after))):glass*.21')
 // 025・027 の日なたと 030 の天面。遮蔽されると元の値に戻す。
 const daylight=`
  // 遠景の南面と東壁は頂点を共有する。位置と法線で南面だけを分ける。
  if(building==36.&&(omanPart==6.||(omanPart==1.&&P.x> -162.5&&P.z>22.6&&abs(n.z)>.99))){
    float sunlit=smoothstep(.05,.56,direct)*(1.-max(night,max(after,dusk)));
    vec3 gain=omanPart==6.?vec3(.74,.78,.86):vec3(1.065,1.29,1.30);
    base*=mix(vec3(1.),gain,sunlit);
  }
  `
 const night=`
        if(building==36.&&omanPart>1.5&&omanPart<3.5){
          // 枠と同じ一般材の照り返し。壁用の赤い配光は回さない。
          fixtures=base*incandescent*(.108+.258*peak((P.y-1.3)*.54));
          // 南の銀縁の正面2面。斜めから見たときの暖色の反射を、壁の赤とは分ける。
          if(omanPart==2.&&P.z>24.9&&abs(n.z)>.99){
            float grazing=1.-smoothstep(.77,.97,abs(dot(view,n)));
            fixtures+=base*incandescent*(.195+.35*grazing);
          }
        }else `
 g.setAttribute('omanFinish',new T.BufferAttribute(tag,1))
 mat.vertexShader='attribute float omanFinish; flat out float omanPart;\n'+mat.vertexShader.replace(begin,begin+'\n  omanPart=omanFinish;')
 mat.fragmentShader='flat in float omanPart;\n'+mat.fragmentShader.replace(sample,sample+surface)
   .replace(glass,reflection).replace(lit,daylight+lit).replace(lamp,night+lamp)
 mat.needsUpdate=true
}

export function omanEnds(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-67-0')
 const name='S15 通路入口の透明庇'
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,venue:v}}=base.geometry,I=index.array
 if(I.length!==20165*3)return
 const x=-164.45718384,z=16.68708038,s=-.01381572259,c=.99990455577
 const P=[],C=[],J=[],drop=[]
 const bottom=5.445,top=5.969
 for(const [j,Y] of [[10452,top],[10869,bottom]]){
  for(let k=j*3;k<(j+6)*3;k+=3){
   if(I[k]===I[k+1]||I[k]===I[k+2])return
   for(const i of [I[k],I[k+1],I[k+2]]){
    const a=p.getX(i)-x,b=p.getZ(i)-z,u=c*a-s*b,d=s*a+c*b
    if(u<-.253||u>2.384||d< -1.934||d>8.371||Math.abs(p.getY(i)-Y)>.002)return
   }
   drop.push(k)
  }
 }
 function quad(color,...pts){
  const i=P.length/3
  for(const [u,y,d]of pts){
   P.push(x+c*u+s*d,y+base.position.y,z-s*u+c*d)
   C.push(...color)
  }
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 const upper=[.68,.695,.705],under=[.425,.452,.489],rim=[.483,.502,.541]
 function flat(L,R,A,B,y,col){
  quad(col,[L,y,A],[L,y,B],[R,y,B],[R,y,A])
 }
 function strip(L,R,A,B){
  flat(L,R,A,B,top,upper)
  flat(L,R,B,A,bottom,under)
 }
 // 両端の壁の位置が奥行方向に約6m違う。中央を閉じていた上下面だけを抜く。
 strip(-.251,0,0,8.369);strip(2.088,2.382,6.036,8.369)
 strip(0,2.088,-1.932,.194);strip(0,2.088,5.974,6.092);strip(0,2.088,8.101,8.369)
 for(const [a,b]of [[.194,5.974],[6.092,8.101]]){
  quad(rim,[0,bottom,a],[2.088,bottom,a],[2.088,top,a],[0,top,a])
  quad(rim,[0,bottom,b],[0,top,b],[2.088,top,b],[2.088,bottom,b])
  quad(under,[0,bottom,a],[0,top,a],[0,top,b],[0,bottom,b])
  quad(under,[2.088,bottom,b],[2.088,top,b],[2.088,top,a],[2.088,bottom,a])
 }
 // S15外観2・859-4。透明部の長辺に沿う黒い見切りと薄い銀色の受け。
 for(const [a,b]of [[.194,5.974],[6.092,8.101]])for(const l of [0,2.088]){
  const t=l===0?1:-1,m=l+t*.064,n=l+t*.088
  flat(Math.min(l,m),Math.max(l,m),b,a,5.433,[.041,.043,.044])
  flat(Math.min(m,n),Math.max(m,n),b,a,5.457,under)
  for(const [u,low,high,col]of [[m,5.433,5.457,under],[n,5.457,5.473,rim]]){
   const [h,k]=l===0?[b,a]:[a,b]
   quad(col,[u,low,h],[u,high,h],[u,high,k],[u,low,k])
  }
 }
 // S15外観2。右袖の二つの黒い突出部。機能や発光は未特定。
 for(const u of [2.92,3.91]){
  const a=u-.068,b=u+.068,y=4.024,h=4.122,z=6.04,t=6.24
  const dark=[.029,.027,.027]
  quad(dark,[a,y-.052,t],[b,y-.052,t],[b,h-.052,t],[a,h-.052,t])
  for(const x of [a,b])quad(dark,[x,y,z],[x,y-.052,t],[x,h-.052,t],[x,h,z])
  for(const v of [y,h])quad(dark,[a,v,z],[b,v,z],[b,v-.052,t],[a,v-.052,t])
 }
 const split=J.length
 for(const [a,b]of [[.194,5.974],[6.092,8.101]])flat(0,2.088,a,b,5.473,upper)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geometry.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(v.getX(I[drop[0]])),1))
 geometry.setIndex(J);geometry.computeVertexNormals()
 geometry.addGroup(0,split,0)
 geometry.addGroup(split,J.length-split,1)
 const frame=light.material(0,null,[1,1,1],true)
 const pane=new T.ShaderMaterial({
  uniforms:light.uniforms,transparent:true,vertexShader:vert,side:T.DoubleSide,depthWrite:false,
  fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 view=normalize(P-cameraPosition);
    float edge=pow(1.-abs(view.y),4.);
    vec3 sky=atmosphere(normalize(vec3(view.x,abs(view.y),view.z)));
    vec3 c=mix(vec3(.39,.425,.447)*(1.-.84*night),sky,.47);
    gl_FragColor=vec4(haze(c,P),.27+.39*edge);
   }`
 })
 pane.forceSinglePass=true
 frame.addEventListener('dispose',()=>pane.dispose())
 const m=new T.Mesh(geometry,[frame,pane])
 m.userData.group=67;m.name=name
 omanExteriorFinish(meshes,true)
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;meshes.push(m)
}


// S15。859-3とOman News Agencyの正面で確認した、手前の英字と一段奥のアラビア文字。
// timber の同じ壁内にある縦書きは変更しない。
export function omanName(ring,light){
 const m=ring.find(o=>o.userData.group===103)
 if(!m||m.geometry.index.count!==168627||ring.some(o=>o.name==='S15 赤い袖壁の金属文字'))return
 const {index,attributes:{position:p}}=m.geometry,I=index.array
 const drop=[],pos=[],uv=[],counts=[0,0,0,0]
 for(let j=15592*3;j<18000*3;j+=3){
  let l=Infinity,h=-Infinity
  for(let k=j;k<j+3;k++){
   const i=I[k],d=p.getZ(i)-.013815*(p.getX(i)+174)
   l=Math.min(l,d);h=Math.max(h,d)
  }
  const english=h>35.195&&h<35.22&&l>35.163
  if(!english&&!(h>34.61&&h<34.625&&l>34.578))continue
  const cap=l>(english?35.195:34.61)
  for(let k=j;k<j+3;k++){
   const i=I[k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(x< -172.23||x> -169.63||y<.74||y>1.44||z<34.63||z>35.27)return
   pos.push(x,y,z);uv.push(cap?1:0,0)
  }
  counts[(english?0:2)+(cap?0:1)]++
  drop.push(j)
 }
 if(counts.join()!=='275,590,181,382')return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals()
 const mat=new T.ShaderMaterial({vertexShader:vert,uniforms:light.uniforms,side:T.DoubleSide,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(cameraPosition-P);
  // 点群・モデルの丸めによる表面の法線の乱れは平面ごとに除く。
  vec3 n=U.x>.5?normalize(vec3(-.013815,0.,1.)):normalize(cross(dFdx(P),dFdy(P)));
  vec3 r=reflect(-v,n);
  float on=max(night,smoothstep(.15,.8,after));
  float edge=pow(1.-clamp(abs(dot(v,n)),0.,1.),4.);
  vec3 sky=atmosphere(normalize(vec3(r.x,max(.015,r.y),r.z)));
  vec3 ground=vec3(.515,.509,.482)*(.98-.705*on);
  vec3 env=mix(ground,sky,smoothstep(-.16,.27,r.y));
  // 館名は暗い灰色の無彩色の金属（協会の360度実写859、歩行動画 kShioC3FtKg の3.6〜4.8秒）。
  vec3 alloy=vec3(.60,.585,.58);
  float gloss=pow(max(0.,dot(r,sun)),61.);
  vec3 face=env*mix(alloy,vec3(.977),.55*edge);
  face+=alloy*(.04+.72*gloss)*(1.-.84*on);
  vec3 side=vec3(.36,.33,.33)*(.81+.19*n.y)*(1.-.8*on)+.20*env;
  gl_FragColor=vec4(haze(mix(side,face,U.x),P),1.);
 }`})
 const sign=new T.Mesh(g,mat)
 sign.name='S15 赤い袖壁の金属文字'
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;ring.push(sign)
 omanNameWall(ring,light,index,p)
}

// 859-3と雨天の南正面。金属の字形を除いて連結した段の下地だけを取る。
// 庭の西列と入口東の低壁は近遠共通の signs。黒い架台・金属文字・縦書きは除く。
function omanNameWall(ring,light,index,p){
 const faces=[15596,15600,15616,15637,15640,15677,16774,16920,16923,16928,16932,16933,
  16969,16975,16977,17043,17045,17324,17326,17327,17905,17906,17911,17930,17933,17952,17957,17986,17994,17999]
 const west=[21698,22017,28482,28713,28854,28969,39202,39261,43842,43959,46542,46581,48120,48199]
 const east=ring.find(m=>m.userData.group===102&&m.userData.label==='signs')?.geometry
 const position=[],tri=[],parts=[]
 // 同じ材質へまとめる。区画ごとに座標・頂点数を照合し、確認できた元面だけを後で外す。
 function collect(idx,pos,ranges,vertices,minX,maxX,minZ,maxZ,maxY){
  const I=idx.array,verts=new Map(),points=[],indices=[],offset=position.length/3
  for(let r=0;r<ranges.length;r+=2)for(let k=3*ranges[r];k<3*(ranges[r+1]+1);k++){
   const i=I[k]
   if(!verts.has(i)){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(!(x>=minX&&x<=maxX&&y>=-.01&&y<=maxY&&z>=minZ&&z<=maxZ))return
    verts.set(i,offset+verts.size);points.push(x,y,z)
   }
   indices.push(verts.get(i))
  }
  if(verts.size!==vertices)return
  position.push(...points);tri.push(...indices);parts.push([idx,ranges])
 }
 collect(index,p,faces,632,-174.18,-169.17,33.95,35.25,3.44)
 collect(index,p,west,1257,-177.66,-171.50,-41.69,32.28,4.65)
 const eastStart=position.length
 if(east?.index?.count===10415*3)collect(east.index,east.attributes.position,[124,135],24,-156.91,-156.40,26.85,29.89,.68)
 if(!tri.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(position.length/3).fill(36),1))
 g.setIndex(tri)
 // 859-4・876-2。入口東の低壁は主壁より暗い。全壁を一度に描き、低壁の24頂点だけ色を落とす。
 const hasEast=position.length>eastStart
 if(hasEast){
  const color=new Uint8Array(position.length).fill(255)
  for(let i=eastStart;i<color.length;i+=3){color[i]=206;color[i+2]=223}
  g.setAttribute('color',new T.BufferAttribute(color,3,true))
 }
 const wall=new T.Mesh(g,light.material(0,null,omanRed,hasEast,true,67))
 wall.name='S15 館名の二段の赤い袖壁'
 for(const [idx,ranges] of parts){
  const I=idx.array
  for(let r=0;r<ranges.length;r+=2)for(let j=3*ranges[r];j<3*(ranges[r+1]+1);j+=3)I[j+1]=I[j+2]=I[j]
  idx.needsUpdate=true
 }
 ring.push(wall)
}
