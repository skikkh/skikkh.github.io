// 館の庭と前庭の表示: オマーン館の立て札、モナコ館の庭の縦の幕。
// 文面: 来場者の写真 odekake.blog（オマーン館 IMG_0411、モナコ館 IMG_1008）。
// 置き場所: オマーン館の札は協会の360度実写859（植え床の南東の角）、モナコ館の幕は庭の輪の柱（monaco-palms.js の寸法）。
// 庭の赤い説明板2枚は、本文が写真では読めず、立つ場所も決められないので置いていない（未確認）。
import * as T from './lib/three.module.min.js'
import {fit,one} from './ext-l-serbia.js'
import {outline} from './ext-l-ink.js'
const pale='#f3eef2'
export const omanStand=[{name:'オマーン館の前庭の立て札',at:[-168.42,1.43,36.78],dir:[1,0],w:.42,h:.297,size:[420,297],panel:true,body:[.012,'#c9ccd0'],draw:p=>{
 const {c}=p;c.fillStyle='#b8213f';c.fillRect(0,0,420,297)
 fit(p,'المتجر',28,101,103,36,pale,400);fit(p,'Retail shop',32,171,148,32,pale,700);fit(p,'売店',30,90,185,30,pale,400)
 fit(p,'مقهى',302,366,103,36,pale,400);fit(p,'Cafe',302,356,148,32,pale,700);fit(p,'カフェ',302,376,185,28,pale,400)
 outline(c,'M213 66L233 96H223V297H203V96H193Z',pale)}}]
// 木の丸い台がある黒い輪の、柱の横の黒い板に付く白い縦の幕。幅と高さは IMG_1008 の輪の直径（5.79m）との比。
// この区画の材質は、後の部品（ext-d-monaco-annex.js）が式を書き足すので、板の画像に字を重ねる口は使えない。白い箱の前に字だけの面を置く。
// 下の黒い部分の英字は「HUMAN」の後が読めないので空けてある。「ミツバチに花を」の輪は場所を決められず、置いていない。
const a=30*Math.PI/180,R=2.972,W=.36,rx=Math.sin(a),rz=-Math.cos(a)
export const monacoBanner=[{name:'モナコ館の庭の縦の幕',at:[22.753+R*Math.cos(a)-rx*W/2,5.15,-259.008+R*Math.sin(a)-rz*W/2],dir:[rx,rz],w:W,h:4.1,size:[360,4100],body:[.012,'#f1f0ee'],draw:p=>{
 [...'人間と野生動物の共生'].forEach((ch,i)=>one(p,ch,190,1160+i*245,205,'#1f1d20',700))}}]
// 札の支柱と丸い台。[X, Z, 地面の高さ, 支柱の上端]
const posts={67:[[-168.21,36.77,.0,1.14]]}
export function gardenPosts(key,meshes,light){
 for(const [x,z,y,top]of posts[key]||[]){
  if(!meshes[0]||meshes.some(m=>m.name==='前庭の札の支柱'))return
  const mat=light.material(5,null,new T.Color('#b9bcc0').toArray())
  for(const [r,a,b]of [[.011,y,top],[.17,y,y+.014]]){
   const g=new T.CylinderGeometry(r,r,b-a,r>.1?32:12).translate(x,(a+b)/2,z),m=new T.Mesh(g,mat);m.name='前庭の札の支柱';m.userData.group=+key;meshes.push(m)
  }
 }
}
