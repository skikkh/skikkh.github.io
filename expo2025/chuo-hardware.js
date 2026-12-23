import * as T from './lib/three.module.min.js'

// 車両部資料22頁の客室側。ねじ頭は座面と中心の凹みまで。溝の規格は判別できない。
export function fittings(b){
 const face=new T.CircleGeometry(.5,10),metal=0xc8c9c8,ink=0x101316
 const {box,bar,sign,detail}=b
 function screw(x,y,z,angle,d=.007){
   const a=Math.sin(angle),c=Math.cos(angle)
   detail(face,'',x,y,z,0x454648,angle,d*1.18)
   detail(face,'金属',x+a*.0008,y,z+c*.0008,0xf1efec,angle,d)
   detail(face,'',x+a*.00135,y,z+c*.00135,0x45494a,angle,d*.36)
 }
 function jamb(x,s,k){
   const angle=s>0?Math.PI:0,u=x+.709*k
   for(let j=0;j<5;j++)screw(x+.657*k,.226+.345*j,s*1.278,angle)
   for(const [y,h] of [[.773,.051],[.944,.026],[1.365,.051]]){
     box(u,y,s*1.277,.026,h,.021,metal,'金属')
     box(u,y+(y>1?1:-1)*(h-.005)*.5,s*1.253,.026,.005,.056,metal,'金属')
     if(h<.04)screw(u,y,s*1.265,angle,.0055)
     else for(const t of [-1,1])screw(u+t*.004,y+t*.0125,s*1.265,angle,.0065)
   }
 }
 function cab(dir){
   const x=54.53*dir,angle=-dir*Math.PI/2
   const plate=(z,y,w,h,d,off,c,m='')=>box(x-dir*off,y,z*dir,d,h,w,c,m)
   const round=(z,y,d,off,len,c,m='金属')=>bar([x-dir*off,y,z*dir],[x-dir*(off+len),y,z*dir],d,c,m)
   const bolt=(z,y,off,d)=>screw(x-dir*off,y,z*dir,angle,d)
   const label=(z,y,w,h,off,t,bg='#727478',fg='#fff')=>sign(x-dir*off,y,z*dir,w,h,angle,t,bg,fg)
   // 非常通報器。スピーカー、押し釦、二つの表示灯、説明板を別の高さに置く。
   const u=.196
   plate(u,1.415,.119,.253,.041,.057,0x636668)
   plate(u,1.416,.114,.248,.004,.079,0x818387,'金属')
   plate(u,1.715,.073,.105,.039,.057,0x797a80)
   bolt(u-.019,1.691,.077,.005)
   label(u,1.525,.098,.019,.082,'非常通報器')
   label(u,1.509,.063,.011,.082,'INTERCOM')
   for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
     if(j*j+k*k>20)continue
     detail(face,'',x-dir*.082,1.476+j*.0053,dir*(u+k*.0053),ink,angle,.0024)
   }
   round(u-.025,1.413,.048,.081,.005,metal)
   round(u-.025,1.413,.039,.086,.004,0x414447)
   plate(u-.025,1.413,.023,.021,.006,.092,metal,'金属')
   label(u-.025,1.413,.019,.012,.096,'押す','#fff','#a03229')
   label(u+.034,1.442,.036,.032,.082,'SOS','#ed6726')
   for(const t of [-1,1]){
     const z=u+.026+t*.008
     round(z,1.41,.011,.081,.003,0x393736)
     round(z,1.41,.008,.084,.002,t<0?0xb3ed77:0xecab34,'灯')
   }
   plate(u,1.337,.101,.068,.003,.083,metal)
   plate(u,1.337,.097,.064,.003,.085,0x515357)
   label(u,1.361,.076,.011,.087,'非常の場合','#515357','#ff8766')
   label(u,1.345,.094,.009,.087,'上の通報ボタンを押して下さい。','#515357')
   label(u,1.323,.092,.01,.087,'In the event of emergency','#515357')
   // 窓下の手すり、薄板の足、点検扉の蝶番・楕円ラッチ。
   bar([x-dir*.122,1.177,-1.186*dir],[x-dir*.122,1.177,.383*dir],.029,metal,'金属')
   for(const z of [-1.186,.383])round(z,1.177,.029,.037,.085,metal)
   for(const z of [-1.124,-.677,-.149,.328]){
     plate(z,1.109,.017,.032,.007,.043,metal,'金属')
     plate(z,1.152,.006,.065,.003,.082,metal,'金属')
     bar([x-dir*.046,1.117,z*dir],[x-dir*.122,1.166,z*dir],.006,metal,'金属')
     for(const t of [-1,1])bolt(z,1.109+t*.009,.048,.005)
   }
   for(const t of [-1,1]){
     const z=-.429+t*.066
     plate(z,.548,.039,.039,.014,.064,metal,'金属')
     for(const k of [-1,1])round(z,.548+k*.019,.04,.057,.014,metal)
     round(z,.567,.036,.071,.002,0xd4d3ce)
     plate(z,.565,.012,.009,.002,.074,0x51565b)
     round(z,.529,.022,.071,.003,0x9a9da0)
     round(z,.529,.015,.074,.002,metal)
     plate(z,.529,.002,.008,.002,.077,ink)
     for(const y of [.245,.876])bar([x-dir*.056,y-.035,dir*(-.429+.669*t)],[x-dir*.056,y+.035,dir*(-.429+.669*t)],.01,metal,'金属')
   }
   // 乗務員扉の戸尻金物、レバー、鍵穴、上部のパンチングメタル。
   plate(.802,1.963,.755,.063,.046,.061,0x292a2e)
   plate(.802,1.874,.151,.091,.018,.048,0x45464c)
   for(const t of [-1,1]){
     bolt(.802+t*.352,1.963,.085,.008)
     for(const k of [-1,1])bolt(.802+t*.065,1.874+k*.034,.058,.006)
   }
   for(let i=-5;i<=5;i++)for(let j=-9;j<=9;j++)
     detail(face,'',x-dir*.058,1.874+i*.0032,dir*(.802+(j+(i%2)*.5)*.005),ink,angle,.00265)
   round(1.064,.812,.044,.037,.045,ink,'')
   plate(1.025,.81,.112,.021,.024,.09,ink)
   round(1.064,.734,.037,.037,.026,ink,'')
   round(1.064,.734,.013,.063,.004,metal)
   plate(1.064,.734,.006,.002,.002,.068,ink)
   plate(1.08,.539,.023,.036,.009,.042,metal,'金属')
   for(const t of [-1,1])bolt(1.08,.539+t*.014,.047,.004)
   round(1.08,.539,.008,.047,.001,ink,'')
   plate(1.08,.534,.003,.007,.002,.048,ink)
   round(-.062,2.019,.051,.047,.002,0xec5d27,'')
   round(-.062,2.019,.041,.049,.002,0xf5f1eb,'')
   plate(-.062,2.014,.03,.003,.002,.052,ink)
   box(x-dir*.054,2.019,-.062*dir,.002,.004,.047,0xd3481b,'',0,.75*dir)
   label(.06,2.019,.025,.015,.051,'号車','#15171a')
   label(0,1.899,.194,.018,.051,'HITACHI','#15171a')
 }
 return {jamb,cab}
}
