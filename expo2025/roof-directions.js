import {pen2d} from './ext-l-ink.js'
import {firstPrint} from './panel-print.js'
// 協会VR RU-in02・61・17・30・50。通路の両方向は矢印の先から順に記す。
// e エスカレーター、s 階段、l エレベーター、t お手洗い。数字は床の表記（m）。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'

const labels=[
  ['調和の広場','ちょうわのひろば','Harmony Plaza','P','eslt',[340,235,235,35],'tsle',[720,685,685,640]],
  ['進歩の広場','しんぽのひろば','Progress Plaza','S','tsle',[675,640,640,640],'eslt',[250,45,45,80]],
  ['光の広場','ひかりのひろば','Light Plaza','P','etsl',[340,130,85,85],'etsl',[340,305,105,105]],
  ['空の広場','そらのひろば','Sky Plaza','C','etsl',[385,95,60,60],'eslt',[340,255,255,210]],
  ['大地の広場','だいちのひろば','Ground Plaza','CS','etsl',[250,170,105,105],'etsl',[385,155,60,60]]
]
const navy='#293449',paper='#e1ebee',ink='#142938',colors={S:'#cf4a48',C:'#008cca',P:'#018389',E:'#cf3a52'}

// 各方向を一枚にまとめた原版を共有する。写真とVRの操作表示は使わない。
function print(light){
  let c
  const pages=[]
  const glyph=(str,size,x,y,max=990,weight=600)=>{
    c.font=weight+' '+size+'px "Hiragino Sans","Noto Sans JP",sans-serif'
    c.fillText(str,x,y,max)
  }
  const upright=(str,size,x,y,pitch)=>{
    for(let i=0;i<str.length;i++){
      c.save()
      c.translate(x+pitch*(i-(str.length-1)/2),y)
      c.rotate(-Math.PI/2)
      glyph(str[i],size,0,0,size,500)
      c.restore()
    }
  }
  const disc=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  const line=(path,width)=>{c.lineWidth=width;c.stroke(new Path2D(path))}
  function arrow(x,y,reverse){
    c.save();c.translate(x,y);if(reverse)c.rotate(Math.PI)
    c.fillStyle=paper
    c.fill(new Path2D('M-26 -3.8H11L-2 -17H8L26 0 8 17H-2L11 3.8H-26Z'))
    c.restore()
  }
  function symbol(id,x,deg,m){
    c.save();c.translate(x,50);c.rotate(deg)
    c.fillStyle=colors[id]||paper;disc(0,0,30)
    if(colors[id]){
      c.strokeStyle=paper;c.lineWidth=1.5;c.stroke()
      c.fillStyle=paper;glyph(id,32,0,2)
    }else{
      c.fillStyle=c.strokeStyle=ink
      if(id==='t'){
        for(const j of [-1,1]){
          const q=11*j;disc(q,-20,3.4)
          c.save();c.translate(q,-1)
          line('M-6 -4V-11Q-6 -14 -3 -14H3Q6 -14 6 -11V-4',2.4)
          c.fillRect(-4,-15,8,15)
          if(j===-1)c.fill(new Path2D('M-3 -13L-7 3H7L3 -13Z'))
          line('M-2 -2V10M2 -2V10',3);c.restore()
        }
      }else if(id==='l'){
        c.lineCap='square'
        line('M-12 -23V-14M-17 -18L-12 -13 -7 -18 M-14 -9H14V11H-14Z',2.3)
        for(const j of [-8,0,8]){disc(j,-5,1.9);c.fillRect(j-2.4,-2,4.8,6);c.fillRect(j-1.8,4,3.6,5)}
      }else if(id==='s'){
        c.lineCap='square';line('M-19 10H-12V7H-5V4H2V1H9V-2H16V-5H19',3.5)
        for(const j of [-10,5]){
          c.save();c.translate(j,j>0?-10:-4);disc(0,-10,2.6)
          line('M-5 -1L-1 -6 4 -2M-1 -6L-1 0 -4 6M-1 0L4 3 5 7',2.5)
          c.restore()
        }
      }else{
        c.save();c.translate(0,m?-6:1)
        disc(1,-12,2.8);line('M1 -7V0',5)
        line('M-16 7H-8L7 -6H16',10)
        c.strokeStyle=paper;line('M-16 7H-8L7 -6H16',5)
        c.restore()
      }
      if(m)glyph(m+'m',10,0,18.5,36,500)
    }
    c.restore()
  }
  function cell(x,y,w,h,mm,draw){
    pages.push(()=>{c.save();c.translate(x,y);c.scale(w/mm,h/100);draw(mm);c.restore()})
    return [(x+.5)/1024,1-(y+.5)/1152,(w-1)/1024,(h-1)/1152]
  }
  function way(i,s,order,metres){
    return cell(512*s+8,112*i+6,496,100,467,mm=>{
      arrow(52,50)
      for(let n=0;n<4;n++)symbol(order[n],mm-62-76*n,Math.PI/2,metres[n])
    })
  }
  const atlas=labels.map(([title,kana,en,zone,L,l,R,r],i)=>{
    const sides=[way(i,0,L,l),way(i,1,R,r)]
    if(!i)sides.push(way(5,0,'EPsl',[]))
    const wide=zone.length===2,mm=wide?682:604
    const face=cell(8,672+96*i+4,mm,88,mm,w=>{
      for(let n=0;n<zone.length;n++)symbol(zone[n],63+75*n,-Math.PI/2)
      c.save();c.translate(w-465,0)
      c.fillStyle=paper;upright(title,28,72,38,29)
      glyph(en,16,72,68,151,500)
      c.fillStyle='#acb3be';c.fillRect(163,19,1,62)
      c.fillStyle=paper;upright(kana,13.5,230,50,14)
      c.restore()
      symbol('e',w-136,-Math.PI/2);arrow(w-59,50,true)
    })
    return {sides,face,length:mm*.003}
  })
  const tex=new T.CanvasTexture(null)
  tex.anisotropy=4
  // 案内帯は平らな印刷。降り口の板面と同じ昼夜の陰影にする。
  const mat=new T.ShaderMaterial({
    uniforms:{...light.uniforms,tex:{value:tex}},
    vertexShader:vert,fragmentShader:varying+air+shade+`
      uniform sampler2D tex;
      uniform float captureFloor;
      void main(){
        if(P.y<captureFloor)discard;
        vec3 n=normalize(toolNormal);
        float dark=max(night,after);
        float direct=lightAt(P,n)*sat(dot(n,sun));
        vec3 fill=mix(vec3(.68,.71,.75)+.085*n.y,vec3(.24,.227,.22)+.027*n.y,dark);
        vec3 color=texture2D(tex,U).rgb*(fill+direct*vec3(.42,.38,.33)*(1.-dark));
        gl_FragColor=vec4(haze(color,P),1.);
      }`
  })
  mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
  firstPrint(mat,tex,()=>{
    const page=document.createElement('canvas')
    page.width=1024;page.height=1152
    c=pen2d(page)
    c.fillStyle=navy;c.fillRect(0,0,page.width,page.height)
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineCap='round'
    for(const draw of pages)draw()
    c=null
    return page
  })
  return {mat,atlas}
}

// 床の三角形を案内帯の四辺で切り、横断勾配と継ぎ目を保つ。
function clip(poly,axis,limit,sign){
  const out=[]
  if(!poly.length)return out
  let a=poly[poly.length-1],d=(a[axis]-limit)*sign
  for(const b of poly){
    const e=(b[axis]-limit)*sign
    if((d<0)!==(e<0)){
      const t=d/(d-e)
      out.push(a.map((v,i)=>v+(b[i]-v)*t))
    }
    if(e>=0)out.push(b)
    a=b;d=e
  }
  return out
}
export function deckDirections(light){
  const {atlas,mat}=print(light)
  return (b,f,u,finish)=>{
    const {face,length,sides}=atlas[b.i],pos=[],uv=[],tri=[]
    // 開始位置は案内帯の短辺の中点。前後と側方で文字の向きを変える。
    function piece(start,v,du,dv,len,[x,y,w,h]){
      for(let j=0;j<f.length;j+=9){
        const project=k=>{
          const a=f[k]-start,d=f[k+2]-v
          return [(a*du+d*dv)/len,.5+(d*du-a*dv)/.3,f[k+1]]
        }
        let poly=[project(j),project(j+3),project(j+6)]
        for(let a=0;a<2&&poly.length;a++)poly=clip(clip(poly,a,0,1),a,1,-1)
        if(poly.length<3)continue
        const n=pos.length/3
        for(const [s,t,r] of poly){
          const U=start+du*s*len-dv*(t-.5)*.3,V=v+dv*s*len+du*(t-.5)*.3
          pos.push(b.x+b.c*U-b.s*V,r+finish+.00055,b.z+b.s*U+b.c*V)
          uv.push(x+w*s,y-h*t)
        }
        for(let i=2;i<poly.length;i++){
          const [x0,y0]=poly[0],[x1,y1]=poly[i-1],[x2,y2]=poly[i]
          const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
          if(area< -1e-9)tri.push(n,n+i-1,n+i)
          else if(area>1e-9)tri.push(n,n+i,n+i-1)
        }
      }
    }
    const joint=b.i===0
    piece(u+.3,joint?-.55:-.002,0,-1,joint?1.4:1.348,sides[0])
    piece(u+.3,joint?.35:.002,0,1,joint?1.4:1.348,sides[1])
    if(joint)piece(u+.45,-.4,1,0,1.4,sides[2])
    piece(u-.15-length,joint?.2:0,1,0,length,face)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(tri);g.computeVertexNormals();g.computeBoundingSphere()
    const mark=new T.Mesh(g,mat)
    mark.name=labels[b.i][0]+'の床案内'
    return mark
  }
}
