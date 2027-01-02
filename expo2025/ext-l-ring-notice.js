// 大屋根リングの屋上から、リングの上のトイレ（41〜44番）へ渡る通路の手すりに下がる赤い札「リング通路での座り込み・場所取り禁止」。
// 読んだ実写（協会の360度実写）: 41番=730、42番=748、43番=760、44番=766。4枚とも同じ文面で、同じ側の手すりに1枚ずつある。45番の通路（779）には無い。
// 札の幅と高さと位置は、手すりの支柱の継ぎ目の間隔1.2mとの比から求めた（位置の差は10cmほど残る）。包んでいる透明な袋は描いていない。
import * as T from './lib/three.module.min.js'
import {placeBoards} from './ext-l-more.js'
import {fit} from './ext-l-serbia.js'
const W=360,H=210,red='#cf2238',white='#f3f1f0'
// 札の中心の、リングの中心からの距離
const spots={41:326.23,42:324.73,43:326.27,44:325.84}
const draw=p=>{
 const {c}=p
 c.fillStyle=red;c.fillRect(0,0,W,H);c.fillStyle=white;c.fillRect(6,114,W-13,82)
 fit(p,'リング通路での',88,270,40,26,white,600)
 fit(p,'座り込み・場所取り',61,297,70,26,white,600)
 fit(p,'禁止',152,207,102,26,white,600)
 fit(p,'DO NOT SIT OR RESERVE SEATS',23,337,139,21,red,500)
 fit(p,'IN THE RING PASSAGE',71,289,164,21,red,500)
 fit(p,'THANK YOU',118,239,189,21,red,500)
}
export function ringNotice(o,parent,light){
 const r=spots[o.id];if(!r)return
 const L=Math.hypot(o.X,o.Z),u=[o.X/L,o.Z/L],a=o.at(0,r),b=o.at(1,r)
 // 札を見る人の右手が外周の側になる手すり
 const side=(b[0]-a[0])*u[1]-(b[1]-a[1])*u[0]>0?1:-1,w=W/1e3
 const [x,z]=o.at(side*1.452,r-w/2),y=o.h0+(o.h1-o.h0)*Math.min(1,(r-314.9)/14.8)+1.1
 const set=new T.Group();set.position.copy(parent.position).negate();parent.add(set)
 const list=[set]
 placeBoards(0,list,light,[{name:'リングの通路の手すりの札 '+o.id,at:[x,y,z],dir:u,w,h:H/1e3,size:[W,H],panel:true,body:[.002,white],draw}])
 for(const m of list.slice(1)){delete m.userData.group;set.add(m)}
}
