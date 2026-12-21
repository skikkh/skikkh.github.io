// P18 前庭の木組み。点群 06OC95991B/C・95992B の柱心と会期映像を照合。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {emiratesCourtRows as rows} from './emirates-court-data.js'
import {emiratesSign} from './emirates-sign.js'
import {emiratesPlates} from './emirates-plates.js'
import {emiratesFabric} from './emirates-fabric.js'

export function emiratesCourt(root,light){
 root.updateMatrix()
 const inverse=root.matrix.clone().invert()
 const local=(p,y)=>new T.Vector3(p[0],y,p[1]).applyMatrix4(inverse)
 const timber=light.material(5,null,[1,.96,.88])
 // 夜の実写で周囲の明かりを受ける木面。器具の位置や照度は未確認。
 timber.fragmentShader=timber.fragmentShader.replace('if(any(isnan(result))',`
  // 繊維方向の細かな濃淡は近景だけに出し、遠方では平均色へ戻す。
  float wood18=dot(P.xz,vec2(.4340454,-.900891));
  float woodWidth18=fwidth(wood18*22.);
  float woodGrain18=sin(wood18*138.23+1.4*sin(P.y*1.6));
  float woodDetail18=1.-smoothstep(.18,.75,woodWidth18);
  result*=1.+.065*woodDetail18*woodGrain18;
  result+=base*vec3(.34,.22,.11)*night;
  if(any(isnan(result))`)
 const wood=batch(root,timber)
 const color=0xd5b589
 // 柱径と高さは点群格子からの近似。欠測した端の柱は追加しない。
 for(const row of rows)for(const p of row)wood.bar(local(p,.02),local(p,2.7),.22,color,.22)
 // 映像で確認できる、柱頭を連結する縦横の木梁。継手と布は未確定。
 for(const row of rows)wood.bar(local(row[0],2.7),local(row[row.length-1],2.7),.19,color,.19)
 for(let i=0;i<5;i++)wood.bar(local(rows[0][i],2.7),local(rows[2][i],2.7),.19,color,.19)
 // 会期写真・映像で見える広場側の腰高の横木。端の開口を塞がない。
 for(let i=1;i<rows[2].length;i++)wood.bar(local(rows[2][i-1],.72),local(rows[2][i],.72),.13,color,.13)
 const mesh=wood.add()
 mesh.name='P18 前庭の木組み'
 wood.close()
 emiratesFabric(root,light,rows)
 emiratesSign(root,light)
 emiratesPlates(root,light)
}
