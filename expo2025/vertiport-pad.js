// 会期の見学通路の内側。現地の公開範囲とは分けた仮想の散策。門や金網の判定は変えない。
// island.webp の青い離着陸標識。会場座標系。中心は読取りで約1mの誤差を含む。
export const pad=[-567.43,0,-731.08]
const c=.83082827,s=.55652887
const point=(u,v,h)=>[pad[0]+c*u-s*v,h,pad[2]+s*u+c*v]
const p=point(-6.8,11.5,1.67),t=point(0,0,1.44)
export const padPlace={index:-1,code:'VTOLPAD',name:'空飛ぶクルマの発着場',zone:'EXPO Vertiport・仮想見学',
  alias:'離着陸場 離発着場 発着所 駐機場 バーティポート 空飛ぶ車 仮想飛行 Joby S4 HEXA SD-05 landing pad takeoff flight',
  mode:'walk',p,t,street:[p,t],mark:pad,fov:globalThis.innerWidth<globalThis.innerHeight?91:65}
// 駐機面と離着陸標識の周辺。格納庫、海側の道路、観覧用の柵に達しない内側で止める。
export function onPad(x,z){
 const a=x-pad[0],b=z-pad[2]
 if(a< -53||a>37||b< -33||b>47)return false
 const u=c*a+s*b,v=-s*a+c*b
 return u>=-35&&u<=24&&v>=-13&&v<=39&&(v<=12||u<=7)
}
// 機体の中心と停止中の飛行装置を囲む。機種が変わったときだけ範囲を切り替える。
// 駐機姿勢の地上2.09mまでの頂点を会場の水平12方向へ投影。歩行者の半径を加える。
const distances={"joby":[2.97,3.46,3.11,4.56,5.84,5.62,4.09,5.03,4.63,5.33,5.93,5.02],"sd05":[6.42,5.66,6.37,6.42,5.56,5.82,5.22,4.21,4.83,5.83,5.27,6.14],"hexa":[2.3,2.31,2.31,2.3,2.31,2.31,2.3,2.31,2.31,2.3,2.31,2.31]}
const axes=distances.sd05.map((_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)])
let edge=distances.sd05
export function parkModel(id){edge=distances[id]||distances.hexa}
export function padWalk(x,z){
 if(!onPad(x,z))return false
 const dx=x-pad[0],dz=z-pad[2]
 if(dx*dx+dz*dz>64)return true
 for(let i=0;i<axes.length;i++)if(dx*axes[i][0]+dz*axes[i][1]>edge[i]+.36)return true
 return false
}
