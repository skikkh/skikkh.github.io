// 亜鉛めっきの鋼板の外壁（トイレ担当W）。平らな板を二本組の折り目で継いだ壁と、扉、庇、換気口、貼り紙。
// 協会の360度実写 42（南）、43（南西）、32（東）で寸法を測り、色は日陰、薄曇り、夕方の3枚に共通する無彩色にした。
import {metalMaterial,metalSheet,finish as F} from './ext-w-metal.js'

export const zinc=[.665,.68,.695],ridge=[.93,.94,.95],shade=[.80,.815,.83]
export const pitch=.535

// めっきの板に映る空と地面。像は結ばず、板のゆるい凹みで上下に揺れる。
// めっきの質感の式は、金属板と同じ1つの式（ext-w-metal.js）の中にある。
export const zincMaterial=light=>metalMaterial(light,{eave:[40,1]})

// 会場の座標[X,Z]の2点を左右の端とする面。外から見て A が左、B が右。
export function zincWall(sheet,A,B){
  const L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L
  // l は左端から、o は壁の芯から外へ。
  const p=(l,y,o)=>[A[0]+dx*l-dz*o,y,A[1]+dz*l+dx*o]
  const quad=(c,k,...q)=>sheet.quad(c,k,...q.map(a=>p(...a)))
  const plate=(c,l0,l1,y0,y1,o,k=8)=>quad(c,k,[l0,y0,o],[l1,y0,o],[l1,y1,o],[l0,y1,o])
  const box=(c,l0,l1,y0,y1,o0,o1,k=8)=>{
    plate(c,l0,l1,y0,y1,o1,k)
    quad(c,k,[l0,y0,o0],[l0,y0,o1],[l0,y1,o1],[l0,y1,o0]);quad(c,k,[l1,y0,o1],[l1,y0,o0],[l1,y1,o0],[l1,y1,o1])
    quad(c,k,[l0,y1,o1],[l1,y1,o1],[l1,y1,o0],[l0,y1,o0]);quad(c,k,[l0,y0,o0],[l1,y0,o0],[l1,y0,o1],[l0,y0,o1])
  }
  // 壁の両端の小口。入り隅で芯材が見えないようにする。
  const ends=(h,o)=>{for(const [l,s]of [[-.005,1],[L+.005,-1]]){const q=[[l,.0,-o],[l,.0,o],[l,h,o],[l,h,-o]];quad(zinc,8,...(s>0?q:q.reverse()))}}
  // 二本組の折り目。口の広い台形の山が2本、間に細い暗い谷。
  function seam(l,y0,y1,o,rise=.034){
    for(const s of [-1,1]){
      const m=l+s*.036,a=m-.026,b=m-.012,c=m+.012,d=m+.026
      quad(shade,8,[a,y0,o],[b,y0,o+rise],[b,y1,o+rise],[a,y1,o]);quad(ridge,8,[b,y0,o+rise],[c,y0,o+rise],[c,y1,o+rise],[b,y1,o+rise])
      quad(shade,8,[c,y0,o+rise],[d,y0,o],[d,y1,o],[c,y1,o+rise]);quad(ridge,8,[b,y1,o+rise],[c,y1,o+rise],[d,y1,o],[a,y1,o])
    }
    plate([.20,.205,.215],l-.0062,l+.0062,y0,y1,o+.002)
  }
  // 円い換気口のふた。
  function vent(l,y,o,r=.098){
    const at=(a,e)=>[l+Math.cos(a)*r,y+Math.sin(a)*r,o+e]
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10,b=a+Math.PI/10
      quad([.50,.51,.525],8,at(b,0),at(a,0),at(a,.105),at(b,.105))
      quad([.47,.48,.495],8,[l,y,o+.105],at(a,.105),at(b,.105),[l,y,o+.105])
    }
  }
  function rod(c,a,b,r,n=8){
    // 縦または横の細い丸棒。a,b は [l,y,o]。
    const up=Math.abs(b[1]-a[1])>.001,v=(q,t)=>up?[q[0]+Math.cos(t)*r,q[1],q[2]+Math.sin(t)*r]:Math.abs(b[2]-a[2])>.001?[q[0]+Math.cos(t)*r,q[1]+Math.sin(t)*r,q[2]]:[q[0],q[1]+Math.cos(t)*r,q[2]+Math.sin(t)*r]
    for(let i=0;i<n;i++){const s=i/n*Math.PI*2,t=(i+1)/n*Math.PI*2;up?quad(c,8,v(a,t),v(a,s),v(b,s),v(b,t)):quad(c,8,v(a,s),v(a,t),v(b,t),v(b,s))}
  }
  // 穴あけの点。向こうの明かりか暗がりが見える。
  const dot=(l,y,o,r=.009,c=[.03,.032,.036])=>quad(c,2,[l-r,y,o],[l,y-r,o],[l+r,y,o],[l,y+r,o])
  // 紙。地の色だけを置く（読めない字は書かない）。rows は地の色の帯で、 [左,右,上,下,色] を紙の比で並べる。
  function paper(l,y,w,h,o,rows,edge=[.76,.77,.78]){
    plate(edge,l-w/2,l+w/2,y-h/2,y+h/2,o,2)
    for(const [a,b,t,u,c]of rows)plate(c,l-w/2+a*w,l-w/2+b*w,y+h/2-u*h,y+h/2-t*h,o+.0015,2)
  }
  return {L,p,quad,plate,box,ends,seam,vent,rod,dot,paper}
}
const amber=[.80,.47,.05],pale=[.60,.65,.68]
// 貼り紙の字と図記号は実写で読めない。地の色だけを置き、字に見える線や図は描かない（未確認）。
export const notes={
  text:[],device:[],way:[],arrows:[],gents:[],
  map:[[.03,.97,.03,.24,amber],[.03,.97,.26,.96,pale]]
}
