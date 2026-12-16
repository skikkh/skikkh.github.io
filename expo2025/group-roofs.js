// 団体休憩所。長手をu、低い軒側をvとする。単位m。
// 現行LOD3の屋根下面と柱芯を基準にする。測量点と柱列の絶対位置差は統合.mdに記載。
import * as T from './lib/three.module.min.js'
const rows=[
  // 検品番号、区画、中心、長手軸、下面の切片と勾配、海側と通路側の柱芯
  [154,'25',-739.841,-555.381,.554176,-.832399,6.078,-.1515,
    [-4.66,-4.62,-4.66,-4.65,-4.66,-4.64,-4.67,-4.66,-4.79,-4.80],
    [4.42,4.46,4.41,4.46,4.44,4.46,4.44,4.41,4.28,4.29]]
]
export function groupRoofs(key,meshes,light){
  for(const [id,group,x,z,dx,dz,h,s,back,front] of rows){
    if(key!==group||meshes.some(m=>m.name==='休憩所の梁'+id))continue
    const bars=[]
    const pt=(u,v,drop)=>new T.Vector3(u,h+s*v-drop,v)
    function member(a,b,w,depth){
      const span=b.clone().sub(a)
      const axis=span.clone().normalize()
      const side=new T.Vector3(-axis.z,0,axis.x).normalize()
      const up=new T.Vector3().crossVectors(side,axis)
      const frame=new T.Matrix4().makeBasis(axis,up,side)
      frame.scale(new T.Vector3(span.length(),depth,w))
      bars.push(frame.setPosition(a.clone().lerp(b,.5)))
    }
    // 桁と梁の間は開放。暗部や空を板で覆わない。
    function frame(u,v,r,t,cycles){
      const at=(f,d)=>pt(u+(r-u)*f,v+(t-v)*f,d)
      member(at(0,.044),at(1,.044),.096,.098)
      member(at(0,.497),at(1,.497),.087,.09)
      for(let j=0;j<cycles*2;j++){
        const f=j/(cycles*2),g=(j+1)/(cycles*2)
        member(at(f,j%2?.07:.466),at(g,j%2?.466:.07),.034,.034)
      }
    }
    for(let i=0;i<back.length;i++){
      const u=(i-(back.length-1)/2)*10
      frame(u,back[i]+.045,u,front[i]-.045,12)
      if(!i)continue
      for(const v of [back,front]){
        frame(u-9.895,v[i-1],u-.105,v[i],12)
      }
      const a=(back[i-1]+back[i])/2,b=(front[i-1]+front[i])/2
      frame(u-5,a+.045,u-5,b-.045,12)
      for(let k=1;k<4;k++){
        const v=a+(b-a)*k/4
        for(const l of [u-10,u-5])member(pt(l+.047,v,.049),pt(l+4.953,v,.049),.064,.106)
      }
    }
    const geom=new T.BoxGeometry()
    const obj=new T.InstancedMesh(geom,light.material(9,null,[.895,.88,.846]),bars.length)
    bars.forEach((m,i)=>obj.setMatrixAt(i,m))
    obj.position.set(x,0,z)
    obj.rotation.y=Math.atan2(-dz,dx)
    obj.name='休憩所の梁'+id
    // freeMeshes は geometry と material を解放する。インスタンス属性も同時に破棄。
    geom.addEventListener('dispose',()=>obj.dispose())
    meshes.push(obj)
  }
}
