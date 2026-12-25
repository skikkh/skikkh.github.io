// P34。Lina Ghotmeh — Architecture の地上階、1階・2階平面、断面A。
// 設計図の Ground / First / Second を日本の1・2・3階と表記する。
export const bahrainFloors=[.082,2.94,5.82]
export const bahrainRuns=[
 // 方向（0=奥行、1=間口）、下端、上端、幅の両端、下の高さ、上の高さ、段数
 [0,19.02,24.85,4.66,7.96,.082,2.94,20],
 [0,8.56,3.91,4.84,7.78,2.94,5.82,16]
]
for(let i=0;i<2;i++){
 const a=bahrainFloors[i],b=bahrainFloors[i+1],m=(a+b)/2
 bahrainRuns.push([1,8.39,4.76,32.63,33.84,a,m,9],[1,4.76,8.39,34,35.2,m,b,9])
}
export const bahrainTables=[11.83,13.68,15.48,17.31,19.1,20.93,22.75]
export const bahrainShop=[10.76,12.59,14.41,16.22,18.05,19.87,21.69]
export function bahrainLocal(x,z){
 const X=x-110.2301178,Z=z-178.87380981
 return [.74500527*X-.66705858*Z,-.66705858*X-.74500527*Z]
}
// 通路の重なる場所では直前の足裏に接する階だけを候補にする。
// 蹴上げの中点を結ぶ連続面。床端から他の階、手摺の向こうに着地させない。
export function bahrainFloor(x,z,eye){
 if(x<86||x>132||z<143||z>189)return
 const [u,d]=bahrainLocal(x,z)
 if(u> -7.28&&u<3.29&&Math.abs(d-.147*u+6.29)<.29)return false
 // 右の水盤と敷居前の待機ベルト。手前の点字路とサイン側の共通判定を残す。
 if(d>=-4.83+.138*(u-10.55)&&d<34.63&&u>=10.47&&u<20.34-d*.239)return false
 if(u>8.24&&u<10.435&&d>-1.82&&d<-.68||Math.hypot(u-8.48,d+1.994)<.304)return false
 if(d> -2.94&&d<-.62&&(Math.abs(u-4.53)<.206||Math.abs(u-8.05)<.206))return false
 if(u<1.96||u>10.66||d<-.77||d>35.47)return
 const h=eye-1.67
 // 40 cmの既存通行格子が敷居の手前まで張り出す箇所は開いた右戸の幅だけを通す。
 if(d<-.26)return u>6.64&&u<8.02&&Math.abs(h)<.23?0:undefined
 if(d<.48&&u>6.64&&u<8.02&&Math.abs(h)<.23)return .082*Math.max(0,Math.min(1,(d+.26)/.61))
 if(u<2.46||u>10.14||d<.475||d>34.99)return false
 for(const [cross,a,b,l,r,y,z] of bahrainRuns){
   const p=cross?u:d,v=cross?d:u
   if(v<l+.18||v>r-.18)continue
   const t=(p-a)/(b-a)
   if(t<0||t>1)continue
   const f=y+t*(z-y)
   if(Math.abs(f-h)<.165)return f
 }
 if(d>=32.62&&u<=4.76){
   if(d<32.81||u<3.33)return false
   for(const i of [0,1]){
     const mid=(bahrainFloors[i]+bahrainFloors[i+1])/2
     if(Math.abs(h-mid)<.165)return mid
   }
   return false
 }
 const f=bahrainFloors.findIndex(y=>Math.abs(y-h)<.165)
 if(f<0)return false
 const level=bahrainFloors[f]
 if(Math.abs(d-29.48)<.21&&(u<9.08||u>9.72))return false
 if(d>29.32){
   if(u<8.39)return false
   if(u<8.64&&!(d>32.81&&d<33.66&&f<2||d>34.18&&f>0))return false
   if(d>33.95&&f===0&&u<9.09)return false
   return level
 }
 // 左右の膜の開口（奥行 .3〜2.12 と 9.4〜11.22）、腰壁の折返し、台とケースの周りを階ごとに分ける。
 const core=u>4.42&&u<8.2
 if(f===0){
   if(u>5.5&&u<6.36&&d<2.05)return false
   if(core&&d<=19.02)return d<=18.16||u>=4.84&&u<=7.78?level:false
   if(u>8.18&&u<8.86&&d>23.48&&d<25.09)return d>24.04&&d<24.57?level:false
   if(d<1.94&&u>=8.2&&u<9.88)return level
   if(d>9.57&&d<11.05&&(u>=8.2&&u<=8.68||u<=4.42&&u>4.0))return level
   if(u>8.68){
     if(d<8.13)return false
     if(d<22.8&&bahrainShop.some(v=>Math.abs(d-v)<.8)&&u>9.5)return false
     return level
   }
   if(d>=23.81&&d<=24.95&&u>3.42&&u<8.89)return level
   if(d<1.94&&u<=4.42&&u>2.54)return level
   if(u>2.54&&u<4.02&&d<25.24){
     if(u<3.64&&bahrainTables.some(v=>Math.abs(d-v)<.62))return false
     if(u<2.97&&d>10.81&&d<23.86)return false
     return level
   }
   return false
 }
 // 部屋の中に独立して立つ二本の柱。
 if(Math.hypot(Math.abs(u-6.33)-2.1,d-27.6)<.25||d>=25.88&&d<25.97&&Math.abs(Math.abs(u-6.31)-2.1)<.24)return false
 if(f===1){
   if(u>4.25&&u<8.3&&d>28.18||Math.hypot(u-8.36,d-29.12)<.31)return false
   if(u>7.95&&u<8.59&&d>26.2&&d<27.4)return false
   if(d>=25.88)return level
   if(d>=24.85&&core)return u>=4.84&&u<=7.78?level:false
   if(d<8.56)return false
   // 踊り場。細長い台、矢印の立札、階段口の腰壁を避ける。
   if(core){
     if(d>10.94||d<9.54&&(u<5.02||u>7.6))return false
     return u>6.1&&u<6.7&&d>9.82||Math.hypot(u-7.62,d-10.72)<.28?false:level
   }
   if(d<(u<5?9.74:9.57)||Math.hypot(u-3.98,d-9.86)<.29)return false
   if(d<11.05&&(u>=8.2&&u<=8.76||u<=4.42&&u>=3.86))return level
   // 寄せて吊った布の足元。
   if(u<4.42&&(Math.abs(d-11.22)<.17&&(u<2.74||u>3.5)||Math.abs(d-22.14)<.17&&u<2.8||Math.abs(d-16.68)<.17&&u>3.72))return false
 }else{
   if(u>4.21&&u<8.41&&d>27.07&&d<28.17)return false
   if(d>=25.88)return level
   if(d<=2.24)return false
   if(core)return d>3.91||d>3.28&&(u<5.02||u>7.6)?false:level
   if(d<(u>4.08&&u<8.54?3.28:3.77)&&(u>=8.2&&u<=8.76||u<=4.42&&u>=3.86))return level
 }
 return u>2.62&&u<3.86||u>8.76&&u<9.98?level:false
}
