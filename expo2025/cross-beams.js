import {pairAxes} from './paired-lights.js'
// 正面と公式の光軸の再照合。舞台 (u,高さ,v) m、時刻は演目秒。水幕の受光面は変更しない。
import * as T from './lib/three.module.min.js'

let sourceData
function decode(raw){
  const [version,axes,[lights,[windows,planes]]]=JSON.parse(new TextDecoder().decode(raw))
  if(version!==1||windows.length!==2||lights.length!==3||!axes.length)throw Error('交差光の形式')
  function times(rows){
    if(rows.length<2||rows.some(([t],i)=>!Number.isInteger(t)||t<0||t>1388000||i&&t<=rows[i-1][0]))throw Error('交差光の時刻')
  }
  const valid=(a,n)=>a.length===n&&a.every(Number.isFinite)
  for(const [id,origin,rows] of axes){
    times(rows)
    if(!Number.isInteger(id)||id<0||id>24||!valid(origin,3)||rows.some((a,i)=>
      !valid(a,17)||a[2]<=origin[1]*100||a[4]<1||a[4]>3000||
      a.slice(5,8).some(v=>v<0||v>1000)||a.slice(8).some(v=>v<0||v>255)||i&&a[0]-rows[i-1][0]>265))throw Error('交差光の断面')
  }
  for(const zone of lights){
    times(zone)
    if(zone.some(([t,q],i)=>i&&t!==zone[i-1][0]+1||q.length!==24||q.some(c=>!valid(c,3)||c.some(v=>v<0||v>255))))throw Error('交差光の点灯')
  }
  times(planes)
  if(windows.some(a=>!valid(a,3))||planes.some(a=>a.length!==3||a.slice(1).some(p=>!valid(p,4)||p[2]<=0||p[3]<0||p[3]>1000)))throw Error('低い白の層')
  return {axes,lights,windows,planes}
}
function before(rows,ms){
  let a=0,b=rows.length-1
  while(a+1<b){
    const k=(a+b)>>1
    if(rows[k][0]<=ms)a=k
    else b=k
  }
  return a
}
// 上空と正面の切替を照合した区間の局所残差。水面、噴水、門や別の点灯の時計はそのまま。
export function beamClock(t){
  if(t>571&&t<572.68)return t-.208*Math.min(1,(t-571)/.44,(572.68-t)/.62)
  if(t>678.75&&t<681.48)return t-.19*Math.min(1,(t-678.75)/.44,(681.48-t)/.40)
  return t
}
export function crossInterval(t){
  return !!sourceData&&(t>523.4&&t<532.6||t>541.8&&t<546.2||t>1111.6&&t<1116.6)
}
// 既存の灯具の点にだけ反映。分離できない状態と意図した消灯を跨いで点け続けない。
export function crossPoints(t,diff,transfer){
  const step=t*5
  for(const sequence of sourceData.lights){
    const s=step-sequence[0][0],i=Math.floor(s),f=s-i
    if(i< -1||i>=sequence.length)continue
    const a=sequence[i]?.[1],b=sequence[i+1]?.[1]
    for(let j=0;j<24;j++){
      const x=a?.[j],y=b?.[j]
      const l=3*j,k=4*j
      for(let c=0;c<3;c++){
        const src=transfer[k+c],v=src+255*diff[l+c]
        const p=x?.[c]||v,q=y?.[c]||v
        diff[l+c]=(Math.max(v,p+(q-p)*f)-src)/255
      }
    }
    return true
  }
  return false
}

// 低い白。発光点から側幕上の左右端までを閉じた扇で結ぶ。
// 横向きの層の内部を通る視線を6平面で切り、背面から見ても1回だけ積分する。
function blade(group,mobile,windows,planes){
  // 599.587秒の断面を基準に、同じ斜め画角の白の半値幅比で右の層を薄くする。単位はm。
  const halfHeight={599000:0.3945,599090:0.1487,599200:0.1568,599209:0.1575,599335:0.1750,599400:0.2061,599463:0.2363}
  const v=[]
  for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]]){
    for(const i of [a,c,b,a,d,c])v.push((i&1)?1:-1,(i&2)?1:-1,i>>2)
  }
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  function attr(name,size){
    const a=new T.InstancedBufferAttribute(new Float32Array(2*size),size)
    geo.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
    return a
  }
  const start=attr('source',3),tip=attr('tip',3),span=attr('span',2),tint=attr('tint',3)
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,
    defines:{N:mobile?5:8},
    vertexShader:`
      attribute vec3 source,tip,tint;
      attribute vec2 span;
      varying vec3 point,eye,delta,energy;
      varying vec2 extent;
      void main(){
        delta=tip-source;
        extent=span;energy=tint;
        eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-source;
        float u=position.z;
        point=u*delta+vec3(position.xy*mix(vec2(.071,.055),extent,u),0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(source+point,1.);
      }`,
    fragmentShader:`
      varying vec3 point,eye,delta,energy;
      varying vec2 extent;
      void main(){
        vec3 ray=normalize(eye-point);
        float z=point.z/delta.z,dz=ray.z/delta.z;
        vec2 xy=point.xy-z*delta.xy,dxy=ray.xy-dz*delta.xy;
        vec2 change=extent-vec2(.071,.055);
        vec2 halfSize=vec2(.071,.055)+z*change;
        vec4 margin=vec4(halfSize+xy,halfSize-xy);
        vec4 slope=vec4(dxy+dz*change,dz*change-dxy);
        vec4 span=mix(vec4(160.),max(vec4(0.),margin)/max(-slope,vec4(.000001)),lessThan(slope,vec4(-.000001)));
        float lengthM=min(min(span.x,span.y),min(span.z,span.w));
        lengthM=min(lengthM,min(distance(eye,point),(dz>0.?1.-z:z)/max(.000001,abs(dz))));
        float dt=max(0.,lengthM)/float(N),sum=0.;
        for(int i=0;i<N;i++){
          float s=(float(i)+.5)*dt;
          float k=z+s*dz;
          vec2 rel=(xy+s*dxy)/(vec2(.071,.055)+k*change);
          float f=smoothstep(.0,.065,k)*(1.-smoothstep(.77,.994,k));
          sum+=f*exp(-4.45*rel.y*rel.y)*(1.-smoothstep(.82,1.,abs(rel.x)));
        }
        // ray は光のある点から目へ向かう。発光点から幕への向きと比較する。
        float facing=dot(normalize(delta),ray);
        float light=(1.-exp(-.65*sum*dt))*(.27+.50*smoothstep(-.2,.68,facing));
        gl_FragColor=vec4(energy*light,1.);
      }`
  }))
  mesh.name='低い白の層の光路'
  mesh.frustumCulled=false;mesh.renderOrder=5;mesh.visible=false;group.add(mesh)
  return ms=>{
    mesh.visible=false
    if(ms<=planes[0][0]-200||ms>=planes[planes.length-1][0])return
    const k=before(planes,ms),a=planes[k],b=planes[k+1]
    const f=Math.max(0,(ms-a[0])/(b[0]-a[0]))
    let n=0
    for(let i=0;i<2;i++){
      const l=a[i+1],r=b[i+1],v=j=>l[j]+f*(r[j]-l[j])
      const light=.00062*v(3)*Math.min(1,1+(ms-a[0])/200)
      if(light<=0)continue
      start.setXYZ(n,...windows[i]);tip.setXYZ(n,.01*v(0),.01*v(1),-4)
      const ha=halfHeight[a[0]]??.49,hb=halfHeight[b[0]]??.49
      span.setXY(n,.01*v(2),i===1?ha+f*(hb-ha):.49)
      tint.setXYZ(n,.85*light,.925*light,light)
      n++
    }
    if(!n)return
    geo.instanceCount=n;mesh.visible=true
    start.needsUpdate=tip.needsUpdate=span.needsUpdate=tint.needsUpdate=true
  }
}

export function crossBeams(group,pixelHeight,raw,mobile,volume){
  const {axes,windows,planes}=sourceData??=decode(raw)
  const {mesh,geo,source,tip,tint,section,shape,extension,middle}=volume(group,pixelHeight,mobile,25,true)
  const white=blade(group,mobile,windows,planes)
  const used=new Uint8Array(25)
  return (t,attributes,count)=>{
    const ms=1000*t
    white(ms)
    mesh.visible=false
    if(!(t>523&&t<533||t>541&&t<547||t>571.5&&t<572.1||t>1106&&t<1117))return count
    used.fill(0)
    let n=0
    for(const [id,o,rows] of axes){
      const first=rows[0][0],last=rows[rows.length-1][0],edge=id===24?23:100
      // 531秒で同じ灯が既存の測定に移る。次の標本への減衰と移動を同じ一本にまとめる。
      if(last===530800&&(id===16||id===18)&&ms>last&&ms<531000){
        const a=attributes,q=rows[rows.length-1],f=(531000-ms)/200
        let joined=false
        for(let i=0;i<count;i++){
          if(Math.abs(a.origin.getX(i)-o[0])>.001||Math.abs(a.origin.getY(i)-o[1])>.001||Math.abs(a.origin.getZ(i)-o[2])>.001)continue
          a.tip.setXYZ(i,(1-f)*a.tip.getX(i)+.01*f*q[1],(1-f)*a.tip.getY(i)+.01*f*q[2],(1-f)*a.tip.getZ(i)+.01*f*q[3])
          a.width.setX(i,(1-f)*a.width.getX(i)+.001*f*q[4])
          // 既存側の輝度にはすでに補間係数が入っている。
          a.tint.setXYZ(i,a.tint.getX(i)+.001*f*q[5],a.tint.getY(i)+.001*f*q[6],a.tint.getZ(i)+.001*f*q[7])
          joined=true
          break
        }
        if(joined)continue
      }
      if(ms<=first-edge||ms>=last+edge||used[id])continue
      const k=before(rows,ms),a=rows[k],b=rows[k+1],f=Math.max(0,Math.min(1,(ms-a[0])/(b[0]-a[0])))
      const v=j=>a[j]+f*(b[j]-a[j])
      const gain=.001*Math.min(1,(ms-first+edge)/edge,(last+edge-ms)/edge)
      if(gain*Math.max(v(5),v(6),v(7))<.0001)continue
      used[id]=1
      source.setXYZ(n,...o);tip.setXYZ(n,.01*v(1),.01*v(2),.01*v(3))
      tint.setXYZ(n,gain*v(5),gain*v(6),gain*v(7))
      section.setXYZW(n,id===24?.072:.074,.001*v(4),v(16)/255,0)
      shape.setXYZW(n,v(8)/255,v(10)/255,v(12)/255,v(14)/255)
      middle.setXYZW(n,v(9)/255,v(11)/255,v(13)/255,v(15)/255)
      extension.setXY(n,1,0)
      n++
    }
    if(!n)return count
    pairAxes(t,geo.attributes,n)
    mesh.visible=true;geo.instanceCount=n
    source.needsUpdate=tip.needsUpdate=tint.needsUpdate=section.needsUpdate=shape.needsUpdate=extension.needsUpdate=middle.needsUpdate=true
    // 同じ灯具を旧短軸と重ねない。再測定していない灯は保持。
    const A=attributes.origin
    for(let i=count-1;i>=0;i--){
      const x=A.getX(i),b=x< -60?0:x>60?2:1
      if(Math.abs(A.getY(i)-.54)>.001)continue
      const id=8*b+Math.round(3.5+((b-1)*71.5-x)/1.12)
      if(id>=0&&id<24&&used[id]){
        count--
        if(i!==count)for(const a of Object.values(attributes))if(a.isInstancedBufferAttribute)a.copyAt(i,a,count)
      }
    }
    return count
  }
}
