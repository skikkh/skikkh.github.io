// 会期中の印刷格子。各配列は上から下、最下位ビットが左。通信・リンク・動的な符号化なし。
// 格子が32列を超えるためビット演算を使わない。印刷原稿の縮尺に合わせて境界を画素に揃える。
export function modules(c,rows,x,y,d,color,paper){
 const n=rows.length,t=c.getTransform(),u=d/n
 const snap=!t.b&&!t.c&&Math.min(Math.abs(t.a),Math.abs(t.d))*u>=1
 // 携帯の森では約40画素に37列。縮小時は1画素の列にそろえ、拡大時には印刷寸法を保つ。
 if(snap&&t.a*u<1.10&&t.d*u<1.10&&t.a>0&&t.d>0){
  const side=n/Math.min(t.a,t.d)
  return exact(c,rows,x+(d-side)/2,y+(d-side)/2,side,color,paper,true)
 }
 return exact(c,rows,x,y,d,color,paper,snap)
}
function exact(c,rows,x,y,d,color,paper,snap){
 const n=rows.length,t=c.getTransform(),u=d/n
 const X=i=>snap?(Math.round(t.a*(x+i*u)+t.e)-t.e)/t.a:x+i*u
 const Y=j=>snap?(Math.round(t.d*(y+j*u)+t.f)-t.f)/t.d:y+j*u
 c.save();c.fillStyle=paper;c.fillRect(X(0),Y(0),X(n)-X(0),Y(n)-Y(0))
 const path=new Path2D()
 for(let j=0;j<n;j++){
  let bits=rows[j],i=0
  while(bits>0){
   if(bits%2===0){bits/=2;i++;continue}
   const a=i
   do{bits=(bits-1)/2;i++}while(bits%2===1)
   path.rect(X(a),Y(j),X(i)-X(a),Y(j+1)-Y(j))
  }
 }
 c.fillStyle=color;c.fill(path);c.restore()
}
