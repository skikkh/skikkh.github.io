// 86-1の壁面。06OC95970D の断面から、列間中央と山の奥行き差をmmで記録。
// 躯体と取合う外周は既存の位置を保ち、面の傾きと測量の平行移動を除く。
import * as T from './lib/three.module.min.js'
export function panelSeam(pieces,[l,h,b,t],finish){
 const crests=[-8328,-6338,-4333,-2333,-333,1667,3667,5667,7667,9667,11662,13662,15667,17662]
 const rows=[
  [b,0,0,0,0,0,0,0],
  [.21,33,31,34,43,48,39,32],
  [.30,32,33,36,38,36,33,32],
  [.40,32,29,30,25,24,20,20],
  [.68,33,28,17,9,7,6,6],
  [1.30,32,28,13,8,6,3,2],
  [2.16,30,26,13,8,3,0,-1],
  [3.23,29,25,14,8,2,-1,-4],
  [4.12,30,27,16,7,2,-2,-4],
  [4.80,33,27,8,0,-1,-3,-4],
  [4.93,32,26,4,-1,-2,-2,-5],
  [5.05,30,21,-1,-10,-14,-20,-24],
  [5.14,20,12,-11,-24,-33,-47,-52],
  [5.20,9,0,-24,-38,-49,-65,-70],
  [5.27,-7,-16,-41,-57,-70,-87,-92],
  [5.34,-29,-36,-65,-80,-92,-110,-114],
  [5.40,-53,-61,-89,-103,-114,-130,-134],
  [5.47,-84,-95,-121,-134,-140,-153,-155],
  [t,0,0,0,0,0,0,0]
 ]
 const xz=[[l,0],[l+.08,7]]
 const sample=[0,26,88,148,225,490,850]
 for(const p of crests){
  for(let j=6;j>0;j--)xz.push([(p-sample[j])*.001,j+1])
  for(let j=0;j<=6;j++)xz.push([(p+sample[j])*.001,j+1])
 }
 xz.push([h-.08,7],[h,0])
 // 点群の明度比。撮影時の明るさを固定しないよう、周辺との比だけを使う。
 const values=[
  [0.68,122,118,145,157,157,154,154],
  [2.16,142,133,154,161,161,160,158],
  [3.23,167,160,158,164,165,164,162],
  [4.80,169,166,158,164,165,165,167],
  [5.27,178,178,170,169,165,163,162]
 ]
 const pos=[],index=[],colors=[],stride=xz.length
 for(let j=0;j<rows.length;j++)for(let i=0;i<stride;i++){
  const [x,k]=xz[i],row=rows[j]
  pos.push(x,row[0],k?row[k]*.001:0)
  const y=row[0],n=Math.max(1,values.findIndex(v=>v[0]>=y))
  const lo=values[n-1],hi=values[n]
  const a=y>values.at(-1)[0]?values.at(-1):lo
  const m=a===lo?Math.max(0,(y-lo[0])/(hi[0]-lo[0])):0
  const v=k?((1-m)*a[k]/a[7]+m*hi[k]/hi[7])**2.2:1
  colors.push(v,v,v)
  if(j&&i){
   const p=j*stride+i
   index.push(p-stride-1,p-stride,p,p-stride-1,p,p-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(index)
 g.computeVertexNormals()
 pieces(9,g)(0,0,0,1,1,1,0xb7bfbe)
 const root=finish()
 root.children.find(m=>m.geometry===g).material.vertexColors=true
 return root
}

// 86-1の縦材列を正面から抜ける箇所だけ、元の壁際の歩行判定を補う。
export function panelSeamBlocked(x,z){
 const X=x+377.01983076,Z=z-32.49979471
 if(Math.abs(X)>20||Math.abs(Z)>6)return false
 const u=-.96032926*X-.27886864*Z,v=.27886864*X-.96032926*Z
 return u>=-10.3312&&u<=19.7478&&v>-.21&&v<.27
}
