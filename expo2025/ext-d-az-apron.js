// アゼルバイジャン館の西と北を囲む、床と同じ高さの白い石の帯（幅約2.4m）。元の3Dには無く、灰色の床が水盤の縁まで続いていた。
// 縁の線は協会の360度実写 Sora-02・03 を真上から見た図と、大阪市の空中写真。白さは協会の実写（曇り）と空中写真（晴れ）、目地は Sora-03。
import * as T from './lib/three.module.min.js'
export const WEST=[[65.37,-239.85],[60.97,-199.30]],INNER=[[68.05,-237.35],[64.35,-203.60],[63.95,-199.30]]
const O=[69.757835,-234.61142],e=[-.16132155,.98690190],r=[-.98690190,-.16132155]
export const uv=(x,z)=>[(x-O[0])*e[0]+(z-O[1])*e[1],(x-O[0])*r[0]+(z-O[1])*r[1]],xz=(u,v)=>[O[0]+e[0]*u+r[0]*v,O[1]+e[1]*u+r[1]*v]
export const LIFT=.014
export function azApron(scene,light,ground){
 const P=[],U=[],I=[]
 const put=(x,z)=>{const g=Math.max(-.02,Math.min(.06,ground(x,z)||0));P.push(x,g+LIFT,z);U.push(...uv(x,z));return P.length/3-1}
 const quad=(a,b,c,d)=>{const i=[a,b,c,d].map(p=>put(...p));I.push(i[0],i[1],i[2],i[0],i[2],i[3])}
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],line=(L,z)=>{let k=0;while(k<L.length-2&&z>L[k+1][1])k++;return mix(L[k],L[k+1],(z-L[k][1])/(L[k+1][1]-L[k][1]))}
 const ua=-4.62,ub=-2.36,vb=-14.30
 // 帯の外の線と内の線が、北の帯の内側（u=ub）と交わる所から西の帯を始める。角にすき間を作らない
 const cross=L=>{let a=L[0][1]-3,b=L[0][1]+8;for(let i=0;i<40;i++){const m=(a+b)/2;uv(...line(L,m))[0]<ub?a=m:b=m}return a},zA=cross(WEST),zD=cross(INNER),z1=-199.30,n=32
 for(let i=0;i<n;i++){const A=line(WEST,zA+(z1-zA)*i/n),B=line(WEST,zA+(z1-zA)*(i+1)/n),C=line(INNER,zD+(z1-zD)*(i+1)/n),D=line(INNER,zD+(z1-zD)*i/n),m=(p,q)=>mix(p,q,.5);quad(A,B,m(B,C),m(A,D));quad(m(A,D),m(B,C),C,D)}
 // 北の帯。北西の角から東の水盤の先まで。西の端は西の帯の外の線にそろえる
 const start=u=>{let a=WEST[0][1]-3,b=WEST[0][1]+8;for(let i=0;i<40;i++){const m=(a+b)/2;uv(...line(WEST,m))[0]<u?a=m:b=m}return uv(...line(WEST,a))[1]},k=16
 for(let j=0;j<2;j++){const u=ua+(ub-ua)*j/2,w=ua+(ub-ua)*(j+1)/2,su=start(u),sw=start(w);for(let i=0;i<k;i++){const f=(s,t)=>s+(vb-s)*t/k;quad(xz(u,f(su,i)),xz(w,f(sw,i)),xz(w,f(sw,i+1)),xz(u,f(su,i+1)))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
 const m=light.material(9,null,[1,1,1]),lit='float lambert=sat(dot(n,sun));'
 if(!m.fragmentShader.includes(lit))throw Error('白い石の帯の式を確認')
 m.fragmentShader=m.fragmentShader.replace(lit,`{ /* azApron 白い石。1.2mごとの細い目地と、薄い灰色の流れ模様 */
   vec2 q=U.x<-2.36?vec2(U.y,U.x+4.62):vec2(U.x,U.y);float a=max(fwidth(q.x),1e-4),l=abs(fract(q.x/1.2+.5)-.5)*1.2,id=floor(q.x/1.2+.5);
   float c=sin(5.1*U.y+sin(4.3*U.x)+1.7*sin(2.1*U.x+U.y)+id)*.5+.5,v=sin(17.*U.x-11.*U.y+6.*c+id*3.)*.5+.5;
   base=vec3(.69,.695,.71)*(.965+.05*fract(sin(id*91.7)*43758.5))*(1.-.045*c*pow(v,5.)*(1.-smoothstep(.04,.25,a)));
   base*=1.-.38*(1.-smoothstep(.0025,.0025+a,l))*min(1.,.006/a);gloss=.10;
  }
  `+lit)
 m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-6
 const o=new T.Mesh(g,m);o.name='アゼルバイジャン館・白い石の帯';o.receiveShadow=true;scene.add(o);return o
}
