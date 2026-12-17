// 126・6-1。既存の二つの踏み台と外階段、014の旗を残す。軒の5か所の突出物は照明と断定しない。
import {edgeFrames} from './edge-frames.js'
export function nuriSide(meshes,light){
 const pose=[19.15891613,-227.80923244,-.221294665,.975206989]
 const silver=[.674,.688,.702],shadow=[.392,.421,.461],faces=[]
 const rows=[[4100,-.2324,1],[3946,.6771,0],[3984,1.5867,0],[3980,2.496,1],[4104,3.406,0],[4096,4.3155,0],[3974,5.225,1],[4020,6.1344,0],[4098,7.0444,2],[3986,7.9539,1]]
 for(const [j,l,t] of rows){
   const r=l+.8,b=3.417,h=5.817
   faces.push({pose,runs:[[j,j+1]],range:[l,r,b,h],depth:.046,glass:t===1?[.329,.386,.441]:t===2?[.417,.459,.514]:[.615,.648,.669],
    ribs(strip){
     for(const x of [l,r-.041])strip(x,x+.041,b,h,silver)
     for(const y of [b,h-.045])strip(l+.041,r-.041,y,y+.045,silver)
     if(t===1){
       strip(l+.041,r-.041,b+.843,b+.921,silver,.019)
       for(const x of [l+.041,r-.077])strip(x,x+.036,b+.921,h-.045,silver,.008)
     }
    }})
 }
 for(const [j,l] of [[3968,0],[3976,4.5424]]){
   const r=l+1.24,b=.519,h=2.482,m=l+.758
   faces.push({pose,runs:[[j,j+1]],range:[l,r,b,h],depth:.057,glass:[.257,.281,.304],ribs(strip){
     for(const x of [l,r-.055,m-.052])strip(x,x+(x===m-.052?.104:.055),b,h,silver,.022)
     strip(l+.055,m-.052,h-.134,h,silver)
     strip(m+.052,r-.055,h-.134,h,silver)
     strip(l+.055,r-.055,b,b+.136,silver)
     strip(m+.052,r-.055,b+.967,b+1.033,silver)
     strip(l,r,b-.016,b+.008,[.497,.164,.16],.032,.007)
     strip(l+.68,l+.702,1.39,1.597,shadow,.072,-.045)
     strip(l+.638,l+.704,1.565,1.594,silver,.073,.018)
     if(j===3976){
       strip(l+.217,l+.501,1.899,2.117,[.812,.797,.744],-.049,-.059)
       strip(l+.249,l+.472,1.958,2.077,[.459,.137,.143],-.041,-.052)
     }else{
       for(const x of [1.408,2.317,3.225,6.866,7.774]){
         strip(x,x+.139,2.657,2.871,shadow,.069,-.003)
         strip(x+.033,x+.232,2.701,2.825,silver,.166,.054)
       }
     }
   }})
 }
 edgeFrames(meshes,light,'3-6-0','第16便126 二階の10窓と両開口',6,faces)
}
