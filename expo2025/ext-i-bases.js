// 東ゲートの東棟3（0-1）、東棟2（0-3）、西棟（0-11）の壁の足元。
// 協会の360度実写 105-2・105-3・94-2・104-1・98-4・132-0 では、石目の壁の下端に細い黒い水切り、その下に濃い灰色の巾木、
// 地面との境に淡い細い縁も写るが、色の資料が1種類だけなので作っていない。元の3Dは巾木だけ、または壁がそのまま床へ刺さっていた。
// 写った範囲だけに付ける。色は同じ棟の既存の値（巾木、黒い器具）で、新しい色は作らない。
import * as T from './lib/three.module.min.js'
// [棟, 原点x,z, 壁の右向きx,z（外から見て）, 左端, 右端, 壁の面の奥行き, 巾木を足すか, 縁の有無, 根拠]
export const baseRuns=[
 ['0-1 広場側の妻面',583.9918,-86.1033,-.631353,.775496,-7.62,7.42,-.5,0,'105-2・105-3・94-2'],
 ['0-1 通路側の角',609.7478,-74.8318,-.775496,-.631353,22.6,26.59,0,0,'94-2'],
 ['0-3 入口の左の壁',616.6913,-81.5661,.775496,.631353,-27.64,-25.68,-.008,1,'104-1'],
 ['0-3 ゲート側の角',595.2999,-99.0382,-.631353,.775496,-2.2,0,0,0,'104-1'],
 ['0-11 南東の面の左端',495.591,-167.115,.631353,-.775496,.47,.88,-.472,0,'98-4'],
 ['0-11 南東の面の管の間',495.591,-167.115,.631353,-.775496,1.68,2.48,-.472,0,'98-4'],
 ['0-11 南西の面の左',481.1198,-178.8961,.775496,.631353,-15.28,-9.0,-.44,0,'132-0']
]
const rgb=h=>[h>>16&255,h>>8&255,h&255].map(v=>v/255)
const PLINTH=rgb(0x26262a),DRIP=rgb(0x17171b)
export function gateBases(scene,light){
 const name='東ゲートの棟の足元'
 if(scene.getObjectByName(name))return
 const P=[],C=[]
 for(const [,ox,oz,dx,dz,l,r,w,plinth]of baseRuns){
  const k=1/Math.hypot(dx,dz),e=[dx*k,dz*k],n=[-e[1],e[0]],at=(u,y,z)=>[ox+e[0]*u+n[0]*z,y,oz+e[1]*u+n[1]*z]
  const quad=(a,b,c,d,col)=>{P.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++)C.push(...col)}
  // 見える面だけ（前、上、下、左右）
  const box=(y,h,z,col)=>{quad(at(l,y,z),at(r,y,z),at(r,h,z),at(l,h,z),col);quad(at(l,h,z),at(r,h,z),at(r,h,w),at(l,h,w),col)
   if(y>.01)quad(at(l,y,w),at(r,y,w),at(r,y,z),at(l,y,z),col);quad(at(l,y,w),at(l,y,z),at(l,h,z),at(l,h,w),col);quad(at(r,y,z),at(r,y,w),at(r,h,w),at(r,h,z),col)}
  if(plinth)box(0,.1,w+.022,PLINTH)
  box(.1,.114,w+.034,DRIP)
 }
 const g=new T.BufferGeometry(),c=P.length/3
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(c),1));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(c*2),2))
 g.setIndex(Array.from({length:c},(_,i)=>i));g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,0));m.name=name;scene.add(m)
}
