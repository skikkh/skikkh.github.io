// ウォータープラザ店の窓の両端（左 x4.96〜5.97、右 x8.98〜9.99、床から .10〜1.24m）に貼る公式キャラクターの原画の差し込み口。
// 利用できる正確な原画がまだないため、いまは白いフィルムと縁の色帯だけにしている。似た絵を描いて埋めない。
//
// 原画を受け取ったら source に書く。使ってよい範囲（改変・切り抜き・掲示の可否）を先に確かめること。
//  left:{file:'./art/例.webp',at:[.06,.05,.88,.84]}
//  file はこのファイルから見た場所。背景が透明な画像で、短い辺が400画素以上あれば足りる。
//  at はフィルムの幅と高さに対する絵の枠（左・上・幅・高さ）。縦横比は変えず、枠の中央へ収める。
// 読み終わるのを待つため、convenience.js の import の次の行へ await store.ready?.() を1行足す。足さない場合、初回だけ絵が出ない。
export const source={left:null,right:null}
let wait
export const ready=()=>wait??=Promise.all(Object.values(source).filter(s=>s?.file&&!s.image).map(async s=>{
 try{const image=new Image();image.src=new URL(s.file,import.meta.url).href;await image.decode();s.image=image}
 catch(error){console.warn('窓の原画を読み込めませんでした',s.file,error)}
}))
// 絵を置けたら true。説明文は実物でも絵に添えられたものなので、絵があるときだけ呼び出し側で書く。
export function plate(side,c,w,h){
 const s=source[side],image=s?.image
 if(!image)return false
 const [l,t,a,b]=s.at||[.06,.05,.88,.84],iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height,z=Math.min(a*w/iw,b*h/ih)
 c.drawImage(image,w*(l+a/2)-iw*z/2,h*(t+b/2)-ih*z/2,iw*z,ih*z)
 return true
}
