// 実物にあって3Dに無かった木と植え込み（S45）。形と色は会場共通の手本のまま。1株ずつの並び、枝の数は描画近似で、樹種は未確認。
// 根拠: スペイン館はヘットギャラリーの昼の俯瞰写真と大阪市の2025年の空中写真。フューチャーライフヴィレッジは公式VR 254（立ち位置は区域Wが解いた）と空中写真。
// ノモの国の前は公式VR 151と152の方位の交点と、空中写真。トイレ6の塀の内側は空中写真と、区域Wが測った範囲。
import * as T from './lib/three.module.min.js'
import {plant,random} from './measured-canopy.js'
import {clump,whip} from './ext-common-s-clump.js'
import {plantBeds} from './ext-common-s-bed.js'
const tilt=.0705,cos=Math.cos(tilt),sin=Math.sin(tilt)
// 細い円錐形の常緑樹。幹は1本で、足元近くから枝が出る。
export function cone(seed,top,spread=.62){
  const r=random(seed),parent=[-1],xyz=[0,-.05,0],girth=[.045],light=[0]
  const put=(p,x,y,z,w,l=0)=>{parent.push(p);xyz.push(x,y,z);girth.push(w);light.push(l);return parent.length-1}
  let last=0,spin=r()*6.283
  const n=20
  for(let k=1;k<=n;k++){
    const t=k/n,y=top*t;last=put(last,.04*Math.sin(t*5+seed),y,.04*Math.cos(t*4+seed),Math.max(.005,.042*(1-.86*t)),k===n?.5:0)
    if(t<.12||t>.97)continue
    for(let j=0;j<4;j++){
      spin+=2.39996
      const l=spread*Math.min(1,t/.22)*Math.min(1,.16+1.15*(1-t))*(.72+.42*r()),u=Math.cos(spin),v=Math.sin(spin),e=l*(.35+.4*r()),x=xyz[3*last],z=xyz[3*last+2]
      const m=put(last,x+u*l*.5,y+e*.4,z+v*l*.5,.008);put(m,x+u*l,y+e,z+v*l,.004,.42)
      const g=spin+(j%2?.8:-.8);put(m,x+u*l*.45+Math.cos(g)*l*.4,y+e*.6,z+v*l*.45+Math.sin(g)*l*.4,.004,.34)
    }
  }
  return {n:parent.length,parent:Int16Array.from(parent),xyz:Float32Array.from(xyz),r:Float32Array.from(girth),light:Float32Array.from(light),id:seed,low:.1*top}
}
const bushy=(spread,stems=11)=>(s,h)=>clump(s,h,{stems,foot:.22,spread,bare:.07}),stool=(stems,spread,bare,foot=.24)=>(s,h)=>clump(s,h,{stems,spread,bare,foot})
export const roofTree=stool(5,1.15,.22,.12),potTree=stool(4,.42,.3,.08)
// 名前、X, Z, 高さ, 形, 床の高さ（無ければ ground）
export const trees=[
 ['スペイン館の階段の西の常緑の木 1',-57.6,-264.2,3.15,bushy(.95)],
 ['スペイン館の階段の西の常緑の木 2',-56.4,-261.6,3.8,bushy(1.05,13)],
 ['スペイン館の字の植え床の株立ち',-62,-279.35,3.7,stool(5,1.15,.34,.14),.89],
 ['フューチャーライフヴィレッジの円錐形の常緑樹',-600.38,-647.14,5.2,(s,h)=>cone(s,h)],
 ['フューチャーライフヴィレッジの低い若木',-602.5,-647.58,1.1,stool(3,.34,.2,.06)],
 ['フューチャーライフヴィレッジの丸い棟の前の株立ち',-606.9,-646.75,5.4,stool(3,.95,.33,.3)],
 ['ノモの国の南の広場の株立ち',476.6,-8.7,5.4,stool(5,1.25,.3)],
 ['ノモの国の南の広場の若木',475.8,-5,5.8,(s,h)=>whip(s,h,{bare:.26,spread:.8})],
 ['ノモの国の北の広場の株立ち',486.8,-21.9,5,stool(5,1.2,.3)],
 ['ノモの国の北の広場の若木',484.7,-20.3,4.2,(s,h)=>whip(s,h,{bare:.26,spread:.66})]]
// 一覧の同じ木は消し、区域Dの植え込み（D10）の中の常緑の木に替える。
export const swapped=(x,z)=>x===-59.657&&z===-266.265
// トイレ6の北の壁の外に並ぶ木。葉が壁の上から室内へ入るので、壁の側の張り出しだけを壁の手前で止める（葉の長さの分 .3m を残す）。
// 行は [X, Z, 高さ, 傾きX, 傾きZ, 直径, 張り, 8方向の張り…]。壁板の内側の面は棟の座標で z=-6.70（区域W）。
export function trimNorth(row){
  const a=row[0]-67.75,b=row[1]+178.53,u=a*cos+b*sin,v=b*cos-a*sin
  if(!(u>-11&&u<17&&v>-9.2&&v<-6.9))return row
  const out=row.slice()
  for(let i=1;i<4;i++)out[7+i]=Math.min(row[7+i],Math.max(.12,(-7-v-Math.max(0,row[4]))/Math.sin(i*Math.PI/4)))
  return out
}
// 常緑の木は葉が混んで向こうが見えない。1本の手本の枝先の数には上限があるので、低い株を重ねて裾を埋める。[木の番号, 高さの比, ずれX, ずれZ]
export const skirts=[[0,.8,.22,.1],[0,.55,-.24,-.16],[0,.62,.02,.28],[1,.84,-.2,.16],[1,.6,.26,-.12],[1,.5,-.1,-.3],[3,.93,.05,.04],[3,.7,-.05,.05],[3,.5,.04,-.06]]
// トイレ4「土の峡谷」。草屋根の上に、背の高い葉の茂みが並ぶ。[X, 屋根の高さ, Z, 高さ]。屋根の面は区域Cの ext-c-earth-planters.js の3枚と同じ。
// 根拠: 公式VR 538（屋根から約2.7m）と、設計者の写真（architecturephoto.net 231463 の 003・031・103・104。春は約1m）。並びは約1.35m間隔の近似。
export const roofTrees=[[-243.96,2.78,-275.02,2.75],[-243.53,3.04,-273.21,2.42],[-241.89,2.81,-273.46,2.53],[-241.4,3.02,-271.99,2.67],[-239.9,2.82,-272.13,2.29],[-239.23,2.99,-270.75,2.27],[-237.52,2.79,-270.77,2.74],[-237.14,3,-269.29,2.42],[-235.28,2.78,-269.35,2.17],[-234.83,2.99,-267.88,2.46],[-233.29,2.8,-267.93,2.24],[-232.58,3.04,-266.12,2.62],[-245.54,3.43,-264.71,2.2],[-244.81,3.24,-263.21,2.52],[-242.98,3.49,-263.34,2.28],[-242.68,3.21,-261.68,2.51],[-240.71,3.43,-261.56,2.37],[-240.35,3.18,-259.98,2.31],[-238.5,3.48,-260.39,2.26],[-237.91,3.21,-258.54,2.29],[-236.13,3.45,-258.66,2.24],[-229.86,3.09,-265.71,2.37],[-229.73,3.23,-264.37,2.22],[-229.06,2.98,-262.96,2.44],[-230.28,3.16,-262.06,2.53],[-231.75,2.97,-260.75,2.5],[-233.06,3.18,-261.58,2.74],[-234.5,3,-261.95,2.68],[-234.61,3.17,-263.44,2.37]]
// 同じ前庭の鉢の若木。[X, 土の高さ, Z, 高さ]
export const potTrees=[[-241.7,1.38,-256.05,1.3],[-244.2,1.04,-254.2,1.2],[-227.45,1.09,-260,1.9],[-243.2,1.2,-246.6,1.5],[-240.6,1.02,-244.72,1.2],[-235.6,1.12,-256.75,1.8]]
// 重ねた株の芯の葉枝は、外側の葉に隠れて見えないので省く（S46）。a, b は重ねた株のずれ、top は木の高さ。
export const core=(a,b,top)=>(o,k)=>{const y=(o[k+1]+o[k+5])/2;return !(y<top-.4&&Math.hypot((o[k]+o[k+4])/2+a,(o[k+2]+o[k+6])/2+b)<.38*Math.min(1,(top-y)/1.1))}
export function gapTrees(scene,ground){
  const add=(name,x,z,h,form,floor,seed,trim=null)=>{let tree;plant(scene,{x,y:(floor??ground(x,z))-.02,z,name,seed,tree:()=>tree??=form(seed,h),trim,dry:.15,warm:.1})}
  for(const [i,[name,x,z,h,form,floor]] of trees.entries())add(name,x,z,h,form,floor,770500+i,i<2?core(0,0,h):null)
  roofTrees.forEach(([x,y,z,h],i)=>add('トイレ4の屋根の茂み '+(i+1),x,z,h,roofTree,y,770700+i))
  potTrees.forEach(([x,y,z,h],i)=>add('トイレ4の鉢の若木 '+(i+1),x,z,h,potTree,y,770800+i))
  for(const [k,[i,part,a,b]] of skirts.entries()){const [name,x,z,h,form,floor]=trees[i];add(name+'の裾 '+(k+1),x+a,z+b,h*part,form,floor,770600+k,i<2?core(a,b,h):null)}
}
// トイレ6の座標（区域W）。塀の内側の三角。
export const wc6=(x,z)=>[67.75+x*cos-z*sin,-178.53+x*sin+z*cos]
const corner=(t,e)=>wc6(-17.95+2.5*t,5.05-e*(3.9*t+.1))
export const strips=[{name:'トイレ6の塀の内側',from:.02,to:1,step:.13,place:corner,width:t=>3.9*t+.1}]
export function gapRows(ground,mobile){
  const r=random(45117),shrub=[],grass=[]
  const put=(list,s,t,e,w,h)=>{const [x,z]=s.place(t,Math.max(.05,Math.min(.95,e)));list.push([x,ground(x,z)-.01,z,w,h,r()*6.283,.84+.26*r(),.95+.12*r()])}
  for(const s of strips)for(let t=s.from+s.step*.4;t<s.to;t+=s.step){
    const n=Math.max(1,Math.round(s.width(t)/.42))
    for(let k=0;k<n;k++){
      const e=(k+.5)/n,j=()=>(r()-.5)*.5/n,q=t+(r()-.5)*s.step*.7
      if(r()<.42){const big=s.width(t)>1.8?1.35:1;put(shrub,s,q,e+j(),(.26+.12*r())*big,(.32+.26*r())*big)}
      else put(grass,s,q,e+j(),.26+.1*r(),.38+.3*r())
      if(r()<.45)put(grass,s,q,e+j()*2,.2+.08*r(),.26+.2*r())
    }
  }
  return {shrub,grass}
}
// 土。会場共通の植え床の土（S02）の値と、会場共通の材質。
function soil(scene,light,ground){
  const P=[],C=[],J=[]
  for(const s of strips){
    const n=Math.ceil((s.to-s.from)/s.step)
    for(let i=0;i<=n;i++)for(let j=0;j<3;j++){
      const t=s.from+(s.to-s.from)*i/n,[x,z]=s.place(t,j/2),v=.93+.14*(.5+.5*Math.sin(x*7.3+j*2.1)*Math.sin(z*3.1))
      P.push(x,ground(x,z)+(j===1?.03:.014),z);C.push(.415*v,.385*v,.360*v)
      if(i&&j){const k=P.length/3-1;J.push(k-4,k-3,k,k,k-1,k-4)}
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J);g.computeVertexNormals()
  const m=light.material(5,null,[1,1,1],true);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-14
  const mesh=new T.Mesh(g,m);mesh.name='足した植え込みの土';scene.add(mesh);return mesh
}
export function gapBeds(scene,light,material,skyView,ground,mobile){
  soil(scene,light,ground)
  let beds=null
  return p=>{
    if(!beds){
      if(p.y>60||Math.hypot(p.x-51,p.z+176)>130)return
      const {shrub,grass}=gapRows(ground,mobile)
      beds=plantBeds(scene,material,skyView,[{name:strips[0].name+'の低木',kind:'shrub',rows:shrub},{name:strips[0].name+'の草',kind:'grass',rows:grass}],mobile,mobile?60:120)
    }
    beds(p)
  }
}
