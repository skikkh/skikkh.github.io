// 店舗棟（46番の棟）の正面。2本組の柱、屋根の梁と継ぎ目の板、入口8か所の薄い庇。区域I。
// 位置は元の形の窓31枚から求め、公式VR 151番と150番の壁の正面図、測量点群の3つで確かめた。柱の列はどこも窓の脇0.205m。
// 前は、柱と梁が1枚の平らな黒い面で、庇は厚さ0.15mの箱だった。
export const FRAME=0x282727,BEAM=0x434142,JOINT=0x4a4849
const GAP=0x131213,PLATE=0x2c2b2d,EDGE=0xd9dadd,METAL=0xb3b5b9,UPPER=0x8b8d90
export const wall=2.301,postOut=.105,beam=[3.215,3.492,.12],half=.105,slot=.008
// 庇: 戸の中心から左右.89、壁から.86出る。壁側の上端2.90、先端2.845、厚さ.018
export const canopy={half:.89,out:.86,back:2.90,lip:2.845,thick:.018}
export const isDoor=b=>b[2]<2.72
export function pairs(bays){
  const P=[];for(const b of bays)if(!isDoor(b))for(const u of [b[0]-.205,b[1]+.205])if(!P.some(p=>Math.abs(p-u)<.12))P.push(u)
  return P.sort((p,q)=>p-q)
}
// 元の厚い庇と箱形の灯の三角形だけを消す（近い形で組み立てる時）
export function clearCanopies(meshes){
  let n=0
  for(const m of meshes){
    const g=m.geometry;if(m.userData?.label!=='3-46-0'||!g?.index)continue
    const p=g.attributes.position,ix=g.index.array,at=i=>{const x=p.getX(i)-463.044,z=p.getZ(i)-29.692;return [-.20456953*x-.97885204*z,p.getY(i),.97885204*x-.20456953*z]}
    for(let j=0;j<ix.length;j+=3){
      if(ix[j]===ix[j+1])continue
      if([0,1,2].every(k=>{const q=at(ix[j+k]);return Math.abs(q[0])<37.5&&q[1]>2.68&&q[1]<2.95&&q[2]>2.25&&q[2]<3.3})){ix[j+1]=ix[j+2]=ix[j];n++}
    }
    if(n)g.index.needsUpdate=true
  }
  return n
}
export function shopFacade({quad,block,meshes=[],info={}},bays,a,b){
  info.oldCanopies=clearCanopies(meshes)
  const z=wall,box=(l,r,y,h,d,D,c)=>block(l,r,y,h,z+d,z+D,c)
  const [lo,hi,out]=beam,end=.17
  // 両端は1本ずつ
  const post=(l,r)=>{for(const c of [l,r])quad([c,.509,z],[c,.509,z+postOut],[c,lo,z+postOut],[c,lo,z],FRAME);quad([l,.509,z+postOut],[r,.509,z+postOut],[r,lo,z+postOut],[l,lo,z+postOut],FRAME)}
  post(a,a+half);post(b-half,b)
  const P=pairs(bays).filter(u=>u>a+end&&u<b-end)
  for(const u of P){
    post(u-half-slot,u-slot);post(u+slot,u+half+slot)
    quad([u-slot,.509,z+.02],[u+slot,.509,z+.02],[u+slot,lo,z+.02],[u-slot,lo,z+.02],GAP)
  }
  // 梁。柱の上だけ、継ぎ目に薄い板が重なる。下に細い影の溝
  box(a,b,lo,hi,0,out,BEAM);box(a,b,lo-.018,lo,0,postOut+.002,GAP)
  for(const u of P)box(u-half,u+half,lo+.002,hi-.002,out,out+.01,JOINT)
  const c=canopy
  for(const d of bays.filter(isDoor)){
    const m=(d[0]+d[1])/2,l=m-c.half,r=m+c.half,Z=z+c.out,B=c.back,L=c.lip,t=c.thick
    // 戸の両脇の細い見切り
    for(const x of [d[0]-.07,d[1]+.07])box(x-.006,x+.006,.509,lo-.02,0,.014,GAP)
    quad([l,L,Z],[r,L,Z],[r,B,z],[l,B,z],UPPER)
    quad([l,B-t,z],[r,B-t,z],[r,L-t,Z],[l,L-t,Z],PLATE)
    quad([l,L-t,Z],[r,L-t,Z],[r,L,Z],[l,L,Z],EDGE)
    quad([l,B-t,z],[l,L-t,Z],[l,L,Z],[l,B,z],EDGE);quad([r,L-t,Z],[r,B-t,z],[r,B,z],[r,L,Z],EDGE)
    // 壁で板を受ける金物2つ
    for(const x of [m-.48,m+.48])box(x-.14,x+.14,B-.01,B+.125,0,.28,METAL)
    // 板の先の下に付く、横向きの丸い筒の灯
    const R=.068,y=L-t-R-.002,v=z+.62,N=10
    for(let i=0;i<N;i++){
      const p=2*Math.PI*i/N,q=2*Math.PI*(i+1)/N,A=[y+R*Math.sin(p),v+R*Math.cos(p)],C=[y+R*Math.sin(q),v+R*Math.cos(q)]
      quad([m+.165,A[0],A[1]],[m-.165,A[0],A[1]],[m-.165,C[0],C[1]],[m+.165,C[0],C[1]],0xd3cecb)
      for(const [x,s]of [[m-.165,1],[m+.165,-1]])if(i%2===0){const e=q+2*Math.PI/N,E=[y+R*Math.sin(e),v+R*Math.cos(e)],pts=[[x,y,v],[x,A[0],A[1]],[x,C[0],C[1]],[x,E[0],E[1]]];quad(...(s>0?pts.reverse():pts),0xd3cecb)}
    }
  }
}
