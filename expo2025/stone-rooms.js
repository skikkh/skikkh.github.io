// W44　石のパーゴラ北側。2棟の外壁と入口、手洗い、小便器。
// 角と入口は点群、列数と扉の向き、誘導表示は竣工時の詳細図・実写。
import {roomTool} from './bathhouse-kit.js'
import {stoneSigns} from './ext-w-stone-signs.js'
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
 const clay=0xb66836,ply='合板',leaf='合板の戸',ivory=0xe3ded6,skirt=0x4b4a49
 function board(A,B){
   plank(A,B,clay,.149,3.14,0,true,ply)
   const a=kit.shift(A,B,.085),b=kit.shift(B,A,-.085)
   plank(a,b,ivory,.023,2.58,0)
   plank(kit.shift(A,B,.1),kit.shift(B,A,-.1),skirt,.008,.1,.022)
 }
 function opening(A,B){
   plank(A,B,clay,.149,3.14,2.14,false,ply)
   for(const [p,q]of [[A,B],[B,A]])plank(kit.shift(p,q,-.074),kit.shift(p,q,.072),ivory,.044,2.14,.017)
 }
 const idx=(a,b,n,z)=>Array.from({length:n+1},(_,j)=>[a+(b-a)*j/n,z])
 const wallIn=p=>{wall(p,ivory,2.48,.095,0,true,'室内');wall(p,skirt,.1,.109,.022,false)}
 const unit=(a,b,n,z)=>doors(idx(a,b,n,z),0xefeeea,ivory,2.48,'室内')
 for(const [x1,x2,v1,v2]of [[86,251,241,310],[313,437,266,370]]){
   const loop=[[x1,v1],[x2,v1],[x2,v2],[x1,v2]]
   deck(loop,0,.022,0xc4bdb6,'室内')
   deck(loop,2.59,3.134,0xe7e3dc,'室内')
   // 屋根の上面は周りの棟と同じ青みの灰色。縁に細く淡い見切りが見える（2025年の空中写真）。
   deck([[x1-1.6,v1-1.6],[x2+1.6,v1-1.6],[x2+1.6,v2+1.6],[x1-1.6,v2+1.6]],3.135,3.165,0x63696b)
   deck([[x1,v1],[x2,v1],[x2,v2],[x1,v2]],3.166,3.176,0x4d5360)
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
 // 多機能と男女共用の4室は引き戸。取っ手は ext-w-stone-signs.js。
 for(const [a,b]of [[313,330],[359,376],[376,392],[420,437]]){
   const m=(a+b)/2,h=.4735/.0670116
   for(const [p,q]of [[a,m-h],[m+h,b]])plank([p,266],[q,266],clay,.116,3.14,0,true,ply)
   plank([m-h,266],[m+h,266],clay,.116,3.14,2.123,false,ply)
   plank([m-h,266],[m+h,266],0x483d38,.025,2.122,.024,true)
   plank([m-h+.1,266],[m+h-.1,266],clay,.048,2.11,.03,false,leaf)
 }
 board([330,266],[359,266]);board([392,266],[420,266])
 for(const x of [350,375,400])wallIn([[x,266],[x,309]])
 // カームダウンの扉。取っ手と蝶番は ext-w-stone-signs.js。
 {const m=329.5,h=.3985/.0670116
   for(const [p,q]of [[323,m-h],[m+h,336]])plank([437,p],[437,q],clay,.116,3.14,0,true,ply)
   plank([437,m-h],[437,m+h],clay,.116,3.14,2.123,false,ply)
   plank([437,m-h],[437,m+h],0x231e1c,.025,2.122,.024,true)
   plank([437,m-h+.1],[437,m+h-.1],clay,.048,2.11,.03,false,leaf)
 }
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
 // 男性の入口の左は、木の骨組みが見えたまま。
 plank([421.6,368.75],[436,368.75],clay,.014,2.56,.022,false,ply)
 for(const u of [422.4,427,431.6,435.6])plank([u-.33,368.1],[u+.33,368.1],0xa9683a,.09,2.56,.022,false,'普通')
 for(const y of [.05,1.25,2.5])plank([422.4,368.1],[435.6,368.1],0xa3622f,.088,y+.045,y,false,'普通')
 const at={x:to([264,306])[0],y:0,z:to([264,306])[1]},signs=stoneSigns(kit,light,at)
 const o=kit.end()
 for(const m of signs)o.group.add(m)
 for(const m of o.group.children){
   const mat=m.material
   if(m.name===ply||m.name===leaf){mat.uniforms.stonePanel={value:m.name===leaf?1:0};mat.fragmentShader=mat.fragmentShader.replace('void main(){',`uniform float stonePanel;
float plyHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float plyNoise(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(plyHash(i),plyHash(i+vec2(1.,0.)),f.x),mix(plyHash(i+vec2(0.,1.)),plyHash(i+vec2(1.)),f.x),f.y);}
void main(){`).replace('base*=.89+tile*.237;',`
     // 針葉樹の合板。縦に流れる木目、1枚ごとの色の差、横に並ぶ節、縦の継ぎ目と釘。
     float srf=abs(dot(n.xz,vec2(.83644,.54810)))>.7?dot(P.xz,vec2(-.54810,.83644)):dot(P.xz,vec2(.83644,.54810));
     float u=srf/.907,w=fwidth(u),id=floor(u+.5),h=fract(sin(id*12.9898)*43758.5453);
     if(stonePanel>.5){h=.31;id=u;}
     float bend=plyNoise(vec2(srf*2.3+h*31.,P.y*.62+h*17.)),broad=plyNoise(vec2(srf*13.+h*53.,P.y*.5+h*9.));
     float ring=.5+.5*sin((srf*29.+bend*17.+broad*1.6+h*20.)*6.2831853),ringSeen=(1.-smoothstep(.003,.012,fwidth(srf)))*(.35+.65*plyNoise(vec2(srf*4.+h*13.,P.y*.9)));
     float fine=texture2D(grain,vec2(srf*5.3+h,P.y*.21)).r;
     base*=(.88+.30*h)*(.86+.34*broad)*(1.+1.1*(fine-.4655))*mix(vec3(1.),vec3(.87,.79,.74),ring*ring*ringSeen);
     vec2 kc=vec2(srf/.185,(P.y+h*.21)/.47),ki=floor(kc),kf=kc-ki;
     vec2 kr=fract(sin(vec2(dot(ki,vec2(127.1,311.7)),dot(ki,vec2(269.5,183.3))))*43758.5453);
     vec2 kd=(kf-vec2(.25+.5*kr.x,.42+.16*kr.y))*vec2(.185,.47);
     float kn=length(kd/vec2(.0085,.0125))/(.65+.7*fract(kr.x*7.)),has=step(.42,fract(kr.y*13.))*(1.-smoothstep(.05,.2,w));
     base*=mix(vec3(1.),vec3(.70,.55,.48),has*(1.-smoothstep(1.,4.2,kn)));
     base*=mix(vec3(1.),vec3(.42,.36,.33),has*(1.-smoothstep(.7,1.15,kn)));
     float edge=stonePanel>.5?1.:(.5-abs(u-id))*.907,wd=fwidth(srf);
     base*=1.-.5*(1.-smoothstep(.0012,.0028+wd,edge))*min(1.,.0024/max(wd,.0001));
     vec2 nail=vec2(edge-.03,(fract(P.y/.15)-.5)*.15);
     base*=1.-.6*(1.-smoothstep(.003,.0045+wd,length(nail)))*(1.-smoothstep(.003,.01,wd));
     gloss=.074;`)}
   if(m.name===ply||m.name===leaf||m.name==='鋼板')continue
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
