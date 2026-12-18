// Hikari-15 の181-2、181-3と 06OC95883E。木の誤抽出 3622 に当たる器具柱のみ。
// 柱の裏側は水平断面の三方向に独立して残る。機種、配線や点灯／音の演出は未確認。
export const commonsAxis=[102.197,-87.864]
export function commonsSeed(cells,key){
  // 幹の影は外し、草の抽選のみ元と同じにする。
  const x=102.027,z=-87.861
  for(let v=-444;v<=-435;v++)for(let u=506;u<=515;u++){
    const t=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
    if(!t?.interior||t.shadowOnly)continue
    const n=u-t.x*5+40*(v-t.z*5)
    const value=Math.round(255*Math.exp(-((u/5-x)**2+(v/5-z)**2)/(.047+.78*.119*.119)))
    if(t.contact[n]>=value)continue
    t.vergePlacement??=t.contact.slice()
    t.vergePlacement[n]=value
  }
}
// 各筐体の方向は会場XからZを正、傾斜は外向きの面が下を向く向きを正。
const cases=[[0.25,11.9913,0.257,0.0336,3.5787,0.184,0.3238,0.1683],[114.25,11.0485,-0.0871,0.2232,3.5824,0.1742,0.3287,0.1738],[198.5,12.1794,-0.2631,-0.0907,3.5824,0.1864,0.3358,0.1634]]
export function commonsPost(f){
 const axis=[[-.018,.083],[.455,.083],[1.53,.079],[2.95,.056],[3.47,.054],[4.19,.048]]
 let last
 for(const [y,r]of axis){
   const row=Array.from({length:16},(_,k)=>[Math.cos(k*Math.PI/8)*r,y,Math.sin(k*Math.PI/8)*r])
   if(last)for(let k=0;k<16;k++){
     const t=(k+1)%16
     f.face([last[k],row[k],row[t],last[t]],0x525458)
   }
   last=row
 }
 f.face(last.reverse(),0x545458)
 for(const [angle,dip,ox,oz,y,width,height,depth]of cases){
   const a=angle*Math.PI/180,b=dip*Math.PI/180,c=Math.cos(a),s=Math.sin(a),h=Math.cos(b),k=Math.sin(b)
   const at=(q,v,w)=>{
     const r=h*q+k*v
     return [ox+c*r-s*w,y+h*v-k*q,oz+s*r+c*w]
   }
   const ring=(q,sx,sy)=>[at(q,-sy,-sx),at(q,sy,-sx),at(q,sy,sx),at(q,-sy,sx)]
   const l=width/2,m=height/2,t=depth/2
   const rear=ring(-t,l-.013,m-.012),rim=ring(t-.007,l,m),front=ring(t,l-.006,m-.006)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     f.face([rear[i],rear[j],rim[j],rim[i]],0x383942)
     f.face([rim[i],rim[j],front[j],front[i]],0x444449)
   }
   f.face(front,0x26262d)
   f.face(rear.reverse(),0x383942)
   f.bar([0,y+.015,0],at(-t+.018,0,0),.047,.065,0x393b40)
 }
 // 3.10〜3.19mに出る横材。正面にある暗い中央部も断面の出幅に合わせる。
 f.bar([-.238,3.144,-.029],[.244,3.144,.031],.061,.081,0x45454d)
 f.bar([-.083,3.155,-.02],[.076,3.155,.001],.127,.198,0x404048)
 return f.finish()
}
