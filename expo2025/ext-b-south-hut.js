// 西の舞台（ポップアップステージ 西）の南にある白い小屋。元の3Dには無かった。形は北の小屋（C34の ext-c-west-hut.js）と同じ。
// 位置と向き: 大阪市の2025年の空中写真の白い屋根（長さ7.3m、幅2.4m、向き28.1度。北の小屋の屋根も28.1度）。
// 空中写真のずれ約0.3mは、実写で位置が解けている北の小屋との差で直した。360度実写938・942・943にも写る。壁の絵柄は作者が分からないので描かない。
// 北の面の戸: 943番の2枚目。西から3枚目までの板のうち、西端の板の東寄りに幅1.6m、高さ2.2mの戸の筋。
import * as T from './lib/three.module.min.js'
import {westHut} from './ext-c-west-hut.js'
export const SOUTH_HUT={a:[-323.65,-160.02],b:[-317.17,-156.65],width:2.55,height:2.65}
export function southHut(scene,light,ground){
 const item=westHut(scene,light,ground,SOUTH_HUT),{a,b,width}=SOUTH_HUT,g=item.group;g.name='西の舞台の南の白い小屋'
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],back=[u[1],-u[0]],y0=Math.max(ground(a[0]+u[0]*L/2+back[0]*width/2,a[1]+u[1]*L/2+back[1]*width/2),0)
 const P=[],N=[],C=[],I=[],put=(t0,t1,h0,h1)=>{const n=P.length/3;for(const [t,h]of[[t1,h0],[t0,h0],[t0,h1],[t1,h1]]){P.push(a[0]+u[0]*t+back[0]*(width+.006)-g.position.x,y0+h,a[1]+u[1]*t+back[1]*(width+.006)-g.position.z);N.push(back[0],0,back[1]);C.push(.31,.36,.39)}I.push(n,n+1,n+2,n,n+2,n+3)}
 put(.80,.815,.10,2.2);put(2.42,2.435,.10,2.2);put(.80,2.435,2.19,2.205);put(2.26,2.34,1.02,1.07)
 const q=new T.BufferGeometry();for(const [k,v]of[['position',P],['normal',N],['color',C]])q.setAttribute(k,new T.Float32BufferAttribute(v,3));q.setAttribute('uv',new T.Float32BufferAttribute(P.length/3*2,2));q.setIndex(I)
 const m=new T.Mesh(q,light.material(0,null,[1,1,1],true));m.name='白い小屋の戸の筋';m.receiveShadow=true;g.add(m);return item
}
