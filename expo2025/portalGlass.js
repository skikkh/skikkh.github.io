import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'
import {vert,varying} from './light.js'

// null² の構造グリッドに沿う。入口・鏡面の隅は建物形状、柵は点群と入口の記録に基づく概形。
const V=(...x)=>new T.Vector3(...x)
// 設置された待機列の帯の軸と足元の歩行判定を共用。展示物の形状・位置はそのまま。
const queueLines=new WeakMap()
export function queueBlocked(scene,x,z){
  if(x< -42||x>11||z<120||z>177)return false
  const lines=queueLines.get(scene)
  if(!lines)return false
  for(const [u,v,a,b,inv] of lines){
    const dx=x-u,dz=z-v
    const t=Math.max(0,Math.min(1,(dx*a+dz*b)*inv))
    // 台座半径158.5mmと歩行時の余白。最大1歩210mmで細い帯をすり抜けない幅を取る。
    if((dx-a*t)**2+(dz-b*t)**2<.23*.23)return true
  }
  return false
}
export function gallery(scene,light,uniforms,common,ground){
  const frame=new T.Group()
  frame.name='null²　入口のガラスと待機列'
  frame.rotation.y=Math.atan2(-.93,-.367)
  frame.position.set(-16.434,0,150.559)
  frame.updateMatrixWorld()
  scene.add(frame)
  const where=(...q)=>V(...q).applyMatrix4(frame.matrixWorld).toArray()
  const height=(u,v)=>{const [x,,z]=where(u,0,v);return ground(x,z)}
  const steel=light.material(10,null,[1,1,1])
  const post=batch(frame,steel,new T.CylinderGeometry(.5,.5,1,14))
  const metal=batch(frame,steel)
  const rubber=batch(frame,light.material(6,null,[1,1,1]))
  const glow=batch(frame,incandescent(light,[1.01,.91,.758],4.66,.493))
  const frost=batch(frame,incandescent(light,[.776,.695,.559],.412,.227))
  const reflect=new T.ShaderMaterial({
    uniforms,vertexShader:vert,side:T.DoubleSide,transparent:true,depthWrite:false,
    fragmentShader:varying+common+`
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      vec3 r=reflectCity(P,n,.25);
      float fres=pow(1.-abs(dot(normalize(P-cameraPosition),n)),4.);
      vec3 c=r*vec3(.68,.772,.776)+mix(vec3(.074,.084,.1),vec3(.193,.156,.098),night);
      gl_FragColor=vec4(haze(c,P),min(.92,.39+.591*fres));
    }`
  })
  const glass=batch(frame,reflect,new T.PlaneGeometry(1,1))
  const grey=0x879194,silver=0xc5c4ba,black=0x1c2024
  // 竣工図の出入り口。室内側は資料で確認できた開口までの短い通路だけを作る。
  function doorway(u,v,side){
    const a=side?Math.PI/2:0
    const X=(x,z)=>u+(side?z:x),Z=(x,z)=>v+(side?-x:z)
    const local=(m,x,y,z,w,h,d,color)=>m(X(x,z),y,Z(x,z),w,h,d,color,a)
    const low=height(u,v),top=2.228,high=top-low
    const mid=(low+top)/2
    rubber(X(0,-.874),low-.019,Z(0,-.874),1.986,.043,1.784,0x393836,a)
    local(rubber,0,mid,-1.752,1.98,high,.077,0x211f1d)
    local(frost,0,mid,-1.706,1.805,high-.19,.028,0x777b82)
    local(metal,0,2.20,-.87,1.988,.061,1.786,grey)
    for(const sign of [-1,1]){
      const x=sign*.477
      local(glass,x,mid,-.086,.943,high-.075,1,0xffffff)
      local(metal,sign*.978,mid,-.816,.038,high,1.827,grey)
      local(rubber,sign*.958,mid,-.097,.029,high,.046,black)
      for(const dx of [-.467,.467])local(metal,x+dx,mid,-.082,.018,high-.04,.038,grey)
      for(const y of [low+.049,top-.041])local(metal,x,y,-.079,.949,.055,.041,silver)
      local(post,sign*.111,low+1.025,.003,.023,.597,.023,silver)
      for(const y of [low+.784,low+1.267]){
        post.bar(V(X(sign*.111,-.067),y,Z(sign*.111,-.067)),V(X(sign*.111,.004),y,Z(sign*.111,.004)),.021,grey)
      }
      local(glow,sign*.876,top-.075,-.945,.019,.024,1.482,0xfff5e8)
      light.rig.line(where(X(x,-1.503),top-.08,Z(x,-1.503)),where(X(x,-.161),top-.08,Z(x,-.161)),[1.525,1.34,1.21],3.74,.495,.51)
    }
    local(metal,0,2.235,.002,2.016,.061,.084,grey)
  }
  doorway(-4.069,-.035,false)
  doorway(.981,-13.03,true)
  // 鏡面の下端の見切りと巾木。発光管は地面から一定の高さで傾きを追う。
  function edge(u0,v0,u1,v1){
    const count=Math.ceil(Math.hypot(u1-u0,v1-v0)/.76)
    const at=t=>{
      const u=u0+(u1-u0)*t,v=v0+(v1-v0)*t
      return V(u,height(u,v)+.126,v)
    }
    for(let j=0;j<count;j++){
      const a=at(j/count),b=at((j+1)/count)
      metal.bar(a,b,.039,grey)
      glow.bar(a.clone().add(V(0,-.035,0)),b.clone().add(V(0,-.035,0)),.027,0xd6ebff)
    }
    light.rig.line(where(...at(0).toArray()),where(...at(1).toArray()),[.99,1.328,1.66],3.225,.514,.22)
  }
  for(const line of [
    [-12.85,.007,-5.093,.007],[-3.075,.004,-3.075,2.004],[-3.075,2.004,-1.05,2.004],[-1.05,2.004,-1.05,.006],
    [-1.05,.006,1.027,.006],[1.027,.006,1.027,-11.982],
    [-5.05,6.019,-2.986,6.019],[-2.986,6.019,-2.986,12.05],[-2.986,12.05,-.97,12.05],
    [-.97,12.05,-.97,14.107],[-.97,14.107,-2.986,14.107],[-2.986,14.107,-2.986,16.224],
    [-2.986,16.224,-9.06,16.224],[5.008,-.115,4.995,-4.044],[9.185,-.082,9.176,-4.08]
  ])edge(...line)
  // 224-1。鏡面から約0.4m奥にある暗い下地と下端の折り返し。既存の発光管はそのまま。
  rubber(-8.046,.228,15.765,9.91,.354,.074,black)
  metal(-8.046,.394,15.96,10.014,.022,.452,0x373b43)
  const boundary=[]
  queueLines.set(scene,boundary)
  const installed=new Set()
  const stand=(u,v)=>{
    const id=[u.toFixed(2),v.toFixed(2)].join(',')
    if(installed.has(id))return
    installed.add(id)
    const y=height(u,v)
    post(u,y+.026,v,.317,.052,.317,grey)
    post(u,y+.065,v,.142,.026,.142,silver)
    post(u,y+.457,v,.049,.778,.049,silver)
    post(u,y+.877,v,.086,.137,.086,black)
    post(u,y+.958,v,.085,.021,.085,grey)
  }
  function row(line){
    let [x,z]=line[0]
    stand(x,z)
    for(const [u,v] of line.slice(1)){
      const [x0,,z0]=where(x,0,z),[x1,,z1]=where(u,0,v)
      const dx=x1-x0,dz=z1-z0
      if(dx||dz)boundary.push([x0,z0,dx,dz,1/(dx*dx+dz*dz)])
      const n=Math.ceil(Math.hypot(u-x,v-z)/2.62)
      for(let i=0;i<n;i++){
        const a=V(x,.881,z).lerp(V(u,.881,v),i/n)
        const b=V(x,.881,z).lerp(V(u,.881,v),(i+1)/n)
        stand(b.x,b.z)
        a.y+=height(a.x,a.z);b.y+=height(b.x,b.z)
        const mid=a.clone().lerp(b,.5).add(V(0,-.027,0))
        for(const [p,q] of [[a,mid],[mid,b]]){
          const d=q.clone().sub(p)
          rubber((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,Math.hypot(d.x,d.z)+.004,.064,.007,black,-Math.atan2(d.z,d.x),0,Math.asin(d.y/d.length()))
        }
      }
      x=u;z=v
    }
  }
  for(const path of [
    [[1.57,4.63],[6.69,4.65],[10.56,4.58]], [[8.77,6.54],[5.89,6.32],[1.43,6.24],[1.62,8.89]],
    [[2.93,7.86],[5.53,7.95],[8.3,8.39]], [[-.74,17.7],[2.89,9.36],[5.38,9.41],[6.69,9.73],[5.35,12.98]],
    [[-6.85,.563],[-5.41,.575]], [[-3.51,.58],[-3.51,2.499],[-1.48,2.63]], [[5.08,2.53],[5.77,4.029]],
    [[1.479,3.812],[1.479,-10.985]], [[2.743,3.812],[2.743,-10.985]],
    [[1.228,11.32],[4.857,11.32]], [[1.18,13.46],[4.343,13.46]], [[1.12,15.36],[3.06,15.36]]
  ])row(path)
  for(const layer of [post,metal,rubber,glow,frost,glass])layer.add()
  return {frame,reflect}
}
