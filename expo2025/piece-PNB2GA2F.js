import*as T from"./lib/three.module.min.js";function entranceArc(a,b,t){const q=a.map((x,i)=>x+(b[i]-x)*t);if(a[1]>.045&&b[1]>.045){const k=(b[0]-a[0])**2*t*(1-t);q[1]+=.224*k;q[2]-=.103*k}return q}function shellFan(points,edge,face){const i=points.findIndex(p=>!edge.has(p.join(",")));const a=points[(i+1)%3],b=points[(i+2)%3],c=points[i];if(i<0||!edge.has(a.join(","))||!edge.has(b.join(","))){face(...points,15855595);return 3}const steps=Math.ceil(Math.abs(a[0]-b[0])/.13);for(let k=0;k<steps;k++)face(entranceArc(a,b,k/steps),entranceArc(a,b,(k+1)/steps),c,15855595);return steps*3}function inset(x){if(x<-.4)return-2.933-.045*(x+.4)**2;if(x<1.73)return-2.933-.041*(x+.4)**2;return-3.119+.387*(x-1.73)}function domeSurface(g,mat,info){if(!mat.fragmentShader)return;const p=g.attributes.position;const uv=new Float32Array(p.count*2);for(let i=0;i<info.shell;i++)uv[2*i]=1;for(let i=info.shell;i<p.count;i+=3){const tint=g.attributes.color.getX(i);if(tint>.76&&tint<.86||tint>.9&&tint<.95)uv[2*i]=uv[2*i+2]=uv[2*i+4]=tint<.86?3:2}g.setAttribute("uv",new T.BufferAttribute(uv,2));mat.fragmentShader=mat.fragmentShader.replace("float vis=lightAt(P,n);",`
   vec3 shellFace=normalize(cross(dFdx(P),dFdy(P)));
   vec3 checkNormal=n;
   float offsetForShell=0.;
   if(U.x>.9 && U.x<1.1){
     checkNormal=shellFace*sign(dot(shellFace,n));
     offsetForShell=.018;
   }
   float vis=lightAt(P+offsetForShell*checkNormal,checkNormal);
 `);mat.fragmentShader=mat.fragmentShader.replace("if(any(isnan(result))",`
   float domeNight=max(after,night);
   float domeX=-P.z-306.0856;
   float domeZ=P.x+710.8302;
   // 291-4で追える正面側のうち、白い外膜の継目が読める3本。裏側へ外挿せず斜視と遠距離で減衰。
   float dF0=domeX+5.36;
   float seamY=P.y+.015*dF0*dF0;
   float width=max(fwidth(seamY),.001);
   if(U.x>.9 && U.x<1.1){
     float seam=min(abs(seamY-1.034),min(abs(seamY-2.162),abs(seamY-3.233)));
     float nearSeam=(1.-smoothstep(.017,.062,width))*(1.-smoothstep(14.,22.,dist));
     float loc=smoothstep(-9.72,-7.96,domeX)*(1.-smoothstep(-1.84,.18,domeX))*smoothstep(-5.43,-3.9,domeZ);
     float thread=(1.-smoothstep(.003,.009+.67*width,seam))*nearSeam*loc;
     result*=1.-.171*thread;
     // Kaze-45の南面。Kaze-46の推定と交差しない区間だけ。遠く・斜めの縫い合わせは薄くする。
     // 面の傾きと継ぎ目が平行になる断面を避け、横と奥行の両方から高さを決める。
     float u52=domeZ+7.+.25*(domeX+10.);
     vec3 curve52=vec3(.79624,1.76160,2.68717)+u52*(vec3(.26187,.34404,.37516)-u52*vec3(.00651,.02808,.02414));
     vec3 gap52=P.y-curve52;
     vec3 dx52=max(fwidth(gap52),vec3(.001));
     vec3 line52=(1.-smoothstep(vec3(.003),.009+.67*dx52,abs(gap52)))*(1.-smoothstep(vec3(.017),vec3(.062),dx52));
     vec3 loc52=smoothstep(vec3(-12.36,-12.14,-11.61),vec3(-11.93,-11.88,-11.32),vec3(domeX));
     loc52*=smoothstep(vec3(-8.14,-8.74,-9.17),vec3(-7.73,-8.39,-8.83),vec3(domeZ));
     float south52=(1.-smoothstep(-6.15,-5.45,domeZ))*(1.-smoothstep(-8.7,-8.18,domeX));
     result*=1.-.156*dot(line52,loc52)*south52*(1.-smoothstep(14.,24.,dist));
   }
   if(U.x>1.85){
     // No.16、2頁の低部からの回り込み。既設の中央一点の細い照りを抑え、左右の面へ段階的に移す。
     vec3 fill=vec3(.865,.726,.508)*(.603+.143*clamp(P.y*.47,0.,1.));
     float hall=smoothstep(-2.64,-1.86,domeX)*(1.-smoothstep(2.81,3.32,domeX));
     result=mix(result,fill,domeNight*hall*(U.x>2.5?.39:.64));
   }
   if(any(isnan(result))`)}function rightFittings(quad){const p=(x,y,z)=>[x,y,inset(x)+z];function part(l,r,b,t,v,w,c){const q=(x,y)=>p(x,y,w),a=(x,y)=>p(x,y,v);quad(q(l,b),q(r,b),q(r,t),q(l,t),c);quad(a(l,b),q(l,b),q(l,t),a(l,t),c);quad(q(r,b),a(r,b),a(r,t),q(r,t),c);quad(q(l,t),q(r,t),a(r,t),a(l,t),c);quad(a(l,b),a(r,b),q(r,b),q(l,b),c)}part(1.75,1.928,1.686,1.809,-.004,.026,7104362);part(1.768,1.911,1.699,1.762,.025,.032,2368556);part(1.743,1.935,1.766,1.789,.026,.091,5723227);part(2.552,2.983,.896,.934,-.004,.177,7170153);part(2.561,2.97,.933,.948,-.002,.185,11447208);part(2.598,2.772,.948,1.223,-.002,.131,12368570);part(2.592,2.778,.965,1.232,.129,.159,14803420);part(2.632,2.741,1.089,1.19,.159,.162,6513512);part(2.611,2.76,.991,1.016,.159,.17,10000284);part(2.91,3.005,.675,.817,-.002,.067,6578282);part(2.923,2.992,.696,.749,.067,.073,2368555)}export{entranceArc,shellFan,inset,domeSurface,rightFittings};
