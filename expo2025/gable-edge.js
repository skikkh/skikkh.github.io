// 027、24-9。mobility-gable.js の閉じた建具、左右の壁と同じ座標。
// 手前の引き戸の段差は残し、ほかの棟や前を横切る通路には広げない。
export function gableEdgeBlocked(x,z){
 if(x< -582||x> -541||z< -703||z> -661)return false
 const a=x+579.94689,b=z+680.955632
 const u=-.55652887*a+.83082827*b
 const d=-.83082827*a-.55652887*b
 if(u< -23.29||u>2.32||d< -29.05||d>.72)return false
 if(d<.195)return true
 if((u> -16.83&&u< -12.31)||(u> -10.54&&u< -6.0))return d<.71
 if((u> -19.31&&u< -14.82)||(u> -6.61&&u< -2.02))return d<.592
 return u> -12.73&&u< -10.12&&d<.215
}
