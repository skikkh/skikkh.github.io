// 公式アーカイブの0:59と1:40。カットをまたぐ前後の分離と色は正面固定像でも確認。
// 1:40からの扇は画面での上端の横変位を灯列からの高さで割ったもの。順に外側から内側。
// 上空の終端と奥行きは、空気中で徐々に消える光を表すための推定値。
const open=[
 // 秒、外から4本の傾き、光量
 [100.13,-.044,-.031,-.019,-.006,0],
 [100.36,-.044,-.031,-.019,-.006,.39],
 [100.88,-.046,-.032,-.018,-.006,.84],
 [101.34,-.026,-.018,-.012,-.003,1],
 [101.68,.044,.018,.009,.003,.96],
 [102.24,.135,.081,.046,.014,.92],
 [102.94,.194,.116,.056,.017,.89],
 [103.92,.217,.133,.066,.022,.90],
 [104.43,.264,.148,.077,.024,.92],
 [105.59,.53,.224,.109,.035,1.02],
 [106.92,.72,.35,.144,.045,1.02],
 [107.98,.936,.52,.212,.052,.95],
 [109.46,1.22,.625,.269,.072,.84],
 [110.06,1.37,.739,.32,.084,.67],
 [110.61,1.47,.804,.361,.091,.39],
 [111.31,1.57,.854,.405,.1,.07],
 [112.4,1.61,.88,.443,.108,0]
]
function rise(t,a,b){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
export function openingBeams(t,attrs,start,tracks){
  if(t<59.11||t>60.96&&t<100.13||t>112.4)return null
  let count=start
  // 終わりの光量はシャフトの空中減衰に任せる。実写で見えた先を平面で切らない。
  function add(x,z,u,h,v,width,r,g,b){
    attrs.origin.setXYZ(count,x,.54,z)
    attrs.tip.setXYZ(count,u,h,v)
    attrs.width.setX(count,width)
    attrs.run.setX(count,Math.abs(x)>50?-2:-1)
    attrs.tint.setXYZ(count,r,g,b)
    count++
  }
  if(t>=100){
    let j=1
    while(j<open.length-1&&t>open[j][0])j++
    const a=open[j-1],b=open[j],q=(t-a[0])/(b[0]-a[0])
    const sample=k=>a[k]+q*(b[k]-a[k])
    const fade=sample(5)
    const apex=rise(t,100.17,101.37)*(1.-rise(t,101.41,102.25))
    const pitch=rise(t,100.33,104.2)
    const fan=rise(t,105,110)
    for(let i=0;i<4;i++){
      const slope=sample(i+1)
      const h=68/Math.hypot(1,slope)
      const energy=fade*(.79+.14*i)*(1.-.25*apex)
      for(const sign of [-1,1]){
        const x=sign*(3.5-i)*1.12
        // 正面の傾きだけでは奥行きが分からないので斜めから追えた区間を補う。
        let z=.15+pitch*(3.92-i*.71+fan*(1.36-.20*i))
        if(t>=104.2&&t<=109.8)for(const tr of tracks){
          const f=t*5-tr.start
          if(f<0||f>tr.count-1||Math.abs(tr.origin[0]-x)>.01||tr.origin[2]!==59.2)continue
          const lo=Math.min(tr.count-2,Math.floor(f)),k=lo*7,q=f-lo,a=tr.samples
          const depth=(59.2-a[k+2]*(1-q)-a[k+9]*q)/(a[k+1]*(1-q)+a[k+8]*q-.54)
          z+=(depth-z)*rise(Math.min(f,tr.count-1-f),0,2)
        }
        const height=Math.min(h,142/Math.hypot(1,z,slope))
        const gain=energy*(1.-.56*apex)/Math.hypot(1,z*.65)
        add(x,59.2,x+sign*slope*height,height+.54,59.2-height*z,(2.03+.36*apex)*height/68*Math.hypot(1,z*.42),
          .248*gain,1.23*gain,1.96*gain)
      }
    }
  }else{
    const vertical=rise(t,59.43,59.66)*(1.-rise(t,60.58,60.93))
    const lateral=rise(t,59.11,59.31)*(1.-rise(t,59.89,60.64))
    const spread=rise(t,59.89,60.77),blue=rise(t,59.88,60.48)
    for(let i=0;i<8;i++){
      const s=(i-3.5)/3.5,x=3.92*s
      if(vertical>.001){
        const slope=-.054+s**2*.032+spread*(.65+.164*s*s)
        const e=vertical*(.83+blue*.31)
        add(x,59.2,x+70*s*slope,70,46,1.83+.52*spread,
          1.68*e,2.18*e,2.65*e)
      }
      if(lateral>.001){
        const e=lateral*(.82+.18*s)
        for(const side of [-1,1]){
          const v=side<0?50.7:52.7
          add(side*(71.5+x),v,-side*(64-1.35*s),56.5-1.26*s+6.2*spread,9-3*s,1.48,
            .80*e,1.04*e,1.32*e)
        }
      }
    }
  }
  return count
}
