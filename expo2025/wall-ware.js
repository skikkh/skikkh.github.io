// 壁掛け小便器の輪郭はトイレ3と共通。各棟の図で位置と向きだけを指定する。
export function ceramicFixtures(kit,xy,point){
  const {pipe}=kit,shadow=0x282726
  function pottery(rings,col=0xededec){
    const points=rings.flat(),faces=[],count=rings[0].length
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<count;k++){
      const a=j*count+k,b=j*count+(k+1)%count
      faces.push(a,a+count,b,b,a+count,b+count)
    }
    kit.surface(points,faces,col)
  }
  // 壁掛け小便器。図の列ごとに壁芯の向きと間隔を取る。
  function urinals(a,b,count,offset=.058){
    const [x,z]=xy(a),[X,Z]=xy(b),L=Math.hypot(X-x,Z-z)
    const u=(X-x)/L,v=(Z-z)/L
    const at=(d,y,r)=>point(x+d*u-(r+offset)*v,y,z+d*v+(r+offset)*u)
    for(let j=0;j<count;j++){
      const center=L*(j+.5)/count
      const rings=[]
      for(const [y,w,h,r0]of [[.10,.083,.186,.003],[.181,.143,.374,.001],[.324,.189,.42,0],[.351,.181,.405,.029],[.325,.16,.38,.045],[.21,.091,.277,.096],[.201,.021,.22,.178]]){
        const loop=[]
        for(let i=0;i<16;i++){
          const t=i*Math.PI/8
          loop.push(at(center+Math.cos(t)*w,y,(h+r0)*.5+(h-r0)*.5*Math.sin(t)))
        }
        rings.push(loop)
      }
      pottery(rings)
      const back=[]
      for(const [y,w,r]of [[.248,.113,.174],[.37,.186,.208],[.63,.19,.148],[.964,.19,.166],[1.018,.181,.16],[1.02,.003,.01]]){
        const loop=[]
        for(let i=0;i<18;i++){
          const d=i*Math.PI/9,f=Math.sin(d),l=Math.cos(d)
          loop.push(at(center+w*Math.sign(l)*Math.pow(Math.abs(l),.26),y,r*(.5+.5*Math.sign(f)*Math.pow(Math.abs(f),.39))-(f>0?.047*Math.pow(f,3):0)))
        }
        back.push(loop)
      }
      pottery(back)
      pipe(at(center,.945,.117),at(center,.945,.126),.016,shadow)
      const p=at(center-.173,0,.205),q=at(center+.173,0,.205)
      kit.collide([p[0],p[2]],[q[0],q[2]],.41)
    }
  }
  return {pottery,urinals}
}
