// lighting.js の wavePaving 内。gateUV.x は「門を広場から見て左」が正。
// 原オルソの端部と、実写で色が変わる範囲だけを同じ地表メッシュで処理する。
import {northAsphalt} from './ext-i-north-ground.js'
export const approachPaving=`
 vec2 plazaPos=vec2(-uv.x,uv.y);
 float lateral=plazaPos.x, depth=plazaPos.y;
 float edgeAA=clamp(fwidth(depth)+fwidth(lateral),.02,.45);
 if(depth>14. && depth<182. && lateral> -148. && lateral<115.){
   float strip=east?14.51:16.;
   float pad=min(depth-strip,(east?166.5:100.)-depth);
   // 付属棟の間口と広場の外周。駅舎とその奥の通路を塗りつぶさない。
   // 西棟の駅側の壁は奥行49.7m。2025年の歩行動画では、壁際まで同じ粗い舗装が続く。
   // 西はW54の戸前まで。横列の芯は奥行19.35m、縦列は壁の約2m手前。
   float left=east?(depth<52.?-59.5:-114.):(depth<19.?-73.:-140.3);
   float right=east?(depth<49.6?59.5:depth<85.5?104.:77.7):74.;
   pad=min(pad,min(lateral-left,right-lateral));
   if(east)pad=min(pad,31.-length(max(vec2(-83.-lateral,depth-135.5),vec2(0.))));
   if(east)pad=max(pad,min(min(depth-158.35+edgeAA,166.5-depth),min(lateral-76.8,78.5+edgeAA-lateral)));
   float roadMask=east?min(min(depth-167.2,180.65-depth),min(lateral+98.,-35.-lateral))
                      :min(min(depth-100.,126.-depth),min(lateral+(depth<121.64?140.3:137.),74.-lateral));
   if(!east)roadMask=max(roadMask,min(min(depth-125.,133.-depth),min(lateral+122.75,24.25-lateral)));
   float grit=texture2D(grain,p.xz*.83).g;
   vec3 asphalt=walkFine*(1.+.241*(micro-.46555)+.16*(grit-.54802));
${northAsphalt}   vec3 darkWay=vec3(.233,.233,.244)*(.731+.346*micro+.225*grit);
   vec3 pavement=mix(original,stone,t);
   pavement=mix(pavement,asphalt,smoothstep(-edgeAA,edgeAA,pad));
   // 実測区間の先は元の地表へ連続的に戻す。歩道と乗降部の境は残す。
   float cover=smoothstep(-edgeAA,edgeAA,roadMask);
   if(!east&&depth>125.)cover*=1.-smoothstep(130.9,133.,depth);
   if(east)cover*=smoothstep(-98.,-96.,lateral)*(1.-smoothstep(-38.,-35.,lateral));
   // 広場と車路の範囲を下地法線の制御にも共有する。
   roadEntry=max(cover,smoothstep(-edgeAA,edgeAA,pad));
   pavement=mix(pavement,darkWay,cover);
   if(!east){
     float island=min(min(depth-96.1,103.87-depth),min(lateral+97.,13.45-lateral));
     pavement=mix(pavement,asphalt*1.12,smoothstep(-edgeAA,edgeAA,island));
   }
   // 8月の通行映像 26:35～38。横断蓋の広場側にも暗い骨材面が続く。
   // 51357381の画像では奥行164～166.5mで周囲より暗く、進むと滑らかな面になる。
   if(east&&depth>161.&&depth<168.&&lateral> -71.&&lateral< -61.){
     float bed=smoothstep(162.,165.7,depth)*(1.-smoothstep(166.94,167.26,depth));
     bed*=1.-smoothstep(4.12,4.61,abs(lateral+66.));
     float chips=texture2D(grain,p.xz*1.77).g;
     vec3 porous=mix(asphalt,darkWay,.55)*(.868+.296*chips);
     pavement=mix(pavement,porous,bed);
   }
   if(east && depth>166.7 && depth<175.){
     float tunnel=min(min(depth-166.7,175.-depth),4.35-abs(lateral+66.));
     pavement*=1.-.64*smoothstep(.0,1.35,tunnel);
   }
   // 夢洲駅の軒下と基礎際。航空写真の濃色帯の内側でのみ変更する。
   if(east&&lateral>74.&&depth>76.){
     vec2 ds=p.xz-vec2(562.40716,-298.88409);
     float acrossStation=dot(ds,vec2(-.77301404,-.63438891));
     float alongStation=dot(ds,vec2(.63438891,-.77301404));
     // 2025年の空中写真で、濃い舗装は軒先からさらに約3.5m外まで続く。四辺とも明るさの中間点で測った。
     float apronStation=min(min(acrossStation+16.5,16.1-acrossStation),min(alongStation+41.85,37.-alongStation));
     pavement=mix(pavement,darkWay,smoothstep(-edgeAA,edgeAA,apronStation));
   }
   return pavement;
 }
`

// 外周の近似道路・車・街灯をこの区間だけ二重生成しない。
// port.js 側は乱数の消費を変えないよう、当該区間の put のみ空関数にする。
export function atCulvert(i,p,q){
 if(i!==0)return false
 const x=(p.x+q.x)*.5-556.63,z=(p.z+q.z)*.5+147.41
 const t=-.77591*x-.63085*z,d=.63085*x-.77591*z
 return t> -116&&t< -17&&d>157&&d<205
}

// wet.js の既定の外周道路の亀裂をアプローチ内では重ねない。
export const approachWear=`
 vec2 entryUV=vec2(-dot(apronDelta,along),dot(apronDelta,vec2(along.y,-along.x)));
 float entryDist=p.x>0.?min(min(entryUV.y-52.,166.5-entryUV.y),min(entryUV.x+114.,(entryUV.y<85.5?104.:77.7)-entryUV.x)):
                        min(min(entryUV.y-19.,126.-entryUV.y),min(entryUV.x+(entryUV.y<121.64?140.3:137.),74.-entryUV.x));
 if(p.x<0.)entryDist=max(entryDist,min(min(entryUV.y-125.,133.-entryUV.y),min(entryUV.x+122.75,24.25-entryUV.x)));
 if(p.x>0.)entryDist=max(entryDist,min(min(entryUV.y-166.5,180.65-entryUV.y),min(entryUV.x+98.,-35.-entryUV.x)));
 if(p.x>0.)entryDist=max(entryDist,min(min(entryUV.y-158.,166.5-entryUV.y),min(entryUV.x-77.,78.85-entryUV.x)));
 if(p.x>526.&&p.x<600.&&p.z< -252.&&p.z> -341.){
   vec2 ds=p.xz-vec2(562.40716,-298.88409);
   float sx=dot(ds,vec2(-.77301404,-.63438891)),sz=dot(ds,vec2(.63438891,-.77301404));
   entryDist=max(entryDist,min(min(sx+13.5,14.-sx),min(sz+41.1,37.3-sz)));
 }
 if(!boards)apron=max(apron,smoothstep(-.35,.35,entryDist));
`
