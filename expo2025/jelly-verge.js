// クラゲ館西。公式 Inochi-25・26、06OC95981D、施工者フジタの芝の記録。
// 芝、穂のある株と葉群の撮影時の広がりを描画近似。樹種、開花月、茎の実数は未同定。
// 7バイト単位で X,Z はcm、既存の詳細斜面のYは5mm、高さはcm、最後は区画番号。
const roots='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'
export function jellyVerge(T,light){
 const src=atob(roots),u=i=>src.charCodeAt(i)
 const xyz=[],rgb=[],ix=[]
 let seed=1
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function point(x,y,z,c,b){
   xyz.push(x+15,y,z-101.5)
   rgb.push(Math.min(255,c[0]*b),Math.min(255,c[1]*b),Math.min(255,c[2]*b))
 }
 function edge(x,y,z,c,b,w,dx,dz){
   point(x+w*dz,y,z-w*dx,c,b)
   point(x-w*dz,y,z+w*dx,c,b)
 }
 function blade(x,y,z,a,h,l,w,bend,c,b,arc){
   const dx=Math.cos(a),dz=Math.sin(a),i=xyz.length/3
   edge(x,y,z,c,b*.46,w*(arc?.73:.16),dx,dz)
   edge(x+dx*l*.32,y+h*.58+bend,z+dz*l*.32,c,b*.9,w,dx,dz)
   ix.push(i,i+1,i+2,i+2,i+1,i+3)
   if(arc){
    edge(x+dx*l*.69,y+h*.94+bend*.82,z+dz*l*.69,c,b,w*.47,dx,dz)
    ix.push(i+2,i+3,i+4,i+4,i+3,i+5)
   }
   point(x+l*dx,y+h,z+l*dz,c,b*1.12)
   const j=xyz.length/3-1
   ix.push(j-2,j-1,j)
 }
 // 穂の周囲の長い葉は立ち上がりから先端の垂れまでを曲線に沿わせる。
 function arch(x,y,z,a,h,l,w,d,c,b){
   const dx=Math.cos(a),dz=Math.sin(a),i=xyz.length/3,bias=Math.sin(a*21)*l*.083
   for(let j=0;j<4;j++){
    const t=j*.25,r=l*t*(.32+.68*t),q=bias*4*t*(1-t)
    edge(x+dx*r+dz*q,y+h*t*(1.37-.37*t)+d*4*t*(1-t),z+dz*r-dx*q,c,b*(.57+.62*t),w*(1.0-t*t),dx,dz)
    const k=i+2*j
    if(j)ix.push(k-2,k-1,k,k,k-1,k+1)
   }
   point(x+l*dx,y+h,z+l*dz,c,b*1.14)
   ix.push(i+6,i+7,i+8)
 }
 // 茎から出た葉の肩にねじれを付け、葉先が一方向を向かないようにする。
 function petiole(x,y,z,a,h,l,w,c,b){
   const dx=Math.cos(a),dz=Math.sin(a),i=xyz.length/3
   const slope=w*(rand()-.5)*1.3,roll=l*(.06+.19*rand())
   point(x,y,z,c,b*.59)
   for(let j=0;j<2;j++){
     const t=j?.737:.31,side=j?.63:1,ty=y+h*t+roll*(j?.67:.93)
     const X=x+dx*t*l,Z=z+dz*t*l
     point(X+dz*w*side,ty+slope*side,Z-dx*w*side,c,b*(j?1.01:.87))
     point(X-dz*w*side,ty-slope*side,Z+dx*w*side,c,b*(j?1.08:.93))
   }
   point(x+dx*l,y+h,z+dz*l,c,b*1.08)
   ix.push(i,i+2,i+1,i+1,i+2,i+3,i+3,i+2,i+4,i+3,i+4,i+5)
 }
 // 芝の葉幅を抑え、根元に密着した細葉をわずかに曲げる。
 function sprig(x,y,z,a,h,l,w,c,b){
   const i=xyz.length/3,dx=Math.cos(a),dz=Math.sin(a),s=w*(rand()-.5)
   point(x,y,z,c,b*.49)
   point(x+dx*l*.43+w*dz,y+h*.69+s,z+dz*l*.43-w*dx,c,b*.91)
   point(x+dx*l*.37-w*dz,y+h*.65-s,z+dz*l*.37+w*dx,c,b*.78)
   point(x+dx*l,y+h,z+dz*l,c,b*1.07)
   ix.push(i,i+2,i+1,i+1,i+2,i+3)
 }
 function shoot(x,y,z,h,a,r,w,c,b){
   const dx=Math.cos(a)*r,dz=Math.sin(a)*r,i=xyz.length/3
   for(let j=0;j<3;j++){
    const q=j*2.094+1.7,s=Math.sin(q)*w,t=Math.cos(q)*w
    point(x+s,y,z+t,c,b*.56)
    point(x+dx+s*.27,y+h,z+dz+t*.27,c,b)
    const k=i+j*2,l=i+(j+1)%3*2
    ix.push(k,l,k+1,k+1,l,l+1)
   }
   return [dx,dz]
 }
 const leaf=[64,102,35],lightLeaf=[103,138,60],grass=[108,139,38],dry=[196,164,105],stalk=[157,163,75]
 function place(offset){
   seed=52975+107821*offset
   const x=(u(offset)+256*u(offset+1)-2150)/100,z=(u(offset+2)+256*u(offset+3)+9000)/100
   const y=u(offset+4)/200-.029,h=u(offset+5)/100+.029,k=u(offset+6),a=rand()*6.283
   if(k<=4||k===11||k===16){
    const long=k===3||k===4||k===16,cap=k===16?.25:k===3?.55:k===4?.43:k===11?.097:.082
    for(let j=0;j<(long?12:8);j++){
      const t=rand(),r=rand(),p=a+2.4*j+.72*(t-.5)
      const l=cap*(long?.13+t*.85:.54+t*.45),height=h*(1-(long?.85:.53)*t)*(.79+.21*r)
      const c=rand()<(k===4?.75:long?.22:k===11?.28:.023)?dry:rand()<.24?lightLeaf:grass
      if(long)arch(x,y,z,p,height,l,.004+.007*rand(),h*t*.296,c,(k===4?1.04:.84)+rand()*.32)
      else sprig(x,y,z,p,height*.96,l,.0029+.0039*rand(),c,.77+rand()*.33)
    }
    if(k===3&&rand()<.32){
      const len=.13+.307*rand(),t=h*.97
      const [dx,dz]=shoot(x,y,z,t,a,len,.0027,stalk,1)
      blade(x+dx,y+t,z+dz,a,.079,.042,.012,.022,[217,193,143],1,true)
    }
    return
   }
   const tall=k===5||k===6||k===8||k===14,small=k===10||k===13||k===15
   const r=(.13+.87*rand())*(k===14?.092:tall?.153:.034)
   const [dx,dz]=shoot(x,y,z,h,a,r,tall?.005:.0036,grass,.9)
   if(k===14&&u(offset-1)!==14){
     // 225-0と4で見える一房の赤い範囲。花弁や花数は特定せず、向きを違えた小面で色の広がりを表す。
     for(let j=0;j<7;j++){
       const rad=j*2.399
       blade(x+dx,y+h,z+dz,rad,.018+.014*Math.cos(rad),.049,.019,.012,j%3?[168,45,33]:[143,39,35],1,false)
     }
   }
   const n=tall?16:6
   for(let j=0;j<n;j++){
     const t=.024+.976*(j+.73+.265*rand())/n,m=.92+.16*Math.sin(Math.PI*t)-.27*t*t
     const len=(tall?(k===8?.128:k===14?.147:.169):small?.088:.092)*(.64+.36*rand())*m
     const ht=len*(-.16+rand()*.84),w=len*(.141+.126*rand())
     for(let side=0;side<(tall||small?2:1);side++){
       const q=a+j*2.395+side*3.142+(rand()-.5)*1.03
       const gain=side?.71+.36*rand():1
       petiole(x+dx*t,y+h*t,z+dz*t,q,ht*gain,len*gain,w*gain,small||rand()<.23?lightLeaf:leaf,(.68+.41*t)*(.79+.42*rand()))
     }
   }
 }
 // 遠景でも全区画を保ち、詳細地形の解放時に一緒に破棄。
 for(let i=0;i<src.length;i+=21)place(i)
 const distant=ix.length
 for(let i=7;i<src.length;i+=7)if(i%21)place(i)
 const g=new T.BufferGeometry()
 const pos=Int16Array.from(xyz,x=>Math.round(x*(32767/9)))
 g.setAttribute('position',new T.BufferAttribute(pos,3,true))
 g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
 g.setIndex(ix)
 g.computeVertexNormals()
 const normals=Int8Array.from(g.attributes.normal.array,x=>Math.round(x*127))
 g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
 const mesh=new T.Mesh(g,light.material(5,null,[1,1,1],true))
 mesh.position.set(-15,0,101.5)
 mesh.scale.setScalar(9)
 mesh.name='クラゲ館西の草'
 bindRange(mesh,g,distant)
 return mesh
}
function bindRange(mesh,g,distant){
 let near=false
 mesh.onBeforeRender=(_renderer,_scene,camera)=>{
   const p=camera.position,d=(p.x+16)**2+(p.z-104)**2+(p.y-1)**2
   near=d<(near?1600:1156)
   g.setDrawRange(0,near?g.index.count:distant)
 }
}
