import * as T from './lib/three.module.min.js'
// 44-6 東側。13頂点の位置は維持。両端の差から得た矢高で三角形の境界と見込みを同じ曲線へ分割。
export function entranceArc(a,b,t){
 const q=a.map((x,i)=>x+(b[i]-x)*t)
 if(a[1]>.045 && b[1]>.045){
   const k=(b[0]-a[0])**2*t*(1-t)
   q[1]+=.224*k
   q[2]-=.103*k
 }
 return q
}
export function shellFan(points,edge,face){
 const i=points.findIndex(p=>!edge.has(p.join(',')))
 const a=points[(i+1)%3],b=points[(i+2)%3],c=points[i]
 if(i<0 || !edge.has(a.join(',')) || !edge.has(b.join(','))){
   face(...points,0xf1efeb)
   return 3
 }
 const steps=Math.ceil(Math.abs(a[0]-b[0])/.13)
 for(let k=0;k<steps;k++)face(entranceArc(a,b,k/steps),entranceArc(a,b,(k+1)/steps),c,0xf1efeb)
 return steps*3
}
// z は外向きが正。開口右の突き出しは測点に合わせ曲がりの中心を左右で分ける。
export function inset(x){
 if(x<-.4)return -2.933-.045*(x+.4)**2
 if(x<1.73)return -2.933-.041*(x+.4)**2
 return -3.119+.387*(x-1.73)
}
export function domeSurface(g,mat,info){
 if(!mat.fragmentShader)return
 const p=g.attributes.position
 const uv=new Float32Array(p.count*2)
 for(let i=0;i<info.shell;i++)uv[2*i]=1
 // 旧版の白い壁と天井の頂点のみ。黒い通路と銘板には発光を加えない。
 for(let i=info.shell;i<p.count;i+=3){
   const tint=g.attributes.color.getX(i)
   if(tint>.76 && tint<.86 || tint>.9 && tint<.95)uv[2*i]=uv[2*i+2]=uv[2*i+4]=tint<.86?3:2
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 // 外膜の陰影には滑らかな法線、深度の接触判定だけには各三角形の実法線を使用する。
 // 格子のように現れる自己遮蔽の段差を、他の物体の影は残したまま抑える。
 mat.fragmentShader=mat.fragmentShader.replace('float vis=lightAt(P,n);',`
   vec3 shellFace=normalize(cross(dFdx(P),dFdy(P)));
   vec3 checkNormal=n;
   float offsetForShell=0.;
   if(U.x>.9 && U.x<1.1){
     // 膜は細かく割ってあるので、面ごとの向きでなく滑らかな向きで日なたと日陰を分ける。
     checkNormal=n;
     offsetForShell=.17;
   }
   float vis=lightAt(P+offsetForShell*checkNormal,checkNormal);
   if(U.x>.9 && U.x<1.1)vis*=smoothstep(.02,.30,dot(n,sun));
 `)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   float domeNight=max(after,night);
   float domeX=-P.z-306.0856;
   float domeZ=P.x+710.8302;
   // 膜の継ぎ目。協会の360度実写 290-4・291-4・292-4・293-4 で読めた約20本の線を断面の式へ当て、平面の通り番号にした（残差の平均0.11m）。
   if(U.x>.9 && U.x<1.1){
     vec2 s=(P.xz-vec2(-719.93,-304.25))/9.;
     float row=7.6475+6.887*s.x+2.7545*s.y+.5501*s.x*s.x-.9499*s.x*s.y+.6418*s.y*s.y+1.1907*s.x*s.x*s.x+.0879*s.x*s.x*s.y+2.0431*s.x*s.y*s.y+1.2592*s.y*s.y*s.y;
     vec3 rise=vec3(6.887+1.1002*s.x-.9499*s.y+3.5721*s.x*s.x+.1758*s.x*s.y+2.0431*s.y*s.y,0.,2.7545-.9499*s.x+1.2836*s.y+.0879*s.x*s.x+4.0862*s.x*s.y+3.7776*s.y*s.y)/9.;
     rise-=n*dot(n,rise);
     float away=abs(fract(row+.5)-.5)/max(.02,length(rise)),px=max(.0006,fwidth(row)/max(.02,length(rise)));
     float thread=(1.-smoothstep(max(0.,.008-.6*px),.010+.6*px,away))*min(1.,.018/px);
     result*=1.-.26*thread*step(.12,P.y);
   }
   if(U.x>1.85){
     // No.16、2頁の低部からの回り込み。既設の中央一点の細い照りを抑え、左右の面へ段階的に移す。
     vec3 fill=vec3(.865,.726,.508)*(.603+.143*clamp(P.y*.47,0.,1.));
     float hall=smoothstep(-2.64,-1.86,domeX)*(1.-smoothstep(2.81,3.32,domeX));
     result=mix(result,fill,domeNight*hall*(U.x>2.5?.39:.64));
   }
   if(any(isnan(result))`)
}

// 291-4。白い曲面の奥、折れている右壁に沿わせる。正面から読めない字・発光・映像は設定しない。
export function rightFittings(quad){
 const p=(x,y,z)=>[x,y,inset(x)+z]
 function part(l,r,b,t,v,w,c){
   const q=(x,y)=>p(x,y,w),a=(x,y)=>p(x,y,v)
   quad(q(l,b),q(r,b),q(r,t),q(l,t),c)
   quad(a(l,b),q(l,b),q(l,t),a(l,t),c)
   quad(q(r,b),a(r,b),a(r,t),q(r,t),c)
   quad(q(l,t),q(r,t),a(r,t),a(l,t),c)
   quad(a(l,b),a(r,b),q(r,b),q(l,b),c)
 }
 // 上の暗い小口と薄い縁
 part(1.75,1.928,1.686,1.809,-.004,.026,0x6c676a)
 part(1.768,1.911,1.699,1.762,.025,.032,0x24242c)
 part(1.743,1.935,1.766,1.789,.026,.091,0x57545b)
 // 下の張出しと白い面の箱。幅と高さは実写の写る部分からの近似。
 part(2.552,2.983,.896,.934,-.004,.177,0x6d6869)
 part(2.561,2.970,.933,.948,-.002,.185,0xaeaba8)
 part(2.598,2.772,.948,1.223,-.002,.131,0xbcbaba)
 part(2.592,2.778,.965,1.232,.129,.159,0xe1e1dc)
 part(2.632,2.741,1.089,1.19,.159,.162,0x636368)
 part(2.611,2.760,.991,1.016,.159,.17,0x98979c)
 part(2.91,3.005,.675,.817,-.002,.067,0x64606a)
 part(2.923,2.992,.696,.749,.067,.073,0x24242b)
}
