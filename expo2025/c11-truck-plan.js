// トルコ館脇の2台。寸法、置き場所、客が入れない範囲。すべてここの数値だけで決まる。
// 座標は turkiye.js と同じ館の局所系。正面の扉の中央が原点、向かって右がx、広場側がz、yは会場の地面が0。長さはm。
// 7月4日公開の4K動画の8場面と6月29日の写真を、既設の赤い管の下端と柱に合わせて割り出した値。車体は数cmの差で一致した。
const X=13.76433969,Z=-295.21321106,C=-.99398867,S=.10948301
export const toLocal=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
export const toWorld=(x,z)=>[X+x*C+z*S,Z-x*S+z*C]
export const EYE=1.67

// 左の軽食の車。原点は車体の後ろ・広場側の角。xは後ろ（戸口側）、zは広場側が正。
export const left={
 at:[-4.665,2.445],yaw:.03,wide:1.465,long:1.915,
 body:[.53,2.35],roof:2.390,
 // 後ろの受渡し口、広場側と壁側の口。[手前の端,奥の端,下,上]
 serve:[-1.025,-.235,1.395,2.30],side:[-1.795,-.115,1.37,2.30],back:[-1.62,-.30,1.45,2.20],
 awning:{out:.86,drop:.03,z:[-1.05,-.24]},flap:{out:.095,x:[-1.825,-.100]},
 wheels:[-.60,-2.48],wheel:{r:.262,w:.145,y:.236}
}
// 右のアイスの車。原点は接客面・広場側の角。xは奥（車の前）、zは広場側が正。
export const right={
 at:[4.759,2.505],yaw:21.85*Math.PI/180,wide:1.62,long:2.126,
 body:[.445,2.50],round:.19,
 serve:[-1.267,-.392,1.415,2.25],back:[.50,1.98,1.41,2.30],door:[1.336,2.07,.50,2.34],sill:.54,
 awning:{out:.87,drop:.052,z:[-1.31,-.35]},flap:{out:.28,low:1.53},
 leaf:{turn:63.85*Math.PI/180,wide:.70},
 wheel:{x:.99,r:.262,w:.15,y:.236}
}
// 品書きの立て札と、帯つきの支柱。
export const sign={at:[-4.77,2.70],yaw:.512,mid:.985,size:[.42,.297]}
export const poles=[[4.905,3.10],[5.20,3.00],[5.562,2.935]]
export const queue=[[-7.28,5.37],[-5.80,5.13],[-4.42,5.30]]
export const blocksAt=[6.28,2.25]

// 車の座標から館の局所座標へ。
export const place=(car,x,z)=>{const c=Math.cos(car.yaw),s=Math.sin(car.yaw);return [car.at[0]+x*c+z*s,car.at[1]-x*s+z*c]}

export const body=.23
const L=(x,z)=>place(left,x,z),R=(x,z)=>place(right,x,z)
// 客が入れない多角形。車体、車と館の壁の間、運転席の前、管の先が頭より低い格子の足元。
export const closed={
 '左の車と裏側':[[-8.42,.02],[-4.72,.02],L(.07,-1.45),L(.07,.02),L(-1.9,.03),[-8.42,2.62]],
 '左の格子の足元':[[-8.42,2.40],[-4.95,2.62],[-4.95,2.98],[-8.42,2.98]],
 // 格子と広場の白い木の間に挟まれ、どこからも歩いて行けない床。
 '左の格子の前の隙間':[[-6.20,2.90],[-5.45,2.90],[-5.45,3.50],[-6.00,3.52]],
 '右の車と裏側':[[3.98,.02],R(-.12,-1.63),R(-.12,-.10),R(.0,.02),[5.05,2.98],[8.44,2.98],[8.44,.02]]
}
// 細い物。[x,z,半径]
export const rounds=[[...sign.at,.15],...poles.map(p=>[...p,.165]),...queue.map(p=>[...p,.165])]
// 支柱の間に張った帯。
export const belts=[[queue[0],queue[1]],[queue[1],queue[2]],[poles[0],poles[1]],[poles[1],poles[2]]]

const near=(x,z,[a,b],[c,d])=>{
 const u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
 return Math.hypot(x-a-u*t,z-b-v*t)
}
export function inside(x,z,q){
 let hit=false
 for(let i=0,j=q.length-1;i<q.length;j=i++){
  const [a,b]=q[i],[c,d]=q[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export const gap=(x,z,q)=>inside(x,z,q)?0:Math.min(...q.map((p,i)=>near(x,z,p,q[(i+1)%q.length])))
// 車の足元と細い物だけを断る。通れる所は何も答えず、会場の既存の歩行判定に任せる。
export function blockedLocal(x,z){
 if(!(x>-8.75&&x<8.75&&z>-.25&&z<5.9))return false
 for(const k in closed)if(gap(x,z,closed[k])<body)return true
 for(const [a,b,r] of rounds)if((x-a)**2+(z-b)**2<(r+body-.05)**2)return true
 for(const [a,b] of belts)if(near(x,z,a,b)<body)return true
 return false
}
export function access(X0,Z0,eyeY){
 if(Number.isFinite(eyeY)&&(eyeY<1.2||eyeY>2.5))return undefined
 const [x,z]=toLocal(X0,Z0)
 return blockedLocal(x,z)?false:undefined
}

// 客の動き。局所座標。行きと帰りは別の列にする。
export const routes={
 '左の軽食':{行き:[[-2.95,7.4],[-3.40,4.3],[-3.60,2.55],[-3.92,1.86]],受取:[-3.92,1.86],帰り:[[-3.92,1.86],[-3.50,1.20],[-2.95,1.45],[-2.80,2.60],[-2.55,4.6],[-2.15,7.4]]},
 '右のアイス':{行き:[[2.95,7.4],[3.10,4.6],[3.55,3.3],[3.62,2.12]],受取:[3.62,2.12],帰り:[[3.62,2.12],[3.25,1.35],[2.75,1.60],[2.78,3.4],[2.10,5.4],[1.75,7.4]]}
}
