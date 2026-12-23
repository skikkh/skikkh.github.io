// リングサイドマーケットプレイス東。正面の両開きの中央を原点として右・高さ・奥をmで扱う。
// 協会「営業参加店舗資料集」4頁、C-109（372.69㎡）を3-1-0の実形状に合わせる。
// 公表178席を満たしつつ、会期写真に見える左右関係と中央の横断通路を優先した推定配置。
export const C=.95794036,S=.28696737,X=182.858+61.77*C-13.69*S,Z=-305.846+61.77*S+13.69*C
export const toWorld=(s,y,d)=>[X+C*s+S*d,y,Z+S*s-C*d]
export const at=(x,z)=>[C*(x-X)+S*(z-Z),S*(x-X)-C*(z-Z)]
export const F=.018,L=-7.465,R=6.27,back=18.04
export const rows=[-6.561,-4.774,-2.982,-1.152,.605]
export const columns=[2.685,4.248,5.812,7.376,10.296,11.81,13.324,14.838,16.352]
export const tables=rows.flatMap((s,i)=>columns.map((d,j)=>[s,d,i===4&&!j?2:4]))
// 片側2脚ずつ。入口前の卓のみ短くして2脚、横断通路と受取り側の柱をよける。
export const posts=[-6.56,-4.78,-2.98,2.665,4.51]
export function access(x,z,eye){
  if(x<X-8.5||x>X+12.5||z>Z+4.4||z<Z-20.2)return
  const [s,d]=at(x,z)
  if(s<L-.2||s>R+.20||d< -1.36||d>back+.2)return
  if(d<-.32){
    if(Math.abs(s)<.70)return 0
    if(s>.98&&s<1.92&&d>-.955)return false
    return
  }
  if(d<.36)return Math.abs(s)<.70?F:false
  if(s<L+.22||s>R-.22||d>back-.28)return false
  if(s>2.865&&d>1.20||s>2.28&&d>14.24||d>16.78&&s>2.17)return false
  if(d>8.49&&d<9.19&&posts.some(p=>Math.abs(p-s)<.31))return false
  if(d>=1.77&&d<=17.28&&s<1.565){
    for(const [x0,d0,n] of tables)
      if(Math.abs(x0-s)<.965&&Math.abs(d-d0)<(n===2?.485:.84))return false
  }
  return F
}
