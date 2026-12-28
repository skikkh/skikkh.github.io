import {islandTrees,islandSoil} from './ntt-island.js'
// 東ゲート案内所から東へ見た植込みの北端。公式123-2、124-1、会場点群06OC96803A。
// G-5982の樹冠下に、地際から立ち上がる独立した幹は1本。5つの旧位置は枝葉を別の木と数えたもの。
const original=[[5969,530.122,-85.178,0.142],[5972,528.327,-84.367,0.155],[5976,529.331,-83.773,0.187],[5978,527.532,-83.562,0.144],[5980,530.934,-83.283,0.175],[5982,529.438,-82.674,0.193]]
export function guideTree(trees){
 islandTrees(trees)
 // G-6103 は低い茂み。高さ約1mより上に独立した軸がなく、既存の低木と接触域を維持。
 const low=trees[6103]
 if(low?.[0]===423.37&&low[1]===-148.39)low.parkFork=true
 if(!original.every(([i,x,z])=>trees[i]?.[0]===x&&trees[i][1]===z))return
 // 旧候補も乱数を消費し、幹、接地点、通行判定だけを重ねない。
 for(const [i]of original)if(i!==5982)trees[i].hallFork=true
 trees[5982].splice(0,14,...[529.343,-83.037,6.6,0.208,-0.755,0.193,2.514,2.814,1.906,2.556,2.443,2.467,2.091,2.243])
}

// X520 Z−88基準、20cm刻み。2文字ずつ、盛土cmと低い層の15cm区分。..は舗装。
const rows=[
 [41,11,"............"],
 [40,12,".............."],
 [40,13,".........................."],
 [40,14,"................................"],
 [41,15,".................................."],
 [41,16,"......010103010102.............."],
 [39,17,"........0101010303030302........"],
 [38,18,"......0101010102030303030300......"],
 [38,19,"......010001000202020202000000...."],
 [37,20,"......0001020151818171510101010000...."],
 [37,21,"..010001000171d0h1h2f1c2700201010000......"],
 [37,22,"..0000010071e0l0r0s0r0n0f1600100000000......"],
 [37,23,"0001000151c0l0s0w0y0y0w0p0e0610100000000...."],
 [36,24,"010101000080h0q0v0y0E0E0E0v0m1b0400001000000...."],
 [36,25,"0101020060c0k0s0w0y0E0E0E0y0s1h181010707070700.."],
 [35,26,"020101014090e0j0o0r0s0E0E0u0t0q0i0b151070707000000"],
 [35,27,"010101316090c0f0h0i0j0j0j0k0k1j0f2b677470707060000"],
 [35,28,"0101003050718080909090a0a1a0a0a6967757463507070707"]
]
const heights='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
// 同じ格子の輪郭の内側だけ。通路側は植栽のない地面を残す。
const edge=new Uint8Array(34*32)
function trace(cells,key){
  // 近景の土と同じ5×5の係数。接触の輪郭を20cmごとに角張らせない。
  const w=[1,4,6,4,1]
  for(let i=0;i<edge.length;i++){
    const u=2631+i%34,v=-435+Math.floor(i/34)
    let s=0
    for(let b=0;b<5;b++)for(let a=0;a<5;a++){
      const p=u+a-2,q=v+b-2,t=cells.get(key(Math.floor(p/40),Math.floor(q/40)))
      if(!t)continue
      const n=p-t.x*5+(q-t.z*5)*40
      if(t.data[4*n]&&t.interior?.[n]!==2)s+=w[b]*w[a]
    }
    edge[i]=(255*s+128)>>8
  }
}
function strength(x,z){
 const a=x*5-2631,b=z*5+435,u=Math.floor(a),v=Math.floor(b)
 if(u<0||u>=33||v<0||v>=31)return 255
 const i=a-u,j=b-v,k=u+v*34
 return (1-j)*((1-i)*edge[k]+i*edge[k+1])+j*((1-i)*edge[k+34]+i*edge[k+35])
}
export function guideSlope(x,z){return Math.round(strength(x,z))>=148}
const ring=Array.from({length:16},(_,k)=>[Math.cos(k*Math.PI/8),Math.sin(k*Math.PI/8)])
function onSoil(x,z,r){
 if(strength(x,z)<151)return false
 for(const [u,v]of ring)if(strength(x+u*r,z+v*r)<151)return false
 return true
}
export function guideBed(cells,key,trees){
 islandSoil(cells,key,trees)
 nttLawn(cells,key)
 nttBorder(cells,key)
 if(!trees.some(([x,z])=>x===529.343&&z===-83.037))return
 const both=[cells.get(key(65,-11)),cells.get(key(66,-11))]
 if(both.some(t=>!t?.interior||t.local||t.bank||t.school||t.monaco||t.vergePlacement))return
 const index=(u,v)=>u%40+40*v
 for(const t of both){
   const base={...t,data:t.data.slice(),contact:t.contact.slice(),interior:t.interior.slice()}
   // 下草は他の位置の選び方が変わらないように、元の接触影だけで順序を決める。
   for(let i=0;i<1600;i++){
     const x=t.x+(i%40)/5,z=t.z+Math.floor(i/40)/5
     if(x<526.7||x>531.8||z< -86.1||z> -81.8)continue
     if((x-529.343)**2+(z+83.037)**2<.53)base.contact[i]=0
     for(const [,u,v,d]of original){
       const dist=(x-u)**2+(z-v)**2
       if(dist<.53)base.contact[i]=Math.max(base.contact[i],Math.round(255*Math.exp(-dist/(.047+.78*d*d))))
     }
   }
   t.guide=(fn,ground)=>{
     const values=fn(base,ground),kept=[]
     for(let i=0;i<values.length;i+=9){
       const x=values[i],z=values[i+2],r=values[i+3]
       let h=values[i+4]
       if(x>526.65&&x<532.62&&z> -86.3&&z< -82.09){
         const u=Math.round((x-520)*5),v=Math.round((z+88)*5)
         const plot=both[u>=40?1:0],k=index(u,v)
         if(plot.interior[k]===2||Math.hypot(x-529.343,z+83.037)<r+.18)continue
         if(!plot.data[4*k+1]||!onSoil(x,z,r))continue
         h=Math.min(h,plot.data[4*k+1]*.01+.009)
       }
       kept.push(x,values[i+1],z,r,h,values[i+5],values[i+6],values[i+7],values[i+8])
     }
     return new Float32Array(kept)
   }
 }
 for(const [start,v,pairs]of rows)for(let k=0;k<pairs.length;k+=2){
   const u=start+k/2,t=both[u>=40?1:0],j=index(u,v),i=j*4
   if(pairs[k]==='.'){
     t.interior[j]=2
     continue
   }
   const crown=Math.hypot(520+u/5-529.343,-88+v/5+83.037)
   const cls=Number(pairs[k+1])
   t.data[i]=crown<.45?4:(cls<2?134:t.data[i]||134)
   t.data[i+1]=crown<.45?0:cls*15
   t.data[i+2]=heights.indexOf(pairs[k])
 }
 // 06OC96803A・公式123-2、106-4。誘導帯脇の平坦な路面。
 // 案内所の旧幹の補色を外し、葉・表土・歩行で同じ境界を使う。
 for(const [first,last,v]of [
   [51,53,12],[39,39,13],[53,54,13],[38,39,14],[56,56,14],
   [37,40,15],[37,40,16],[57,58,16],[37,38,17],[55,59,17],
   [37,37,18],[55,60,18],[37,37,19],[55,60,19],[56,60,20],
   [58,60,21],[59,59,22],[59,59,23]
 ])for(let u=first;u<=last;u++)both[u>=40?1:0].interior[index(u,v)]=2
 trace(cells,key)
}

// 158-3、148-1/2。第十組の方形芝の内側に短い葉。路面の明るい方形を避け、芝の面は一度だけ描く。
// 06OC95892Dの低い反射と芝の両方に載り、葉先まで納まる起点。実際の株数は不明。
function nttLawn(cells,key){
 const data=atob('2QrbCjsLnwugC6ELyAzJDCsNLQ25DroOcBGZEo0U8RQBGGcYaxhsGG0YyxjOGDMZNhk4GZUZlhmXGZgZmRn3GfkZ+hkAGl0aXhpgGsUaiRuMG+0b7xvzG1EcUhxWHFccsxy2HLgcuRy6HLscDh0THRYdGh0bHRwd3x3gHeYdQR5HHkgeSx6uHm8fch92H9Uf1h/bHz0goCD/IAAhZCFnIcUhyyEoIikiKyKOIpAikiI=')
 for(let i=0;i<data.length;i+=2){
   const n=data.charCodeAt(i)+256*data.charCodeAt(i+1)
   const u=2090+n%100,v=-820+Math.floor(n/100)
   const cell=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
   if(!cell?.interior||cell.shadowOnly)continue
   const j=u-cell.x*5+(v-cell.z*5)*40
   if(cell.data[4*j]||cell.interior[j]===2)continue
   // セル中心の周囲も緑の場合だけ、セル内で茎の位置と長さをばらす。会場側の乱数を使わない。
   const m=Math.imul(n^(n>>>5),0x5bd1e995)>>>0
   const dx=((m&255)-127.5)*.000638,dz=(((m>>>13)&255)-127.5)*.000638
   const w=(m>>>25)&15
   const bank=cell.bank??=[]
   bank.push(.2*u+dx,-.003,.2*v+dz,.041+w*.0014,.019+w*.0017,(m>>>8)%629*.01,1.08+w*.014,1.02+w*.006,0)
 }
}

// NTT東の幕に沿う植樹床。現行の低木の外で、点群の高さと色が続く場所に絞る。
// 区画の部材は触らず、既存の株と明るい敷材から距離を取る。枝葉は描画近似。
function nttBorder(cells,key){
 const data=atob('qwKsAg8DEAMRA3IDcwN0A3UD1wPYAzcEOAQ5BDoEOwQ8BJsEnASdBJ4EnwSgBP4E/wQABQEFAgUDBWIFYwVkBWUFxQXGBccFyAXJBSgGKQYqBisGLAYtBosGjAaNBo4GjwaQBuwG7QbuBu8G8AbyBlEHUgdTB1QHVQe1B7YHtwcCCmYKyArJCisLLAstC/ILVgy5DLoMHA0dDXwNfw3fDUMOpw6oDgwPaw9sD28Pzw/QD9IPMhAzEDQQNhCXEJgQmRD7EPwQXhFfEWARwhHDEcQRJBIlEiYSJxIoEocSiBKJEooS6xLsEu0S7hJPE1ATUROyE7MTtBO1ExYUFxQYFBkUeBR6FHsUfBR9FNsU3BTdFN4U3xQ+FT8VQBVBFUIVohWjFaQVphUFFgYWBxYIFgkWChYLFmkWahZrFmwWbRZuFm8WzBbNFs4WzxbQFtEWLxcwFzMXkxeUF/YX9xf4F1oYWxhcGF0YXhhfGL0Yvhi/GMAYwRjCGMMYxBggGSEZIhkjGSQZJRkmGScZKBmEGYUZhhmHGYgZiRmKGYsZ6BnpGeoZ6xnsGe0Z7hnvGUsaTBpNGk4aTxpQGlEasRqyGrMa')
 const row=atob('Jj4kXSM/K10uLSRLIUMkWi00KFpPDyA8KzgfWig4KFpJEhhLUAskSy8pHFolQShaVAgkSyk1JEsmOiRLTBAhSywvJlpTDBw8JDwiXT4aE1o5IB5dKzIrXQ==')
 for(let i=0;i<data.length;i+=2){
   const id=data.charCodeAt(i)+256*data.charCodeAt(i+1)
   const u=2090+id%100,v=-820+Math.floor(id/100)
   const t=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
   if(!t?.interior||t.shadowOnly)continue
   const j=u-t.x*5+(v-t.z*5)*40
   if(!t.data[4*j]&&t.interior[j]!==2)t.data[4*j]=112
 }
 for(let i=0;i<row.length;i+=4){
   const u=2090+row.charCodeAt(i),v=-820+row.charCodeAt(i+1)
   const t=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
   if(!t?.interior||t.shadowOnly)continue
   const j=u-t.x*5+(v-t.z*5)*40
   if(t.data[4*j]!==112||t.data[4*j+1]||t.interior[j]===2)continue
   const k=Math.imul(j+43,0x3be88533)>>>0
   const bank=t.bank??=[]
   bank.push(.2*u,-.008,.2*v,.01*row.charCodeAt(i+2),.01*row.charCodeAt(i+3)+.008,
      (k%628)*.01,1.12+((k>>>6)%33)*.01,1.06+((k>>>12)%15)*.01,1)
 }
}
