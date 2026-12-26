// W11 EXPOメッセの常設部分。床、壁、設備の囲い、垂れ壁と可動間仕切り、片流れの小屋組と照明。
// 寸法は大阪府の催事資料35頁、部材の見え方は会期写真 06_023・02_018・02_021〜023 による。
import {PAINT,FLOOR,STEEL,DECK,GLOW,CLOTH,GLOSS,BAND,SHUTTER,PANEL} from './hall-w11-kit.js'
import {F,north,south,rear,front,mid,doorsU,passage,soffit,band,hang,face,deck,chord,panel,bays,nodes,cabinets,sideDoors,frontDoors,shutters,store,link,theatre} from './hall-w11-plan.js'

const wallInk=0xc9cac6,upperInk=0x6c7172,white=0xe2e1da,doorInk=0xb3b6b5,frameInk=0x86898a,seam=0x55595b
const steel=0x6a7071,light=0x868c8d

// 閉じた扉。壁の面 at(s,y,out) に、枠・戸・握り棒・合わせ目を重ねる。
function shutDoor(k,at,s,w,h=2.3){
  const flat=(a,b,y,Y,o,ink,kind=PAINT)=>k.quad(at(a,y,o),at(b,y,o),at(b,Y,o),at(a,Y,o),ink,kind)
  const a=s-w/2,b=s+w/2
  flat(a-.06,b+.06,F,h+.06,.012,frameInk)
  flat(a,b,F+.01,h,.022,doorInk)
  const pair=w>1.5
  if(pair)flat(s-.008,s+.008,F+.01,h,.026,seam)
  for(const x of pair?[s-.09,s+.09]:[b-.12])k.bar(at(x,.93,.065),at(x,1.23,.065),.024,.024,0xc4c6c5,GLOSS)
}
export function shell(k){
  // ---- 床 ----
  for(const [a,b] of [[south,mid],[mid,north]])k.quad([a,F,front],[b,F,front],[b,F,rear],[a,F,rear],0x6d6f6f,FLOOR)
  // ---- 入口の通路。既設の側壁と天井の内側だけを仕上げ、扉から大空間までつなぐ ----
  doorsU.forEach(c=>{
    const a=c-passage,b=c+passage,top=2.93,out=-1.47
    k.quad([a,F,out],[b,F,out],[b,F,front],[a,F,front],0x8b8c8a,PAINT)
    k.quad([a,top,out],[b,top,out],[b,top,front],[a,top,front],0xe4e3de,PAINT)
    for(const u of [a,b]){
      k.quad([u,F,front],[u,F,out],[u,top,out],[u,top,front],0xdddcd7,PANEL)
      k.box(u-.012,u+.012,F,.13,front,out,0x8d9090,PAINT)
    }
    // 通路の奥側の照明。手前の1組は外装にある。
    for(const s of [-1,1])k.quad([c+s*.98-.64,top-.012,-6.35],[c+s*.98+.64,top-.012,-6.35],[c+s*.98+.64,top-.012,-6.15],[c+s*.98-.64,top-.012,-6.15],0xf4f5f0,GLOW)
    // 開口の見付け
    for(const u of [a,b])k.box(u-.05,u+.05,F,top+.05,front-.03,front+.02,0xb9bbb9,PAINT)
    k.box(a-.05,b+.05,top-.02,top+.05,front-.03,front+.02,0xb9bbb9,PAINT)
  })
  // ---- 4.5mまでの壁 ----
  let left=south
  const facing=(a,b,y,Y)=>k.quad([b,y,front],[a,y,front],[a,Y,front],[b,Y,front],wallInk,PANEL)
  for(const c of doorsU){facing(left,c-passage,F,soffit);facing(c-passage,c+passage,2.93,soffit);left=c+passage}
  facing(left,north,F,soffit)
  k.quad([south,F,rear],[north,F,rear],[north,soffit,rear],[south,soffit,rear],wallInk,PANEL)
  for(const [u,s] of [[north,-1],[south,1]]){
    k.quad([u,F,front],[u,F,rear],[u,soffit,rear],[u,soffit,front],wallInk,PANEL)
    for(const [a,b] of cabinets){
      const e=u+s*.8
      k.box(Math.min(u,e),Math.max(u,e),F,soffit,a,b,0xd2d3cf,PANEL)
      // 下部の吸込口と点検戸
      for(const v of [a+1.5,b-1.5]){
        k.quad([e+s*.012,.28,v-.62],[e+s*.012,.28,v+.62],[e+s*.012,.86,v+.62],[e+s*.012,.86,v-.62],0x4a4e50,SHUTTER)
      }
      k.quad([e+s*.01,F+.05,(a+b)/2-.75],[e+s*.01,F+.05,(a+b)/2+.75],[e+s*.01,2.25,(a+b)/2+.75],[e+s*.01,2.25,(a+b)/2-.75],0xbdbfbd,PAINT)
    }
    for(const [v,w] of sideDoors)shutDoor(k,(q,y,o)=>[u+s*o,y,q],v,w)
  }
  for(const [u,w] of frontDoors)shutDoor(k,(q,y,o)=>[q,y,front-o],u,w)
  // 搬入口。来場者の出入口ではないので、ふさいだままにする。
  for(const c of shutters){
    k.quad([c-5,F,rear+.05],[c+5,F,rear+.05],[c+5,4.42,rear+.05],[c-5,4.42,rear+.05],0xa9adad,SHUTTER)
    for(const s of [-1,1])k.box(c+s*5-.09,c+s*5+.09,F,4.5,rear,rear+.14,0x7f8485,PAINT)
  }
  // 間仕切りの収納室
  k.box(store.u0,store.u1,F,soffit,rear,store.v,wallInk,PANEL,'v')
  shutDoor(k,(q,y,o)=>[q,y,store.v+o],(store.u0+store.u1)/2,1.8,2.4)
  // ---- 4.5mより上。設備の囲いと、その奥の外壁 ----
  const n=face.north,s=face.south,r=face.rear,f=face.front
  k.quad([n,soffit,f],[n,soffit,r],[n,band,r],[n,band,f],white,BAND)
  k.quad([s,soffit,r],[s,soffit,f],[s,band,f],[s,band,r],white,BAND)
  k.quad([s,soffit,r],[n,soffit,r],[n,band,r],[s,band,r],white,BAND)
  k.quad([n,soffit,f],[s,soffit,f],[s,band,f],[n,band,f],white,BAND)
  const under=0xd3d3ce
  k.quad([south,soffit,front],[north,soffit,front],[north,soffit,f],[south,soffit,f],under)
  k.quad([south,soffit,r],[north,soffit,r],[north,soffit,rear],[south,soffit,rear],under)
  k.quad([south,soffit,f],[s,soffit,f],[s,soffit,r],[south,soffit,r],under)
  k.quad([n,soffit,f],[north,soffit,f],[north,soffit,r],[n,soffit,r],under)
  for(const u of [north,south])k.quad([u,soffit,front],[u,soffit,rear],[u,deck(rear),rear],[u,deck(front),front],upperInk,PANEL)
  k.quad([south,soffit,rear],[north,soffit,rear],[north,deck(rear),rear],[south,deck(rear),rear],upperInk,PANEL)
  k.quad([north,soffit,front],[south,soffit,front],[south,deck(front),front],[north,deck(front),front],upperInk,PANEL)
  for(const [a,b] of [[south,mid],[mid,north]])k.quad([a,deck(front),front],[b,deck(front),front],[b,deck(rear),rear],[a,deck(rear),rear],0xc2c6c1,DECK)
  // ---- 中央。固定の垂れ壁(3.5mより上)と、催事ごとに動く間仕切り ----
  for(const u of [mid-.16,mid+.16])k.quad([u,hang,front],[u,hang,store.v],[u,deck(store.v),store.v],[u,deck(front),front],0xdcdcd7,PANEL)
  k.quad([mid-.16,hang,front],[mid+.16,hang,front],[mid+.16,hang,store.v],[mid-.16,hang,store.v],0x85898a)
  const leaf=5.6
  for(const [a,b] of [[store.v,link[0]],[link[1],front]]){
    k.box(mid-.05,mid+.05,F,hang-.02,a,b,0xd0d1cd,PANEL,'t')
    for(let v=b;v>a+.2;v-=leaf)k.box(mid-.062,mid+.062,F,hang-.02,Math.max(a,v-.05),v,0x9a9d9c,PAINT,'t')
  }
  // 上映区画の側だけは黒い幕で覆われている（02_021・02_022）。
  k.quad([theatre.u1,F,store.v],[theatre.u1,F,theatre.v1],[theatre.u1,hang-.1,theatre.v1],[theatre.u1,hang-.1,store.v],0x17181a,CLOTH)
}
export function roof(k){
  const v0=rear,v1=front
  const low=(u,v,d=0)=>[u,chord(v)+d,v],high=(u,v)=>[u,deck(v)-.13,v]
  for(const u of bays){
    k.bar(low(u,v0),low(u,v1),.20,.20,steel)
    k.bar(high(u,v0),high(u,v1),.18,.18,steel)
    for(let i=0;i<14;i++){
      const a=rear+panel*i,m=a+panel/2,b=a+panel
      k.bar(high(u,a),low(u,m),.10,.10,steel);k.bar(low(u,m),high(u,b),.10,.10,steel)
    }
    // 灯具は下弦材の下、格間ごとに1台。
    for(let i=0;i<13;i++){
      const v=nodes[i],y=chord(v)-.1
      k.box(u-.13,u+.13,y-.10,y,v-.13,v+.13,0x3c4042,PAINT)
      k.quad([u-.105,y-.104,v-.105],[u+.105,y-.104,v-.105],[u+.105,y-.104,v+.105],[u-.105,y-.104,v+.105],0xf6f8ff,GLOW)
    }
    // 展示用の吊りフック。1ホール45箇所を5列×9で割る。
    for(let i=0;i<9;i++){const v=-59.6+6.1*i,y=chord(v)-.1;k.bar([u+.06,y,v],[u+.06,y-.13,v],.05,.05,light)}
  }
  // 桁方向のつなぎと母屋
  for(const v of nodes)for(const [a,b] of [[south,mid-.16],[mid+.16,north]]){
    k.bar(low(a,v,.06),low(b,v,.06),.10,.10,steel)
    k.bar([a,deck(v)-.07,v],[b,deck(v)-.07,v],.12,.12,steel)
  }
  // 1つおきの間で、上弦から下のつなぎの中央へ渡す斜材
  const line=[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(i=>mid+6.04*i)
  for(const i of [0,2,4,5,7,9])for(const v of nodes){
    const a=line[i],b=line[i+1],m=(a+b)/2
    k.bar(high(a,v),low(m,v,.06),.075,.075,steel);k.bar(low(m,v,.06),high(b,v),.075,.075,steel)
  }
  // 垂れ壁の振れ止め
  for(const v of nodes)for(const s of [-1,1]){
    if(v<store.v)continue
    k.tube([low(mid+s*3.02,v,.02),[mid+s*.17,5.3,v]],.013,light,STEEL,5,false)
  }
}
