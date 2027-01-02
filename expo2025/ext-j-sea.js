// 貨物場の海側（箱の列とクレーンの下）と、南東の一角の地面。ぼやけた写真のまま残っていた最後の地面を、舗装、コンクリート、白線、土、草に描き分ける。
// 位置は大阪市の2025年の空中写真 51357371（1画素約0.4m）だけ。帯の位置は、列に沿って平均した明るさの山から機械で読んだ。来場者は入れず、大屋根リングの上などから遠くに見える。
// 箱の列とクレーンは port.js の物をそのまま使う。車、路面の字と矢印、箱を固定する金具は置かない。
// 色は新しく作らない。舗装、コンクリート、砂利、草、白線、橙の線、溝はJ11と同じ値。岸壁の青緑の線は、色の資料が1つなので置かない。
import * as T from './lib/three.module.min.js'
import {lanes as at} from './ext-j-port.js'

// 海岸線は yume-coast.js の (1510,-9)-(976,645)-(850,794)-(784,739)。0.6m内側に縁を置く。
export const shore=z=>z<645?1510-534*(z+9)/654-.8:976-126*(z-645)/149-.8
export const NORTH=60
export const base={
 // 箱の列の下と岸壁。J11、J12の床の縁の下へ数m入れる。
 tar:[[979,NORTH],[979,154],at(270,-27),at(270,118),at(46,118),[970,442],[1036,498],[1064,525],[shore(525),525],[shore(NORTH),NORTH]],
 soil:[[784,482],[831,517],[845,526],[857,536],[870,546],[885,557],[903,557],[927,557],[925,544],[921,524],[934,524],[1011,588],[1064,524],[shore(524),524],[shore(645),645],[849.4,793],[828,775.5],[828,562],[797,561],[776,575],[770,560]],
}
export const areas={
 // 南東の交差点と道、柵に囲まれた建物の敷地、敷地へ入る道
 road:[[904,559],[930,559],[929.5,565],[927,576],[924,588],[926,600],[930,618],[935,636],[938,655],[934,660],[914,659],[900,652],[880,650.5],[860,648],[842,645.5],[830.5,643.5],[830.5,632],[839,630.6],[846,624.5],[866,604],[892,574.5]],
 yard:[[834,527],[840,529],[857,541],[867,548.5],[881,566],[841,614],[830,605.4],[799,580],[799,571.5]],
 way:[[801.5,500],[812,500],[841,524.5],[834,528]],
 hedges:[[[884,568],[892,572.5],[886,580],[845,625.5],[829.5,614.5],[829.5,606.5],[841,615.2]],[[800,547],[831,516],[834.5,525],[799,570]],[[843,526.5],[860,537.5],[870,549],[892,562],[891,567],[882,565.5],[867.5,547.5],[841.5,529]],
  [[976,588],[985,590.5],[960,627.5],[955,625],[964,612],[968,604]],[[957,628],[962,631],[976,642],[950,675],[944,668],[948,655],[946,640]],[[936,609],[944,605],[952,609],[947,624],[938,620]],[[966,580],[975,580],[976,586],[968,594],[964,590]],[[955,571],[961,570],[964,574],[960,577]],[[984,588],[995,592],[1008,602],[1005,605],[988,592]],
  [[945,676],[948.5,675.2],[919,710.5],[899,734],[874,764],[871,762],[896,732],[916,708]]],
 // 岸のコンクリートの台、道の上の2枚の板
 pad:[[987,592.5],[1006,607],[976.6,642],[960.5,628]],
 slabs:[[[904,612],[910,611],[911.5,625],[906,626.5]],[[917,611.5],[922,610.5],[924.5,622],[919.5,624]]],
 // 交差点の南側。土ぼこりで明るい舗装
 dusty:[[900,626],[925,629],[931,634],[936,642],[938,655],[934,660],[914,659],[900,652],[880,650.5],[860,648],[846,646],[862,641],[886,639],[899,641]],
 silt:[[850,650],[880,655],[866,680],[846,701],[842,695],[843,690],[837,685],[848,662]],
 // 南端の四角い池のような暗い区画と、その縁
 rim:[[841,711.5],[858,726.5],[844.5,745],[830.2,732.5],[830.2,722.5]],
 basin:[[841,714.5],[855.3,727.3],[844,742.3],[828,729.7]].map(([x,z])=>[Math.max(x,830.2),z]),
 sump:[[846,676],[853,682],[848,688],[842,682]],
}
// 列に沿った帯 [q,幅,p始,p終]。クレーンの走る幅1.4mのコンクリート。
export const south=[151.1,174.6,181.5,204.9,211.8,235.1],north=[-.5,22.8,29.9,53,60.3,83.6,90.6,114,121.1,144.4,151.5,174.8,181.8,205.1,212.2,235.4]
export const lines={
 rails:[...south.map(q=>[q,1.4,66,286]),...north.map(q=>[q,1.4,280,500]),[239.9,1.2,46,560],[278.9,1.2,60,560]],
 orange:[[144.2,.15,66,272],[236.9,.15,66,272],[236.9,.15,330,500],[243.7,.15,46,560],[274,.15,46,560]],
 white:[[246.3,.3,46,560],[247.5,.3,46,560],[276.8,.3,46,560],[278.2,.3,46,560]],
 dash:[...[137.4,139,140.8,142.6,145.2,146.8,175.8,177.8,206,207.6].map(q=>[q,.15,66,266]),...[-18.4,-16.6,-14.8,-11.2,-9.6,-6,-4.2,-2.6,31.2,32.6,55.2,57.6,61.6,63,85.7,92,93.2,122.6,123.8,152.8,154.2,183.2,213.6,214.8].map(q=>[q,.15,330,500])],
}
// 列を横切る帯 [p,傾き,幅,q始,q終]。pは q=0 での値。
export const cross={
 beams:[[285,-.0203,4.4,-1,236],[278.5,-.0195,4.4,121,236],[320.6,-.0195,4,130,236],[314.1,-.0195,4.2,130,236],[316,-.0195,4.8,-1,23]],
 dash:[288.4,293.9,303,310.3].map(p=>[p,-.0195,.15,0,234]),
 orange:[[307.6,-.0195,.15,0,234],[291.4,-.0195,.15,0,234],[300.4,-.022,.2,0,234],[297.8,-.018,.2,0,234]],
 white:[[242.6,0,.25,247,274],[92,0,.25,247,274]],
}
// 南東の道の線 [始,終,幅]
export const paintLines=[[[894,593.5],[872,614],.18],[[872,614],[856,630],.18],[[856,630],[843,639.5],.18],[[911,574],[918.3,561],.18],[[918.3,561],[919,547],.18],[[921,572],[918.5,578],.18],[[918.5,578],[920,587],.18],[[920,587],[922,591],.18],
 [[899,590],[905,588.5],.45],[[910.5,588],[916.5,586],.45],[[912,571.5],[918.5,574],.45],
 [[842,638],[860,634.5],.18],[[860,634.5],[876,633],.18],[[876,633],[893,632],.18],[[893,632],[903,635],.18],[[842,642],[862,640],.18],[[862,640],[886,638],.18],[[886,638],[897,639.5],.18],[[897,639.5],[901,641.5],.18],
 [[901,574],[905,570.5],.18],[[880.5,591],[884,588],.18],[[860.5,612.5],[863.5,609.5],.18],[[886,596],[889,593],.18],[[866,618],[869,615],.18],[[847,637.2],[850,637],.18],[[870,637],[874,637],.18],[[869,644.7],[874,644.7],.18],
 ...Array.from({length:7},(_,i)=>[[908.5+i*1.16,592.5+i*5.4],[909.1+i*1.16,595.4+i*5.4],.18])]
// J11とJ12の床の継ぎ目に残っていた、幅1mに満たない写真の筋。下から塞ぐ。
export const seams=[[[980,153],[927,218],[874,283]],[[852,488],[874,505.5],[889,517.5],[897,526.5],[903,539],[904,558]]]
// 倉庫街の外の草の帯とJ07の土の間の筋
export const soilSeam=[[800,559.5],[779,573.5],[761,595],[731,633]]
export const ruts=[[828,741],[842,746],[862,745],[885,733],[905,705],[925,680],[933,662]]
export const ditch=[[883,660],[872,673],[858,692],[849,703],[842,703]]

export function freightSea(scene,light){
 const group=new T.Group();group.name='海側の貨物場と南東の地面'
 const build=(name,list,order,look)=>{
  const pos=[],col=[],ix=[]
  for(const {ring,k}of list){
   const n=pos.length/3
   for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
    const [p,q,r]=[ring[a],ring[b],ring[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0
    ix.push(n+a,n+(up?b:c),n+(up?c:b))
   }
   for(const [x,z]of ring){pos.push(x,order<0?.0022:.0034+order*.0012,z);col.push(...k)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals()
  const m=light.material(17,null,[1,1,1],true)
  m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',look)
  m.polygonOffset=true;m.polygonOffsetFactor=order<0?-1:-2-order;m.polygonOffsetUnits=order<0?-6:-12*(1+order)
  const o=new T.Mesh(g,m);o.name='海側の貨物場と南東の地面・'+name;group.add(o)
 }
 const soil=[.496,.51,.517],weed=[.211,.225,.137],gravel=[.422,.435,.435],tar=[.353,.37,.384],paint=[.78,.79,.77],orange=[.753,.478,.173],drain=[.17,.178,.185]
 // 次の2つの式は ext-j-freight.js、ext-j-port.js と1字も違えない。同じ文字なら塗りの式を準備し直さずに済む。
 const turned='vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;float near=1.-smoothstep(3.,20.,length(cameraPosition-P));'
 const ground=(broad,middle)=>`${turned}
  vec3 base=tint*col*(1.+${broad}*(texture2D(grain,turned*.0127).g-.47)+${middle}*(texture2D(grain,turned.yx*.067).r-.47)+near*.24*(texture2D(grain,turned*.71).g-.47));`
 const scrub=`${turned}
  float broad=texture2D(grain,turned*.0127).g,middle=texture2D(grain,turned.yx*.061).r,tuft=texture2D(grain,turned*.37+.13*broad).g,fine=texture2D(grain,turned*1.9).g,away=smoothstep(.03,.22,length(fwidth(P.xz)));tuft=mix(tuft,.47,away);fine=mix(fine,.47,smoothstep(.01,.06,length(fwidth(P.xz))));
  float leafy=smoothstep(-.10,.10,broad*.6+middle*.55+tuft*.22-.645+.2);
  vec3 earth=tint*vec3(.43,.435,.425)*(1.+.34*(broad-.47)+near*.3*(texture2D(grain,turned*.71).g-.47));
  vec3 base=mix(earth,tint*mix(col,vec3(.268,.219,.16),smoothstep(.5,.72,middle*.7+tuft*.35)*.5)*(.62+.45*fine+.25*tuft),leafy);`
 const marks=[],flat=[]
 // 北の境 Z60 より外は区域Iの範囲なので、線をそこで切る。
 const stroke=(L,[x,z],[u,v],w,k)=>{
  if(z<NORTH&&v<NORTH)return
  if(z<NORTH){const s=(NORTH-z)/(v-z);x+=(u-x)*s;z=NORTH}
  if(v<NORTH){const s=(NORTH-v)/(z-v);u+=(x-u)*s;v=NORTH}
  const l=Math.hypot(u-x,v-z);if(l<.3)return
  const a=(u-x)/l*w/2,b=(v-z)/l*w/2;L.push({ring:[[x-b,z+a],[u-b,v+a],[u+b,v-a],[x+b,z-a]].map(([m,n])=>[m,Math.max(n,NORTH)]),k})
 }
 for(const [q,w,a,b]of lines.rails)stroke(flat,at(a,q),at(b,q),w,soil)
 for(const [p,t,w,a,b]of cross.beams)stroke(flat,at(p+t*a,a),at(p+t*b,b),w,soil)
 for(const [q,w,a,b]of lines.orange)stroke(marks,at(a,q),at(b,q),w,orange)
 for(const [q,w,a,b]of lines.white)stroke(marks,at(a,q),at(b,q),w,paint)
 for(const [q,w,a,b]of lines.dash)for(let p=a;p<b;p+=10)stroke(marks,at(p,q),at(p+5,q),w,paint)
 for(const [p,t,w,a,b]of cross.orange)stroke(marks,at(p+t*a,a),at(p+t*b,b),w,orange)
 for(const [p,t,w,a,b]of cross.white)stroke(marks,at(p+t*a,a),at(p+t*b,b),w,paint)
 for(const [p,t,w,a,b]of cross.dash)for(let q=a;q<b;q+=10)stroke(marks,at(p+t*q,q),at(p+t*(q+5),q+5),w,paint)
 for(const [a,b,w]of paintLines)stroke(marks,a,b,w,paint)
 for(let i=1;i<ditch.length;i++)stroke(marks,ditch[i-1],ditch[i],.8,drain)
 const A=areas,rutted=[];for(let i=1;i<ruts.length;i++)stroke(rutted,ruts[i-1],ruts[i],3.6,gravel)
 const under=[];for(const L of seams)for(let i=1;i<L.length;i++)stroke(under,L[i-1],L[i],3,tar)
 const low=[];for(let i=1;i<soilSeam.length;i++)stroke(low,soilSeam[i-1],soilSeam[i],8,soil)
 build('下地の舗装',[{ring:base.tar,k:tar},...under],-1,ground('.12','.10'))
 build('下地の土',[{ring:base.soil,k:soil},...low],-1,ground('.16','.12'))
 build('舗装',[A.road,A.yard,A.way].map(ring=>({ring,k:tar})),0,ground('.12','.10'))
 build('コンクリートと砂利',[...flat,{ring:A.dusty,k:soil},{ring:A.pad,k:tar},{ring:A.silt,k:gravel},{ring:A.rim,k:gravel},...rutted],2,ground('.16','.12'))
 build('草',A.hedges.map(ring=>({ring,k:weed})),3,scrub)
 build('白線と溝',[...marks,{ring:A.sump,k:tar},{ring:A.basin,k:tar},...A.slabs.map(ring=>({ring,k:gravel}))],4,'vec3 base=tint*col;')
 scene.add(group)
 return group
}
