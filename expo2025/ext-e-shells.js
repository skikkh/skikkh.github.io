// 「外形だけの近景」（150〜242m離れて正面に見る棟。world.js の exteriorOnly）は部品の取り付けを通らず、写真の面が残る。
// 区域Eの張り替えをここに登録し、近景と同じ物を掛ける。
export const shells=[]
export const shellSkins=(key,meshes,light)=>{for(const [k,f]of shells)if(k===key)f(meshes,light)}
