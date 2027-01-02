// トルクメニスタン館（P35）の正面の床。灰みの淡い桃色がかった板石、約1.56mおきの幅0.3mの帯、道の側の幅0.35mの灰色の縁石。
// 範囲: 大阪市の空中写真（X 71〜108、Z 180〜199）と、協会の360度実写 36・37 を真上に起こした図。角の位置は turkmen-visit.js の点群の前庭と同じ。
// 色: 隣の道との比を、空中写真と360度実写の2つのカメラで測り、その間に置く。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
const edge=[[71,195.35],[82.2,199.3],[88.4,197.6],[97.4,195.1],[102.4,193.9],[108,192.4]]
const back=[[106.2,188.6],[102.6,181.6],[102,184.3],[101.2,186.2],[100.2,187.5],[98.6,188.4],[97,188.6],[95.6,188.4],[93.6,188.4],[92.3,188.75],[90.1,189.3],[89,189.6],[87.1,190.5],[85.2,191.8],[83.5,192.4],[81.2,192.5],[78.9,191.4],[77.5,189.7],[76.9,187.7],[77.2,185.2],[78.8,180],[75.4,180],[72.6,190]]
const f=v=>v.toFixed(3)
export function turkmenForecourt(scene,light,ground){
 const ring=[...edge,...back],P=[],U=[],C=[],N=[],J=[]
 for(const [x,z] of ring){P.push(x,ground(x,z)+.0125,z);U.push(11,z);C.push(.5,.49,.48);N.push(0,1,0)}
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
  const [p,q,r]=[ring[a],ring[b],ring[c]]
  J.push(a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[b,c]:[c,b]))
 }
 const g=new T.BufferGeometry()
 for(const [n,a,k] of [['position',P,3],['uv',U,2],['color',C,3],['normal',N,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k))
 g.setIndex(J)
 const m=accessMaterials(light).pavement,key='gloss=.026+.018*coarse;'
 if(m.fragmentShader.split(key).length!==2)throw Error('トルクメニスタン館の床の式が合いません')
 const curb=edge.slice(1).map((b,i)=>{
  const a=edge[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l
  return `{vec2 w=P.xz-vec2(${f(a[0])},${f(a[1])});float t=clamp(dot(w,vec2(${f(x)},${f(z)})),0.,${f(l)}),d=length(w-t*vec2(${f(x)},${f(z)}));if(d<rim.x)rim=vec2(d,t);}`
 }).join('\n      ')
 m.fragmentShader='float forecourtSeed(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+m.fragmentShader.replace(key,`${key}
    {
      vec2 w=P.xz-vec2(82.2,199.3),s=vec2(.9638*w.x-.2667*w.y,.2667*w.x+.9638*w.y);
      vec2 e=max(fwidth(s),vec2(.0004));
      vec2 rim=vec2(1e3,0.);
      ${curb}
      float x=s.x/1.56,k=floor(x),a=(x-k)*1.56,near_=1.-smoothstep(.02,.12,e.x);
      float strip_=smoothstep(-e.x,e.x,.3-a)*smoothstep(-e.x,e.x,a);
      float tone=forecourtSeed(vec2(k,3.))-.5,cloud=texture2D(grain,s*.061).g-.47,fine_=texture2D(grain,s*1.13).g-.47;
      vec3 stone=vec3(.665,.653,.640)*(1.+.05*tone+.09*cloud+.07*fine_*near_);
      stone*=mix(vec3(1.),vec3(1.018,.992,.965),strip_*(.4+.6*near_));
      float j=min(abs(a),min(abs(a-.3),1.56-a));
      stone*=1.-.20*(1.-smoothstep(.0015,.0035+e.x,j))*min(1.,.005/e.x);
      // 縁石。無彩色で、約0.55mごとの継ぎ目と内側の目地。
      vec3 lip=vec3(.643,.639,.643)*(1.+.07*(forecourtSeed(vec2(floor(rim.y/.55),7.))-.5)+.07*fine_*near_);
      float q=(.5-abs(fract(rim.y/.55)-.5))*.55,r=fwidth(rim.x)+.0004;
      lip*=1.-.24*(1.-smoothstep(.002,.004+r,q))*min(1.,.006/r);
      base=mix(lip,stone,smoothstep(-r,r,rim.x-.35));
      base*=1.-.26*(1.-smoothstep(.002,.005+r,abs(rim.x-.35)))*min(1.,.007/r);
      gloss=.03;
    }`)
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const o=new T.Mesh(g,m);o.name='トルクメニスタン館の前庭の板石';scene.add(o);return o
}
