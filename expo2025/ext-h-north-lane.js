// EXPOホール手前の黒い棟（55-1）の北側を通る、暗い舗装の細い帯と南側の縁石。
// 根拠: 大阪市の2025年の空中写真を5mごとに横切って読んだ明るさ（帯95、広場128、縁石130〜140）。幅約1.95m、X306〜366で一直線。360度実写807-1でも、棟とホールの間に暗い舗装が見える。
// 縁石の高さは写真で読めず、2cmは推定。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
export function northLane(scene,light,ground){
 const P=[],C=[],U=[],J=[],mid=x=>176+(x-306)*.31,k=Math.hypot(1,.31)
 for(const [a,b,y,c,kind]of [[-1.2,.78,.013,[.353,.37,.384],11],[.86,1.06,.02,[.66,.66,.65],21]]){
  const s=P.length/3,n=60
  for(let i=0;i<=n;i++)for(const o of [a,b]){const x=306+i,z=mid(x)+o*k;P.push(x,Math.max(0,ground(x,z)||0)+y,z);C.push(...c);U.push(kind,i*k);if(i<n&&o===a){const q=s+2*i;J.push(q,q+1,q+2,q+1,q+3,q+2)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3));g.setIndex(J)
 const m=accessMaterials(light).pavement
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    if(U.x<16.){vec2 a7=mat2(.906,.423,-.423,.906)*P.xz/.013;float d7=max(fwidth(a7.x),fwidth(a7.y));
      base*=1.+.34*(fract(sin(dot(floor(a7),vec2(12.9898,78.233)))*43758.5453)-.5)*(1.-smoothstep(.5,2.4,d7));base*=1.+.06*sin(P.x*.31+1.7*sin(P.z*.27));
    }else{float e7=abs(fract(U.y/.6)-.5)*.6,w7=max(fwidth(U.y),.004);base*=mix(.8,1.,smoothstep(.295,.295-w7,e7));}`)
 m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-14
 const o=new T.Mesh(g,m);o.name='黒い棟の北の暗い舗装と縁石';scene.add(o)
}
