// E09　設計者寄稿 No.011 図1〜4と会期写真、06OC95990C/Dを照合。
// 西庭の測量・設計写真から。枝分かれ、葉と芝、粒や凹凸は描画近似。
import * as T from './lib/three.module.min.js'
const beds=[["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PwBAAEEAQgBDADgARAA4ADcARAA4AEMARQBGADcAOQBHAEUAQwA3AEYASABFAEcASQBKAEgARgBCAEkARwBIAEoASwBCAEcAQABMAEsASgBBAEAATQA7AEwASgBOAEEATQBMADsAOgBBAE4ATwBQADoAPAA/AE8ATgA6AFAAUQA/AE4AUgBTAFEAUAA/AFIAPQBRAFMAVABVAD4APQBWAFQAUwA+AFUAVwBUAFYAWABWAFcAVQBVAFgAVgBZAFoAWwBcAF0AXgBfAGAAYQBiAGMAZABlAFsAWgBZAFsAZgBbAGUAZwBoAFkAZgBpAGcAZQBZAGgAagBnAGkAawBsAGoAaABkAGsAaQBqAGwAbQBkAGkAYgBuAG0AbABjAGIAbwBdAG4AbABfAGMAbwBuAF0AXABjAF8AYQBwAFwAXgBgAF8AcQBcAHAAcgBzAGAAcQB0AHIAcABgAHMAdQByAHQAdgB3AHUAcwB4AHYAdAB1AHcAeQB2AHgAegB4AHkAdwB3AHoAeAB7AHwAfQB+AH8AgACBAIIAgwCBAIQAgACFAIYAhwCIAIkAigCLAIwAjQCOAIMAggCPAIEAgwCDAI4AkACEAIEAjwCRAJAAjgCAAIQAfgCQAJEAkgB/AH4AkwCNAJIAkQCUAJMAfgCNAJEAiwCUAH4AlQCWAIwAiwB9AJQAlQCIAIwAlgCUAH0AfACMAIgAigB8AHsAlwCYAIkAiACZAJcAewCaAIkAmACXAJkAmwCJAJoAhwCFAJsAmQCHAJoAhQCGAIUAmQCcAJkAewCEAI8AnQB9AJ4AnwCGAKAAhwCKAKEAogCNAKIAowCSAKQApQCDAJ0AjwCdAIMAkACEAJ0ApgB7AJ8AnAChAIoApwCdAJAApQCoAIQApgClAJAAkgCEAKgAfgCkAJIAowCVAH4AqACjAJIAjQCVAKgAqQCiAI0AjACeAJUAqQCiAIwAigCVAJ4AfQCJAKcAigCfAHsAfQCHAKcAiQCZAJwAhgCnAIcAoACqAIYAnACgAIYAqgCrAJwAnwCmAJ0ArACpAK0ArgCqAK8AoAChALAAsQCjALEAsgCkALMAtAClAKwAnQCmAKwAtQCeAK4AqwCwAKEAtgCsAKUAtAC3AKYAtQC0AKUApACmALcAqACzAKQAsgCpAKgAtwCyAKQAowCtAKkAtwCxAKMAogCpAK4AngCxAKIAoQCfAJ4AqwCnALYAoQCcAKsAqgCgALYApwC4AKoAqwC2AKAArwCvAKoAuAC5AKsArgCtALcAtQC1AKwAugCuALsAuQC4ALwArwCwAL0AvgCyAL8AwACzAMEAwgC0ALoArADDAK4ArQC1ALoAxACvALwAvQC6ALQAwgDDALUAxADCALQAswC1AMMArQDBALMAwACuAMMAuwDAALMAsgCrALkAuACxAL8AsgDFALgAuQCwAL8AsQC8ALgAxQC/ALAAvgC9ALYArwC9ALAAtgC9ALwAxgC7AMcAyADFAMkAxgDGALwAxQDIALkAuwDKAMMAxAC6AMIAwQDEAL0AxgDJAMUAyAC6AMEAwADEAMYAygC5AMgAxQC6AMAAvwDHALsAygC+ALoAvwDDAMoAuwC6AL4AxAC9AMQAvgDJAMgAxwDHAMoAxgDGAMkAxwALAAAAywDLAMwACwAAAAEAzQDNAMsAAAABAAMAzgDOAM0AAQADAAUAzwDPAM4AAwAFAAYA0ADQAM8ABQAGABAA0QDRANAABgAQABQA0gDSANEAEAAUABgA0wDTANIAFAAYABoA1ADUANMAGAAaACAA1QDVANQAGgAgACIA1gDWANUAIAAiACQA1wDXANYAIgAkAAgA2ADYANcAJAAIAAkA2QDZANgACAAJACEA2gDaANkACQAhAB0A2wDbANoAIQAdABcA3ADcANsAHQAXABMA3QDdANwAFwATABEA3gDeAN0AEwARAA0A3wDfAN4AEQANAAsAzADMAN8ADQA=",[[-16.729,-16.293],[-30.81,-16.313],[-32.739,-16.87],[-26.465,-10.574],[-26.438,-10.601],[-25.712,-11.768],[-25.299,-12.416],[-24.847,-12.693],[-24.247,-12.76],[-22.427,-12.791],[-20.628,-12.582],[-19.699,-12.388],[-18.391,-11.891],[-17.804,-11.438],[-17.405,-11.138],[-16.854,-11.304],[-16.152,-11.79],[-15.141,-11.845],[-14.155,-11.12],[-13.648,-10.598],[-13.63,-16.278]]],["YQCDAOf/9/9xCNcCHAA1AdUAHACJAQYBHACxIosiHABpCO8CHACTI5MjHABsDasEHACiIJgfHAB5DZUEHACJIKAfHADJFIQKHACBICAWHAC4FJcKHACaIBkWHACEGK0OHABvHnUSHABzGMAOHABdHocSHAChARQBEAByIkEiEABnCPUCEABpDbIEEACCIKIfEAB6ICIWEACzFJwKEABvGMYOEABXHowSEABnCPUCEAKhARQBEAJCAnIBGALAIEYgGAJZCCMDGAJyIkEiEAJRDdwEGAKCIKIfEAJpDbIEEAJSILIfGAKzFJwKEAJKIDAWGAKSFL8KGAJ6ICIWEAJvGMYOEAJXHowSEAJPGOsOGAI0Hq4SGAILA+gBMARZCCMDGARCAnIBGARHCFwDMARSILIfGATAIEYgGAQzDREFMAQWIEUfMARRDdwEGARKIDAWGASSFL8KGAQOIEAWMARoFOoKMAQ0Hq4SGARPGOsOGAQIHtkSMAQoGBkPMATWDLoFTQZoFOoKLAYzDREFKQaIBV4DXwZHCFwDMAYLA+gBLgYOCBIEXAYWIEUfMAZXH3UdUwYOIEAWLAblE3QLVAZRH3UWTwYoGBkPKwYIHtkSLwasF6sPUAZ7HWETXAY9DM0GjwbLCfQFhwbiFpoQiAaXHD4UkQYbHssWhAYOE1UMhgYeHoEajQYnGzoVhgZoG2QVhAaMG6EVhAZvHnUSBACaIBkWBACEGK0OBADJFIQKBAB5DZUEBABxCNcCBAA1AdUABACTI5MjBACiIJgfBAAAAAEAAgADAAIAAQAAAAIABAADAAEABQAGAAAABAAHAAMABQAAAAYACAADAAcACQAKAAgABgALAAkABwAKAAYADAALAAcADQAOAAoADAAPAAsADQAOAAwAEAALAA8AEQARAA4AEAAOABEADwAEAAIAEgATABIAAgAEABIAFAATAAIAAwAVAAQAFAAJABMAAwAEABUABgATAAkAFgAMAAYAFQAXABYACQAMABUAGAAXAAkACwAQAAwAGAARABcACwAQABgAGQAXABEAGgAaABAAGQAQABoAEQAbABwAHQAeAB0AHAAbAB0AHwAeABwAIAAhABsAHwAiAB4AIAAbACEAIwAeACIAJAAlACMAIQAmACQAIgAlACEAJwAmACIAKAApACUAJwAqACYAKAApACcAKwAmACoALAAsACkAKwApACwAKgAtAC4ALwAuAC0AMAAxAC0ALwAvADIAMQAzAC4AMAAtADEANAAuADMANQA2ADQAMQA3ADUAMwA0ADYAOAA3ADMAOQA6ADgANgA7ADcAOQA4ADoAPAA7ADkAPQA7ADwAOgA8ADsAPQA+AD8AQABBAEIAQwBCAEEARABFAEEAQwA+AEIARABBAEUARgBCAD4AQABHAEYARQA/AD4ASABGAEcASQA/AEgASgBLAEkARwBKAEgATABJAEsATQBNAEoATABKAE0ASwBOAEgAPgA+AEQATwBMAFAAUQBPAEQAQQBSAEkATQA+AE8ATgBGAE8AQQBTAEgATgBPAEYAVABIAFMATABJAFQARgBQAEwAUwBUAEkAUgBNAEwAUQBRAFIATQBVAFEAUABRAFUAVgBPAFMATgBVAFQAVwBXAFEAVgBTAE8AUABRAFcAUgBUAFAATwBUAFIAVwBQAFQAVQBXAFYAVQANAA8AWABYAFkADQAPAA4AWgBaAFgADwAOAAoAWwBbAFoADgAKAAgAXABcAFsACgAIAAAAXQBdAFwACAAAAAEAXgBeAF0AAAABAAUAXwBfAF4AAQAFAAcAYABgAF8ABQAHAA0AWQBZAGAABwA=",[[-16.654,-3.343],[-17.209,-4.275],[-18.724,-5.243],[-19.679,-6.308],[-21.551,-7.827],[-22.839,-8.273],[-24.691,-8.787],[-15.893,0.107],[-16.646,-0.912]]],["dACZAOr/9P+3CXMJHACuBjkHHACtCYsJHACzA2cBHACjAhoDHADBAhoDHACvA7YEHADCA38BHADCA6UEHADkBVcBHADgBXABHAC+BiYHHAAuCpgCHAAjCq8CHAAvDKcJHAAmDaIEHAA3DMAJHAA3DZAEHAAtDhUIHABlDlkGHAAWDggIHAB/DlMGHADJAhoDEADFA4YBEADHA6AEEADfBXcBEADCBiAHEAC5CWwJEAAgCrUCEAAhDacEEAAsDJ8JEABdDlsGEAAQDgQIEADHDAYFGAIhDacEEAIgCrUCEAIOBAQCGALfBXcBEALFA4YBEALJAhoDEAJhAxgDGALHA6AEEAIoBEoEGALCBiAHEALPBfgBGAISB70GGALqCfAIGALrCSsDGAK5CWwJEAICDBsJGALWDXoGGAIsDJ8JEAJdDlsGEAIQDgQIEAKaDcAHGAIOBAQCGARhAxgDGASoAxgDMAQoBEoEGAQACrUIMAQSB70GGATqCfAIGAQvBD8CMARWBCIEMATPBfgBGATHBTQCMAQ4B44GMATrCSsDGATRCWIDMATuC94IMASdDDIFMAQCDBsJGATHDAYFGASaDcAHGASWDYgGMARjDaAHMATWDXoGGASvCxoITQYACrUILAbuC94ILAbMDLYGVQZjDaAHKwaWDYgGLgYYDL4FXAbRCWIDLAaBCREEWwabBPoCTgbHBTQCLAYvBD8CLAaKBBYDTgaoAxgDKQZWBCIEKwbmBKMDTgY4B44GMQavB/oFWQauBfMCUgZICvwHUQadDDIFMAa0DDsHUAa9Cs8GlgZqCAIFqQZIC9oGlgZbC8oGlwY/C6MGmgb/CC0FqwavA7YEBACjAhoDBACuBjkHBACtCYsJBAA3DMAJBAAtDhUIBAB/DlMGBAA3DZAEBAAuCpgCBADkBVcBBACzA2cBBAAAAAEAAgADAAQABQAGAAUABAADAAUABwAFAAYACAAJAAMABwABAAgABgAJAAcACgAIAAEACwAMAAkACgABAAAACwAMAAoADQAOAAAAAgAPAAwADQAOAAIAEAAMAA8AEQASAA4AEAATABEADwAOABIAFAARABMAFQATABQAEgASABUAEwAHAAUAFgAIABYABQAHABYAFwAWAAgAGAAKAAcAFwALABgACAAKABcAGQAYAAsAGgANAAoAGQAbABoACwANABkAHAAbAAsAAAAdAA0AHAAeABsAAAANAB0ADwAeAAAADgAfAA8AHQAUAB4ADgAPAB8AEwAeABQAIAAUABMAHwAfACAAFAAhACIAIwAkACUAJgAmACcAKAApACgAJwAqACkAKwAmACgAJAAoACkAKgAlACQALAAtACoAKwAlACwAIwAuAC0AKwAjACwALwAuACsAMAAjAC8AIQAxAC4AMAAyACIAIQAxADAAMwAiADIANAA1ADEAMwA1ADQAMgAxADUANgA1ADIANgA3ADgAOQA6ADkAOAA7ADwAPQA3ADkAPgA5ADoAPwBAADcAPgA8AD8AOgBAAD4AQQA/ADwAQgBDAEAAQQBCADwAOwBDAEEARABFADsAPQBGAEMARABFAD0ARwBDAEYASABJAEUARwBKAEgARgBFAEkASwBIAEoATABKAEsASQBJAEwASgBNAE4ATwBQAFEAUgBTAFQAVQBWAFcAWABZAFoAWwBcAFkAWwBaAFkAWABdAFwAWwBYAFkAVgBcAF0AXgBXAFYAXwBeAF0AYABXAF8AVABOAGAAXQBUAF8AVQBOAE0AYABUAFMAYQBRAE0ATwBQAGEAUwBNAFEAYgBhAFAAUgBRAFAAYgBjAGQAXgBlAGAATQBmAGIAUABnAFMAVQBcAF8AVgBWAFkAXABfAF4AZABgAGMAXgBfAGQAVQBeAF8AXABgAGUAYwBVAGQAaABmAGUATQBnAFUAaABiAGYATQBmAFMAZwBTAGYAUABnAGUAZgBjAGcAaABoAGQAYwBlAGcAYwAEAAYAaQBpAGoABAAGAAEAawBrAGkABgABAAIAbABsAGsAAQACABAAbQBtAGwAAgAQABIAbgBuAG0AEAASABUAbwBvAG4AEgAVABEAcABwAG8AFQARAAwAcQBxAHAAEQAMAAkAcgByAHEADAAJAAMAcwBzAHIACQADAAQAagBqAHMAAwA=",[[-21.325,-11.206],[-21.057,-10.794],[-20.29,-10.151],[-19.523,-9.557],[-18.873,-9.504],[-18.371,-9.931],[-18.289,-10.381],[-18.617,-10.832],[-19.394,-11.336],[-20.492,-11.657],[-21.053,-11.641]]]]
const stock=[[[-14.6,-12.232,0.89,5.4,3],[-28.891,-14.003,0.95,4.5,0],[-19.59,-14.157,0.9,3.6,0],[-22.393,-13.671,0.86,3.45,3],[-16.49,-14.242,0.91,1.35,0],[-24.291,-13.981,0.92,5.25,0],[-25.89,-14.288,0.89,2.85,0],[-17.889,-14.349,0.8,2.4,0]],[[-18.646,-2.952,0.9,4.05,0],[-22.525,-7.172,0.8,3.75,0],[-20.394,-4.604,0.94,4.5,3],[-20.93,-6.164,0.89,4.8,0]],[[-19.416,-11.016,0.68,2.55,0],[-18.51,-10.162,0.84,2.7,0]]]
const parts={west:[0,1,2]}
const axis=.004955,c=Math.cos(axis),s=Math.sin(axis)
const local=(x,z)=>[c*(x-382.98)-s*(z-30.13),s*(x-382.98)+c*(z-30.13)]
const names=["下庭北","下庭斜辺","下庭中島"]
function within(q,x,z){
 let inside=false
 for(let i=0,j=q.length-1;i<q.length;j=i++){
  const [a,b]=q[i],[u,d]=q[j]
  if(b>z!==d>z&&x<(u-a)*(z-b)/(d-b)+a)inside=!inside
 }
 return inside
}
export function womenCourtBed(x,z,key){
 const list=parts[key]
 if(!Array.isArray(list))return false
 const [u,d]=local(x,z)
 if(d< -17.5||d>.32||u< -33.1||u> -13.4)return false
 for(const i of list)if(within(beds[i][1],u,d))return true
 return false
}
const V=(x,y,z)=>new T.Vector3(x,y,z)
const tau=Math.PI*2
function random(k){
 return ()=>((k=Math.imul(k,1664525)+1013904223|0)>>>0)/4294967296
}
function meshData(){
 const p=[],ix=[],colors=[]
 function v(a,color,t=1){
  p.push(a.x,a.y,a.z)
  for(let n=16;n>=0;n-=8)colors.push(Math.min(255,Math.max(0,Math.round((color>>n&255)*t))))
  return p.length/3-1
 }
 function quad(a,b,c,d){ix.push(a,b,c,a,c,d)}
 function take(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  g.setIndex(ix)
  g.computeBoundingSphere()
  return g
 }
 return {v,ix,quad,take,p}
}
function soil(i,datum,target){
 const bytes=atob(beds[i][0])
 let cursor=0
 function word(){return bytes.charCodeAt(cursor++)+(bytes.charCodeAt(cursor++)<<8)}
 const nv=word(),nt=word(),dx=word()<<16>>16,dz=word()<<16>>16
 const verts=[],flags=[],planes=[],acc=[]
 const start=target.p.length/3,rng=random(61783+i)
 for(let j=0;j<nv;j++){
  const x=dx+word()*.001,z=dz+word()*.001,w=word()
  const flag=w>>9,dy=((w&511)-10)*.001
  const p=V(x,datum+dy,z)
  const damp=Math.sin(.91*x+.65*z)*.3+Math.cos(x*2-z*1.9)*.35
  const col=flag===0?0x594e3e:flag===1?(i===2?0x433d28:0x887865):flag===2?0x544332:i===2?0x423d26:0x433825
  target.v(p,col,.83+.095*rng()+.113*damp)
  verts.push(p);flags.push(flag)
 }
 let area=0
 for(let t=0;t<nt;t++){
  const a=word(),b=word(),k=word()
  target.ix.push(start+a,start+b,start+k)
  const A=verts[a],B=verts[b],D=verts[k],du=B.x-A.x,dv=B.z-A.z,eu=D.x-A.x,ev=D.z-A.z
  const det=du*ev-dv*eu
  if(Math.abs(det)<.00000001)continue
  const face={A,B,D,det,du,dv,eu,ev,flag:flags[a],area:Math.abs(det)*.5}
  planes.push(face)
  area+=face.area;acc.push(area)
 }
 function at(x,z){
  for(const f of planes){
   const dx=x-f.A.x,dz=z-f.A.z
   const j=(dx*f.ev-dz*f.eu)/f.det,k=(dz*f.du-dx*f.dv)/f.det
   if(j>=-1e-6&&k>=-1e-6&&j+k<=1.000001)return f.A.y+j*(f.B.y-f.A.y)+k*(f.D.y-f.A.y)
  }
 }
 function pick(rnd){
  const factor=rnd()*area
  let lo=0,hi=acc.length-1
  while(lo<hi){
   const mid=lo+hi>>1
   if(acc[mid]<factor)lo=mid+1
   else hi=mid
  }
  const m=planes[lo],a=Math.sqrt(rnd()),b=rnd()
  return [m.A.clone().multiplyScalar(1-a).addScaledVector(m.B,a*(1-b)).addScaledVector(m.D,a*b),m.flag]
 }
 return {at,pick,area}
}
// 先端の枝を共有し、幹から枝先までを接続したまま近遠を切り替える。
const spin=(a,w,h)=>V(Math.cos(a)*w,h,Math.sin(a)*w)
function rod(data,A,B,ra,rb,color,edges=4){
 const vec=B.clone().sub(A).normalize()
 const x=V(0,0,1).cross(vec)
 if(x.lengthSq()<.00001)x.set(1,0,0)
 x.normalize()
 const z=vec.clone().cross(x)
 const n=data.p.length/3
 for(const [p,r]of [[A,ra],[B,rb]])for(let j=0;j<edges;j++){
  const u=Math.cos(tau*j/edges),v=Math.sin(tau*j/edges)
  data.v(p.clone().addScaledVector(x,r*u).addScaledVector(z,r*v),color,.85+.2*u-.12*v)
 }
 for(let j=0;j<edges;j++){
  const a=n+j,b=n+(j+1)%edges
  data.quad(a,b,b+edges,a+edges)
 }
}
function leaf(g,p,a,length,y,wide,tone,shade){
 const e=spin(a,length,y),center=p.clone().addScaledVector(e,.48)
 const across=spin(a+1.571,wide*length,.07*length)
 const b=center.clone().add(across),d=center.clone().sub(across)
 const m=g.v(p,tone,.51*shade)
 const tip=g.v(p.clone().add(e),tone,shade*1.07)
 const i=g.v(b,tone,shade*.96),j=g.v(d,tone,shade*.81)
 const ridge=g.v(center.add(V(0,length*.115,0)),tone,shade*1.14)
 g.ix.push(m,i,ridge,ridge,i,tip,m,ridge,j,ridge,tip,j)
}
// 詳細な葉の中央の稜線は大きく見える枝先に残す。中景も枝から葉柄を接続。
function spray(detail){
 const g=meshData(),r=random(64001)
 const O=V(0,0,0),T=V(.11,.91,-.06)
 rod(g,O,T,.016,.004,0x695136,3)
 for(let j=0;j<8;j++){
  const a=tau*.382*j+r()*.35,f=.11+.095*j
  const p=O.clone().lerp(T,f),q=p.clone().add(spin(a,(.52-f*.16)*(.64+r()*.46),.21+.102*r()))
  const use=detail?j!==3&&j!==6:j===1||j===4||j===7
  if(use)rod(g,p,q,.0075,.002,0x695035,3)
  for(let k=0;k<10;k++){
   const h=.12+.87*k/9,loc=p.clone().lerp(q,h),az=a+(k%2===0?-1:1)*(.44+r()*1.18)
   const l=.167+.173*r(),y=.04+r()*.135-.11*h,col=[0x60762e,0x4b672f,0x738733,0x516a2b][(j+k)%4]
   const wide=.15+r()*.09,lum=(.52+.41*f)*(.85+r()*.37)
   if(!use||!detail&&k%3||detail&&![0,3,4,7,8,9].includes(k))continue
   if(detail&&k===9)leaf(g,loc,az,l,y,wide,col,lum)
   else{
    const mid=loc.clone().add(spin(az,l*(detail?.61:.78),y*.45)),span=spin(az+1.571,l*(detail?.236:.464),.013)
    g.quad(g.v(loc,col,lum*.64),g.v(mid.clone().add(span),col,lum),g.v(loc.clone().add(spin(az,l*(detail?1.08:1.47),y)),col,lum*1.11),g.v(mid.sub(span),col,lum*.88))
   }
  }
 }
 return g.take()
}
function pebbles(){
 const g=meshData(),r=random(6618)
 for(let j=0;j<9;j++){
  const p=V((r()-.5)*.95,0,(r()-.5)*.9)
  const len=.07+r()*.119,theta=r()*tau
  const top=g.v(p.clone().add(V(0,.106*r()+.061,0)),[0x897457,0xaf9a7c,0xb4a88e,0x86735d][j%4],r()*.4+.74)
  for(let l=0;l<4;l++)g.v(p.clone().add(spin(theta+tau*l/4,len*(l%2?.73:1),-.087)),0x786855,.69+.23*r())
  for(let l=0;l<4;l++)g.ix.push(top,top+1+l,top+1+(l+1)%4)
 }
 return g.take()
}
// 低い枝は通行帯や壁へ向く長さだけを抑える。高い枝を同じ長さに揃えない。
function toward(ring,pt,target,pad){
 let out=target.clone()
 for(let k=0;k<10;k++){
  if(out.y>2.23||within(ring,out.x,out.z)&&(!pad||within(ring,out.x+pad,out.z)&&within(ring,out.x-pad,out.z)&&within(ring,out.x,out.z+pad)&&within(ring,out.x,out.z-pad)))return out
  out.lerp(pt,.22)
 }
 return out
}
function margin(ring,p){
 let m=4
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const a=ring[i],b=ring[j]
  const dx=a[0]-b[0],dz=a[1]-b[1],x=p.x-b[0],z=p.z-b[1]
  const k=Math.max(0,Math.min(1,(dx*x+dz*z)/(dx*dx+dz*dz||1)))
  m=Math.min(m,(x-dx*k)**2+(z-dz*k)**2)
 }
 return Math.sqrt(m)
}
function tree(i,j,pt,width,H,type,timber,tips){
 const r=random((i+1)*8953+177*j)
 const gold=type===2,willow=type===0,thin=type===1
 const tint=gold?[1.69,1.27,.72]:willow?[1.04,1.24,.88]:thin?[1.19,1.16,.93]:[.83,1.03,.87]
 const bark=gold?0x8c7a61:willow?0x675d4c:0x675945
 const a=r()*tau,R=Math.min(width,.095+H*.49)
 const ring=beds[i][1]
 const joints=[pt.clone().add(V(0,-.027,0))]
 for(let k=1;k<=5;k++){
  const n=k/5
  const b=toward(ring,pt,pt.clone().add(spin(a+.61*Math.sin(n*5),R*n*(.08+r()*.18),H*n*.943)),.06)
  rod(timber,joints[k-1],b,(.0078*H+.0031)*(1.21-.19*k),(.0078*H+.0031)*(1-.184*k),bark,H>1.25?5:4)
  joints.push(b)
 }
 function plume(p,d,L,shade){
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize())
  q.multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),r()*tau))
  const wide=type===3?1.09:gold?.86:1
  if(p.y<2.13)L=Math.min(L,.63*margin(ring,p)+.012)
  const scale=V(L*wide,L,L*wide*(.68+.22*r()))
  tips.push([p,q,scale,tint.map(t=>t*shade)])
 }
 const count=H>2.8?15:H>1.25?10:7
 const start=H>2.8?(gold?.43:.26):.08
 for(let k=0;k<count;k++){
  const f=start+(.90-start)*(k+r()*.44)/count,e=5*f,m=Math.floor(e)
  const point=joints[m].clone().lerp(joints[m+1],e-m)
  const t=a+k*2.39996+r()*.44
  const size=(.62+.32*r())*(.96-.29*f)*R,up=Math.min(H*(1-f)*.54,.56*size)
  const mid=toward(ring,pt,point.clone().add(spin(t,.49*size,.29*up)),.11)
  const tip=toward(ring,pt,point.clone().add(spin(t+r()*.43-.21,.82*size,up)),.11)
  rod(timber,point,mid,.0041*H+.001,.0024*H+.001,bark,4)
  rod(timber,mid,tip,.0024*H+.001,.004,bark,3)
  const L=Math.min(.68,(.36+r()*.38)*R,H*(1.045-f)*.72)
  plume(tip,tip.clone().sub(mid).add(V(0,.12*R,0)),L,.8+f*.32)
  if(H>.84){
   const a1=t+(k%2===0?1:-1)*1.01
   plume(mid,spin(a1,.53,.23+r()*.39),L*.93,.78+f*.29)
   if(k%3===1)plume(mid,spin(t*2,.47,.57),L*.83,.83+f*.17)
  }
 }
 plume(joints[5],V(.2,1,.16),Math.min(.21*H,.42*R),1.15)
}
function tuft(){
 const m=meshData(),r=random(511)
 for(let k=0;k<9;k++){
  const a=tau*r(),L=.31+.34*r(),Y=.23+.60*r()
  leaf(m,V(0,-.066,0),a,L,Y,.091+r()*.12,[0x5d702f,0x797b3d,0x4e602b][k%3],.68+.45*r())
 }
 return m.take()
}
// keyごとに一度。床高は必須。外郭の単独表示で宙に浮くことを避ける。
export function womenCourt(scene,light,key,datum){
 const list=parts[key]
 if(!Array.isArray(list)||!Number.isFinite(datum))throw Error('E09 植栽床の区画と接地高が必要です')
 const group=new T.Group()
 group.name='ウーマンズ・'+key
 group.position.set(382.98,datum,30.13);group.rotation.y=axis
 const mat=light.material(5,null,[1,1,1],true)
 const soilMat=light.material(5,null,[1,1,1],true)
 if(soilMat.fragmentShader)soilMat.fragmentShader=soilMat.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
  vec2 grainUV=P.xz*vec2(.238,.19);
  float mulch=texture2D(grain,grainUV).r-.5;
  float turf=texture2D(grass,grainUV*.54).g-.39;
  base*=clamp(.91+mulch*1.93+turf*1.87,.43,1.34);
  if(base.b<.206 && abs(n.y)>.64)base.rg*=vec2(1.02-.36*turf,1.0+.68*turf);
 `)
 const high=spray(true),low=spray(false),grit=pebbles(),blade=tuft()
 const spinUp=(t)=>new T.Quaternion().setFromAxisAngle(V(0,1,0),t)
 const pieces=[]
 for(const i of list){
  const bed=meshData(),bark=meshData(),tips=[],stones=[],stems=[]
  const {at,pick,area}=soil(i,0,bed)
  const pts=stock[i],rnd=random(51709+i*1507)
  const marks=[]
  // 中島。測量点の灰色の塊2区画と設計写真3に見える低い岩の描画近似。
  const rock=i===2?[[-20.545,-10.642,0.306,0.169,0.248,0.61],[-19.867,-10.199,0.337,0.218,0.134,0.53]]:[]
  for(const [x,z,l,w,h,a]of rock){
   const start=bark.p.length/3,base=at(x,z),r=random(703+start)
   const radii=Array.from({length:8},()=>.86+.22*r())
   for(const [dy,f] of [[-.092,.98],[h*.50,1],[h,.72]]){
    for(let j=0;j<8;j++){
     const t=tau*j/8+.19*(r()-.5),dx=Math.cos(t)*l*f*radii[j],dz=Math.sin(t)*w*f*radii[j]
     bark.v(V(x+dx*Math.cos(a)-dz*Math.sin(a),base+dy*(.89+.2*r()+.17*Math.sin(t*2+a)),z+dz*Math.cos(a)+dx*Math.sin(a)),0x898f91,.72+r()*.35)
    }
   }
   for(let k=0;k<16;k++){
    const m=start+k,n=m+(k%8===7?-7:1)
    bark.ix.push(m,m+8,n,n,m+8,n+8)
   }
   for(let k=1;k<7;k++)bark.ix.push(start+16,start+17+k,start+16+k)
  }
  for(const [j,[x,z,width,h,kind]] of pts.entries()){
   const y=at(x,z)
   if(!Number.isFinite(y))throw Error('E09 植栽床外の株 '+i+'-'+j)
   const p=V(x,y,z);marks.push([x,y,z,width,h,kind])
   tree(i,j,p,width,h,kind,bark,tips)
  }
  for(let j=0;j<Math.round(area*37);j++){
   const [p,f]=pick(rnd)
   if(rock.some(([x,z,l])=>Math.hypot(p.x-x,p.z-z)<l+.035))continue
   if(f===1&&i!==2){
    const size=.087+rnd()*.103
    stones.push([p.clone().add(V(0,-.002,0)),spinUp(tau*rnd()),V(size,size*.84,size),[.99,1,1.04]])
   }else if(f>1&&j%4===0){
    const open=Math.sin(p.x*4.51+p.z*1.19)+Math.cos(p.x*2.75-p.z*4.45)
    if(open< (i===2?-1.35:i===1?-.51:-.14)||marks.some(q=>Math.hypot(q[0]-p.x,q[2]-p.z)<.079))continue
    const y=.046+rnd()*(i===2?.207:.157),w=.1+rnd()*.229
    if(margin(beds[i][1],p)<.14)continue
    // 株と株の間に実写で見える草丈の異なる葉群。植付け数そのものは未同定。
    if(i!==1&&rnd()<(i===2?.26:.30)){
     const span=Math.min(margin(beds[i][1],p)*.7,.22+rnd()*.175),level=(i===2?.33:.26)*(.6+rnd())
     for(let k=0;k<(i===2?2:1);k++){
      const u=tau*rnd(),dir=spin(u,.57+.31*rnd(),.33+.54*rnd())
      const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize())
      tips.push([p.clone().add(V(0,-.014,0)),q,V(span,Math.min(level*1.37,span*1.18),span*.87),[.84+.55*rnd(),1.09+.22*rnd(),.76+.32*rnd()]])
     }
    }
    stems.push([p,spinUp(tau*rnd()),V(w,y,w),[.72+.27*rnd(),.79+.36*rnd(),.68+.19*rnd()]])
   }
  }
  const add=(m,name)=>{
   group.add(m);m.name='ウーマンズ・'+names[i]+'・'+name;return m
  }
  function inst(geo,rows,name){
   const o=new T.InstancedMesh(geo,mat,rows.length)
   const mx=new T.Matrix4(),col=new T.Color()
   for(const [j,[p,q,r,t]]of rows.entries()){
    o.setMatrixAt(j,mx.compose(p,q,r))
    o.setColorAt(j,col.setRGB(...t))
   }
   o.computeBoundingSphere()
   return add(o,name)
  }
  const turf=add(new T.Mesh(bed.take(),soilMat),'土と縁')
  const trunk=add(new T.Mesh(bark.take(),mat),'幹と枝')
  turf.userData.roots=marks
  const frond=inst(low,tips,'細枝と葉')
  frond.boundingSphere.radius+=1
  const stonesObj=inst(grit,stones,'小石')
  const grass=inst(blade,stems,'下草')
  const edge=beds[i][1],us=edge.map(p=>p[0]),ds=edge.map(p=>p[1])
  pieces.push({turf,trunk,frond,stonesObj,grass,u0:Math.min(...us),u1:Math.max(...us),d0:Math.min(...ds),d1:Math.max(...ds)})
 }
 scene.add(group)
 function update(p){
  const [u,d]=local(p.x,p.z)
  group.visible=true
  for(const t of pieces){
   const dist=Math.hypot(Math.max(0,t.u0-u,u-t.u1),Math.max(0,t.d0-d,d-t.d1),Math.max(0,datum-p.y,p.y-datum-4))
   const view=dist<103
   t.turf.visible=true;t.trunk.visible=t.frond.visible=view
   t.stonesObj.visible=dist<10
   t.grass.visible=dist<27
   t.frond.geometry=dist<(t.frond.geometry===high?8:6.3)?high:low
  }
 }
 group.visible=true
 return update
}
