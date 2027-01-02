import * as T from './lib/three.module.min.js'
import {venueSculptures,sculptureAt} from './venue-sculptures.js'
import {surface} from './statues.js'
import {bloomAt} from './ext-i-bloom.js'
import {channel,incandescent} from './fixtures.js'
import {batch} from './scenery.js'
const V=(...p)=>new T.Vector3(...p)
const poses=[
  [417.42978,-94.47561,-106,1.032,3.436,3.005,3.56,.038],
  [-354.36663,-174.52598,100.2,.54,2.744,2.566,3.2,-.018]
]

// 提供写真2枚・公式360°・局所点群で確認した東西の左右各2列。表面に写真は使わない。
// 局所座標系、敷板中心、面の傾き、各板の中心面・左右端、支柱中心と上端の実測に基づく。
const wingLayout=[[-2.78,2.862,3.157,0.0162,[[2.752,-4.3145,-1.974,[[-3.924,1.075],[-3.089,0.65],[-2.328,0.48]]],[2.763,2.073,4.365,[[2.292,0.681],[3.061,0.656],[4.017,1.046]]],[3.573,-2.5695,-1.2515,[[-2.039,1.174],[-1.478,1.01]]],[3.573,1.3105,2.593,[[1.516,0.778],[2.164,1.022]]]]],[-2.82,2.803,2.802,-0.005,[[2.417,-4.352,-1.731,[[-4.077,0.597],[-3.045,0.981],[-2.059,0.614]]],[2.406,1.361,4.2315,[[1.709,0.534],[3.027,1.13],[3.925,1.171]]],[3.217,-2.6295,-1.283,[[-2.472,0.285],[-2.012,0.69],[-1.492,0.498]]],[3.206,1.726,4.236,[[2.116,1.182],[3.042,0.49],[4.047,1.145]]]]]]
const boardTop=.024
function underPlate(a,u,v){
  const dx=Math.max(0,Math.abs(u-a[+(u>0)])-.90),dz=v+a[3]*u-a[2]
  return dx*dx+dz*dz<=.36
}
export function photoLevel(x,z){
  for(let i=0;i<2;i++){
    const [px,pz,t]=poses[i]
    if(Math.abs(x-px)>6||Math.abs(z-pz)>6)continue
    const a=t*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
    if(underPlate(wingLayout[i],(x-px)*c+(z-pz)*s,(z-pz)*c-(x-px)*s))return boardTop
  }
}
function hitsWing(i,u,v){
  const a=wingLayout[i],z=v+a[3]*u
  for(const [d,x0,x1] of a[4]){
    const dx=Math.max(0,x0-u,u-x1),dz=Math.max(0,Math.abs(z-d+.019)-.026)
    if(dx*dx+dz*dz<.224*.224)return true
  }
  return false
}
// 0.5mm格子の閉曲線。1面ごとに色と外周、開口、各点の差分を読む。
const wingContours=["BgADuQD/L1//K4GeRKdKsVC5XL5pwXjTj/+8gNDUm9WMwn7oZf/igA+pcal5vYmpkqSZsLCZo5KplNR+3mbVW7lfnUOfPY48fVVzWWz/fn8oP189bEB/OpdPqmumfJaAl42rqbizor+S/7uAkNSSy6ifn5uklKeOqoesf6Jt1m2yhoijh9Nq5VP/mIAllGnQCcD/Z3/KGfMh/46ANv+9gHn/mYCy9uL/gYC2/7GAhdh04FL3E7cavv9Mf7sBrUvKWsdv/waBfP+MgIbMlruqsMOz45nIfv/EgKX/goCWr+3/lICfx4rJccNatkmmNpM1gf/3fi0SeQCT/zJ/yAHB/0R//4aA/3x//4+AEP+6gDz/wYB3+ozpmtudve//poCYzoLKXf+EgGLCSMwvuyKmFY//bX90IVo3VFVVPBVZEFVI/25/DP9wf0wMej6NAav/vn7/l4AVnhOFJ3Q+b/+Af1IaUf9/fys9QEU2QxlkPmcoeSmEQopYrB17cWmDXJ1rpGPVaKRxjFWROIY9c0NjSlY9O1ZGZEB5QIdYk1edXKVhrGjMbf+rgHybdIdwe2JuWwb/SH9OI1kUagR1/wF/gw+JJZMjJwD/w2b/8YeUoq66nJu8qcWdyY3Nf8lxonLCWbhPr0OUXI9clTaFMXkvaTdaOFBEYmNCVTlhM3A1fzOOOZ1CqVeofoyUwYOrfK5vvWK8WrhplX2KFAD/eWD/6YWSiZZ/mWPQ/1B/iVeAT3dRdWpgXFhsS3tUjW6MZKJvqnPHhdyYvZunAQHMAP+MZf88hP9of9kZqyuUXHda4mvHf6aNm56Rk4Wrf7xt7TeAf4B/u2SAfoB/gH/YcYB/gH+sgIF/w4qAf4B/v5WAgIB/p5SAgLamgH+AgJ+egICaon+AgICYraJbvFXFYctwyX/LjsWdvKmcm666pMaVx4XPec1pyG+iaqJPu0avPKVcjDWNMX81cTlhQlViY1BEalxmPm6Rfn9/gFubfoB+f0SdfYB+f1SKfn9+f1KDfn9+f1F8fX9Tdn5/VW99fn5+Nk9+f35+EBU5Sy9dKXMqiP9Bf719fyqQfn9+f35/K3p+f35//yl/Sz5+UoVrh4GFUuF0pnq8hdWX1prAu+W5yMG+/4GA0+St/4CArMCP14rreelg/0KB/2l//VPAcfKE/5CAsv+SgPKptqXuwumpqceq3aT/k4CK6W/cWM9DtjKcPKH/fH98NGYwD/9af2FBZCNyFYcEwv8/f+7/Rn//hID/cX//vID/en/9Pf/OgDb+a+yF/wmB0cl9yGu1WKRIjTt0NV83Ef9sf2hPWf9+f4D/PH9lNksbTjtDVDJo/3R/eP/6foI3jzSkUbND/UD/tIBH5AfrHqwmiv9Pf3n/f39ICBz/Z39M/0N/hf9yf8gL3TTlPv+ZgC71AQELAP90ZP8ehn5/fX80aaSkrJyUhah+kXahYX5+AgS4AP+oX/+MgE2uV7RgumLRa9t12Xvvif//gJT6peqw2/j/uICQo4Ocd45jiv9Vf4IykVKWWZ1homund6aFvpq+qLjBw7Sou5vBi8Z4qW2NcpZamymTWqJhlXuBh5N3rHnAgP/XgLOAf4B/04SAf4B/gH/UboF//7+AQdR21YvPocWz7umAgIB/yK+AgIGAqY+Af6uIgX+tgoB/gH+se4B/gH+qdIB/gX66YYB/gH6jY39+gH+QbXx4gXSVaaRGnEKPQYJQe1NqPYByhHpmUX5+f35kXH5+X2B+fn5/SFh+fldqfn9+fj9pfn9+fzt0fX9Sfn5/fn8mjX5/fn9+gEOafn9+fxHHQpFTf2t5YG1xY39YkzekHH5/eHaRTJEof1x3UnBUaldjWl9fM1YqbP9Ff24/bEtcVUZxU35ngmiTWK9UxGe+f8GSv5//goDWpZKpi8KBwXC7X59ho0WYKYAgaipsVWVbTk5aZVVsQXVVhVWN/x5/7xaZPIApcipj/0R/LitvPYZAlRQA/71g/9eFZZtof2x1W1xjV2ZBeSKLN49UmlyQcqpxs4Omkp6iiZSHrX6vdacLAP+NZP9Qhmp5UmJaWsqVgX+Af/SIgIBdnW2IIAD/XWb/l4Z1nW+bapdlk2KOX4hegl58X3ZicGVramdvY3VhfGCCYIlhj2OUZ5lrnHCfdqB8oIKfiJyOmZOUl4+biZ2CngQBIAD/92X/XYaGcoRwgHB+cHpweHJ1c3N1cnhwenB+cIBwhHKGc4l1i3iMeo5+joCOhI6GjImLi4mMho6EjoCOfo56jHiLdQcCIAD/Lmb/6YaUZ49jiWGCYHxgdWFvY2pnZWticF92Xnxegl+IYo5lk2qXb5t1nXyegp6JnY+blJeZk5yOn4iggqB8n3accCAA/wRm/zKGfo56jniMdYtziXKGcIRwgHB+cHpyeHN1dXN4cnpwfnCAcIRwhnKJc4t1jHiOeo5+joCOhIyGi4mJi4aMhI4JAAWSAP8Tkv9chht9/0V/ShRIOC1vP4BHmjzKFH8Mjz6lMb861v99f5hJkRuFDZsWiv89f4tcpG/tgf8qgW3/BYGJ/wmBdP95gX//M4GN36L+/46Ak+9Y/4eAi6iViv+igJH5nv1s/46ANq9cf3NvdP9Yf15Jbz9cZmJ3bX5YlkWuRLpR0F7tcf+BgY//ZIJ4/8KAhP+XgJf/goCpwZ+/p6SemaCNpXqpaqlfoUGj/35/pVWjYL5l8nrZgcOKv5K6ufT/mID/3IC34aLRk7+U/4OAftl2xGfUZbxRy1SxT6w2sBevD6Eui33tkIZHuf9Xf/v/e3+xFpr/ZX+OBnD/Z39SMFX/eH8X/2p/Txl4/4B/mv98f8H/fX/1W6w2/5OAHOobskOSFYgbeRVPOkk6H2EnehqRAawizBqpN6sIiQ5S/zV/Nf9afyX/dX86Nv9Tf/92fz1W/0t/LP9hf01HeCmVa41fonqjjsR6omqgP7hym3+fodJ3m2iQEQD/JaD/QoOkfI9vjFiKKJYRfWlrbGV8Sodoil2cc5NxrH/OmcCjnyIA/6yb/5aEmJ2ok7aD63PdgP/OgFr/qoCTqpb/goDakGmsHJ4UiCJ1DmlBUDRPUVtlQ14/ZztwPXkjgz6MP5NBnDSuOrxUsVuzY7pZ+ofbGgD/D5n/roUmhDyQPpxKpzrSX7ZpunDwkf+OgJrAoq/85rGSyYb/gYB72mHCW9IqtxKOSn//fX9hKFxBFQ0FRxAA//CW/wqDsHKkYpFUe1lpVVdcUGtJe06LXZdspH+wlKelorKWAQLSAP/PkP90g1nNb8B/8naMgH+GddFWxWjKcc18y4eui7yan5mVnoB+k3HVabeG/5+Asf+1gNLBqP+tgP+KgMTI2f+LgMn/poCs/8uAdfBT9lXHMuRS3G39hOSd18TfxLXpr+OF6Xa7bONM4hTI/21/o1L/g4AJ/4SAPf+AgGTlhv+WgK//iIDnzqn/mYCs+I7/m4Bw6GT/hYBN/6mAA7dFbniBG1+DfX9+fyZ4fn9+f35/L2N+fn5/fX46S39+fn9+fkc5fn5/flUsfn5/fmMlf35/fnIkf35/foAlf35/fpERf32ZKn9+oS2Afv+BgP8cfwQpVGj/Vn9r/zJ/pCF+E4tIe1ZrZmF0YHxZY/+/gH+Ac6t/gH6AbaR/gX6Afn9mmn6AfoB+gH6ASZV9f35/fn88hH1/Wn3/Y393fn89dX5/fn9Ean5+fn9+fkxbfn5+f35+Vkt+fn99YkB+fn9+cDx/fX9+fjx/fn99kSh/foB+rRh/fn9+vR+BfsgrgH6uVYB+wVCAfvFEKIwFYP9/f3EtxTCqFqEQkv93f4h3klqcToxIe0xoWVx3cH5/hoz/e39u/4B/YBdWMVM1Rjo5Qi8/EE8NZyCMfn5+/wJ/jhF9Wo9zonT/w4Bj6HnxbeNmtSj/g4AaAP+4l/9chsQstFfAYsJu2HrAkfm36fGivZ3Wf/+DgHC0R+ws1DyjJJ3/f3+DNXhNbAIYXE9kPm3/cn+ODpVEAgSzAP+Hm//MgU+i/3J/yFiFDbp+gD2ufoBQqX6ANtN9gEHff4B/gFHmfoB/gG3Wf4F/gIDCf4B/gY7Cf4CAgJy+f4GAgKizgICAf4CAsqOAgIB/gIC6lIB/gH/BiYB//52Ah6SBgX/CeoB/gH+Bf7VpgH6AfoB+gH6YZIB/gH5/fZFagH5/fotTf36b/0F/ekmlBJtEo0uqTcRCylC9Yr9rwHLbe8GFw46/l7ugo5mvra7Klb2J8HbcYOpS4m6VeHr/f3//5IB+gF3Rf4Bl1H+Bbe1/gH+Aftl/gH+AjNp/gH+Am9l/gICAqdJ/gICAt8WAgIB/f4DEs4GAgH+AgM+bgH+Af4B/2IaAf4F/n3t/ddBz713nT8hOr1KqTa0zmUKXKog6gCVq/31/az9cLUcd/2h//yR/RQpsRHQ/fTuEJZkMnkCpW/+CgFm9W59dlFWEVXFZZV5aYD9XPV//fn9V/2l/Z/8+f3r/nH2G/39+bxGNLqBErVC6aLmApoeRmJy/orWP/6iAoI+KHAD/r5r/n4Vwf3N6dnV7cH9shl2PWY9lkGWeXJRrlG6eb5F6jn+LhIiJg45+nHmXb6VvmW6Za5dqlV+ZaosRAP9yoP+xgnTWcqZvj1qCaXVbX2U+fzCNUotroWKWdLR3mYKTkoGVIgD/TZ//aIdxpm2iYa1pl3SIaYxqhXV/bHlwcXh2dWd8cXtff1uEWY5ElkaRXZRilWeKdpVyinuTfZKFh4WNkImXgo2Dn322eKYDAR8A/4mQ/+6F6rb/u4C044Gqd5Zuh2NdLH9fjGO/RpRehFxwOoRbnl1pYF9lQmRQczN3MYI0jTmWLah4iX5/Pd1kwn63j78DASoA/5WVr//3for/+351U4KAgHKAl96v8b/uvM/Excm4zavnqP+AgJ7/hYCQeHKAf3Jmf06SWqFnsHO1g66Tp6KVqYOldZf/iYB27mzoXc5U0Tlee2l0c1am/3l/aw8A/3J/H1z/zX5xBAEeAP/Hnv+Eh5BpiWyRVIpSgWp/Y3xweXR4eHd8en91g3SHb5J+gH6AfoF9g2+dcaB+hHeceqmAkYKOiI6HhIiAiXsEARYA/9aa/42Fg3+FfJ9llGmTZ5Blj2WLY398fHd6e3d+dYJnjWuRZZ1poHSXeJp/iYKHBwE4AP/5nv/4h5VnnVGRXI1YiliGWIFIe198cXVncW53eWx5a4F0g2mMdIhpl22Yj2yKd4l7hH+HgoaGhYqCjn+bfZR0rG2qdZJulW6NdYN2fnd6dnB8cH5thFWHYneScLp6pX+jg5+CjYmXhoiOjZKFiX+UeZVyBwEmAP/Lmv+WhY52e396e3x3f3WGZIpnlV6ZYZNtl3GJfIeAhIOCh3+Cg3WFZ4Bie3B2dXN6cH9thGCPapBqk2CibplvmW+leKF/koOOiImLhI5/DAADugD/7mv/kYiIUJBSokGuSrJbpXCleP/zgHmvdJdpZ1v/fn8YSklYSl4ycS6BDp0TqTSpTsJD/6OAHtpW2mDAcr59poS1lYl6eFlqUg//XX9fQ2crfzyWP5ZanlvHRs9cqXPFeN+G1J2ilpuenLmJsYqD8TLRUNJhuHqEdHVNgVGNW41wpGisb/hzxYPrl+Kq68vd4cvvremO13jDZ8BYtl2eWJP/an+ZVI9Xm22Scp+ClZOk/4iA/42AprOct5G7htl3xWq9aqZXsirID8NRw2yoeqSJmp6bwJ7/y4CwuJejm52jk6mCk32RaqNdnFOY/3V/tECOPIcVexFnKF02TWBfXUo5/0N/Y0JbS0E7LGArWEVcTVRYTWpZAYE9dFZxWWpdYyMbWmlYeVGGU5NXnFyvhaiXoLux/5GA3t+w3p7/x4Cb2ZLSn7eiop2vsqO3k6iX04StfsRo7VPpP90vzDatFqYRkA1/OXg/b0FlWWhcYF9bI/9mf1dYb3pXgxexU41UhSZ5QGlYajtEZFpqV3FUeVMXAP9+c/+bg8F/o3OkY5tckVeGU3xQYDR0ejyP//N+oimWSpQ3qWOad45/k4qWpJuej7mG/5+AexAA/6dt/92HVopZnG2lg7eWp6agq5C0gKZxn2GOV3pOaFdaYFxvAgEnAP8Qdf9Eif+LgEqrZqFilFuBbXxra1VhW1tjRmf/NX9OPmBgY3VkhFqSVqw8U5oFtCuUQIY/fShyEmFEan6Ai4O9w6Ozm7zF/72AobSen8ix1qHtl+mDwncCA24A//Fs/1yFffCN0KDMprS0tf+CgOaXo2eVT4r/DX+FWYZZjkyjULRcvW6sdq5+roWrjaqUp5qkw7qmlL6V2IWqeatx502ne4+Ep6bb/5qAn6OinqWWvZm/j8WG8X/tbuhYyFHPMr8hqxWWEYA6elFnK2tWW0dPTFxhR1wsXyVs/zl/YyBgH07/b38gQ01nXnlWok+nYqtrrXimhaSV2+Ohm6WUqI3BiuV9a2FqUXZffWuAb4VsgX1yaE9Z/3B/P1tjY11sVXhRhFKSVukoim+FWH55e31/gXWESWlYekCBPowkniSo/11/4Dy7VbBVyhAA/35t/+iHqHSzhKKPpJ6Wp4SwcKdfnViNSn5TblheaFd7R5FZIAD/r3D/aImYeph/mISWiJWMkZCOlImVhZd/l3uXdpVyk22Qa41oiGaEZn9memh2aXJtbnBqdWl5Z39ng2eIaYxrkW6TcQIBBQD/LXL/i4N/fWt9j4SDfwIBIgD/a3L/x4LVaP8NgVzCb4qEfHhHNf9Zf/9Sf1pIYUB7an1/e4hGhCydLa4NzHR7hqV+4Gz/p4CBqomnk6Ofn6WXrY1gb1pjdGh/a4dwm2THVQMBnAD/Om//ZIKfu+//o4CUrIajg4GAhXmmdI8V1myoeqyGrZKpm6Gjm/+QgL+vpYyWhXqJfJKEjoeOi46PjpGTn5Chh5aElIGTfZZ6i3eGdYJsen1+maCxqrmi06bGmoB+upTsndaMv4G+eNNq+UqrZIB+7zvUNqdMlFiUQYc5eCVtQ2JHWEv/eH//c39rWnxpjF+RbKdjqm//loBlpmuhYJxWcYh0gHR6cHFyaHZheFKBUYVgimeMb4l6in6KhI6NiI2Km4agga58oIhohjtwJ1EVMw8hHRMzHFQTZzl7BotSj1qWcY5xo32tibF+gYF/g5SdvqS2/6eA/66At8mChp7Kgq54q22nY6Jam1uLPX//dH9u/2F/g1l6f4F/gHt/b3pRcVlnX19rW3VXfVSS/1l/gB54WXVNYkVjYFxoKmEfeDmGVYsvoje4YKNopGi/f8IEASAA/zFx/zWKiHaFdYR0gXN/c3xzenR5dnZ2dXl0enN9c39zgnSEdoV2iHmJeop9i3+LgouEioWIiIiJhYqEi4GLf4t8inoEARYA/+Rw/yaGd2dzZW9mbmx0d3h8eX97gXyEfoaCk4WSi5mPmIuOj4uGgoV/g32CeoB4BAESAP8Udv/BgoRrgWF6YXhsdXN5fXeBeIV4kHuVf5GCmISPiI6HhYd/hH0HAiAA/xhx/0uKk3GRboxriGmDZ39neWd1aXBqbW5pcmh2Znpmf2aEaIhrjW2QcpN2lXuXf5eFl4mVjpSRkJWMloiYhJh/mHogAP9Fcf8XinqKeYl2iHaFdIRzgnN/c310enV5dnZ5dnp0fHN/c4FzhHSFdYh2iHmKeot8i3+LgYqEiYWIiIWIhIqCi3+LBwIbAP8Qcf80hnpqd2huXWtfcG1wb3BzcHdsenWCd4Z5kn6PgZOIn5Stk52Xf5SljJCBgJKEiXyHeIRzgWgWAP/ccP8OhoeXgI5+hnyEe4F5f3h8b3NzcG9mc2V5bHxrgHiCeoN9hX+GgoqHkJKPmAcCGQD/J3b/t4KBeoJefVB4XnRjdnFwcXR6dIB1hHKPdJd5nn2thqyInYyWjo2KhIp+jXaAfYd1gH0SAP8Zdv+tgnqTdot6gXd/d3l2cHpvfGZ/bYNphm6GeYd9hYGJi4aShJ0JAAi6AP8+iv9ph5FHn0j/mID/Sn+nRZ5Alih/FFf/Ln97JJEexv9Nf4tUf1hyaXZ5/3d/amh3XGZYRXFRe1CHN5dBsjXBQMpS1WPierKHqZCemo+jiP+VgI6ol5arjcmA23P/CYEe+mCUQZZcsli9Z95x4X/ciNOT5KHcrOnA/4CA4P+KgPS0tqC1h6h2oFawPqU7jv95f39ThEWXVaRW1IKhho6wrcSg/62AtLiXyLeeo5elkKmHqXjDZb1JyVKqg6Ry+oGxiKyOqJ277f+mgKbMltCH73fbbdpm2F7TV89btkXBTKw0rkCZQJA7hDt7Pm9AZkZcTFFUSGRCdFJ9TIJHt//9fn5DdWZpa1d0On86iGKUK5n/d3+J/2d/ff9/f2cLUlNmXmByYYVZl1u7Tb9dvW//k4BxxXCvbbBloWSKb4FucWYGME5JbVR4VIEjkz2PXXpyd35sjm+ifb5vk3ODaH8zYlRiPkRJYjV8Vo5wjXaNcqqF5JPFyf+4gI2+f6JywVjSRMhJqy2pVIs9iCR6V3UbT0hVLyhcRG9XeVgNAP8kk/+miJehtbSRjI59gE4+//5+YUttg2K0dLN/rYusEAD/zpL/NoiLPH1NcU9kYG2OPv+ggBz/poBps3vTjbGUn42BjXevPcL/dn8PAP8/kv+lh3V1UXVbiF2ZKf+MgG6rf5eJkY+KlIWXe4t1/4iA/0R/jVsKAP+6kP/Bh/9xgf/mfoFwdHsLrDCtSqUv0VDMgIsNAP+Jj//5hNxbpWOiUnxzRUdZOHd/eYZpwWH/goBxnYCLEQD/ro3/loKmeKRlllqITXNXXldaaVR2Qor/Rn/JZpB7iIOMm5fKovGlDgD/XYz/KIajDo5mpFZ9b1OGR5VTlmaecbKFsoqTk4qpegEFVwD/cJP/K4dwVnZSfU2MBHxofn9+f31/fn9+f35/fX9weXSAWY05qBrDfoB+f36AQpN+if+Pfv8agXh+cZt/gH6AfoB/gH6A/09//46AS7BjpH2PhIKZf852gX+Af4B/gH+Bf4CAgH+AgICAf4CAgICAf4CAgH+Af4G2eMR/p4qVk4mYgLtH/wOBfLeBsoqsmryqtrKtuKK+mMCPw4PDer5uvmXKULJSuT2jSKcvoCuYJpEkhyN3D2guWDIR/1p/DQD/lJP/14h+sHCBbXJJSmddYkJzUn9RikucSpF7nbMQAP+dkv+Bh5Fwmp6Nr4Gxc8JC/5mAPP+KgE/BcYdxfWpfcU2DK5VL4v9afw8A/2uR/0CI1f90f6Flo3atiYmJg5Nxo/94f/+8gHOJZ4NqeW90dW1/ZyAA/8uR/+aKdpRzk26QbIxpiGiEaIBnemp2a3NubnJsdml6aH5ohGeIaotrkG6ScpV2lnqWfpeElIiTi5CQjJKIlYSWgJYCAZgA/5OT/26ENkdGZ/9Tf0o6Xk5ReHB8XYR0fn8+/4CAZc9/07f/3ICIwn/Ac79lvFe1Xp9CpFKQUoZTe2t4XGdjXWpVcVF5UYomnyzb/05/j0CBU3A9WUVDVlR2a4JclV+vf4eFf6XGubeCi1ysWZsio3N8fnh7gXaSUqsDwneFeoqCf4SMb6FrwX3bhqqRqrC1+M6NmH2QdI9dmk6ZT5E5jv9tf41Bjz+hQ7Fno3mljJ2gnquY86z/gYCX/5mAgf+JgHXTZZxqjX1/fX9+fn5/fn5+fn5/fn5+fn5+f35+fX9+f35/fn99fzCIZX96fIFvm1qzTv+xgP9yf4B+f36AfoB+f36NY3h/fnOuMs8ttFnOUfNSioN+hLxrgH6Af4B+5DvFVqVxin6OhYF/gH+Af4B/gX+Af4B/fnGsVLU1mUGGO3dVblVnWQIBKgD/85C6InYdfyCNQZdMpmiiar12gX+Af4B/gI18/4SAbvF8/4eAjemfupykmM/NrsyXvY3Bf9hzwnGpp1u5Z6t6/4eAf8NwwFmoTohed1ZeSUpI/3Z/Cv+Afx4VPiJSGl0DBI8A/wiL/0SG/2h//7aAX7Ztt36nhaaPp6K6z9a2qeOvp4nahMF2qnPRVbVTujamLIw9f1xxQDX/SH9rOXkajFSIcY5xqHDJgrWcwLqqnMucln+Le49rgUCPXJJwhICEdId5+zysU4hsg31/eo1hnf9+f5U9hXiBf393n0+iaZN8qoi7qKW5jsF9q2++I/+ygF/SdNiFrY2tlKmboaKXk4arg6x4rG68WqBfp0mZQos/fz52PEf/JH9/K5kvwP+Af4B/ozWBfn9+jVaLPH8mcT1nQVAyLzFaZkRiFV//eX9xDYL/fH+QcYJ/fn9+f34NnP/3fuAjizV+U3FnaHBWdv9rf29bYGRVbkx3HIQpmzSsPb5MyWe9d8eDro2tprmimJaH/4mAlIiFjJV/pnOqOP+zgG3gg9qn/9KAf+po1mC+EQD/EY7/UIJopFqZWIY3dQ1ZNFxjZ3tyg3aYbv+6gDW8dKqIpJWgp4unDgD/tYz/dYVaqHCYW/Btj1WEa3R0a3lMjUyYYKtot2mreCAA/+6M/5CHfJ52nXCba5dnk2OOYYhggmB8YXZjcGdra2dwY3ZhfGCCYIhhjmOTZ5drm3Cddp58noKdiJuOl5OTl46biJ0EASAA/6+M/+6HhnKDcIFvfW97cHhydXJydXJ4cHtvfW+BcINyhnKJdYx4jHuOfY+Bj4OOhoyJjIyJjIaOg4+Bj32Oe4x4jHUEASIA/2KR/6yKg3WBdH90fHR7dXl2d3d2eXV7dH10f3SCdoN+f3aFfoB4hnmIe4l9in+KgoqDiYWIh4eIhYmDioGKf4p8iXuIeYd3BwIgAP+/jP8BiJNnjmOIYYJgfGB2YXBja2dna2NwYXZgfGCCYYhjjmeTa5dwm3adfJ6CnoidjpuTl5eTm46diJ6CnnyddptwIAD/vIz/wod9j3uOeIx1jHKJcoZwg2+Bb31we3J4cnV1cnhye3B9b4Fvg3CGcolyjHWMeI57j32PgY6DjIaMiYmMhoyDjgcBPgD/tpH/D4uLa4hqhGd+aHpodmlybG5ua3Nqdmd6aIBohGmId4WIe4p8in+KgYmDiIWHh4WIg4mCin+KfYp7iXmId4d2hXWDdIJ0f3R9dXt2eXd3eXZ7dXx0f3SBdIN1hXZ1iXOTdpR6l4CWhJaIlYySkJCTi5SIl4SWfpZ6lXaScg==","DQAEvwD/AF7/F4GUNqc8n16ia6B/nY+dnPj/ooCfm6eTpYnAgf/8gGGEdGleeFuJW5hYol3QTKhvwXHwev8jgZn/x4CJ/xaDgf+FgI7pnOquzbmeoZa4faxkvGCkWp9Aov9rf7hbk2WXa6JzpHurgsiX4aXViYXZVrBdrFCwOp5CoijZ/+F+mkOiSq1QuFjBY8Fzw4C7k7ah/4CA3byfvpLbhMN30GPOU/+6gAX/j4BA12vWd8KC1Y/pouaw8snWy8rSuNufz5bsg/+HgHjDbdpk1mS+Oe4wy0miRJ0Cq//Hfs4gqzu1PdZgumfAZvNt/+SAcb5vp12yOrorpz2MOH8qa0NhTFRUTF1FLP8xf2BESDtEUz5eUnBPdVR/U4dbjluaY51/oWjtZrxUyz7OXP+NgE//9IBX/4GAYbhYsk6qMasonCaLDnspaS9ZJzs3KFMxaEBwP3o7gjubEMv/Un9tTXR8QJAMev9lf10cVkxZUVL/cX//Nn9US/97fwR1gFaeQZgmjCV0Llw2SDMrRh9YF20RfwyXEptCtTqyUaFqg3M5Wf88f008aUBhRlVdXWRZZEB4UiAA/+ds/xGERWxBej+ERZJFn1CnWLBgum27esGEv5G7nrqnsa2muZ+5kr+EvXq5bLlfrlemTp5EkUOEP3o9bUNgRFhOUFcQAP9RZ/9hg4RRegKBAHVYaF5YZWZ9XpZxlnOrh8W0/6yAprWglYp/KwD/R2P/CoWKfYJ0cll3QIM8kDymKKVIrk+1WNJZwnDGfb+OuZ+ys6m+2P+bgLG+sJm0eoZ0eEphKVUyVkpQVDZRLVr/Jn81JmomdEB/PYtAlC6tX5l2/6eAhOyVz6jMxdgBAl8A/xlp/6WCXNZgvE7EUq5OoSulhY6vyf+HgP+ngH+AscaAgLbff4Cs5YCAp/+BgH+Bke5/gICAf7yPbqNko3Crd6p/r4msjsCguqu2w5660v/PgKG5qrKyqrud1JPGf8Fy01fERKFMj1eNQJH/HH+YC5c+nkTBKMNJ3lP/OYEw/FO6YbVczjPFEJpAmiiRJIY7e/95f2gSXy9GIzQsKDMMNRhOFVwpbzx8KIcnk/9xf77/Rn/5MKsumzuHI3pAbEJf/4B/IUhdQ2s7fj2LPZtGplGuXLRkuyAA/4xr/1mErle5X7lsv3q9hLmSuZ+up6awnrqRu4TBer9tu2C6WLBQp0WfRZJBhD96RWxFX1FYV01gRG1Dej+EPZFDnkQBAjQA/+tn/0WLsFSmTJ1Gp/9/f6//DH+cC2aZfoA4uX6ARaN9f0OcfoB+f0GRfn8+h31/fn8+e35/J299fyhjfn8rXn5+MFZ+fklYfn9+flBQfn5/fk41OP+jgGPufMOEw46/lr6rzcfW18PPpdWV8IPYc9ZiIAD/O2f/L4qCnHycdZpvmWqVZZFhjV+HXYJdfF93YXFlbWppb2V1ZHxigmKJZI9llGmZbZ1xn3ehfKGCn4edjZmRlJWPmQEBKwD/RGP/VYR7woe+jKV8inqAi5Ha0//WgP+ggN3QztWOloJ5kmWKdJNxinuTfZKGj47YKKtMo0alMJcqiSd/PXtjTIROZU1AJv9lf1VATEtFXz9wOIE8jiylSaZQr1m2WNYCAs0A/wxh/6iAZqZ1o4ajlaB6in+Aj322o9Kd3ZHoiouOkoHCiIuFcotalH5/dISFiyqjOZX/xn7DLp07pHR5fIGDgnuLXZRMrUnEY7xn7H/yke2m57jfy9PIttCi2YrYcqZvcnxxdXl3dm18dHxlfnGCYYZfkU+XUpJlk2iKdpRwiXqTepF/j4aGhYqPhpSCmX6bgHqHDXD/IH+DP4hWjlegRsM4fpKAfoBvn2XQUb5qwXO+f9iK2JT/2oDJ0aTIra6qqLSpzJ3VhrR4in1/g5t/wXXXZ9RZzlu4U7Im1oCAjpeKnYejgZOBqXrCccFyp3eRbqBsmWqSaolrgW55e4ewyX+AgICuroCAgH+1poCAzqiAgNOggH/Wm4F/14+Af8CDgH+Bf8B3gH+9bYB/gH67YoF/uVuAfsZFgH6YZYVmwDCqM5hClhF/XYtyf0J+fn9+bRB/fVf/f39+flIZf35IH35+TTh/fv95f/9Zf081eXB5gnV5WSlnHXw2g1OLWpNcmWeja/+VgEa+XKRfnlqaQoFSaEZgXTFFFFAVYv97f3D/6nx9/zl/df/dfmUOhD2NVo8ushAA/zJn/++BlqCJpn3+hPx6rXWJdH9eaVhJSv9Uf3c5i1ONaKBomIEDAS8A/0pj/7OHsqXiqP+bgKHyhLRxeG13W3tBhDyNPZRFjWRwaDApIS7/Kn//YH8kK3NteYBtbzkmVjJpL3oSh/9pf36AgGw7xl64cKd2qHu/jv/ggHfxfoR+j3Ovcp9nrGyZbZJ/gIGA/vWqs/+PgP/KgAMBLgD/oV7VXn9ck1+gV8JqyH+xhqyavpqloaG4qb6dwpX/xICxxaV7fIJ9ioXDWtBh/zqBO8Vp1Ft5c4p6gH+kaoxzc3k8dmx9c3AWdCFtLGFIW2+Bf37/BH+dPn1ZdVdrX2MG/15/YWIEASAA/9Bm/7KKhnKEcYBwfnB6cXhydnR0dnJ4cXpwfnCAcYRyhnSIdop4jHqNfo6AjoSNhoyIioqIjIaNhI6Ajn6Neox4inYEARkA/2Zl/6KHh2aLR4NGfmV8aHdjd3N2eHZ9e4F0jm6garlxwXyigI6Cloebh4uIhoiBinqOb4ltBAEaAP+/Yf8choB/knGJfoODkWuRZoB+h2yFZ4FqfXN8dXl3eXpyfnCEdYZ1iXGRdJV2lnuWfo2Bi4WNBwIgAP8MZ/+0ipRpj2WJZIJifGJ1ZG9lamllbWFxX3ddfF2CX4dhjWWRapVvmXWafJyCnImaj5mUlZmRnY2fh6GCoXyfd51xIAD/3Wb/iIp+jnqNeIx2inSIcoZxhHCAcH5xenJ4dHZ2dHhyenF+cIBwhHGGcoh0inaMeI16jn6OgI2EjIaKiIiKhoyEjQcBMgD/vGX//IeHbYxXjT2EPH1VfWt3W3RhcGdub2x4a4F0g2uNdIp3ioN9iIGIhoeLh5uCloCZe7hzt3eYdZR1kXCPdIR2fXZ4d3N3Y3xofnN9nIO9h6OGkYl8ioKRsX6CkIWTfZR1lGySZQcBMQD/qmH/LYaVbn5/dnZ5cX1zgHGDaIhoimmNbYl1iXiOeoyAhYSFh4KJgYt9lHmXd5KXUoxfi0+BU3xleGp0b3h5b3htf2uEdYRqjnSIa5ZsmWesba94n3ydgI2CmYKKiJGFh42JjIIIAAL4AP/fiv+sgaJFqkesUbZUtl7OXNRj/w6BQd1z232/hNCSxWrZd9eH0pjNqMO1t8KpypjRhK2GhLt1qXDNUa1S/4GA/2p/xke7Yaly2nWthL6SqJOkmZ+fmqOUqI2pidpw1lvQI/+bgGK7bLx7w47ZmL6YqbzBzq7Vl9yD2HPjWcpQ1Tf/AYH/8X7FS7hju3HAfsKL1KG7o6WdsLGot6C7mtiFhIp8tUfIR7xgv2vGe66G/+KAzaN/k3eYV4pCg/8Nf4YyjDmdK6g0wyzVNeJE1F+/ccN91Y++l82txri6xK3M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aXBXf1CGaSAA/4px/1CGfJt3mnGZbZVokWaMY4digmJ8Y3dmcmhtbWlxZXdkfGOCY4dkjWWRaZZtmHKbd5x8nIKbh5iMlpGRlY2Zh5oDAjYA/1Fsr1eFQptLrlm4bqx1rH3Gj9SavrDKv8TGueG5z5/WldiG23rUbNNfzVHDRZtdgnyJc1WIU4BUd1ZvWmZfYGVZbVZ0PIJRi1SmI5tgpmirc8N+aHGBf4F/gH+OgVRkV3BPdVp//zd/ozqAPHT/U39LIAD/Wm7/VoJ1nnCca5hmk2KOYIlfgl98YHVicGZra2ZwYnVgfF+CX4lgjmKTZphrnHCedZ98n4KeiZyOmJOTmI6ciZ6CnwQBIAD/bnH/aYaGc4NxgHF+cXtxeHN2dHR2c3hxe3F+cYBxg3OGdIh2iniLe41+jYCNg42Gi4iKioiLho2DjYCNfo17i3iKdgQBIAD/DG7/kYKDcIFvfW97cHhydXJydXJ4cHtvfW+BcINyhnKJdYx4jHuOfY+Bj4OOhoyJjIyJjIaOg4+Bj32Oe4x4jHWJcgcCIAD/X3H/t4aRaY1lh2SCY3xjd2RxZW1paG1mcmN3YnxigmOHZoxokW2VcZl3mnybgpuHmo2ZkZWWkZiMm4ecgpx8m3eYciAA/3px/0GGfo17jXiLdop0iHOGcYNxgHF+cXtzeHR2dnR4c3txfnGAcYNxhnOIdIp2i3iNe41+jYCNg4uGioiIioaLg40HAiAA/0Fu/5KCjmKJYIJffF91YHBia2Zma2JwYHVffF+CYIlijmaTa5hwnHWefJ+Cn4mejpyTmJiTnI6eiZ+Cn3yedZxwmGsgAP8Qbv+CgnuOeIx1jHKJcoZwg2+Bb31we3J4cnV1cnhye3B9b4Fvg3CGcolyjHWMeI57j32PgY6DjIaMiYmMhoyDjoGPCAAC4gD/743/jISeYMVL5lbybL1/yIfums6jxbWpsarMl72Q3ITFe/+6gIPAmM6gsaCgtaa+n8CWwY3CgsF7wHLYYL9dgHJadixcWWdJUFJJaFhvVnlWgFOJVNv/K3+LV4JYdkQ7/2B/bDh+LZv/P39/V3dgaHBhfyKSUX1WalNLbFF0U31Qg1OLVpNZuTzKTqttqnTGfriTsa+UqJz/oICUmp2LObF3jISVnpXPl9yKuH+ud6RqjXCUU4RLeWlkYl5y1k3/nIAV3EjiTedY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"]
function addWings(parent,light,i){
  const g=new T.Group()
  g.name='記念撮影の両翼'
  const layout=wingLayout[i],skew=layout[3]
  let vertices=[],colors=[],indices=[]
  const rgb=[[[78,86,99],[251,2,10],[1,143,237],[189,207,232],[1,125,194],[163,184,216],[146,154,166],[219,232,248]],[[96,107,122],[242,18,36],[1,119,214],[214,224,242],[1,105,188],[171,184,211],[146,154,166],[254,254,254]]][i]
  const point=(x,y,z,ink)=>{
    vertices.push(x,y,z-skew*x)
    colors.push(...rgb[ink])
  }
  const finish=(kind,name)=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,light.material(kind,null,kind===11&&!i?[1.33,1.28,1.21]:[1,1,1],true))
    mesh.name=name
    g.add(mesh)
    vertices=[];indices=[];colors=[]
  }
  const V2=(x,y)=>new T.Vector2(x,y)
  const rim=(a,b,ink)=>{
    const n=a.length
    for(let j=0;j<n;j++){
      const k=(j+1)%n,base=vertices.length/3
      for(const v of [a[j],b[j],b[k],a[k]])point(...v,ink)
      indices.push(base,base+1,base+2,base,base+2,base+3)
    }
  }
  const raw=atob(wingContours[i])
  let cursor=0
  const byte=()=>raw.charCodeAt(cursor++)
  const word=()=>byte()+(byte()<<8)
  const change=()=>{const c=byte();return c===255?word()-32768:c-127}
  for(const [z] of layout[4]){
    let pieces=byte()
    while(pieces--){
      const ink=byte(),loops=[]
      let rings=byte()
      while(rings--){
        let n=word(),x=0,y=0
        const loop=[]
        while(n--){x+=change();y+=change();loop.push(V2(x*.0005,y*.0005))}
        loops.push(loop)
      }
      if(!ink){
        for(const loop of loops)rim(loop.map(p=>[p.x,p.y,z+.006]),loop.map(p=>[p.x,p.y,z-.006]),0)
        continue
      }
      const triangles=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
      for(const s of [1,-1]){
        const b=vertices.length/3
        for(const loop of loops)for(const p of loop)point(p.x,p.y,z+s*.006,ink)
        for(const [a,c,d] of triangles)indices.push(b+a,b+(s>0?c:d),b+(s>0?d:c))
      }
    }
  }
  finish(11,'東西別の切抜きと彩色')
  // 敷板の丸い端は歩行床と同じ半径。裏面の支えの位置と長さは各列で別。
  function extrusion(loop,bottom,top,ink,edge){
    const a=loop.map(([x,z])=>[x,top,z]),b=loop.map(([x,z])=>[x,bottom,z])
    const start=vertices.length/3
    for(const p of a)point(...p,ink)
    for(let n=2;n<loop.length;n++)indices.push(start,start+n,start+n-1)
    rim(a,b,edge)
  }
  for(const x of layout.slice(0,2)){
    const loop=[]
    for(const s of [1,-1])for(let n=0;n<=32;n++){
      const t=Math.PI*(n/32-.5)
      loop.push([x+s*(.9+.60*Math.cos(t)),layout[2]+s*.60*Math.sin(t)])
    }
    extrusion(loop,0,boardTop,5,6)
  }
  for(const [z,,,posts] of layout[4])for(const [x,y] of posts){
    extrusion([[x-.016,z-.039],[x+.016,z-.039],[x+.016,z-.006],[x-.016,z-.006]],boardTop,y,6,6)
  }
  finish(10,'金属の敷板と支え')
  parent.add(g)
}

export function monumentAt(x,z){
  if(sculptureAt(x,z)||bloomAt(x,z))return true
  for(let i=0;i<2;i++){
    const [px,pz,theta,,d,,,cx]=poses[i]
    if(Math.abs(px-x)>6||Math.abs(pz-z)>6)continue
    const a=T.MathUtils.degToRad(theta),c=Math.cos(a),s=Math.sin(a)
    const u=(x-px)*c+(z-pz)*s,v=(z-pz)*c-(x-px)*s
    if(Math.abs(u)<d*.5+.224&&Math.abs(v)<d*.5+.224)return true
    if(hitsWing(i,u,v))return true
    const sign=i?3.2:3.56
    if(Math.abs(u-cx)<1.044&&v>sign-.718&&v<sign+.177)return true
  }
  return false
}
export async function monuments(scene,light,letters,ground){
  const [refreshSculptures,statues]=await Promise.all([venueSculptures(scene,light,ground),Promise.all(["welcome","joy"].map(surface))])
  const entries=[]
  const film=light.material(13,null,[1,1,1],true)
  const craft=light.material(10,null,[1,1,1])
  const solid=light.material(5,null,[1,1,1])
  const wood=light.material(15,null,[1,1,1])
  const paint=light.material(5,null,[.056,.076,.118])
  const near=V()
  for(let i=0;i<2;i++){
    const [x,z,theta,h,bottom,top,depth,cx]=poses[i]
    const g=new T.Group()
    g.position.set(x,0,z);g.rotation.y=-T.MathUtils.degToRad(theta)
    g.name=i?'ミャクミャク　ワクワク（二次創作）':'ミャクミャク　いらっしゃい（二次創作）'
    addWings(g,light,i)
    const face=new T.Mesh(statues[i],film)
    face.position.y=h
    g.add(face)
    const base=light.material(5,null,i?[.931,.933,.926]:[.09,.115,.163])
    // 各台座の上下の外形は異なる。四角錐台の上端の四辺を照明架台に合わせる。
    const deck=.018
    const taper=new T.Mesh(new T.CylinderGeometry(top/Math.SQRT2,bottom/Math.SQRT2,h-deck,4,1,false,Math.PI/4),base)
    taper.position.y=(h-deck)*.5
    g.add(taper)
    const frame=batch(g,craft),boards=batch(g,wood),blocks=batch(g,solid)
    const source=batch(g,incandescent(light,i?[.842,.942,1.]:[1.,.794,.528],3.37,.889))
    blocks(0,h-deck*.5,0,top,deck,top,i?0xf1f2ee:0xbb1b38)
    for(const sign of [-1,1]){
      frame(sign*(top-.021)*.5,h-.01,0,.021,.02,top,0x60646b)
      frame(0,h-.01,sign*(top-.021)*.5,top-.042,.02,.021,0x60646b)
    }
    const emit=(a,b,p,q,r,d,angle)=>{
      const point=pos=>g.localToWorld(V(...pos)).toArray()
      const ax=V(...angle).applyQuaternion(g.quaternion).toArray()
      light.rig.line(point(a),point(b),p,q,r,d,ax)
    }
    // 天端にある上向きの灯具。色味・光量は現地の昼夜写真から推定。
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=a*(i?.917:1.096),v=b*(i?.931:1.114)
      const size=i?.315:.42,ang=Math.PI*.25
      frame(u,h+.009,v,size,.018,size,0x535860,ang)
      frame(u,h+.021,v,size-.024,.006,size-.024,0xafaeb4,ang)
      source(u,h+.029,v,size-.066,.01,size-.066,0xfffcf7,ang)
      const flux=i?[1.733,1.934,2.304]:[2.989,1.821,.958]
      emit([u-.108,h+.062,v],[u+.108,h+.062,v],flux,7.105,.682,0,[-a*.689,1.28,-b*.821])
      for(const du of [-1,1])for(const dv of [0,1]){
        frame(u+du*(1-dv)*(size*.5-.018)*Math.SQRT2,h+.025,v+du*dv*(size*.5-.018)*Math.SQRT2,.009,.003,.01,0x545459,ang)
      }
    }
    if(i===0){
      // 木札の前面に文字を組む。短い名称と札の文言を区別する。
      const u=1.127,v=.493,w=.385,a=1.199
      boards(u,h+a*.5,v,w,a,.164,0xe4b477)
      const sign=channel(g,letters,light)
      Array.from('いらっしゃいませ').forEach((s,j)=>{
        const sm=s==='っ'||s==='ゃ'
        sign(s,V(u+(sm?.014:0),h+1.023-.134*j+(sm?.013:0),v+.0828),V(0,0,1),sm?.134:.171,sm?.103:.13,.004,paint)
      })
    }
    const panel=new T.Group()
    const height=i?.764:.798,angle=i?-.214:-.196
    // 前後の脚は板の傾きに合わせる。座標原点は正面下端。
    panel.position.set(cx,.006,depth)
    panel.rotation.x=angle
    g.add(panel)
    const topY=height/Math.cos(angle),thick=.066
    const slab=new T.Mesh(new T.BoxGeometry(1.618,topY,thick),i?light.material(5,null,[.964,.966,.957]):wood)
    slab.position.set(0,topY*.5,-thick*.5)
    panel.add(slab)
    const mark=channel(panel,letters,light)
    mark('OSAKA,KANSAI,JAPAN',V(0,topY*.568,.0007),V(0,0,1),.876,.057,.0014,paint)
    mark('EXPO2025',V(0,topY*.367,.0007),V(0,0,1),.986,.141,.0018,paint)
    // ゲート側からの反射光を広い面光源として近似。案内板の下と日陰に届く弱い光だけを足す。
    emit([-1.36,2.27,depth+1.69],[1.36,2.27,depth+1.69],i?[.985,1.044,1.169]:[1.112,.981,.825],9.5,1.96,0,[0,-.27,-1])
    const shelf=.524
    for(const u of [-.693,.693]){
      const top=panel.localToWorld(V(u,topY*.839,-thick))
      g.worldToLocal(top)
      const mounting=V(u+cx,.026,depth-shelf)
      frame.bar(mounting,top,.039,0x777a83,.037)
      frame(u+cx,.016,depth-.288,.071,.028,.512,0x888b8f)
    }
    blocks(cx,.006,depth-.035,1.613,.012,.081,i?0xd5d7d7:0x9f815e)
    for(const part of [frame,boards,blocks,source])part.add()
    g.visible=false
    scene.add(g)
    entries.push(g)
  }
  function update(p){
    refreshSculptures(p)
    let close=false
    for(const g of entries){
      const d=g.getWorldPosition(near).distanceTo(p)
      g.visible=d<174
      close||=d<36
    }
    return close
  }
  return {entries,update}
}
