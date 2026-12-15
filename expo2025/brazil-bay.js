// P26 ブラジル館。52-0のガラス25面。左右の箱、庇と館名は既存のまま。
import * as T from './lib/three.module.min.js'
import {wallKit,facade,panel} from './glazing.js'
const pose=[109.868526,84.299022,-.29804293,.95455247]
const edges=[-9.8921,-7.2562,-4.3376,-1.3169,1.7017,4.6203,7.2567]
const alloy=0xd3dcda,white=0xe6e1da,seal=0x38474b
function brazil(light){
  const {glass,finish,pieces}=wallKit(light,'066',...pose)
  const metal=glass,skin=pieces(0)
  const front=0x73949e
  const rows=[.1233,1.846,3.5772,4.88,6.129]
  const rod=(a,b,y,t,d)=>metal.bar(new T.Vector3(a,y,d),new T.Vector3(b,t,d),.022,alloy)
  for(let i=0;i<6;i++){
    const a=edges[i],b=edges[i+1],x=(a+b)/2,w=b-a
    const door=i===1||i===4
    // 点支持ガラス。色の境目と支持材、背面の斜材を別の奥行きにする。
    for(let j=door?2:0;j<4;j++){
      const y=rows[j],h=rows[j+1]-y
      glass(x,y+h/2,-.345,w,h,.024,front)
      if(j===3)glass(x,y+h/2,-.056,w,h,.013,0x9ebabc)
      else skin(x,y+h/2,-.052,w,h,.015,0x849faa)
      metal(x,y,-.317,w,.016,.034,seal)
    }
    if(!door){
      metal(x,.0487,-.172,w,.1494,.37,alloy)
      rod(a+.034,b-.034,.16,3.54,-.134)
      rod(a+.034,b-.034,3.54,.16,-.171)
    }else{
      // 角枠の奥に左右二枚の框。写真で閉扉を確認できる状態のみ。
      const clear=w-.582,l=a+.291,r=b-.291,h=3.075
      for(const dir of [-1,1]){
        metal(x+dir*(w-.291)/2,1.58,-.065,.291,3.212,.243,white)
        const u=x+dir*clear/4,v=clear/2
        glass(u,h/2+.056,-.085,v-.135,h-.128,.028,0x627a81)
        for(const s of [-1,1])metal(u+s*(v-.071)/2,h/2+.056,-.069,.071,h,.137,white)
        for(const y of [.09,3.097])metal(u,y,-.069,v-.142,.068,.137,white)
        metal(x+dir*.01,h/2+.056,.002,.017,h,.008,seal)
      }
      metal(x,.015,-.076,clear,.082,.224,alloy)
      metal(x,3.1585,-.071,r-l,.055,.202,seal)
      metal(x,3.3816,-.148,w,.3912,.416,white)
    }
    rod(a+w*.62,b-.034,4.889,3.61,-.134)
    rod(a+.034,a+w*.38,3.61,4.889,-.171)
    metal(x,4.88,-.166,w,.027,.234,alloy)
    metal(x,3.5772,-.208,w,.082,.255,alloy)
    metal(x,6.095,-.176,w,.068,.356,alloy)
  }
  for(let i=0;i<edges.length;i++){
    const end=i===0||i===6
    const x=edges[i]+(end?(i===0 ? .033 : -.033):0)
    metal(x,3.052,-.218,.076,6.156,.24,alloy)
    metal(x,3.126,-.066,.021,6.006,.067,seal)
    if(end)metal(x,3.05,-.168,.058,6.154,.343,alloy)
    if(!end)for(const y of rows){
      const k=y===rows.at(-1)?y-.065:y
      metal(x,k,-.075,.058,.156,.141,alloy)
      for(const s of [-1,1])for(const t of [-1,1]){
        metal(x+s*.072,k+t*.063,-.021,.133,.027,.049,alloy)
        metal(x+s*.123,k+t*.063,.016,.049,.049,.031,white)
      }
    }
  }
  const root=finish()
  const outer=root.children.at(-1).material
  outer.transparent=true
  outer.depthWrite=false
  outer.side=T.FrontSide
  outer.blending=T.CustomBlending
  outer.blendSrc=T.ConstantAlphaFactor
  outer.blendDst=T.OneMinusConstantAlphaFactor
  outer.blendAlpha=.22
  return root
}
export const install=facade('3-52-0',brazil,panel(...pose,-9.9,7.26,-.03,6.14,25))
