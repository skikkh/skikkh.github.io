// 既存の会場座標での門の外形と、竣工写真で確認した目地の分割。
// u は舞台の長手方向。客席側が v<0、水面を h=0 とする。単位 m。
export const frame={width:17.10,opening:12.32,depth:3.63,soffit:15.572,top:17.9165,skew:.00544}
export function cladding(){
  const b=frame.width/2,i=frame.opening/2,H=frame.top,Y=frame.soffit,d=frame.depth/2,c=1.13
  const faces=[]
  const add=(kind,points,normal,region=0)=>faces.push({kind,points,normal,region})
  // 面取りの角。高さ方向の目地は左右とも同じ段にそろう。
  const columns=[0,H-16,H-12,H-8,H-4]
  for(const s of [-1,1]){
    const h=(k,t)=>k===5?H-(H-Y)*t:columns[k]
    for(const v of [-1,1]){
      const corner=(t,y)=>[s*(b-(b-i)*t),y,v*(d-(d-c)*t)]
      const end=(x,t)=>[x,H-(H-Y)*t,v*(d-(d-c)*t)]
      const edges=[t=>0,t=>s*4.04,t=>s*(b-(b-i)*t)]
      for(let j=0;j<2;j++){
        const r=j*.5,R=r+.5
        for(let k=0;k<5;k++){
          add('pillar',[corner(r,h(k,r)),corner(R,h(k,R)),corner(R,h(k+1,R)),corner(r,h(k+1,r))],[-s*.287,0,v],v)
        }
        for(let k=0;k<2;k++){
          add('top',[end(edges[k](r),r),end(edges[k+1](r),r),end(edges[k+1](R),R),end(edges[k](R),R)],[0,-.292,v],v)
        }
      }
    }
    // 門の内側、上梁の暗い開口、両側の縁。
    for(const v of [-1,1]){
      for(let k=0;k<5;k++){
        let y=h(k,1),z=h(k+1,1)
        add('inside',[[s*i,y,0],[s*i,y,v*c],[s*i,z,v*c],[s*i,z,0]],[-s,0,0])
      }
      for(let side of [0,1]){
        const x=side*4.04*s,X=side?i*s:4.04*s
        add('channel',[[x,Y,-.02+v*.08],[X,Y,-.02+v*.08],[X,Y,c*v],[x,Y,c*v]],[0,-1,0])
      }
    }
    // 側面は縦の三分割と、四角いパネルを斜めに横切る継ぎ目。
    // 斜線と縦目地の交点も実際に頂点を分ける。
    const split=(polygon,limit,sign)=>{
      const result=[]
      let a=polygon[polygon.length-1]
      const dist=p=>sign*(p[1]-p[2]-limit)
      for(const p of polygon){
        const A=dist(a),B=dist(p)
        if(A*B<0)result.push(p.map((q,j)=>q+(a[j]-q)*B/(B-A)))
        if(B>=0)result.push(p)
        a=p
      }
      return result
    }
    for(let j=0;j<3;j++){
      const z=d*(j*2/3-1),Z=z+d*2/3
      const quad=[[s*b,0,z],[s*b,H,z],[s*b,H,Z],[s*b,0,Z]]
      for(let k=-1;k<5;k++){
        const seam=H-d-4*k
        const cut=split(quad,seam,-1)
        if(!cut.length)continue
        const f=split(cut,seam-4,1)
        if(f.length>=3)add('mirror',f,[s,0,0],s)
      }
    }
    add('roof',[[s*b,H,-d],[s*b,H,d],[0,H,d],[0,H,-d]],[0,1,0])
  }
  add('slot',[[-i,Y+.034,-.103],[i,Y+.034,-.103],[i,Y+.034,.063],[-i,Y+.034,.063]],[0,-1,0])
  return faces
}
