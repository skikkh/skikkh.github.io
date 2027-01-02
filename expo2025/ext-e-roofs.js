// 北の店舗棟（1-1）と、リング北のサービス施設・診療所（1-4）の、白い折板屋根。元は真上の空中写真を貼った面で、近くではぼやけた縞だった。
// 山は棟と直交。間隔は、大阪市の2025年の空中写真（1画素 0.37×0.44m）に出た縞の周期と向きから逆算した。1-4は0.50m、1-1は0.41m（0.41mは推定。ほかの資料は無い）。
// 関西パビリオンの裏の白い棟 XD HALL（1-2）は、同じ計算で約0.57m（縞が弱く、0.55〜0.58mの幅がある）。屋根の色は変えず、折り目の明暗だけを掛ける。
// 山の高さは写真で読めず、明暗だけで表す。担当CのC03と同じ描き方。
import {shells} from './ext-e-shells.js'
const read='if(mapped)base=texture2D(tex,U).rgb;'
const f=v=>(+v).toFixed(4)
// [原点x,z, 棟の向きx,z, 長さ, 奥行き(向きは棟の左手), 高さの下限,上限, 山の間隔, 棟の位置]
const roofs=[[241.73,-249.23,.2870,-.9579,47.6,28.1,4.0,4.35,.50,14.45],[133.0,-325.1,.9579,.2870,125.,-37.5,3.95,4.55,.41,null]]
const hall=`
    if(mapped&&P.y>9.2&&P.y<11.9&&n.y>.9&&dot(base,vec3(.333))>.62){
      vec2 fromH=P.xz-vec2(322.1,-251.9),foldH=vec2(dot(fromH,vec2(.287,-.9579)),dot(fromH,vec2(.9579,.287)));
      if(foldH.x>-.6&&foldH.x<25.6&&foldH.y>-.6&&foldH.y<17.){
        float atH=fract(foldH.x/.57),closeH=1.-smoothstep(.12,.38,max(fwidth(foldH.x),.0004)/.57);
        base*=mix(1.,atH<.30?1.09:atH<.46?.98:atH<.84?.89:1.05,closeH);
      }
    }`
const code=read+roofs.map(([x,z,a,b,l,w,lo,hi,p,cap])=>{
 const s=Math.sign(w),W=Math.abs(w)
 return `
    if(mapped&&P.y>${f(lo)}&&P.y<${f(hi)}&&n.y>.9){ // 明るさでは見分けない。縁の影が写った暗い帯が、写真のまま残っていた
      vec2 fromR=P.xz-vec2(${f(x)},${f(z)}),foldR=vec2(dot(fromR,vec2(${f(a)},${f(b)})),dot(fromR,vec2(${f(-b*s)},${f(a*s)})));
      if(foldR.x>-1.&&foldR.x<${f(l)}&&foldR.y>${cap===null?'-28.':'-.2'}&&foldR.y<${f(cap===null?14:W+.2)}){
        float pxR=max(fwidth(foldR.x),.0004)/${f(p)},atR=fract(foldR.x/${f(p)}),closeR=1.-smoothstep(.12,.38,pxR);
        float faceR=atR<.30?1.05:atR<.46?.90:atR<.84?.82:.96;
        base=vec3(.735,.765,.780)*mix(.93,faceR,closeR)*(.965+.07*texture2D(grain,vec2(foldR.x*.31,foldR.y*.043)).r);
        ${cap===null?'':`float ridgeR=abs(foldR.y-${f(cap)});base=mix(base,vec3(.80,.825,.835),1.-smoothstep(.28,.28+max(fwidth(foldR.y),.01),ridgeR));`}
      }
    }`}).join('')+hall
export function northRoofs(meshes){
 for(const root of meshes)root.traverse(m=>{
  const mat=m.material
  if(m.userData.group!==1||mat?.uniforms?.kind?.value!==0||mat.fragmentShader?.split(read).length!==2||mat.fragmentShader.includes('foldR'))return
  mat.fragmentShader=mat.fragmentShader.replace(read,()=>code);mat.needsUpdate=true
 })
}
shells.push(['1',northRoofs])
