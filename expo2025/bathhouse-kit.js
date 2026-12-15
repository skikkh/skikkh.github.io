// 休憩所併設トイレ。平面図上の折れ線を実測位置に移す。
import {workbench} from './facility-kit.js'
import {ceramicFixtures} from './wall-ware.js'
export function roomTool(scene,light,ground,name,center,radius,[x,z,a,b]){
  const k=Math.hypot(a,b),sq=k*k
  const to=([u,v])=>[x+a*u-b*v,z+b*u+a*v]
  const from=(X,Z)=>[((X-x)*a+(Z-z)*b)/sq,((Z-z)*a-(X-x)*b)/sq]
  const kit=workbench(scene,light,name,...to(center),radius,ground)
  const {pipe,slab,strip}=kit
  const pt=([u,v],h)=>{const [x,z]=to([u,v]);return [x,h,z]}
  const mix=(p,q,u)=>p.map((r,i)=>r+(q[i]-r)*u)
  const shift=([u,v],[x,z],d,s=0)=>{
    const r=Math.hypot(x-u,z-v)*k
    return [u+((x-u)*s-(z-v)*d)/r,v+((z-v)*s+(x-u)*d)/r]
  }
  const wall=(list,col,high=2.52,w=.105,low=null,stop=true,mat='普通')=>{
    for(let i=1;i<list.length;i++)strip(to(list[i-1]),to(list[i]),low,high,w,col,mat,stop)
  }
  const plank=(A,B,col,w,high,low,stop=false,mat)=>wall([A,B],col,high,w,low,stop,mat)
  const doors=(list,color,frame,high=2.52,mat='普通',width=.82)=>{
    for(let i=1;i<list.length;i++){
      const A=list[i-1],B=list[i],L=Math.hypot(A[0]-B[0],A[1]-B[1])*k
      const gap=Math.max(.037,(L-width)*.5)
      const p=mix(A,B,gap/L),q=mix(B,A,gap/L)
      plank(A,p,frame,.116,high,null,true,mat)
      plank(q,B,frame,.116,high,null,true,mat)
      plank(p,q,frame,.116,high,2.123,false,mat)
      plank(p,q,0x483d38,.025,2.122,.024,true)
      plank(mix(p,q,.008),mix(q,p,.008),color,.048,2.11,.04,false,mat)
      const u=mix(q,p,.129)
      for(const sign of [-1,1]){
        const v=shift(u,p,sign*.061)
        pipe(pt(v,.822),pt(v,1.061),.012,0x736d66,'鋼板')
        for(const y of [.835,1.048])pipe(pt(u,y),pt(v,y),.01,0x87847c,'鋼板')
      }
    }
  }
  const {urinals,pottery}=ceramicFixtures(kit,p=>to(p),(x,y,z)=>[x,y,z])
  function basins(list,col=0xece6de){
    for(let j=1;j<list.length;j++){
      const p=list[j-1],q=list[j],center=mix(p,q,.5)
      const [X,Z]=to(center)
      const Y=y=>[X,y,Z]
      const loop=(r,y)=>Array.from({length:24},(_,n)=>[X+r*Math.cos(n*Math.PI/12),y,Z+r*Math.sin(n*Math.PI/12)])
      pottery([loop(.09,.695),loop(.186,.76),loop(.199,.829),loop(.191,.852),loop(.172,.845),loop(.115,.75),loop(.016,.735)],col)
      pipe(Y(.017),Y(.71),.027,0xa49f99,'鋼板')
      pipe(Y(.728),Y(.741),.018,0x767575,'鋼板')
      const rear=shift(center,q,.212)
      pipe(pt(rear,.71),pt(rear,.968),.016,0x898785,'鋼板')
      pipe(pt(rear,.968),pt(shift(center,q,.073),.968),.016,0x898785,'鋼板')
      plank(p,q,col,.513,.742,.69,true)
    }
  }
  return {...kit,k,to,from,pt,mix,shift,wall,plank,doors,urinals,basins,deck:(loop,y,Y,col,mat)=>slab(loop.map(to),y,Y,col,mat)}
}
