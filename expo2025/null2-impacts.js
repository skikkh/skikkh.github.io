// 録画の30〜85Hzと285〜430Hzが近接して立ち上がる箇所。
// 各項は頂点時刻ms、帯域重心Hz、立上りms、減衰ms、相対振幅×1000。
// どの装置が発音したかは不明。押引のたびに音を足すことはしない。
const impacts=[
  [[14589,321,190,150,267],[17819,307,160,350,409],[19089,301,190,350,580],[23139,309,150,350,177],[24415,312,50,135,204],[25695,311,50,140,229],[37910,317,50,80,374]],
  [[28149,314,190,300,395],[39919,308,190,350,293],[44989,310,190,220,267],[75589,296,190,350,543],[77319,322,190,350,205]],
  [[1389,311,190,150,357],[4239,315,150,220,354],[7389,312,150,150,516],[10679,317,150,310,476],[14059,314,150,300,563],[17809,319,150,230,507],[21954,310,50,105,527],[25734,319,50,140,481],[29879,323,95,85,450],[36894,314,50,160,523],[39269,309,50,80,509],[41384,308,60,80,476],[43364,313,50,100,357],[45394,317,50,85,557],[47584,316,55,80,484],[50274,312,65,165,511],[52139,313,150,220,553],[54309,309,150,230,545],[58289,327,150,300,339],[61359,304,190,230,233],[64509,297,150,150,437],[66909,300,150,230,482],[69389,308,150,220,366],[71709,308,150,230,580],[74109,303,150,230,564],[76509,301,190,150,440],[93159,304,150,230,522],[95559,306,150,230,530],[97959,296,150,150,352],[100059,302,150,230,469]],
  [],
  [[9119,321,190,350,160],[12109,315,150,300,256],[13089,310,190,350,172],[16169,327,190,350,203],[19159,327,190,350,183],[30489,320,190,350,245],[33859,305,190,230,406]],
  [[5270,348,50,115,253],[7275,358,50,80,355],[9275,345,50,130,250],[11290,341,50,80,493],[13345,346,50,80,411]]
]
// 285〜430Hzの残響と周囲音を含む強弱。録音の位相は用いず、帯域雑音の量だけを調整。
const tails=["aouQo6KZkpeam5efo5uVlZmfoJafpJeSn56eoKGXkJqdnJaYlZahoqSYn6eim6GemJaiopyaoaGmpqOdmaKalZ6fnJajopiQmZ2Zl6KblJScmpCNoKCboqibl6Gjnpmbm5iWpqOXl6OgnaOko6Orrr/CnpGNioqOioaHjpGYiISOkY2LiImSkpGLqc2+npacobe3nJOMhICGh4KCh4+GgYSEhIaJnZqKhYWIjImJiYyMo8W0uca5zM3Nzc3Nzc3NyM3Ny83NxrOwwbbBxrWZn6KzrZunp6+orKunoI+VlI+hoJyeioKJpaqPlKqfmomFgYCHkq2nmYuRkZyWkJWelqG8qI6HhYmJipGfo5iamoyJkIqHiYmLjI6Iho6KiYqIjYyLh46Hi42PkZSXj5KSk5KNko6PioaNkI2OkpSUmZSQkIqLkI+Fh4qLjIeRn5uViYqUnJGSoKbNy72wnpyYmKCalp6jnpypxa6dt6+it62hnLDNzcKupp6rrsy6xcSfqMbNwqOcn7jHraCUmqKVkp2WkJSqspyXnK2ln5CMkJCRnpqPjZecmpWZo56en6CnoJqhlaG0zbub", "AAAAAGyTk5eSlZaYjoyLgIqPk5KTkY6Pg32BgIB+fn1+gX6Fh4iCjpGMhI2ZopuZkouGf4B5eX+GhHx7f4OKjYqZkoyRjIyOjouFgIeMiIKQoqCUn6KVi4yVmJWNjIeDh4iGjYSChoaGg4B/gH6Bgn6HiYV+io+OiHqEiIF+eXZ2eH6DkYmNhoSLn6ybjpWblaqYipGQiYSHgoOCg4OIioSIjo6QkpWYjYaBfoeMjYCChoaIhoaNg4B7e3+Ei4N3hqCno5aHkYuOkZWMh4uNiYOSoqSZl6CZmI+bmZSXlaCkl5KWnaqclJSlmpabmpeWkpyhloyIgIaGiI2OjI2QoayfjYSEiY6Pmqy/wsXJzc3Nzc3NzcK8uLvGvrSonpudoJWZoqSbn5ybmZ+vqKCjpK2nnJuUmZylp6KdoL7NybWin6OlwbKtp6Gnn6KhlJ+vp6CvqZ2Zn52joZ+epKaelZqVlJOfrJymuMCvpa2mn5qYmb/Lv6qalpehn6KhqammpamlqrmooZ+eoLHNzb2uuryvpaGipaClt7SbkJWhy82+oIqQo6GsoqKoy8y6sqickJ+bj4uMh355iI6MkYuKq83NtpyQkZGHhIqGfI7Czbynl5COiICFhnx9hYu4zcSkk4mPiIqTiomFjIyIr83MsJWYl5ebo6WbpKGWjoWHjJeXnZOYxc3Bo46KjqPEzbiSjqOrvs3Bn4uOkoqEjMLNv6yhm5mPl5qUmbzKuJ+PhIGIjZvCzbmcoaafl5emxMiuqqeappaPm5CJhoeNmpeemJWrysu1mZqplYuOj5KOi5C7zcarkYuEjoqGhImQh4WHhoajpZuWi4qHhom1zcKhkImJg4mJmqOPgX98hXuDvc3AoZKNhYCGf3x+m5SGvM3Dp4uCgX5/gIN1eo6ZjYCDn56dr8rEuKudj4OBgYyqnJTDzbymp6KfpaOcs8HNwbyrpaKsp6uMlZWTlJamopeTjZWXmqK2wcTAyMzKyMK9yMzCt7jIzcTFupuKk6SsoaSmnaCcwcS0o6qlqqSWiIaLi5OTj5KYoYyNm4uHk6u2ubSpnJiZmpmZmJyVk6Camp2WnaCfk4+4zcOuoZyhm5egpaejmZicoaCuqqKXkoiFiIaGh5GNlJmUlpOZlpSUkqO/xa+dnZmWk5uTj4+YnpeUmJ2hrs3HvbW1rZiMoaKWmZmamZGJhIyQiYmEiIeDhYuOjYiGgZS8rJONj5aPiYiOop+Ui5KTlI6HjZupp5iWl5uUn5iYnJeeqJaWnZSRkJCWkIqHh4iHj42HiZGdlJOTkJKYnpqTraOYnaGhm5uanZyYmJiimpqcnJufmZqSVwAAAA==", "AAAACWqPj5GWkZ2do8DBppqTkISJiYl/h4iUlI+IjJCQkIJ/hIiOkIyPuMGolpiUh395eZCUiYiTk56UlZ+hlI2UkpOel5mcoMXNs5iLj5eSi4mOjY2IhoeGioqQi5SSkJCSlZeTk5qRja3Nw7Kilpqlqqulo6qmoaGko6GdkpKWlJWelZShoKCinZXBzb6xnJOOjI6YnZSWlpaWjI2SjY+VmpuUlJGOmqCblo6RlpiWr83FraCapKecnKKcl5acmpeblo+QlZOXl4+NlJCPnZuam5SSmqGak5enxs23opWblZGWmJmQlJyinZeeoJmSlJSYnKSYlZCelpSgoZmRkpTEzbmll5qalJSQi5ivnJ2fkpaRh4iGi5GVnaWYkpOVmZuWlZadnZSVqMvKsJqPjpKQioiRjYuAg4eMj5CUl5ijra+orKecnZ2ZkJWVmZGOk5aan5ydnpygopyem5eenqCosaiVmJeQkpGemZyjpJyqzcmvnpSOk5aTkJOVlpSYpqKkppmfoJq3zb6hlpOQk4+Yn6W0r6ajop6RkI21zLebhYV+hpWWlJCXnp6hnpqgnrjNt56TjoyNmrKwsriuqqOfm6CfsMy8nZCEiIuAgoWIiYuMi4mUoaGanrbJuJ+YlI6Nh4GFiYqKj5SQko+Vk5aSiYSDkMTNuqqXjI6Nj5mRipyblJiQiJPIzbKWjIyLjJKMk6OUj46Eh5KZkYupzcm1nZCTmpaKhIqFgoKGlpuRi4SEiIiDjJeZk5Stn5SXlpSco6WYpMK6q5WUlJGglZeUjJGgl5eLk5GTmZ2Xlb/DqqCUmrWslY+NhoWTkJCUlZePi5GToqWilI+PkZidnaOgj5u3y7WdlpiTjpCIhoiWjYCIjoiJh5CVkqC5zb2mmI2TkoiNh4WPjZmloZ2NiI2Ol5mQuMOsmYiBhZCTmJeRkY2Lh4eHh4eKiZWszc20mpCNgoODgoaDgH6LkoKHl5aaqKGxzcaqjYiJjI2LioeCg4iNkY6Gho2LlZ7EzLuhnqCntMPGv7ywqqSdl5aRlJiOk8LEqpubmpOXoqepr6+us7y4rKevsaubkbrFsJqLhoySkZCMjZONho+iqJ+UkpifxM22momOkYyMjY+Qh4J9f5CgnJGQi4aNpKCPkI2HhIaMmrW0oLvArZCIjImNmqnGyrOep6qaioOFk5qgkIqRl5WNhIeRpJiyyLGclpKSlJSSjZaooJqepJmUm5ealZWcoMnKspqQj42Mj4SJiZGNjpOPjpOanpqenb/NvKeZmI+lraiam5CVjZirmpWSioWDlsG4oJyemoyJhYeao6KZoaWoqZ2Vm7jNu6OOhY2Mh5KQiIqGg14FAAAAAA==", "NWFzdW1vZ3aCh397cGlwdWxsampta2Jpa2hqaGtqZ2dub3Rza2VqZWVrb2xqaWdoaGdnY15gZmRnamplZm5zbmloY2RhYF1fXmFoaGdjY2hqamxrbnRwcXBvbGlrbXZxa2ZiZF1mZl1iZGhua2tuam5pZGNgaXNwbm1paWZmbG5mX2hvbm9qZGdmZnBvbmhwbGxmZ2xqbnJxanJ3b3Jydn92bWlub2ZobXBxcW5ubW1tcXZybmpmam5ta2ptamhhYG5wa2ZtdHJtc3Ryc21tbW9vb29v", "ZKCtrKifk42SlpaVnZiUl5GQj42JiIqMj5OZkZCSko+PhoeKiImPi46Pj5GTlaCfm5SOkJHDza+ln52fpZ+Wj4eRlIuMjp+omImKlp2ZkY+imZqck4qQjpKUlaWfkJGTlJCWm6ewn5OPk4+Hipqno5GQkZWWlZ6Tn7ermZOVmJmWmJ2pnJWUjImGiI2aq6KNjp2ZkZKUpbGooY6Mn5Gaop2qrJmYnZ+anqKoo5eXk5CQlpCWmpSmrJSKnKCYmpCZq5+Zoo6HhYmIlKmclpOSkpWVkJCZrqGakpGbmKWhjIaMioqOi5GSkpiWkpiWkpGcmpSbnaKam52grLqxrbW8vrm4vcPCwbeur7Gwo5+tqKGutr/DyMq1srmvs7m1sbC0tK+ioaSgqKiqoqKrqKqipLK2qq62ubq2tryzv7etsLOytLe7wbu3srG6usC8uayyvLnEv6uipaOfnqGcnZ2Yk5ufmpqZlZifmYyOkpaWnKShoKepq7Cuo5ecoquoo6KhqbGwtL7Gv7K0u7KzucbHwL23t7atp62vpqWl", "KkNmdXdycXZ2a3t7qZqFd4aHfoF4cXiGhoeJen2FfoOhoYl5enWCgIaGdHV6i4aEgHaKipColpOGcXhqc3d6dXd7dIyFgn17lLKajZGPjIWEgn2Cd32BhH56dYGSq5qHhH13fXWAf32BjIh/fHd2fY23opqViIyJi4+CgYSIiIZ3hYWNlqSplJSJgYKCgH14gYONkZKVioSElZV4f4+elI5+g4V2f3t4bnKFfHKHjQ=="].map(x=>atob(x))
const strength=Float32Array.from({length:206},(_,i)=>10**((i*.25-58)*.05))
export function impact(scene,second,mode,level,hiss,time){
  const tail=tails[scene],u=second*10,i=Math.min(Math.floor(u),tail.length-2),f=u-i
  const a=strength[tail.charCodeAt(i)],b=strength[tail.charCodeAt(i+1)]
  hiss.gain.setTargetAtTime((a+(b-a)*f)*16,time,.018)
  let gain=0
  for(const [peak,hz,rise,decay,amplitude] of impacts[scene]){
    const dt=second*1000-peak
    if(dt < -rise)break
    if(dt>decay)continue
    const x=1-Math.abs(dt)/(dt<0?rise:decay)
    gain=x*x*amplitude*.00087
    mode.frequency.setTargetAtTime(hz,time,.008)
    break
  }
  level.gain.setTargetAtTime(gain,time,.012)
}

// 約2秒おきの「ボコッ」。撮影 758VdI71TZQ 冒頭の短い打音を、他の録画でも
// 低域に先行する響きが見えた区間に限って合成する。拍の時刻は各録画のまま。
function strike(c){
  const rate=8000,buf=c.createBuffer(1,1920,rate),x=buf.getChannelData(0)
  // 周波数Hz、強さ、開始秒、減衰秒、立上り秒、音程の変化Hz/秒。
  // 170〜220Hzの胴鳴り、約40ms遅れて強まる300Hz付近、短く残る響き。
  // 数値は3打の時間帯ごとの強さに合わせた合成用の近似。録音の位相は用いない。
  const modes=[
    [170,1.57,.002,.041,.002,250],[215,1.66,.003,.038,.003,0],
    [250,1.12,.003,.025,.001,-190],[316,1.62,.004,.016,.003,480],
    [135,1.3,.007,.014,.002,-200],[358,1.04,.002,.013,.004,-430],
    [173,1.00,.024,.035,.004,0],[212,1.2,.026,.032,.004,-180],
    [329,3.65,.034,.021,.007,-420],[310,2.65,.046,.014,.003,-2100],
    [274,1.27,.051,.037,.005,50],[190,1.38,.059,.027,.004,0],
    [299,2.44,.092,.022,.006,-160],[251,1.2,.097,.032,.004,65],
    [360,.95,.042,.014,.004,-1200],[264,2.05,.049,.015,.006,-420],[326,1.3,.094,.012,.003,-140]
  ]
  for(const [f,a,on,tau,rise,slope] of modes){
    for(let i=Math.ceil(on*rate);i<x.length;i++){
      const t=i/rate-on
      x[i]+=a*.125*(1-Math.exp(-t/rise))*Math.exp(-t/tau)*Math.sin(2*Math.PI*(f+.5*slope*t)*t)
    }
  }
  for(let i=1;i<=128;i++)x[x.length-i]*=(i-1)/127
  return buf
}
export function membraneKnocks(c,body){
  let buf,bus,voice,start,played,lastScene,lastSecond,lastTime
  function cancel(time,fade=0){
    if(voice){
      voice.stop(time<start?time:time+fade)
      voice=null
    }
    played=null
  }
  function update(scene,second,time){
    if(scene!==lastScene||second<lastSecond||Math.abs(second-lastSecond-(time-lastTime))>.2)cancel(time)
    lastScene=scene;lastSecond=second;lastTime=time
    const day=scene===5
    if(!day&&(scene!==2||second<36.6||second>45.5))return
    for(const event of impacts[scene]){
      const [peak,hz,,,strength]=event
      if(!day&&(peak<36894||peak>45394))continue
      // 画面更新の間隔より短い立ち上がりを AudioContext の時計で予約。
      const wait=peak*.001-second-(day ? .079 : .032)
      if(wait>.14)break
      if(wait<-.012||played===event)continue
      if(!buf){
        buf=strike(c)
        bus=c.createGain()
        bus.connect(body)
      }
      const source=c.createBufferSource(),at=time+Math.max(0,wait)
      source.buffer=buf
      source.playbackRate.value=Math.sqrt(hz/(day?346:313))
      // 夜の同じ帯域は既存の合成にも強く出ている。低域と重ねて夜だけ弱める。
      bus.gain.setValueAtTime(8*(day ? 1.1 : .32)*(1+(strength-360)*.00092),at)
      source.connect(bus)
      source.onended=()=>{source.disconnect();if(voice===source)voice=null}
      source.start(at)
      voice=source;start=at;played=event
      break
    }
  }
  return {update,cancel}
}
