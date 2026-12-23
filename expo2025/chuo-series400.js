import {cabinLCD,destination} from './chuo-info.js'
import {fittings} from './chuo-hardware.js'
import {cabs} from './chuo-cab.js'
import {cars,doorX} from './chuo-trip.js'
import {cabinKit} from './chuo-upholstery.js'
import {cabinFinish} from './chuo-finish.js'

const silver=0xc9cdd0,wall=0xf4f2eb,metal=0xa9b1b4,black=0x1c2329,green=0x008e42,blue=0x1556ab
export function series400(group,glazing){
 const b=group(),{box,bar,sign}=b,kit=cabinKit(b),finish=cabinFinish(b,glazing)
 const hardware=fittings(b)
 const leaves=Array.from({length:4},()=>group(b.object))
 const gangways=[]
 const shell=b.material({metalness:.47,roughness:.395})
 let stopBoard,mapBoard,sideBoard
 const numbers=['409-06','402-06','403-06','408-06','401-06','406-06']
 const glass=b.material({transparent:true,opacity:.157,roughness:.081,metalness:.39,depthWrite:false})
 for(const [i,c] of cars.entries()){
   const end=i===0?1:i===5?-1:0
   box(c+end*.1,-.084,0,18+Math.abs(end)*.2,.164,2.8,metal)
   box(c+end*.1,2.264,0,18+Math.abs(end)*.2,.17,2.8,silver)
   box(c,-.454,0,9.15,.5,2.23,0x484e54)
   finish.ceiling(c)
   if(end)for(const t of [-1,1])kit.rack(c+end*7.097,t,1.22,false,false,3)
   if(i!==5){
     const g=group(b.object),u=c-8.926
     g.box(u,.988,0,.021,1.932,.946,0x9faeac,glass)
     for(const k of [-1,1]){
       g.box(u,.992,.464*k,.052,1.94,.028,metal)
       g.box(u,.987+.941*k,0,.053,.042,.946,metal)
       g.box(u+k*.021,1.217,0,.007,.019,.89,0xa6b0ad)
       g.bar([u+k*.074,.81,-.38],[u+k*.074,1.22,-.38],.023,metal)
     }
     gangways.push([g.finish(),u])
   }
   for(const side of [-1,1]){
     const x=c+side*6.12
     box(x,-.588,0,2.77,.44,2.41,0x373d40)
     for(const t of [-1,1])bar([x+t*1.02,-.691,-1.13],[x+t*1.02,-.691,1.13],.812,black)
     const s=side,z=s*1.35
     box(c,2.196,s*1.364,17.996,.127,.093,0xe5e8e8,shell,0,s*.22)
     box(c,2.294,s*1.292,17.996,.102,.203,0xd5d9d9,shell,0,s*.43)
     box(c,.074,s*1.4,17.991,.032,.014,0x5b6163)
     sign(c+(end===1?-8.08:8.08),1.906,s*1.405,.465,.106,s>0?0:Math.PI,numbers[i],'#c4c8c9','#20232a')
     sideBoard=sign(c,1.915,s*1.406,.913,.169,s>0?0:Math.PI,'側面行先表示')
     for(const mid of [-8.2,-4.5,0,4.5,8.2]){
       const px=c+mid,small=Math.abs(mid)>5,w=small?1.6:3.2,opening=small?.663:1.414
       const panel=(x,y,width,h)=>{
         box(x,y,z,width,h,.099,0xe3e5e6,shell)
         box(x,y,s*1.294,width,h,.017,wall)
       }
       panel(px,.478,w,.956);panel(px,1.94,w,.481)
       for(const t of [-1,1])panel(px+t*(opening+w)/4,1.328,(w-opening)/2,.748)
       if(small){
         box(px,1.328,z,opening,.748,.008,0xffffff,glazing)
         for(const t of [-1,1]){
           box(px+t*.331,1.328,z,.028,.772,.113,black)
           box(px,1.328+t*.376,z,.671,.032,.113,black)
         }
       }else finish.window(px,s)
       if(!small){
         if(i===3)kit.cross(px,s)
         else kit.bench(px,s)
         finish.contact(px,s,2.35)
         kit.rack(px,s,2.39,false,i!==3)
       }else if(Math.sign(mid)!==end){
         if(end&&side===end){
           kit.utility(px,s);finish.contact(px,s,1.39)
         }else if(mid>0||i===3){
           kit.bench(px,s,3,mid>0);finish.contact(px,s,1.41)
           kit.rack(px,s,1.4,mid>0)
         }else{
           box(px,.013,s*.937,1.596,.009,.692,blue)
           bar([px-.73,.942,s*1.207],[px+.73,.942,s*1.207],.036,metal)
           kit.rack(px,s,1.406,false,false)
         }
       }
     }
     for(const dx of doorX){
       const px=c+dx
       const outer=Math.abs(dx)>4
       const tint=outer?(Math.sign(dx)===end?green:blue):i===3?0x66676a:green
       finish.header(px,s,tint)
       if(Math.sign(dx)!==end||!outer)kit.rack(px,s,1.77,tint===blue&&dx>0,false,4)
       box(px,2.188,s*1.414,1.303,.109,.025,tint,'',0,s*.25)
       box(px,2.284,s*1.391,1.303,.104,.026,tint,'',0,s*.45)
       for(const k of [-1,1]){
         hardware.jamb(px,s,k)
         box(px+k*.649,.967,s*1.402,.024,1.882,.028,0x404346)
         box(px+k*.673,1.025,s*1.407,.019,1.737,.011,0xaeb3b5)
       }
       if(outer&&tint===blue)sign(px+.855*Math.sign(dx),1.62,s*1.411,.188,.196,s>0?0:Math.PI,dx>0?'優先席':'♿','#134093')
       for(const t of [-1,1]){
         finish.leaf(leaves[(s>0?2:0)+(t>0?1:0)],px+t*.325,s,t,tint)
       }
       stopBoard=sign(px-.261*s,2.037,s*1.161,.475,.264,s>0?Math.PI:0,'車内駅名')
       mapBoard=sign(px+.261*s,2.037,s*1.161,.475,.264,s>0?Math.PI:0,'車内路線図')
     }
     if(end)box(c+end*9.088,1.072,z,.19,2.169,.099,silver)
     if(i!==5){
       const px=c-9.35
       box(px,1.09,s*.898,.702,2.18,.812,0x999fa3)
       box(px,1.09,s*.491,.687,2.18,.037,0x404348)
       box(px,2.08,s*.245,.701,.2,.49,silver)
       box(px,-.065,s*.246,.701,.13,.5,0x666a6c)
       for(const t of [-1,1]){
         box(px+t*.371,1.091,s*.92,.038,2.18,.858,wall)
         box(px+t*.391,1.01,s*.487,.04,2.02,.058,metal)
         box(px+t*.347,.012,s*.233,.087,.023,.459,metal)
       }
       for(let k=-3;k<=3;k++)box(px+k*.081,1.015,s*.466,.027,2.01,.028,0x282b2c)
     }
   }
 }
 const lcd=cabinLCD(stopBoard,false),route=cabinLCD(mapBoard,true),led=destination(sideBoard,false)
 const lights=cabs(group,b,hardware,glazing)
 const root=b.finish()
 root.userData.seats=kit.count
 leaves.forEach(l=>l.finish())
 return {root,update(side,open,passenger,t,s){
   lcd(t,s);route(t,s)
   lights(side,t,s);led(t,s)
   // 操作上は近付くと貫通扉を開ける。手前で減速する人にも開口を確保。
   for(const [door,x] of gangways){
     const u=passenger==null?0:Math.max(0,Math.min(1,(1.72-Math.abs(x-passenger))/1.18))
     door.position.z=.952*u*u*(3-2*u)
   }
   leaves.forEach((g,i)=>g.object.position.x=(i%2?1:-1)*(side===(i<2?1:-1)?open:0)*.65)
 }}
}
