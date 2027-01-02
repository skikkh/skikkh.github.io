// コモンズDの前の小島2つ（白い砂利の縁と、手前の島の低木）と、静けさの森の南東の角の木。
// 小島の根拠: 公式VR 874 の高精細（砂利は幅約0.4m。手前の島は道路側に丈0.6〜0.9mの低木が密）と、大阪市の2025年の空中写真（2島とも縁が明るい）。
// 木の根拠: 大阪市の2025年の空中写真の樹冠。会場の木の一覧には、この182m²に5本しか無い。幹の位置は樹冠の中心、高さは周りの測量の木の範囲。
// 線は会場の植え床のデータ（0.2m升）から機械的に拾った外周。手前の島の南側は、venue-stone-borders.js の線（858・867・875 から読んだ帯。ここへ置き換えた）と空中写真に合う。874 を真上へ直した図は立ち位置が約1m北へずれるので、位置には使わない。1株ずつの位置と種類は近似。色は決めず、砂利は ext-f-pebbles.js、木と低木は会場共通の値。
import * as T from './lib/three.module.min.js'
import {pebbleEdge} from './ext-f-pebbles.js'
import {plant,commonTree} from './measured-canopy.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {shrubMid} from './ext-common-s-roadside.js'
export const isles=[[[-211.9,47.27],[-211.2,47.17],[-210.5,47.17],[-209.8,47.17],[-209.09,47.18],[-208.4,47.27],[-207.72,47.12],[-207.02,47.17],[-206.38,47.48],[-205.8,47.87],[-205.25,48.3],[-204.59,48.52],[-203.89,48.61],[-203.41,49.11],[-203.61,49.79],[-203.9,50.43],[-204.34,50.98],[-204.95,51.34],[-205.53,51.74],[-206.24,51.81],[-206.92,51.66],[-207.61,51.65],[-208.21,51.97],[-208.56,52.56],[-208.91,53.15],[-209.61,53.17],[-210.18,53.53],[-210.75,53.95],[-211.44,54.06],[-212.05,54.38],[-212.68,54.69],[-213.35,54.91],[-214,55.18],[-214.65,55.42],[-215.35,55.55],[-216.02,55.37],[-216.65,55.06],[-217.3,54.81],[-217.99,54.65],[-218.66,54.48],[-219.35,54.39],[-220.05,54.26],[-220.48,53.7],[-220.76,53.05],[-220.83,52.35],[-220.83,51.64],[-220.66,50.96],[-220.27,50.37],[-219.79,49.85],[-219.29,49.35],[-218.8,48.85],[-218.29,48.36],[-217.69,48],[-216.99,47.87],[-216.31,47.98],[-215.73,48.38],[-215.06,48.42],[-214.37,48.33],[-213.67,48.36],[-213.03,48.11],[-212.46,47.71]],
[[-199.36,51.87],[-198.67,51.89],[-198.23,52.44],[-198.3,53.13],[-198.37,53.82],[-198.4,54.52],[-198.61,55.19],[-199.05,55.73],[-199.6,56.15],[-200.09,56.64],[-200.54,57.17],[-200.98,57.71],[-201.56,58.11],[-202.18,58.42],[-202.8,58.74],[-203.42,59.07],[-204.1,59.16],[-204.76,59.4],[-205.46,59.34],[-205.95,58.85],[-206.01,58.15],[-205.84,57.47],[-205.68,56.79],[-205.53,56.11],[-205.18,55.51],[-204.78,54.93],[-204.27,54.45],[-203.62,54.21],[-202.98,53.94],[-202.37,53.6],[-201.76,53.27],[-201.15,52.94],[-200.53,52.63],[-199.96,52.23]]]
// X, Z, 高さ
export const corner=[[39.4,19.5,7.6],[42.9,20.3,8.2],[45.6,18.2,5.9],[38.2,20.7,7.1],[39.9,23.2,7.9],[38.1,24.6,6.6],[36.4,25.6,8.4],[38.4,26.9,7.4],[36.6,28.4,6.3],[35.7,23.3,7.7],[42.9,24.4,7.2],[40.6,25.6,6.9],[42.9,27.3,5.6]]
export function isleEdges(scene,light,ground){
  pebbleEdge(scene,light,ground,isles.map(l=>[...l,l[0]]),'コモンズDの前の小島の砂利の縁',.42,undefined,1,.21)
  for(const [i,[x,z,h]]of corner.entries()){let tree;plant(scene,{x,y:ground(x,z)-.02,z,name:'静けさの森の南東の角の木 '+(i+1),seed:770500+i,tree:()=>tree??=commonTree(x,z,h),trim:null,dry:.3,warm:.3})}
}
// 低木 [x, y, z, 幅, 丈, 向き, 明るさ, 色味]。道路側の縁から約1.4mは密に、中央と奥は草を残してまばらに。
export const front=isles[1].filter(p=>p[1]>55.5)
const rim=(x,z,L=front)=>{let e=9;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));e=Math.min(e,Math.hypot(x-a-u*t,z-b-v*t))}return e}
const within=(x,z)=>{let h=false;const L=isles[1];for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[i],[c,d]=L[j];if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))h=!h}return h}
export function isleRows(soil,ground,mobile){
  let s=52183;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[],step=mobile?.62:.46
  const inside=(x,z)=>[[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25]].every(([a,b])=>soil(x+a,z+b)!==null)
  for(let z=52;z<59.6;z+=step)for(let x=-206.4;x<-197.8;x+=step){
    const X=x+(r()-.5)*.34,Z=z+(r()-.5)*.34,k=r(),a=r(),b=r(),t=r(),g=r()
    const e=rim(X,Z);if(!inside(X,Z)||!within(X,Z)||e<.4||rim(X,Z,isles[1])<.24||e>1.75&&k>.16)continue
    out.push([X,ground(X,Z)-.02,Z,(.33+.12*a)*(mobile?1.25:1),(e>1.75?.45:.56)+.30*b,a*6.2831853,.86+.24*t,.95+.12*g])
  }
  return out
}
export function islePlants(scene,material,skyView,soil,ground,mobile){
  const m4=new T.Matrix4(),tint=new T.Color(),reach=mobile?40:110;let sets=null,rows,last=null
  return p=>{
    if(Math.hypot(p.x+202,p.y,p.z-56)>reach){if(sets)for(const m of sets)m.visible=false;last=null;return}
    if(!sets){
      rows=isleRows(soil,ground,mobile)
      sets=(mobile?[shrubTuft(0)]:[shrubTuft(1),shrubMid(),shrubTuft(0)]).map((shape,i)=>{
        const m=new T.InstancedMesh(skyView(shape),material,rows.length);m.name='コモンズDの前の小島の低木 '+['近景','中景','遠景'][mobile?2:i]
        m.setColorAt(0,tint.setRGB(1,1,1));m.count=0;m.visible=false;m.matrixAutoUpdate=false;m.boundingSphere=new T.Sphere(new T.Vector3(-202,.5,56),7);scene.add(m);return m
      })
    }
    if(last&&Math.hypot(p.x-last[0],p.y-last[1],p.z-last[2])<.4)return
    last=[p.x,p.y,p.z];for(const m of sets)m.count=0
    for(const [x,y,z,w,h,a,v,hue]of rows){
      const e=Math.hypot(x-p.x,y+.5-p.y,z-p.z),m=sets[mobile?0:e<3.8?0:e<20?1:2],c=w*Math.cos(a),q=w*Math.sin(a)
      m.setMatrixAt(m.count,m4.set(c,0,-q,x,0,h,0,y,q,0,c,z,0,0,0,1));m.setColorAt(m.count++,tint.setRGB(v*hue,v,v*(2-hue)))
    }
    for(const m of sets){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
  }
}
