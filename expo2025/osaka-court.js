// E02 南側。14.081秒の舗装の継ぎ目と円盤の接地点を扉の座標系に投影。
// 水際の座標は本体が補正したものを再利用する。舗装用の二重の通行判定は作らない。
import {batch} from './osaka-entry.js'
import {unpack} from './data.js'

const X=339.95,Z=-160.27
const model='osaka-court'
export function forecourt(k,bank){
  const {basis,plate,block,disk,drum,rod,B,tau,mobile}=k
  const at=basis(337.88,-185.15,-9.01,14.74)
  const animal=basis(X,Z,-.42,.9075)
  const index=bank.findIndex(p=>Math.hypot(p.x-343.404,p.z+158.85)<.1)
  if(index<11)throw Error('E02 南の白縁と前庭の接点を再照合してください')
  const path=[...bank.slice(index),bank[0],at(-.188,0,.024),at(-2.44,0,8.1),at(-2.09,0,14.47),
    at(-.12,0,21.66),at(6.02,0,21.66),at(9.26,0,21.59),at(18.57,0,21.56)]
  plate(path,.0047,0xd4d1cb)
  const groove=(a,b,d=.012,c=0x877f77)=>B.beam(at(a[0],.0061,a[1]),at(b[0],.0061,b[1]),.002,d,c,0)
  groove([-.54,20.05],[17.95,19.92])
  groove([-.11,21.66],[6.02,21.66])
  groove([6.02,21.66],[18.57,21.56])
  for(const s of [-.111,-.037,.037,.111]){
    groove([6.25+s,16.062],[7.052+s,18.45],.03,0x8f8069)
    groove([7.052+s,18.45],[5.03+s,21.628],.03,0x8f8069)
  }
  // 清掃札の手前の点検口と丸蓋、ベンチ奥の角蓋。
  const rim=[[10.2,18.50],[11.03,18.50],[11.09,19.17],[10.26,19.17]]
  for(let j=0;j<4;j++)groove(rim[j],rim[(j+1)%4],.024,0x605d55)
  for(const [u,v,r] of [[6.67,21.12,.217],[7.65,20.39,.139]]){
    const q=at(u,0,v)
    drum(q,.005,.004,r,0x827f75,6,20)
    drum(q,.009,.002,r-.023,0xa9a296,6,20)
    for(let i=-1;i<=1;i++)groove([u-.5*r,v+i*.057],[u+.5*r,v+i*.057],.012)
  }
  plate([[16.08,19.89],[16.38,19.89],[16.38,20.16],[16.08,20.16]].map(([x,z])=>at(x,0,z)),.0081,0x87857e,6)
  // 閉じた白いパラソル。重し、継手、山谷に畳んだ布と傘上の小さい被せ。
  const pole=basis(331.664,-163.42,-9.01,14.74)
  const foot=pole(0,0)
  disk(foot,.411)
  drum(foot,.005,.043,.42,0xd5d1cb,0,26,.407)
  drum(foot,.048,.03,.407,0xf3efea,0,26,.176)
  drum(foot,.078,.317,.049,0xb1aeaa,6,12)
  drum(foot,.395,.057,.073,0x33343a,2,12)
  drum(foot,.448,2.457,.029,0x272530,2,10)
  const steps=mobile?24:48
  const cloth=(a,b,r0,r1,dy,shade)=>{
    const pt=(i,top)=>{
      const u=tau*i/steps,fold=.5+.5*Math.cos(12*u)
      const t=u+.098*(top?0:1)+.033*Math.sin(4*u)
      const r=top?r1*(1-.07*fold):r0*(1-.32*fold)
      return pole(Math.cos(t)*r,top?b:a+dy*(.54*fold+.35*Math.sin(5*u)),Math.sin(t)*r)
    }
    for(let i=0;i<steps;i++)B.quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),i%3?shade:0xd7d3c6)
  }
  cloth(1.31,2.811,.462,.101,.107,0xeceadd)
  cloth(2.679,2.87,.225,.049,.033,0xeceae0)
  drum(foot,2.868,.023,.056,0xcccac1,6,10,.037)
  for(let i=0;i<12;i++){
    const a=tau*(i+.5)/12
    rod(pole(.421*Math.cos(a+.098),1.319,.421*Math.sin(a+.098)),pole(.065*Math.cos(a),2.754,.065*Math.sin(a)),.007,0x968f83,6,4)
  }
  block([[-.96,-.47],[-.24,-.575],[.94,-.44],[.96,.47],[.13,.575],[-.87,.49]].map(([x,z])=>animal(x,0,z)),0,.193)
  return animal
}

// 鴻池朋子「Animal Drawings」の記録をもとに作成した静的な形状。頂点色で筆跡の濃淡を近似。
// 1回の近接読込。離れたときはステージと同じ親で描画を止める。取得失敗でも入口と歩行は使用可能。
export function courtBench(mobile){
  let root,material,at,work,data,made,retry=0
  function draw(){
    if(made||!data||!root)return
    const v=new Int16Array(data),N=new Uint32Array(data,0,2)[0],F=new Uint32Array(data,0,2)[1]
    if(4+4*N+3*F!==v.length||N>65535)throw Error('E02 ベンチの面数が一致しません')
    const b=batch()
    for(let i=0;i<N;i++){
      const j=4+i*4,g=v[j+3]
      b.pt(at(.0001*v[j],.005+.0001*v[j+1],.0001*v[j+2]),g*65793-1)
    }
    for(const i of new Uint16Array(data,8+8*N)){
      if(i>=N)throw Error('E02 ベンチの頂点番号が範囲外です')
      b.index.push(i)
    }
    made=b.build(root,material,'E02 南のオオカミベンチ')
    data=null
  }
  function set(group,solid,frame){root=group;material=solid;at=frame;draw()}
  function prepare(p){
    const d=(p.x-X)**2+(p.z-Z)**2+(p.y-1)**2
    if(made)made.visible=d<(mobile?30:43)**2
    if(d>(mobile?34:49)**2||made||performance.now()<retry)return
    if(!work)work=unpack(model).then(buffer=>{
      data=buffer;draw()
    }).catch(e=>{
      work=data=null;retry=performance.now()+12000
      if(e.name!=='AbortError')console.warn('E02 ベンチを取得できませんでした',e)
    })
    return work
  }
  return {set,prepare}
}
