import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import {words,art} from './picture-words.js'
// 画像ファイル（model/*.webp）に焼き込まれていた字を消し、同じ場所へ輪郭の字を置く。
// data.js が画像を受け取った直後に1度だけ呼ぶ。位置、大きさ、色は元の画像から測った値（picture-words.js）。
export const pictured=name=>name in words
export function inkPicture(name,t){
  const list=words[name];if(!list||!t.image?.width||typeof document==='undefined')return t
  const from=t.image,{width:W,height:H}=from,canvas=Object.assign(document.createElement('canvas'),{width:W,height:H}),raw=canvas.getContext('2d',{willReadFrequently:true}),k=W/list.size[0],ky=H/list.size[1]
  raw.drawImage(from,0,0)
  const signs=(list.art||[]).map(([name,s,x,y,color,over,skip=0])=>({color,over,loops:art[name].slice(skip).map(l=>loopPath(l,s*k,x*k,s*ky,y*ky))}))
  const im=raw.getImageData(0,0,W,H);for(let i=0;i<signs.length;i++)if(!signs[i].over&&!Array.isArray(signs[i].color)){const own=[...signs[i].loops];if(list.art[i+1]?.[0]==='wonder')own.push(...signs[++i].loops);healArt(im,W,H,own,Math.max(3,3.4*k))}eraseInk(im.data,W,H,list.wipe,k,ky);raw.putImageData(im,0,0)
  for(const q of signs)if(Array.isArray(q.color)){const v=q.loops.flatMap(l=>l.d.match(/-?[\d.]+/g).filter((_,i)=>i%2).map(Number)),g=raw.createLinearGradient(0,Math.min(...v),0,Math.max(...v));q.color.forEach((c,i)=>g.addColorStop(i,c));raw.fillStyle=g;for(const l of q.loops)raw.fill(l)}
  const ctx=pen(raw,letters);ctx.textAlign='left';ctx.textBaseline='alphabetic'
  for(const [text,x,y,size,wide,weight,color,turn,face] of list.text){
    ctx.save();ctx.scale(k,ky);ctx.translate(x,y);if(turn===3)ctx.transform(0,1,1,0,0,0);else if(turn)ctx.rotate(turn*Math.PI/2);ctx.scale(wide,1)
    ctx.font=weight+'00 '+size+'px '+(face?'"'+face+'"':'sans-serif');ctx.fillStyle=color;ctx.fillText(text,0,0);ctx.restore()
  }
  ctx.inkShapes=1;for(const q of signs)if(!Array.isArray(q.color)){ctx.fillStyle=q.color;for(const p of q.loops)ctx.fill(p)}ctx.inkShapes=0
  // 元の画像の後始末（data.js の onUpdate）は画像用なので外し、ここで手放す
  t.onUpdate=null;from.close?from.close():from.removeAttribute?.('src')
  t.image=canvas;t.needsUpdate=true
  return t
}

// 元の字を消す。行ごとの下地の明るさを基準に、字の色へ寄った画素だけを、同じ行の隣の下地でつなぐ。
// 罫線や、字と違う色の絵は残す。色の無い枠（読めない行の代わりの線）は、すぐ上と下の行の中央の色でつなぐ。
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))
export function eraseInk(p,W,H,wipe,k=1,ky=k){
  let from
  for(const [x0,y0,x1,y1,ink,base,rough,step] of wipe){
    const pad=ink?Math.max(1,1.5*k,Math.min(y1-y0,x1-x0)*.08*k):0,least=rough?.6:.12
    const a=Math.max(1,Math.floor(x0*k-pad)),b=Math.min(W-2,Math.ceil(x1*k+pad)),c=Math.max(0,Math.floor(y0*ky-pad)),d=Math.min(H-1,Math.ceil(y1*ky+pad)),n=b-a+3;if(b<a||d<c)continue
    const o=ink&&rgb(base),u=ink&&rgb(ink).map((v,i)=>v-o[i]),l=ink&&Math.max(1,u[0]*u[0]+u[1]*u[1]+u[2]*u[2]),along=new Float32Array(n),bad=new Uint8Array(n)
    // 水玉の上の字: 字の画素を、水玉の1つ隣（step=横と縦の間隔）の同じ場所から写す
    if(step){
      from??=p.slice();const sum=rgb(ink).reduce((v,q)=>v+q)/3+30,dark=(x,y)=>{const i=(y*W+x)*4;const v=from[i+3]/255;return (from[i]+from[i+1]+from[i+2])/3*v+128*(1-v)<sum},near=(x,y)=>{for(let v=-1;v<2;v++)for(let q=-1;q<2;q++)if(dark(x+q,y+v))return true;return false}
      const [sx,sy]=[step[0]*k,step[1]*ky],go=[[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1],[2,0],[-2,0]].map(([m,n])=>[Math.round(m*sx),Math.round(n*sy)])
      for(let y=Math.max(1,c);y<=Math.min(H-2,d);y++)for(let x=a;x<=b;x++)if(near(x,y)){
        const g=go.find(([m,n])=>x+m>0&&x+m<W-1&&y+n>0&&y+n<H-1&&!near(x+m,y+n));if(!g)continue
        const i=(y*W+x)*4,j=((y+g[1])*W+x+g[0])*4;for(let q=0;q<4;q++)p[i+q]=from[j+q]
      }
      continue
    }
    if(!ink){
      const mid=y=>[0,1,2,3].map(q=>{const v=[];for(let x=a;x<=b;x++)v.push(p[(y*W+x)*4+q]);return v.sort((m,n)=>m-n)[v.length>>1]}),up=mid(Math.max(0,c-1)),down=mid(Math.min(H-1,d+1))
      for(let y=c;y<=d;y++)for(let x=a,f=(y-c+1)/(d-c+2);x<=b;x++)for(let q=0;q<4;q++)p[(y*W+x)*4+q]=up[q]*(1-f)+down[q]*f
      continue
    }
    for(let y=c;y<=d;y++){
      const at=x=>(y*W+a-1+x)*4,on=(i,q)=>p[i+q]*p[i+3]/255+128*(1-p[i+3]/255)
      {
        for(let x=0;x<n;x++){const i=at(x);along[x]=((on(i,0)-o[0])*u[0]+(on(i,1)-o[1])*u[1]+(on(i,2)-o[2])*u[2])/l}
        const low=Float32Array.from(along).sort()[Math.floor(n*.2)],hit=x=>{
          const t=along[x]-low;if(t<least)return false
          const i=at(x),f=along[x],e=Math.hypot(on(i,0)-o[0]-f*u[0],on(i,1)-o[1]-f*u[1],on(i,2)-o[2]-f*u[2])
          return e<Math.max(20,.24*Math.sqrt(l))
        }
        bad.fill(0);for(let x=0;x<n;x++)if(hit(x)){bad[x]=1;if(x)bad[x-1]=1;if(x<n-1)bad[x+1]=1}
      }
      for(let x=0;x<n;){
        if(!bad[x]){x++;continue}
        let e=x;while(e<n&&bad[e])e++
        const L=x?at(x-1):-1,R=e<n?at(e):-1
        if(L>=0||R>=0)for(let v=x;v<e;v++)for(let q=0,f=(v-x+1)/(e-x+1),i=at(v);q<4;q++)p[i+q]=L<0?p[R+q]:R<0?p[L+q]:p[L+q]*(1-f)+p[R+q]*f
        x=e
      }
    }
  }
}

// 題字の縁取りの1本を道筋へ戻す。点は制御点で、隣との中点が曲線の上の点になる。
function loopPath(text,s,x,sy,y){
  const f=v=>+v.toFixed(2);let d=''
  for(const loop of text.split(';')){
    const v=loop.match(/-?\d+/g),p=[];let a=0,b=0;for(let i=0;i<v.length;i+=2){a+=+v[i];b+=+v[i+1];p.push([a/10*s+x,b/10*sy+y])}
    const at=i=>{const q=p[i%p.length],r=p[(i+1)%p.length];return f((q[0]+r[0])/2)+' '+f((q[1]+r[1])/2)}
    d+='M'+at(p.length-1);p.forEach((q,i)=>{d+='Q'+f(q[0])+' '+f(q[1])+' '+at(i)});d+='Z'
  }
  return Object.assign(new Path2D(d),{d})
}
// 縁取りの下の画素を、両側の色で埋める。元の絵のにじんだ縁が、輪郭の外へはみ出して見えないようにする。
function healArt(im,W,H,loops,wide){
  const c=Object.assign(document.createElement('canvas'),{width:W,height:H}),g=c.getContext('2d',{willReadFrequently:true});g.lineWidth=wide
  let x0=W,y0=H,x1=0,y1=0;for(const l of loops){g.fill(l);g.stroke(l);const v=l.d.match(/-?[\d.]+/g);for(let i=0;i<v.length;i+=2){x0=Math.min(x0,v[i]);x1=Math.max(x1,v[i]);y0=Math.min(y0,v[i+1]);y1=Math.max(y1,v[i+1])}}
  x0=Math.max(0,Math.floor(x0-wide));y0=Math.max(0,Math.floor(y0-wide));const w=Math.min(W,Math.ceil(x1+wide))-x0,h=Math.min(H,Math.ceil(y1+wide))-y0;if(w<3||h<3)return
  const m=g.getImageData(x0,y0,w,h).data,p=im.data,bad=new Uint8Array(w*h);let rest=[];c.width=0
  for(let i=0;i<w*h;i++)if(m[i*4+3]>8){bad[i]=1;rest.push(i)}
  while(rest.length){
    const next=[],done=[]
    for(const i of rest){
      const x=i%w,y=(i-x)/w;let n=0,r=0,q=0,b=0;const add=j=>{if(bad[j])return;const o=((y0+(j-j%w)/w)*W+x0+j%w)*4;r+=p[o];q+=p[o+1];b+=p[o+2];n++}
      if(x)add(i-1);if(x<w-1)add(i+1);if(y)add(i-w);if(y<h-1)add(i+w)
      if(n){const o=((y0+y)*W+x0+x)*4;p[o]=r/n;p[o+1]=q/n;p[o+2]=b/n;done.push(i)}else next.push(i)
    }
    if(!done.length)break;for(const i of done)bad[i]=0;rest=next
  }
}
