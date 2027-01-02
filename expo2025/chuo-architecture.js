import * as T from './lib/three.module.min.js'
import {look} from './chuo-build.js'
import {ribbon} from './chuo-parts.js'
import {banks,posts,stairs,yumeWells} from './chuo-trip.js'

const half=Math.PI/2,ink=0x15171a,alu=0xb9bdc0
// 階段とエスカレーターの開口。天井も照明もここで切れる。
const wells=id=>id?[stairs[1][0],...banks[1]]:yumeWells
export const free=(id,x,pad=0)=>wells(id).every(r=>x+pad<=r.b+1e-6||x-pad>=r.a-1e-6)
export function runs(a,b,holes){
 const out=[]
 let x=a
 for(const r of holes.slice().sort((p,q)=>p.b-q.b)){if(r.b>x)out.push([x,Math.min(b,r.b)]);x=Math.max(x,r.a)}
 if(x<b)out.push([x,b])
 return out
}
// 半球のカメラ、天井の丸いスピーカー。どちらの駅でも同じ形を使う。
export function devices(b){
 const dome=new T.SphereGeometry(.5,14,8,0,Math.PI*2,Math.PI/2,Math.PI/2)
 return {
   camera(x,y,z,c=0xd9dad8){
     b.bar([x,y,z],[x,y-.03,z],.15,c,'半艶')
     b.detail(dome,'黒艶',x,y-.03,z,0x0c0d0f,0,[.115,.12,.115])
     b.bar([x,y-.03,z],[x,y-.038,z],.13,c,'金属')
   },
   speaker(x,y,z,c){
     b.bar([x,y+.01,z],[x,y-.006,z],.21,c,'半艶')
     b.bar([x,y,z],[x,y-.009,z],.175,c,look(46,10,16,150,0))
   },
   sprinkler(x,y,z,c){
     b.bar([x,y,z],[x,y-.012,z],.062,c,'金属');b.wire([x,y,z],[x,y-.05,z],.014,0xb4b0a4,'金属')
     b.bar([x,y-.045,z],[x,y-.049,z],.032,0xb4b0a4,'金属')
   }
 }
}
// 夢洲。中央だけが折り上がった銀白の折り面で、両脇の平らな縁の端に線状灯が通る。外側は艶のある黒い条板が線路と平行に続く。
export function yumeCeiling(b,len){
 const {box,facet,sheet,bar}=b,own=devices(b)
 const slat=look(21,3,25,9,0),fold=look(131),line=1.68,brim=1.26
 const wide=banks[0].filter(r=>r.w>4),mouth=wide[0].b-2.5,cell=(x,f)=>1-len+1.5*f((x+len-1)/1.5)
 // 折り面は開口の手前で終わり、縁までは平らな暗い金属板になる。大きい昇降口では門形の灯りの位置で切り替わる。
 for(const [p,q] of runs(-len,len,wells(0))){
   const a=cell(p,Math.ceil),c=q===wide[0].b?mouth:cell(q,Math.floor),n=Math.round((c-a)/1.5)
   for(const [u,v] of [[p,a],[c,q]])if(v-u>.1)sheet((u+v)/2,3.95,0,v-u,2*line+.07,0x2a2c2e,look(24,1,60,45),0,half)
   for(const x of [a-.02,c+.02])box(x,4.205,0,.04,.50,2*line,0x4b4846,'梨地')
   for(const s of [-1,1]){
     const z=s*brim
     for(let i=0;i<n;i++){
       const x=a+1.5*i,m=x+.75,e=x+1.5
       facet([x,4.44,0],[x,3.98,z],[m,4.37,z],0xb9b4aa,fold)
       facet([x,4.44,0],[m,4.37,z],[m,4.25,0],0xada89f,fold)
       facet([m,4.25,0],[m,4.37,z],[e,3.98,z],0xb9b4aa,fold)
       facet([m,4.25,0],[e,3.98,z],[e,4.44,0],0xada89f,fold)
     }
     sheet((a+c)/2,3.995,s*(brim+line-.018)/2,c-a,line-.018-brim,0x343233,look(48,1,75,60),0,half)
     box((a+c)/2,4.21,s*(brim+.012),c-a,.43,.02,0x4b4846,'梨地')
   }
 }
 // 縁の灯具から線路側へ下がる反射板。継ぎ目のない1枚の曲面で、灯りから離れる下側ほど暗い。
 const cove=ribbon(Array.from({length:11},(_,i)=>[4.588+.397*Math.sin(i/10*half),3.425+.535*Math.cos(i/10*half)]),2*len)
 for(const s of [-1,1]){
   for(const [a,c] of runs(-len,len,[{a:wide[0].a,b:mouth}])){
     const m=(a+c)/2,l=c-a
     box(m,3.935,s*line,l,.026,.066,0xfffaf0,'灯')
     box(m,3.955,s*line,l,.036,.094,0x2b2e32,'半艶')
   }
   for(const [a,c,z] of [...runs(-len,len,wide).map(r=>[...r,line+.034]),[wide[0].b,wide[0].a,2.2]])sheet((a+c)/2,3.95,s*(z+4.52)/2,c-a,4.52-z,0x17191b,slat,0,half)
   // ホーム縁の灯具と曲面の反射板
   box(0,3.962,s*4.54,2*len,.026,.07,0xfffaf0,'灯')
   box(0,3.985,s*4.545,2*len,.05,.10,0x24272a,'半艶')
   for(const k of [-1,1])box(0,3.95,s*4.54+k*.043,2*len,.03,.008,alu,'金属')
   b.detail(cove,look(124,22,0,0,0,'両面'),0,0,0,0x9c9c9a,s>0?-half:half)
   box(0,3.43,s*5.005,2*len,.03,.06,alu,'金属')
   box(0,3.83,s*5.06,2*len,.82,.08,ink,'半艶')
   for(let x=-75;x<78;x+=6){
     own.speaker(x+1.5,3.945,s*3.62,0x2a2c2f)
     if(free(0,x-1.2,.3))own.sprinkler(x-1.2,3.95,s*2.92,0x2a2c2f)
   }
   for(const x of [-59,-22.4,23.4,48.6])own.camera(x,3.95,s*3.18)
 }
 // 柱どうしを結ぶ門形の灯り。開口の上には架けない。
 for(const x of posts){
   if(!free(0,x,.4))continue
   box(x,4.0,0,.30,.115,3.94,ink,'半艶')
   box(x,3.931,0,.064,.024,3.94,0xfffaf0,'灯')
   for(const k of [-1,1])box(x+k*.041,3.938,0,.012,.03,3.94,alu,'金属')
 }
 for(const r of wells(0))shaft(b,r,3.95,5.62,line+.034,0x26292d,0x1b1d20)
}
// 開口の見切り。ホーム天井から上階の床まで四辺を閉じる。
function shaft(b,r,y0,y1,out,c,rim){
 const m=(r.a+r.b)/2,l=r.a-r.b,h=y1-y0,w=r.w/2+.03,z=r.z||0
 for(const s of [-1,1]){
   b.box(m,y0+h/2,z+s*(w+.03),l+.12,h,.06,c,look(40,1,60,42,0))
   b.box(m,y0+.02,z+s*(w+.02),l+.1,.045,.03,rim,'金属')
   if(out-w>.08)b.sheet(m,y0+.004,z+s*(w+out)/2,l+.1,out-w,c,'半艶',0,half)
 }
 for(const x of [r.a+.036,r.b-.036]){
   b.box(x,y0+h/2,z,.06,h,2*w+.1,c,look(40,1,60,42,0))
   b.box(x,y0+.02,z,.03,.045,2*w,rim,'金属')
 }
}
// コスモスクエア。淡い条板も器具もホームを横切る向き。縁の灯りだけが線路と平行に続く。
export function cosmoCeiling(b,len){
 const {box,sheet,bar}=b,own=devices(b)
 const slat=look(38,4,17,7,0),cream=0xb9b2a6
 for(const [a,c] of runs(-len,len,wells(1)))sheet((a+c)/2,4,0,c-a,10.04,cream,slat,0,half)
 for(const r of wells(1)){
   shaft(b,r,4,5.62,r.w/2+.03,0xd3ccbf,alu)
   for(const s of [-1,1])sheet((r.a+r.b)/2,4,s*(5.02+r.w/2+.09)/2,r.a-r.b,5.02-r.w/2-.09,cream,slat,0,half)
 }
 for(const s of [-1,1]){
   for(let x=-57+(s>0?0:1.5);x<59;x+=3){
     if(!free(1,x,.2))continue
     box(x,3.984,s*1.75,.094,.03,2.5,0xfffaf0,'灯')
     box(x,3.994,s*1.75,.15,.02,2.56,0xe7e4dc,'半艶')
   }
   // 縁の灯具は天井と面一。天井は線路側へさらに40cm続いて薄い縁で終わり、その先は暗い隧道の天井になる。
   box(0,3.984,s*4.6,2*len,.03,.094,0xfffaf0,'灯')
   box(0,3.994,s*4.6,2*len,.02,.15,0xe7e4dc,'半艶')
   box(0,4.025,s*5.03,2*len,.13,.04,0x8f8b83,'半艶')
   box(0,4.166,s*5.03,2*len,.15,.04,0x2b2a29,'')
   for(let x=-54;x<=54;x+=12){
     box(x,3.99,s*3.86,.62,.024,.34,0x2a2b2c,look(48,4,6,16,3))
     for(const k of [-1,1])box(x+k*.32,3.986,s*3.86,.03,.03,.37,0xaeaaa0,'金属')
   }
   for(let x=-51;x<56;x+=9)own.speaker(x,3.995,s*3.4,0xe3e0d8)
   for(const x of [-46,-19,31,54])own.camera(x,4,s*3.3)
   for(let x=-55.5;x<58;x+=6)if(free(1,x,.3))own.sprinkler(x,4,s*2.95,0xe3e0d8)
 }
}
// 柱の金物。目線の高さに非常通報の札と釦、頭上に旗形の札が付く。
function safety(b,x,z,s,dir,white){
 const r=white==='C10'?.3:.4,f=x+dir*(r+.006),a=dir*half
 b.box(f+dir*.006,1.98,z,.014,.40,.17,0xd9d9d6,'半艶')
 b.sign(f+dir*.0145,1.98,z,.158,.385,a,'非常通報 '+white,'#f3f2ee','#c42127',{px:110,rough:24,art:(p,w,h)=>{
   p.rect(0,0,w,h,'#f3f2ee');p.rect(0,0,w,h*.42,'#cb1f26')
   p.text('SOS',w/2,h*.17,h*.17,w*.86,'#fff');p.path('#fff',[w*.5,h*.38],[w*.36,h*.28],[w*.64,h*.28])
   for(let i=0;i<4;i++)p.rect(w*.16,h*(.52+i*.105),w*(i%2?.52:.68),h*.028,'#8b8e90')
 }})
 b.box(f+dir*.004,1.56,z,.012,.19,.14,0x9a9da0,'梨地')
 b.box(f+dir*.035,1.13,z,.075,.33,.17,0xc21f25,'半艶')
 b.box(f+dir*.074,1.13,z,.006,.20,.12,0xeeece6,'半艶')
 b.bar([f+dir*.074,1.15,z],[f+dir*.092,1.15,z],.062,0xc7181f,'艶')
 for(const k of [-1,1])b.bar([f+dir*.07,1.13+k*.135,z],[f+dir*.079,1.13+k*.135,z],.016,alu,'金属')
 // 旗形の札。コスモスクエアでは柱の両側へ張り出す。
 for(const t of white==='C10'?[s,-s]:[s]){
   b.box(x,2.86,z+t*(r+.28),.028,.30,.44,0xd6d6d2,'半艶')
   for(const k of [-1,1]){
     b.sign(x+k*.0146,2.86,z+t*(r+.28),.43,.29,k*half,'非常通報旗','#cb1f26','#fff',{px:88,rough:24,art:(p,w,h)=>{
       p.rect(0,0,w,h,'#cb1f26');p.rect(0,h*.74,w,h*.26,'#f3f2ee');p.text('SOS',w/2,h*.38,h*.44,w*.8,'#fff')
     }})
     b.bar([x,2.86+k*.09,z+t*r],[x,2.86+k*.09,z+t*(r+.07)],.022,alu,'金属')
   }
 }
}
export function columns(b,id){
 const {box,bar}=b,yume=!id,mouth=banks[0].find(r=>r.w>4)
 for(const [i,x] of posts.entries())for(const s of [-1,1]){
   if(yume){
     // 石目の太い丸柱。中央側に床から天井までの縦の灯りを埋め込む。昇降口の壁に掛かる柱は細く、灯りを持たない。
     const inside=x>mouth.b&&x<mouth.a,before=x<mouth.b&&x>mouth.b-3,d=inside?.60:.80,z=s*(inside?2.44:2.36),f=z-s*d/2
     bar([x,0,z],[x,3.96,z],d,before?0x6d6c6a:0x45464a,before?look(160,14):look(57,5))
     bar([x,0,z],[x,.055,z],d+.03,0x55585b,'梨地')
     bar([x,3.9,z],[x,3.952,z],d+.04,0x1b1d1f,'半艶')
     // 乗り口のすぐ手前の柱だけは金属で包み、灯りの位置に磨いた2本の丸みと溝が通る。
     if(before){
       for(const k of [-1,1])bar([x+k*.069,.056,f+s*.063],[x+k*.069,3.9,f+s*.063],.13,0xb9b3a8,look(119,14))
       box(x,1.97,f+s*.02,.024,3.84,.04,0x0d0e10,'半艶')
     }else if(!inside){
       box(x,1.995,f+s*.004,.074,3.86,.022,0xfffaf0,'灯')
       for(const k of [-1,1])box(x+k*.045,1.99,f+s*.013,.014,3.88,.036,0x0d0e10,'半艶')
       box(x,.07,f+s*.006,.11,.03,.04,alu,'金属')
     }
   }else{
     const z=s*2.36
     bar([x,.0,z],[x,4,z],.6,0xeceae4,look(15,0,0,0,0))
     bar([x,0,z],[x,.13,z],.626,0x3c3b39,'半艶')
     bar([x,.13,z],[x,.137,z],.632,alu,'金属')
     bar([x,3.95,z],[x,4,z],.64,0xdedbd2,'半艶')
     for(const k of [-1,1])box(x+k*.3,2.06,z,.012,3.8,.014,0xbdbab2,'金属')
   }
   // 夢洲では金属の柱を避け、1本手前の石目の柱へ付ける。
   if((yume?i===8||i%4===1&&i!==9:i%4===1)&&free(id,x,1.3))safety(b,x,s*2.36,s,i%8<2?1:-1,yume?'C09':'C10')
 }
}
// 線路の向こう側の壁。夢洲は黒い鏡面パネルに緑の光の帯、コスモスクエアは大判の淡い板。
export function opposite(b,id,len){
 const {box,bar,sheet}=b
 for(const s of [-1,1]){
   const a=s>0?Math.PI:0
   if(!id){
     sheet(0,1.94,s*8.2,2*len,4.76,0x1a1c1f,look(27,1,160,68),a)
     box(0,1.68,s*8.17,2*len,.11,.04,0x0b0c0d,look(72))
     box(0,1.68,s*8.146,2*len,.046,.014,0x20e58c,look(216,0,0,0,0))
     for(const k of [-1,1])box(0,1.68+k*.0325,s*8.147,2*len,.020,.012,0x04b050,look(206,0,0,0,0))
   }else{
     sheet(0,1.94,s*8.2,2*len,4.76,0xb1a798,look(44,1,120,45),a)
     box(0,4.0,s*8.1,2*len,.3,.22,0x4a4742,'')
     // 隧道の天井を横切る梁
     for(let x=-len+4;x<len;x+=4)box(x,4.09,s*6.6,.34,.26,3.08,0x45433e,look(74,13))
   }
   box(0,-.66,s*8.16,2*len,1.0,.12,0x4a4a49,look(78,13))
   box(0,-.13,s*8.12,2*len,.05,.10,0x3a3b3c,'梨地')
   sheet(0,4.22,s*6.6,2*len,3.2,0x131416,look(70,13),0,half)
   for(let k=0;k<3;k++)bar([-len,4.06-k*.09,s*(7.92-k*.02)],[len,4.06-k*.09,s*(7.92-k*.02)],.045,[0x3a3c3e,0x55585a,0x2b2c2e][k],'半艶')
   for(let x=-len+2;x<len;x+=4)box(x,3.98,s*8.04,.05,.32,.32,0x6b6e70,'梨地')
   for(const k of [-14,-6,2,10,16])nameBoard(b,(k+.5)*3.2,id,s)
 }
}
// 対面の駅名。夢洲は壁と面一の黒い板に白く光る字、右寄りに路線の記号。
function nameBoard(b,x,id,s){
 const a=s>0?Math.PI:0,y=id?1.72:1.79,z=s*8.2,w=3.13,h=1.29
 const face=z-s*(id?.052:.044)
 b.box(x,y,z-s*(id?.024:.02),w+.05,h+.05,id?.05:.042,id?0x2a2d2f:0x0c0e10,id?'梨地':'黒艶')
 if(id)for(const k of [-1,1])for(const t of [-1,1]){
   b.box(x+k*1.18,y+t*(h/2+.05),z-s*.03,.09,.06,.055,alu,'金属')
   b.bar([x+k*1.18,y+t*(h/2+.052),z-s*.056],[x+k*1.18,y+t*(h/2+.052),z-s*.064],.018,0x7d8083,'金属')
 }
 else for(const k of [-1,1])for(const t of [-1,1])b.bar([x+k*(w/2-.05),y+t*(h/2-.05),face],[x+k*(w/2-.05),y+t*(h/2-.05),face-s*.004],.026,0x55595c,'金属')
 b.sign(x,y,face-s*.0015,w,h,a,(id?'C10':'C09')+' 駅名 '+s,'#0c0e10','#fff',{px:252,power:.94,art:(p,W,H)=>{
   const k=H/460,t=(m,u,v,n,l,c='#f6fdff',al='center')=>p.text(m,u*k,v*k,n*k,l*k,c,al)
   p.rect(0,0,W,H,'#0b0d0f')
   t(id?'こすもすくえあ':'ゆ め し ま',560,66,29,420,'#dfe9ea')
   t(id?'コスモスクエア':'夢　洲',560,132,82,804)
   t(id?'Cosmosquare':'Yumeshima',560,203,40,640,'#e6eeee')
   p.round(927*k,54*k,74*k,74*k,37*k,'#0aa25c');p.round(935*k,62*k,58*k,58*k,29*k,'#0b0d0f')
   t('C',964,93,45,50,'#19d57c');t('中央線',964,152,24,120,'#e6eeee');t('Chuo Line',964,180,17,120,'#c5cfd0')
   p.rect(0,248*k,W,46*k,'#00a862');p.rect(0,254*k,W,34*k,'#08cf88')
   p.round(498*k,250*k,124*k,42*k,21*k,'#0b0d0f');t(id?'C10':'C09',560,272,34,108,'#f6fdff')
   const right=s<0
   for(const dir of id?[-1,1]:[1]){
     const end=dir*(right?1:-1),u=560+end*380
     t(id?(dir>0?'大阪港':'夢　洲'):'コスモスクエア',u,340,38,330)
     t(id?(dir>0?'Osakako':'Yumeshima'):'Cosmosquare',u,384,25,300,'#dfe9ea')
     t(id?(dir>0?'오사카코　大阪港':'유메시마　梦洲'):'코스모스퀘어　宇宙广场',u,420,19,300,'#b9c4c5')
     t(id?(dir>0?'C11':'C09'):'C10',560+end*470,272,29,99,'#06311f')
     for(const q of [150,250,350])t(end<0?'‹':'›',560+end*q,267,52,57,'#e9fff5')
   }
 }})
}
// 番線標。反射板の下端から短い金物で吊る。
export function directionSign(b,x,id,s){
 const y=id?3.27:3.17,z=s*(id?4.80:4.90),a=s>0?Math.PI:0
 b.box(x,y,z,4.07,.47,.075,0x24272a,'半艶')
 for(const k of [-1,1])b.box(x,y+k*.238,z,4.09,.014,.085,alu,'金属')
 for(const k of [-1,1]){
   b.box(x+k*2.04,y,z,.014,.485,.085,alu,'金属')
   for(const t of [-1.35,1.35]){
     b.bar([x+t,y+.235,z+k*.02],[x+t,id?4:y+.32,z+k*.02],.018,alu,'金属')
     b.box(x+t,y+.247,z,.12,.012,.07,alu,'金属')
   }
 }
 // 夢洲では反射板の下端から水平の受けを出して吊る。
 if(!id)for(const t of [-1.35,1.35])b.box(x+t,y+.285,s*4.938,.10,.012,.12,alu,'金属')
 const inbound=id&&s>0
 b.sign(x,y,z-s*.0385,4.03,.445,a,'番線標'+id+s,'#121517','#fff',{px:94,power:.9,art:(p,W,H)=>{
   const k=H/152,t=(m,u,v,n,l,c='#f2f6f7')=>p.text(m,u*k,v*k,n*k,l*k,c)
   p.rect(0,0,W,H,'#111417');p.rect(0,H-7*k,W,7*k,'#00ad5d')
   p.round(12*k,10*k,126*k,124*k,8*k,'#1f9a4d');t(s>0?'2':'1',75,75,112,98)
   t(inbound?'夢洲 方面':id?'本町・長田・学研奈良登美ヶ丘 方面':'コスモスクエア・本町・長田・学研奈良登美ヶ丘 方面',700,50,54,1050)
   t(inbound?'for Yumeshima':id?'for Hommachi, Nagata and Gakken-Nara-Tomigaoka':'for Cosmosquare, Hommachi, Nagata and Gakken-Nara-Tomigaoka',700,109,28,1050,'#ccd2d9')
   p.round(1276*k,18*k,72*k,72*k,36*k,'#0aa25c');p.round(1284*k,26*k,56*k,56*k,28*k,'#111417')
   t('C',1312,56,42,50,'#21dd75');t('中央線',1312,114,21,94)
 }})
}
