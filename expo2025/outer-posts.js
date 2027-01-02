import * as T from './lib/three.module.min.js'
import {extraTrees,extraLights,measuredBeds} from './outer-detail.js'
// 柵沿いの点群断面で確認した道路照明柱。樹木候補X,Zと柱の中心X,Z,高さ。
const posts=[
 [402.069,-274.988,402.145,-274.999,12.3],
 [362.195,-287.044,362.24,-286.997,12.15],
 [321.825,-299.098,321.918,-299.075,12.0],
 [279.748,-311.637,279.768,-311.641,12.15],
 [120.864,-359.167,120.942,-359.177,12.0],
 [79.192,-371.708,79.234,-371.688,12.0],
 [40.423,-382.872,40.501,-382.884,12.0],
 [0.253,-394.926,0.229,-394.937,12.15],
 [-39.421,-406.884,-39.409,-406.928,12.15]
]
// 位置の近い別の幹は除かない。
export function outerPost(x,z){
 // 西の降車枠の柱。灯具と柱は taxi-access.js 側で描画する。
 if(Math.abs(x+320.772)<.002&&Math.abs(z+286.669)<.002)return true
 // アリーナ東の門の北の通信用の柱。ext-arena-east.js が描く。
 if(Math.abs(x+684.916)<.002&&Math.abs(z+443.235)<.002)return true
 return z< -270&&z> -410&&x> -41&&x<404&&posts.some(([a,b])=>Math.abs(a-x)<.002&&Math.abs(b-z)<.002)
}
export function streetPosts({post,bar,stop,contact}){
 const yaw=-Math.atan2(.298,1),dark=0x423b39
 for(const [x,z,h] of [...posts.map(a=>a.slice(2)),...extraLights]){
   post(x,h*.5,z,.153,h,.153,dark)
   post(x,.07,z,.259,.14,.259,0x55514e)
   // 頂部は車道側へ張り出す。発光量と幕の原稿は確認できず設定しない。
   const head=(u,y,w,t,color)=>bar(x+.286*u,y,z-.958*u,.219,t,w,color,yaw)
   head(.22,h-.046,.619,.119,dark)
   head(.328,h-.116,.365,.029,0xbac0bf)
   // 点群の両脇に残る反射の上下端。腕を灯具と同じ幅の板にしない。
   for(const y of x<1?[4.57,6.61]:[4.41,6.55]){
     post.bar(new T.Vector3(x+.227,y,z-.762),new T.Vector3(x-.227,y,z+.762),.039,dark)
   }
   contact(x,z,.26,.26,.51,yaw,.021,.199)
   stop({x,z},{x,z},.16)
 }
 for(const [x,z] of trunks)contact(x,z,.14,.14,.51,0,.021,.33)
}
const trunks=[[406.479,-273.415],[396.86,-276.456],[386.541,-279.593],[377.825,-282.24],[368.208,-284.981],[358.489,-288.022],[349.077,-290.764],[339.459,-293.605],[329.841,-296.547],[320.024,-299.387],[310.806,-302.227],[301.188,-305.068],[281.853,-310.75],[119.062,-359.556],[109.549,-362.394],[99.931,-365.335],[90.414,-368.077],[80.895,-371.119],[71.278,-373.96],[61.66,-376.801],[52.746,-379.147],[43.129,-381.888],[33.511,-384.829],[23.997,-387.771],[14.48,-390.613],[4.763,-393.354],[-4.656,-396.396],[-14.173,-399.138],[-23.891,-402.079],[-33.509,-404.92],[-42.827,-407.963],[-52.439,-410.604],[-62.058,-413.746],[-71.676,-416.587]]
trunks.push(...extraTrees.map(a=>a.slice(0,2)))
// 歩道舗装の切れ目。植樹床の高さを推測して作り足さない。立体地表がある場合はそちらを優先。
export function pavementOpenings(group,light,T,batch){
 const mat=light.material(5,null,[1,1,1])
 mat.polygonOffset=true
 mat.polygonOffsetFactor=-1
 mat.polygonOffsetUnits=-1
 mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`
   vec3 dust=texture2D(grain,P.xz*2.2).rgb;
   vec3 earth=texture2D(grain,P.zx*.85).rgb;
   vec3 base=tint*col*(.48+.53*dust.g+.51*earth.r);
   float edge=min(min(U.x,1.-U.x)*1.42,min(U.y,1.-U.y)*1.02);
   base*=.75+.25*smoothstep(.0,.043,edge);
   n=normalize(n+vec3(dust.r-.5,0.,dust.g-.5)*.38);
 `).replace('gloss=.14;','gloss=.019;')
 const fill=batch(group,mat,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2))
 const angle=-Math.atan2(.298,1)
 for(const [x,z] of trunks){
   const center=measuredBeds.find(([a,b])=>x===a&&z===b)
   fill(center?.[2]??x,.016,center?.[3]??z,1.42,1,1.02,0x55473d,angle)
 }
 const surface=fill.add()
 surface.name='街路樹の根元・歩道舗装の切れ目'
}
