// タイ館の前庭の結び目の像。1本の平たい帯が五つの輪を作り、端を斜め下へ残して柱に下りる「チャルーム」の形。外側は紺、輪の内側は黄緑。
// 形と向きは協会の360度実写 662（像の正面）と 660（48度横）。2か所の方位の交点で、大の中心は台の上、高さ4.5m、幅2.5m。
// 中（幅約1.4m）は右へ約10度、緑（幅約1.0m）は左へ約42度傾き、どちらも660の側を向く。色は来場者の写真（あばさー、Phibeatrice）と協会の実写。
const star=[[0.862,-0.686],[0.547,-0.56],[0.28,-0.443],[0.013,-0.308],[-0.27,-0.167],[-0.616,0.022],[-0.868,0.164],[-1.104,0.264],[-1.261,0.242],[-1.34,0.101],[-1.277,-0.072],[-1.088,-0.173],[-0.868,-0.104],[-0.616,0.016],[-0.27,0.179],[0.013,0.289],[0.296,0.431],[0.61,0.588],[0.704,0.745],[0.604,0.909],[0.428,0.975],[0.289,0.903],[0.226,0.698],[0.27,0.431],[0.28,-0.135],[0.302,-0.513],[0.289,-0.686],[0.17,-0.884],[-0.035,-0.969],[-0.255,-0.859],[-0.327,-0.67],[-0.239,-0.497],[0.044,-0.277],[0.264,-0.097],[0.484,0.079],[0.657,0.211],[0.83,0.337],[1.003,0.362],[1.161,0.289],[1.214,0.116],[1.161,-0.057],[1.003,-0.12],[0.767,-0.047],[0.516,0.079],[0.28,0.179],[0.013,0.289],[-0.296,0.431],[-0.61,0.588],[-0.704,0.745],[-0.604,0.918],[-0.428,0.981],[-0.289,0.918],[-0.239,0.745],[-0.277,0.431],[-0.277,-0.041]]
const place=(size,tilt)=>{const c=Math.cos(tilt)*size,s=Math.sin(tilt)*size;return star.map(([u,v])=>[u*c-v*s,u*s+v*c])}
const spline=l=>{
 const o=[],n=l.length,p=i=>l[Math.max(0,Math.min(n-1,i))]
 for(let i=0;i<n-1;i++)for(let j=0;j<4;j++){const t=j/4,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}
 o.push(l[n-1]);return o
}
// k: 頂点の入れ物 {P,C,I}。x,y,z: 輪の中心。a: 帯の面が向く方角。half: 帯の幅の半分、thin: 帯の厚みの半分。
function knot(k,x,y,z,a,line,floor,foot,half,thin,lime,post,band){
 const nx=Math.cos(a),nz=Math.sin(a),rx=nz,rz=-nx
 const at=(u,v,w)=>[x+rx*u+nx*w,v,z+rz*u+nz*w]
 const quad=(p,q,r,s,t)=>{const n=k.P.length/3;for(const e of [p,q,r,s]){k.P.push(...e);k.C.push(...t)}k.I.push(n,n+1,n+2,n,n+2,n+3)}
 const o=spline(line),N=o.length
 const L=o.map((p,i)=>{const b=o[Math.max(0,i-1)],c=o[Math.min(N-1,i+1)],q=Math.hypot(c[0]-b[0],c[1]-b[1])||1;return [-(c[1]-b[1])/q*thin,(c[0]-b[0])/q*thin]})
 const way=i=>{const b=o[Math.max(0,i-1)],c=o[Math.min(N-1,i+1)];return Math.atan2(c[1]-b[1],c[0]-b[0])}
 // 内側の色が見えるのは輪の曲がった所の内側だけ。まっすぐな所は両面とも帯の色
 const bend=i=>{let s=0;for(let j=Math.max(1,i-5);j<=Math.min(N-1,i+5);j++){let d=way(j)-way(j-1);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;s+=d}return s}
 for(let i=0;i<N-1;i++){
  const b=bend(i),loop=Math.abs(b)>.85,[p,q]=[o[i],o[i+1]],[e,f]=[L[i],L[i+1]]
  for(const h of [1,-1])quad(at(p[0]+e[0]*h,y+p[1]+e[1]*h,-half),at(q[0]+f[0]*h,y+q[1]+f[1]*h,-half),at(q[0]+f[0]*h,y+q[1]+f[1]*h,half),at(p[0]+e[0]*h,y+p[1]+e[1]*h,half),loop&&h*b>0?lime:band)
  for(const w of [half,-half])quad(at(p[0]+e[0],y+p[1]+e[1],w),at(q[0]+f[0],y+q[1]+f[1],w),at(q[0]-f[0],y+q[1]-f[1],w),at(p[0]-e[0],y+p[1]-e[1],w),band)
 }
 // 帯の端のふた
 quad(at(o[0][0]+L[0][0],y+o[0][1]+L[0][1],-half),at(o[0][0]-L[0][0],y+o[0][1]-L[0][1],-half),at(o[0][0]-L[0][0],y+o[0][1]-L[0][1],half),at(o[0][0]+L[0][0],y+o[0][1]+L[0][1],half),band)
 // 帯の終わりから足元へまっすぐ下りる柱
 const [u,v]=o[N-1],R=[[u,y+v,thin],[u,y+v-.35,Math.max(thin,foot*.36)],[u,floor,foot/2]]
 for(let i=0;i<2;i++){
  const [a0,h0,w0]=R[i],[a1,h1,w1]=R[i+1],g=half
  const A=[[a0-w0,-g],[a0+w0,-g],[a0+w0,g],[a0-w0,g]],B=[[a1-w1,-g],[a1+w1,-g],[a1+w1,g],[a1-w1,g]]
  for(let j=0;j<4;j++){const m=(j+1)%4;quad(at(A[j][0],h0,A[j][1]),at(A[m][0],h0,A[m][1]),at(B[m][0],h1,B[m][1]),at(B[j][0],h1,B[j][1]),post)}
 }
}
export function thaiKnots(k,X,Z,navy,lime){
 const deg=Math.PI/180
 knot(k,X-.17,4.50,Z+.02,256.6*deg,place(1,0),1.11,.09,.06,.019,lime,navy,navy)
 knot(k,X-.40,3.08,Z+.55,297.4*deg,place(.55,-10*deg),1.11,.07,.045,.014,lime,navy,navy)
 knot(k,X-.02,2.57,Z-.92,300*deg,place(.42,42*deg),1.11,.05,.035,.012,lime,lime,lime)
}
// 像の台。黄緑と白の、くびれのある2段の丸い台（上の縁の直径2.42m、高さは床から約1.12m）。くびれに細い白い輪が回る。
// 白いのは西（会場の方位218.5度）から北西（315度）までの約4分の1で、残りと上の面は黄緑。協会の360度実写 486・660・662 で共通。
export function thaiBowl(k,X,Z,soil,lime,white){
 const x0=X-.05,z0=Z+.10
 const low=[[1.27,soil-.02],[1.265,soil+.05],[1.20,soil+.14],[1.10,.70],[1.06,.755]],band=[[1.06,.755],[1.095,.77],[1.11,.80],[1.095,.83],[1.06,.845]],drum=[[1.06,.845],[1.08,.90],[1.15,.99],[1.20,1.07],[1.21,1.105],[1.19,1.12]]
 const turn=(rows,a,b,n,c)=>{const from=k.P.length/3
  for(const [r,y] of rows)for(let i=0;i<=n;i++){const e=a+(b-a)*i/n;k.P.push(x0+r*Math.cos(e),y,z0+r*Math.sin(e));k.C.push(...c)}
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const q=from+j*(n+1)+i,w=q+n+1;k.I.push(q,w,q+1,q+1,w,w+1)}}
 const a=218.5*Math.PI/180,b=315*Math.PI/180
 for(const rows of [low,drum]){turn(rows,a,b,20,white);turn(rows,b,a+2*Math.PI,44,lime)}
 turn(band,0,2*Math.PI,56,white);turn([[1.19,1.12],[.02,1.125]],0,2*Math.PI,56,lime)
}
