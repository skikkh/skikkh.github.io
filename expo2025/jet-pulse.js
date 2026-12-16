// 変換/序盤の明滅.py。77.7〜85.7秒のカメラが固定に近いカット。白く光る面積の時間変化。
const samples=atob('AAAAAAAAAAAAAAAIVWRRBwsAVzWaFQp8ZWkEHgBjUM0lCYNQXwAjAU1Lyy8SfkRRACkQMUKrPSJzN0ICNiodQIZOP21EMg06Og1KdFpXU2MbIT5DAFhSW2U/bg4rQU0AVjldbCNyAjhHWABQM1VkHGoAR1BeBUJCQ10hYgJSV2YVMVE8RypFDlxbaiodXDA9ODgda2RzSAt0JTFIIjRzfnNtAoAbIFMNTmWdZ3EKeBoaVwBdYLNndh1vIRZaAGlfznF4K2UqH1gIdWbai3k6TTUwTRt6dtqqc1k1RU8yVIGTxM9mgR5WXhuFca6m4WuMIV9jEKll0Hnlc4ktXWUWwmbaV9d6kD9aYB3kZdI8r4WZckxOMu1orx9tooyvMzpJ9HWKD0mse94jIGLthGAGMKNr6h8QcsyHOAsanFr4IRKAoYghIQqVU/88Goh8hQkuAHxY6lI4hmh2AzkGYV/cYFp3TlsAOQpFXbdqa2ZGTQVBHy1hhIBxYWJDFEZEGG5gjXFMeSwgP1QIdk1/gjqTGTVCYAhxUGuBLZICS0lhDVtXWmQuiQBhVGsXP3E/Ujh8CWlfcCstii86S1wccGlvVRGlHi9ZQTp5dHB1AK4dJWUkYnqQbocAriMqaSh5ebhplgy8MC5sKH112GubLapAOWkmhXH/fpZdYVVPXSuMgf+bkHctY248UIKg+7yLeAlogBh2dsrW2HqHAG+KBY9o3LDebosBZnUAr2Hsd+F8jzRDYA28Z/9N5JuQXiVKKrVu/y7mtoKFECJLjHf/D9PYU7gAAmZmpf4Am/Q40gAAeFnbyABd/0HeBQCMWv92AB/yYNUZAKtk/0QEBe6L2jUa42PqFhoAvrvQbkn/ccwAOACO0am5me2rtgB5AF3mX//YxueTAMkxNv8+//+L/Ukv/6cH9lv//1flDmX//wCyhv//TecAkf//AIqn+P9b/wDT3/8Caru8iZLTAP99/zg7/ndS0oMW/1f/dRT/ZEH/GFX/MOvFAP9mTf8Akfcpuv8A/4p+/wDTrjZw/wD/vt//AP9wSUj/GsPm/8QA/0RtOf9lev+0WgX/LZs9+Lopzm0jSPkxtl3D+QCSPgCoqEm5mXX/AE0oANFzapvDU/8AKBcA/0yIR8lZ/wAMBgD/QX0Jlnr/UgAAAf8+ZgBqhvWbAAAn/zlSAEiEz/QA')
function band(i,x){
  const j=Math.min(9,Math.floor(x)),p=i*11+j
  return (samples.charCodeAt(p)*(j+1-x)+samples.charCodeAt(p+1)*(x-j))*(1/255)
}
function energy(a,k){
  return .31*a[k]+.48*a[k+1]+.21*a[k+2]
}
export function nozzlePulse(data,nozzles,n){
  const stride=4*nozzles.length
  const across=nozzles.map(p=>Math.min(10,Math.max(0,5.-.084*(p.u+.27)/(1.+p.v/165))))
  return function(t,i,u,dst){
    const s=(t-77.7)*10
    const frame=Math.max(0,Math.min(79,Math.floor(s)))
    const weight=Math.max(0,Math.min(1,s/3,(80-s)/3))
    const before=stride*Math.max(0,i-3),after=stride*Math.min(n-2,i+3)
    // 直接光のRGBは保持。全編の各灯の前後0.6秒に対する輝度差を空きのαに持つ。
    // 逆シークでも同じ出力にするため、再生履歴や一定周期の明滅には依存しない。
    for(let p=0,k=0;p<stride;p+=4,k++){
      const base=.5*((1-u)*(energy(data,before+p)+energy(data,after+p))
                      +u*(energy(data,before+stride+p)+energy(data,after+stride+p)))
      const now=energy(data,i*stride+p)*(1-u)+energy(data,(i+1)*stride+p)*u
      let delta=Math.max(-.41,Math.min(.41,(now-base)/103))
      if(weight>0){
        const x=across[k],f=s-frame
        const a=band(frame,x)*(1-f)+band(frame+1,x)*f
        delta+=weight*(a-.5-delta)
      }
      dst[p+3]=Math.round(127.5+255*delta)
    }
  }
}
