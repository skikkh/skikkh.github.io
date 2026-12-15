// W44　石のパーゴラ北側。2棟の外壁と入口、手洗い、小便器。
// 角と入口は点群、列数と扉の向き、誘導表示は竣工時の詳細図・実写。
import {roomTool} from './bathhouse-kit.js'
const matrix=[-233.296958,-337.065666,.0560497702,.0367283891]
function replaces(x,y,z){
 if(x< -244||x> -216||z< -323||z> -298||y>3.4)return false
 const [X,Z,a,b]=matrix,d=a*a+b*b,u=((x-X)*a+(z-Z)*b)/d,v=((z-Z)*a-(x-X)*b)/d
 return u>66&&u<259&&v>231&&v<321||u>292&&u<446&&v>245&&v<380
}
export const stoneRooms={groups:[30],replaces,build}
function build(scene,light,ground){
 const kit=roomTool(scene,light,ground,'休憩所2・木のトイレ二棟',[264,306],18,matrix)
 const {wall,plank,doors,deck,from,basins,urinals,to,pt,pipe}=kit
 const clay=0xb66836,ply='合板',ivory=0xe3ded6
 function board(A,B){
   plank(A,B,clay,.149,3.14,0,true,ply)
   const a=kit.shift(A,B,.085),b=kit.shift(B,A,-.085)
   plank(a,b,ivory,.023,2.58,0)
 }
 function opening(A,B){
   plank(A,B,clay,.149,3.14,2.14,false,ply)
   for(const [p,q]of [[A,B],[B,A]])plank(kit.shift(p,q,-.074),kit.shift(p,q,.072),ivory,.044,2.14,.017)
 }
 const idx=(a,b,n,z)=>Array.from({length:n+1},(_,j)=>[a+(b-a)*j/n,z])
 const wallIn=p=>wall(p,ivory,2.48,.095,0,true,'室内')
 const unit=(a,b,n,z)=>doors(idx(a,b,n,z),0xefeeea,ivory,2.48,'室内')
 for(const [x1,x2,v1,v2]of [[86,251,241,310],[313,437,266,370]]){
   const loop=[[x1,v1],[x2,v1],[x2,v2],[x1,v2]]
   deck(loop,0,.022,0xc4bdb6,'室内')
   deck(loop,2.59,3.134,0xe7e3dc,'室内')
 }
 board([86,241],[251,241]);board([251,310],[86,310])
 board([86,294],[86,241]);board([251,257],[251,310])
 opening([86,294],[86,310]);opening([251,241],[251,257])
 wallIn([[86,241],[196,241],[196,265]])
 unit(88,196,8,265)
 wallIn([[127,309],[127,283]])
 unit(127,208,6,283)
 wallIn([[208,283],[208,310]])
 wallIn([[86,283],[111,283],[111,294],[86,294]])
 for(const [x,v1,v2]of [[201,242,264],[230,264,242],[213,283,307],[245,307,283]])basins([[x,v1],[x,(v1+v2)/2],[x,v2]])
 for(const x of [196,234])wallIn([[x,242],[x,265]])
 board([313,309],[313,266]);board([313,370],[313,325])
 board([437,370],[313,370]);board([437,266],[437,323]);board([437,336],[437,354])
 opening([313,309],[313,325]);opening([437,354],[437,370])
 for(const [a,b]of [[313,330],[359,376],[376,392],[420,437]])doors([[a,266],[b,266]],clay,clay,3.14,ply,.947)
 board([330,266],[359,266]);board([392,266],[420,266])
 for(const x of [350,375,400])wallIn([[x,266],[x,309]])
 doors([[437,323],[437,336]],clay,clay,3.14,ply,.797)
 wallIn([[313,309],[437,309]])
 wallIn([[409,309],[409,336],[437,336]])
 wallIn([[313,325],[335,325]])
 wallIn([[350,309],[350,325]])
 wallIn([[341,370],[341,342]])
 unit(341,382,3,342)
 wallIn([[382,342],[382,370]])
 urinals([350,309],[407,309],5,.078)
 urinals([421,368],[383,368],3,.05)
 wallIn([[421,367],[421,349]])
 basins(Array.from({length:5},(_,i)=>[318,327+i*10.2]))
 // 写真の進行方向表示と逆向き進入防止の黒丸。
 const black=0x252425,white=0xf2eee4
 const arrow=(x,z,d)=>{
   const at=(a,b)=>[x-a*d,z+b*d]
   deck([at(-7,-2.68),at(7,-2.68),at(7,2.68),at(-7,2.68)],.022,.026,black)
   deck([at(-5,-.32),at(2,-.32),at(.8,-1.75),at(5,0),at(.8,1.75),at(2,.32),at(-5,.32)],.026,.031,white)
 }
 arrow(377,333,-1);arrow(152,274,1)
 for(const [x,v]of [[323,317],[241,250]]){
   const r=Array.from({length:32},(_,i)=>[x+4*Math.cos(i*Math.PI/16),v+4*Math.sin(i*Math.PI/16)])
   deck(r,.022,.026,black)
   plank([x,v-2.6],[x,v+2.6],white,.078,.031,.026)
 }
 for(const [x,z,u,v]of [[350,332,405,332],[127,274,197,274]]){
   plank([x,z],[u,v],0xf9f5e9,.107,2.59,2.55,false,'白色灯')
 }
 const o=kit.end()
 for(const m of o.group.children){
   const mat=m.material
   if(m.name===ply)mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
     float srf=dot(P.xz,vec2(n.z,-n.x));
     float u=srf/.907;
     float line=smoothstep(.003,.009,abs(fract(u)-.5));
     float veneer=texture2D(wood,vec2(srf*.492,P.y*.166)).r;
     base*=.66+.679*veneer;
     base*=mix(1.,.596+.404*line,1.-smoothstep(.04,.275,fwidth(u)));
     gloss=.074;`)
   if(m.name===ply||m.name==='鋼板')continue
   const correction=m.name==='白色灯'?'vec3(1.52,1.47,1.364)':'base*vec3(.404,.381,.342)*(.724+.276*smoothstep(.0,1.35,P.y))'
   mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))','result+='+correction+'; if(any(isnan(result))')
 }
 o.passage=(x,z)=>{
   if(x< -243||x> -217||z< -322||z> -299)return false
   const [u,v]=from(x,z)
   return u>63&&u<265&&v>239&&v<313||u>291&&u<453&&v>308&&v<371||u>296&&u<444&&v>247&&v<267
 }
 return o
}
