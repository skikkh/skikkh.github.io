// 店構え market-bays.js の不透明なガラス・開口をふさぐ戸・差し替える掲示だけを外し、透けるガラスと開いた引戸を入れる。
// 庇、幕板、方立、トイレ側、u=4.40 から東の面には触れない。
import * as T from './lib/three.module.min.js'
import {edges,doors,half,F,WEST,EAST,LIMIT} from './hall-n01-plan.js'
import {batch} from './hall-n01-kit.js'
const FRONT='リングサイド東・三列の店先'
// 店構えと同じ割付。戸の両脇を約0.92mで等分する。
const last=[[31.32,EAST],[-13.63,WEST]]
export function panes(g){
  const list=[],a=g===WEST?-42.32:-13.63,b=last.find(p=>p[1]===g)[0]
  let l=a
  const add=r=>{const n=Math.max(1,Math.round((r-l)/.92));for(let i=0;i<n;i++)list.push([l+(r-l)*i/n,l+(r-l)*(i+1)/n])}
  for(const c of g===WEST?[-37.84,-30.56,-18.13]:[-8.6,.53,9.3,17.81,26.27]){add(c-half);l=c+half}
  add(b)
  return list.filter(([x,y])=>(x+y)/2<LIMIT).map(([x,y])=>[x,Math.min(y,LIMIT)])
}
export const SOLID=-15.4
export function openFront(meshes){
  const source=meshes.find(o=>o.name===FRONT)
  if(!source)return
  const g=source.geometry,{position:p,uv,venue}=g.attributes,ix=g.index.array
  const cut=[],count={glass:0,card:0,glow:0,door:0},kept=new Map()
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2]
    if(a===b)continue
    const u=(p.getX(a)+p.getX(b)+p.getX(c))/3
    if(u<-42.33||u>=LIMIT)continue
    const s=u<edges[2]?WEST:EAST,z=[a,b,c].map(j=>p.getZ(j)-s),far=Math.max(...z)
    if(Math.min(...z)<-.004||far>.108)continue
    const y=[a,b,c].map(j=>p.getY(j)),top=Math.max(...y),low=Math.min(...y)
    if(top>2.852)continue
    const x=[a,b,c].map(j=>p.getX(j)),l=Math.min(...x),r=Math.max(...x)
    const kind=Math.round(uv.getX(a)*5),door=doors.find(d=>d[1]===s&&l>d[0]-half-.004&&r<d[0]+half+.004)
    let type
    if(kind===1)type='glass'
    else if(kind===4)type='glow'
    else if(kind===3){
      if(door||u>edges[1]&&u<edges[3])type='card'
      else if(Math.abs(far-.024)<.001&&r-l>.2&&top-low>.1||Math.abs(far-.097)<.001&&Math.min(...z)>.096)kept.set([l,r,low,top].map(v=>v.toFixed(3)).join(),[l,r,low,top,s])
    }else if(kind===2&&door&&(top<.26||low>.25&&(r<door[0]+.17&&l>door[0]-.17)&&top>1))type='door'
    // 取っ手は上下の留め具も含めて、開く戸と一緒に外す。
    else if(kind===2&&door&&low>.8&&top<1.38)type='door'
    if(type){cut.push(i,b);count[type]++}
  }
  if(!count.glass||!count.card||!count.door)return
  for(let j=0;j<cut.length;j+=2)ix[cut[j]+1]=ix[cut[j]]
  g.index.needsUpdate=true
  return {
    count,row:venue.getX(ix[cut[0]]),cards:[...kept.values()],
    // 自分が閉じた面だけを戻す。別の担当が後で変えた面はそのままにする。
    close(){
      for(let j=0;j<cut.length;j+=2)if(ix[cut[j]+1]===ix[cut[j]])ix[cut[j]+1]=cut[j+1]
      cut.length=0;g.index.needsUpdate=true
    },
  }
}
const al=0x9a9996,steel=0x7a7774,paper=0xcfccc5
export function shopFront(m,glass,cards){
  const lining=[0xeceae4,0xd9cbb3,0x8f9190,0xeceae5]
  for(const g of [WEST,EAST]){
    const list=panes(g),end=g===WEST?-13.63:LIMIT
    for(const [a,b]of list){
      if(g===WEST&&a>SOLID-.1)continue
      glass.quad([a,.104,g+.004],[b,.104,g+.004],[b,2.85,g+.004],[a,2.85,g+.004],0xff0000)
      m.slab(a,b,F,.1,g-.06,g,al,3);m.slab(a,b,2.81,2.87,g-.05,g,al,3)
      for(const x of [a,b])if(x<LIMIT-.03)m.slab(Math.max(x-.024,-42.32),x+.024,F,2.86,g-.055,g,al,3)
    }
    for(const [c]of doors.filter(d=>d[1]===g)){
      // 開いた両引き戸。左右の固定ガラスの内側に重なる。
      glass.quad([c-half,2.413,g+.004],[c+half,2.413,g+.004],[c+half,2.85,g+.004],[c-half,2.85,g+.004],0xff0000)
      m.slab(c-half,c+half,2.33,2.42,g-.10,g,steel,3)
      m.slab(c-half,c+half,.001,F,g-.12,g+.12,0xaaa69e,3)
      for(const s of [-1,1]){
        const u=s*(half+.03)+c,w=u+s*.88,[a,b]=s<0?[w,u]:[u,w],v=g-.095
        m.slab(c+s*half-.022,c+s*half+.022,.001,.26,g-.05,g+.082,steel,3)
        for(const x of [a+.03,b-.03])m.slab(x-.03,x+.03,F+.01,2.33,v-.022,v+.022,steel,3)
        m.slab(a,b,F+.01,.17,v-.02,v+.02,steel,3);m.slab(a,b,2.27,2.33,v-.02,v+.02,steel,3)
        glass.quad([a+.05,.17,v],[b-.05,.17,v],[b-.05,2.27,v],[a+.05,2.27,v],0xc00000)
        const h=c+s*(half+.11)
        m.rod([h,.86,v+.055],[h,1.42,v+.055],.013,0xd2d1cc,3,1,6)
      }
    }
    // 幕板の裏。店ごとの内装色で軒の裏までふさぐ。
    for(let k=0;k<4;k++){
      const [a,b]=[edges[k],edges[k+1]]
      if((g===WEST)===(k<2))m.slab(a+.07,Math.min(b-.02,end-.02),2.86,3.95,g-.16,g-.055,lining[k])
    }
  }
  // 残す掲示の裏側。店内から色の面が裏返しに見えないよう白い紙で受ける。
  for(const [a,b,l,h,g]of cards)m.quad([a,l,g+.013],[b,l,g+.013],[b,h,g+.013],[a,h,g+.013],paper)
  m.slab(SOLID,-13.72,F,2.9,WEST-.13,WEST-.05,lining[1])
}
// カレー店の東端。平面図と会期写真では窓が戸の右2枚で終わり、入隅まで折板の壁になる。
export function outerWall(light,row){
  const m=batch(),a=SOLID+.02,b=-13.64,w=(b-a)/10,v=WEST+.094
  for(let i=0;i<10;i++){
    const x=a+w*i,c=x+w/2,l=-.024,h=2.94
    m.quad([x,l,v],[c,l,v+.012],[c,h,v+.012],[x,h,v],0x484950);m.quad([c,l,v+.012],[x+w,l,v],[x+w,h,v],[c,h,v+.012],0x484950)
  }
  m.quad([a,-.024,WEST],[a,-.024,v],[a,2.94,v],[a,2.94,WEST],0x3b3c42)
  const g=m.geometry(),n=g.attributes.position.count
  g.setAttribute('venue',new T.BufferAttribute(new Uint8Array(n).fill(row),1))
  g.setAttribute('uv',new T.BufferAttribute(new Uint8Array(n*2),2,true))
  return new T.Mesh(g,light.material(0,null,[1,1,1],true,true,1))
}
