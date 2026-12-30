import {rangePrint} from './east-plaza-posts.js'
import * as T from './lib/three.module.min.js'
// 正面の実写から判読できた形と色のみを作図。映像の順序は未確認。
import {modules} from './sign-modules.js'
import {appIcon} from './visitors-imprint.js'
// 日本気象の正面に写る固定帯。入手（左）は41、詳細（右）は37。中央は Visitors アイコン。
const footerSymbols=[[2182411888767,1124501084225,1599902973277,1598943831901,1600539019869,1117608802369,2187570009471,6633310208,413305604824,1213552935198,869387074292,1855067075978,1129804377213,1351856340916,1126565148394,493185116564,1248973781834,497408381998,1230912973289,2026973090878,2025323130744,175964153098,44825231995,2084938308030,479068507246,1499989818428,1244093974488,449048399402,707609274321,223369736883,2073176119491,883085531043,1647729334515,897872857856,94431244671,1725434112065,824246162269,1546359974237,1766804143197,1453196861505,513515188351],[136759709823,70110811713,100245011037,99904853597,100056745309,69873312833,136723125631,530249984,6423996876,53861797257,18045446849,133381743802,66159516641,128195882042,23905917818,42080620971,27976764510,78562166913,130638285659,43427425337,73839531336,11362550162,57519663227,61709567389,126168956099,134361323944,49751930106,69480187677,34153294448,133624297728,117323450239,82011182657,51343960157,5577976669,48657132381,31874135617,120843676287]]
const pillarDetails=[["M288 82 315 83 315 80 290 79ZM227 82 253 83 250 79 229 79ZM222 82 219 79 196 81 196 83ZM162 82 191 83 188 79 166 79ZM284 82 280 78 260 79 257 83ZM346 82 342 77 321 78 321 83ZM383 62 379 65 381 68ZM209 59 208 64 210 65ZM192 58 191 67 200 67 201 64ZM121 58 122 68 128 65 130 61ZM115 58 108 60 107 68 115 64ZM6 61 9 69 13 65 18 66 14 58ZM165 57 163 65 170 66 172 61ZM81 57 79 66 84 67 87 60ZM21 58 25 68 55 65 57 69 61 62 70 68 74 62 73 59 61 61 56 58 45 62 43 58 40 58 33 66 25 57ZM313 56 312 63 317 67 322 64 318 63ZM149 56 150 69 158 61ZM137 56 136 66 139 68 142 61ZM102 56 93 59 94 69 99 67ZM355 55 353 65 358 67 361 58ZM326 56 330 66 333 66 331 62 333 59 343 66 345 61 338 56ZM301 55 299 63 301 66 306 66 308 58ZM286 55 284 63 287 66 294 65 294 57ZM272 55 272 64 277 68 279 66 278 57ZM215 56 214 68 220 67 222 59 228 62 229 67 242 65 246 61 252 68 256 67 253 61 257 56 250 55 246 60 242 56 237 59 233 56ZM179 55 176 58 179 65 182 65 184 57ZM372 54 367 56 369 65 375 59ZM343 38 339 43 345 42ZM24 35 22 42 29 45 27 35ZM5 34 5 43 16 45 16 36ZM263 33 259 39 265 44 266 41 262 37 265 33ZM247 33 244 40 251 44 256 38 252 33ZM133 42 159 43 156 33 148 34 144 41 137 33ZM121 33 121 43 128 44 128 39 124 37 125 33ZM106 34 105 42 114 44 113 34ZM273 32 270 38 275 44 279 44 277 33ZM234 32 231 34 231 41 237 43 240 35ZM217 33 218 43 225 43 227 35ZM206 32 204 38 210 44 211 36ZM173 34 174 43 203 42 195 32 191 33 188 38 183 33ZM57 33 67 43 73 39 77 44 86 43 89 39 97 45 99 43 98 33 89 38 86 34 77 34 74 38 70 34ZM40 32 35 36 37 42 42 45 42 37 45 34ZM421 31 419 38 429 41 431 33ZM406 31 405 40 414 41 415 32ZM379 37 380 40 390 40 396 43 387 31ZM370 31 367 40 374 44 376 42 373 38 375 32ZM355 31 352 37 359 44 360 32ZM312 42 325 40 331 43 335 33 328 31 322 36 316 31ZM302 31 299 39 305 44 307 43 304 37 306 33ZM295 32 293 31 289 37 285 33 283 35 285 42 290 37 294 41ZM490 30 488 38 496 39 495 30ZM477 30 475 39 481 41 483 32ZM464 30 460 36 466 42 470 36ZM457 38 453 30 435 33 437 39 442 36 446 40 455 41ZM343 14 338 13 339 16ZM114 8 108 9 105 15 109 18 117 14ZM314 6 312 11 319 16 321 11ZM273 6 271 15 278 16 278 8ZM94 6 91 12 94 17 98 17 100 9ZM65 6 60 16 70 18 72 10ZM21 6 19 8 20 17 30 18 29 8ZM9 6 6 8 5 19 14 15ZM401 5 398 12 402 15ZM365 9 369 16 375 12 390 15 385 5 381 5 378 10 372 5ZM301 5 299 15 303 17 307 11 306 7ZM293 5 287 6 285 16 291 15ZM266 13 260 12 252 5 242 12 238 6 231 8 231 15 238 17 241 13 248 16 261 16ZM131 6 132 18 137 15 145 16 149 12 153 16 160 16 164 12 170 17 174 14 187 13 193 16 200 14 226 16 228 14 226 10 221 10 217 5 213 6 214 11 204 5 201 12 194 5 187 13 183 10 184 5 174 13 171 6 166 7 163 11 158 6 154 8 149 6 142 12 140 11 142 5 139 8ZM78 5 78 12 85 13 85 7ZM55 6 48 7 49 18 56 16ZM493 4 492 12 499 14 499 4ZM466 10 464 4 458 5 458 11 450 6 431 9 415 5 408 9 408 13 433 16 436 13 445 15 453 12 460 15 465 14ZM357 4 351 10 359 16 360 7ZM336 4 326 6 329 16ZM262 5 266 7 266 4ZM480 3 477 10 480 15 483 15 485 6Z","M196 82 221 83 220 80 198 80ZM289 81 289 83 315 83 313 79ZM258 82 283 83 283 80 262 79ZM252 81 248 79 229 80 228 83 252 83ZM190 81 165 80 163 83 190 83ZM321 83 345 83 343 78 323 78ZM340 60 342 65 343 61ZM123 60 123 65 127 65 129 61ZM192 59 191 65 198 67 199 64ZM115 59 110 59 108 65 113 65ZM68 59 66 63 70 67 73 60ZM35 66 38 67 43 63 47 66 57 64 58 61 53 59 45 64 42 59 39 59ZM7 63 10 66 16 64 16 61 10 59ZM313 58 313 63 319 66 320 64 317 64ZM165 58 164 64 170 65 171 61ZM149 58 150 65 153 66 156 61ZM139 58 136 59 138 67 141 65ZM101 58 99 62 94 60 96 67ZM81 58 79 64 84 66 87 62ZM24 58 24 65 30 66ZM227 58 231 61 230 66 241 65 244 62 242 57 237 60 232 57ZM327 56 331 65 333 57ZM300 56 300 64 306 65 307 57ZM286 56 285 64 292 65 293 57ZM272 56 272 62 277 67 278 58ZM248 57 248 63 255 67 252 61 254 58ZM216 56 216 66 219 66 222 57ZM178 56 177 59 182 64 184 59ZM373 55 367 58 369 64 375 58ZM358 55 354 59 355 66 360 64ZM261 38 264 43 265 41ZM24 36 23 42 27 44 28 38ZM75 39 78 44 87 40 85 35 78 35ZM63 36 67 42 72 39 70 35ZM6 35 6 42 15 44 15 36ZM286 34 284 35 285 41 288 38ZM205 34 205 38 210 43 210 35ZM137 34 136 41 141 41 140 35ZM122 34 121 41 126 44 128 41ZM107 34 105 40 112 44 114 38 111 34ZM96 34 91 38 98 43 99 36ZM463 33 465 40 468 39 469 36ZM294 33 292 33 293 40ZM273 33 271 39 278 44 276 34ZM249 33 245 36 245 41 252 43 254 37ZM233 33 232 42 236 43 239 35ZM219 33 218 41 225 42 226 35ZM202 42 195 33 192 33 189 39 186 39 184 35 174 34 175 42ZM156 34 150 34 147 42 157 43ZM40 33 36 37 38 42 42 43 40 37 43 34ZM421 32 420 38 426 40 429 33ZM407 32 406 38 413 40 414 32ZM380 36 381 40 391 39 387 32ZM301 32 300 39 305 42 305 33ZM491 31 489 39 494 39 495 33ZM477 31 475 38 481 40 483 33ZM456 34 453 31 450 33 437 32 436 37 443 35 454 40ZM372 31 368 35 368 41 374 43 372 38 374 32ZM357 31 353 37 359 43 360 33ZM334 33 330 31 322 37 316 32 313 41 318 38 321 41 326 39 331 42ZM255 12 264 14 257 10ZM147 10 144 11 144 15 147 14ZM409 12 414 9 409 9ZM114 9 108 10 106 14 109 17 115 15ZM158 8 152 10 153 15 161 13ZM454 9 449 7 434 10 423 8 417 11 417 14 436 11 445 13 454 11ZM314 7 313 12 319 15 320 11ZM291 7 288 7 285 15 291 13ZM274 7 272 14 278 15 278 10ZM93 7 91 10 94 16 99 16 99 8ZM79 7 79 11 84 12 84 7ZM64 7 61 15 66 12 69 17 71 9ZM21 7 19 9 21 16 28 17 29 10ZM8 7 7 13 12 15 13 12ZM381 6 380 11 388 15 387 7ZM369 6 366 10 371 14 375 9ZM301 6 299 13 304 16 306 9ZM252 6 244 12 246 15 253 14ZM239 7 232 8 233 16 237 16 240 12ZM213 13 215 15 227 14 226 11 221 11 216 6 217 9ZM205 6 202 13 207 15 211 11ZM194 6 190 10 193 15 198 13ZM182 6 176 14 184 14ZM169 6 166 13 171 16 173 13ZM133 6 132 15 134 16 139 10ZM52 6 48 9 50 17 56 13ZM460 5 459 13 464 13 464 6ZM357 5 352 10 359 15 360 9ZM335 5 327 7 329 15ZM494 4 492 11 499 13 499 5ZM480 4 478 10 482 14 484 5Z","M289 82 314 83 313 80ZM228 82 252 83 250 80 229 80ZM220 81 198 81 197 83 220 83ZM164 82 189 83 188 80 166 80ZM281 79 261 80 259 83 283 83ZM344 80 341 78 331 81 324 79 322 83 344 83ZM68 60 67 63 70 66 72 61ZM41 60 36 62 37 66 42 62ZM9 63 15 62 11 60ZM192 60 192 65 197 66 195 60ZM165 59 164 63 168 65 170 61ZM137 59 137 65 141 62ZM113 59 109 61 110 65 114 63ZM81 59 80 64 84 65 86 61ZM242 58 238 61 239 64 243 63ZM250 57 248 60 254 66ZM220 57 216 58 217 65ZM178 57 182 63 183 59ZM373 56 368 57 370 63ZM356 56 355 64 358 65 360 59ZM329 56 327 58 330 60 332 58ZM302 56 300 61 302 65 305 65 307 59ZM286 57 285 63 292 64 293 59ZM274 56 272 60 277 65 277 58ZM122 37 122 41 126 43 127 41ZM24 37 23 41 27 43 28 40ZM76 39 78 43 85 41 85 38 80 36ZM66 36 65 39 70 41 71 37ZM7 36 6 40 13 43 15 38ZM206 35 210 42 210 37ZM176 35 176 41 184 40 180 35ZM137 35 136 39 139 40 139 35ZM108 35 106 40 112 43 113 38ZM95 35 92 38 97 42 98 36ZM273 34 272 39 278 43ZM248 34 245 39 250 43 253 37ZM233 34 232 40 236 42 238 35ZM219 34 218 40 225 41 225 36ZM192 34 191 40 200 41 197 35ZM152 34 149 41 157 42 155 35ZM440 33 437 33 437 37ZM407 34 408 38 414 37 413 33ZM333 33 327 35 328 41 332 39ZM318 33 315 34 314 39 319 36ZM303 33 301 34 302 39ZM493 32 489 35 491 39 495 37ZM455 37 453 32 446 35 452 39ZM423 32 420 36 425 39 428 34ZM390 37 385 32 380 38 389 39ZM373 32 369 35 371 42ZM357 32 354 38 358 42 359 33ZM478 31 476 38 481 39 482 33ZM220 12 218 10 215 14ZM205 10 204 14 207 14 209 11ZM180 10 178 13 182 14ZM153 12 153 14 159 14 158 10ZM107 13 109 16 115 14 113 10ZM422 10 425 13 428 12 427 9ZM134 9 134 13 137 12ZM314 8 314 12 319 14 319 11ZM290 8 286 14 290 13ZM275 8 273 14 276 15 278 12ZM250 8 245 12 246 14 252 13ZM50 8 49 14 52 16 55 11ZM21 8 21 14 27 16 28 11ZM8 8 10 15 12 11ZM382 7 382 12 388 14 388 10ZM302 7 300 14 304 15 306 12ZM239 8 234 7 232 14 239 12ZM193 7 191 12 194 14 196 10ZM169 7 167 13 171 15ZM94 7 92 11 98 16 99 9ZM81 7 79 10 83 11ZM65 7 64 11 69 14 70 8ZM357 6 353 10 359 14ZM334 6 328 8 329 14ZM494 5 492 8 496 11 498 7ZM480 5 479 10 482 12 483 5Z"],["M68 30 84 31 83 29ZM10 30 18 31 17 29ZM91 31 115 30 98 28ZM146 29 136 26 135 28 122 28 120 31 146 31ZM175 26 174 31 182 31 183 26ZM154 31 167 31 166 26 161 28 157 25ZM192 26 194 31 200 31 198 24ZM32 19 32 22 37 25 41 22 49 24 54 22 51 19 42 21ZM8 22 26 24 25 20 10 19ZM59 23 62 25 74 20 62 18ZM78 21 91 23 91 19 83 17ZM124 17 127 20 138 18ZM120 19 118 16 98 19 97 23 107 22 110 19 119 22ZM191 15 177 15 176 19 190 20ZM171 16 162 14 157 18 149 15 145 16 144 20 157 18 170 20ZM197 16 198 20 235 18 233 13 219 14 216 12 207 16 203 14ZM105 4 103 8 106 10ZM68 9 64 4 49 6 53 11ZM40 4 40 8 45 9 44 5ZM8 8 9 11 23 12 25 9 28 12 34 10 32 6 18 7 14 4ZM144 8 166 7 167 4 146 3ZM99 9 96 3 93 3 90 8 87 4 73 6 74 9 84 8 90 11ZM122 5 125 9 139 8 138 4 127 2ZM187 6 202 5 205 7 207 4 205 0 200 0 198 3 191 0ZM171 6 176 6 181 3 181 0 172 0ZM111 0 114 7 115 2Z","M194 26 198 31 197 26ZM61 20 60 23 63 23 64 20ZM44 21 52 22 51 20ZM10 21 11 23 16 22 15 20ZM69 19 68 22 71 22ZM34 19 33 23 38 24 39 21ZM80 20 80 22 85 20 88 23 91 22 90 19ZM117 17 116 21 118 21ZM198 18 205 17 199 16ZM161 16 161 18 170 19 170 16ZM144 18 148 20 155 17ZM125 17 126 19 131 18ZM191 16 177 16 176 18 190 19ZM211 15 215 19 219 17 216 14ZM27 7 29 12 33 10 32 7ZM75 5 75 8 80 7ZM53 8 54 10 67 10 65 5ZM9 8 20 12 24 9 14 5ZM152 5 155 7 161 5ZM132 5 138 8 138 5ZM82 6 89 10 96 8 95 4 90 9 85 4ZM126 3 123 6 125 8 128 6ZM200 0 201 4 206 5 203 0ZM189 6 197 5 195 0 192 0ZM177 0 173 0 173 6Z","M29 7 28 10 31 11 32 8ZM59 7 66 10 65 6Z"],["M47 21 42 10 35 19 24 18 18 11 9 12 7 15 9 22 14 18 24 22ZM62 8 54 11 54 21 60 21 63 18ZM52 0 61 4 64 1ZM22 0 27 4 32 2 32 0ZM8 0 10 6 14 5 15 0Z","M24 19 26 22 30 21ZM8 19 10 21 13 17 18 18 19 16 17 13 14 15 9 13ZM42 12 39 15 40 21 44 21ZM60 9 56 13 56 19 62 17ZM56 0 62 2 62 0ZM9 0 11 4 12 0Z",""],["M177 16 180 20 185 17ZM122 15 119 18 114 16 113 23 119 23 123 19ZM188 13 194 18 208 18 206 14ZM103 13 97 19 100 19ZM57 17 54 9 47 12 17 12 15 14 19 19 34 17 54 21ZM81 5 82 23 90 23 89 11 97 9 97 6ZM137 4 128 5 133 12 124 23 128 20 136 23 133 16 139 11ZM10 4 0 10 5 21 7 13 12 8ZM204 4 204 6 214 6 213 3ZM193 4 193 6 198 5ZM184 5 181 3 178 6ZM106 8 111 10 113 7 122 8 124 5 112 3ZM161 2 161 18 167 18 171 23 168 14 171 0 167 5Z","M129 16 128 18 132 20 132 16ZM17 14 25 18 32 15 31 13ZM54 18 52 11 35 14 36 17ZM131 6 135 12 138 12 137 5ZM113 5 107 8 111 9ZM95 6 81 6 83 21 88 17 85 9ZM10 5 7 10 4 10 5 12 11 7ZM162 4 163 17 167 16 167 10Z","M48 13 47 16 50 17 51 14Z"],["M47 32 45 43 47 43ZM7 21 6 31 11 32 15 25ZM17 11 18 15 15 14ZM45 0 47 9 47 0ZM32 0 24 1 35 10 37 18 35 29 32 30 29 27 29 19 21 19 23 8 14 6 8 9 17 20 22 21 24 30 29 34 25 40 18 40 0 30 0 35 5 39 11 39 12 43 25 43 26 39 31 39 36 35 40 28 40 10ZM10 0 5 0 0 4 0 10Z","M14 40 14 43 24 43 21 40ZM0 31 0 35 6 39 9 38ZM8 21 6 30 10 32 14 24ZM17 10 20 13 18 16 15 15ZM9 9 16 19 20 19 23 14 22 7ZM25 0 35 10 38 19 34 31 28 26 29 20 23 21 24 30 30 33 27 39 30 39 39 30 40 13 31 0ZM10 0 5 0 4 4 0 4 0 9Z","M8 22 7 31 10 32 14 25ZM38 22 36 30 31 31 27 26 28 21 24 21 24 29 30 32 29 39 39 29ZM21 7 9 10 14 15 17 9 20 12 20 15 16 16 17 19 23 13ZM3 4 0 4 0 9 4 6ZM26 0 39 16 39 10 31 0Z"],["M13 4 13 7 23 6 21 3ZM0 0 0 9 8 11 2 8 2 0Z","",""],["M5 0 11 3 15 1Z","",""],["","",""],["","",""],["M25 0 31 2 31 0ZM0 0 0 2 15 1Z","",""]]
// 日本気象の正面写真2枚とナビレンス掲載の15番柱。表示データは1080×1920、固定帯は下端391。
// 位置と外周の白地は正面画像に合わせる。NaviLens、動画中の図柄には転用しない。
function screenType(c,s,x,y,w,h,b=580,ink='#f8fbff'){
 c.save()
 c.font=b+' 72px "A P-OTF UD Shin Go Pr6N","Clarimo UD PE","Hiragino Sans",Arial,"Noto Sans JP",sans-serif'
 c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=ink
 const t=c.measureText(s)
 c.translate(x,y)
 c.scale(w/(t.actualBoundingBoxLeft+t.actualBoundingBoxRight),h/(t.actualBoundingBoxAscent+t.actualBoundingBoxDescent))
 c.fillText(s,t.actualBoundingBoxLeft,t.actualBoundingBoxAscent)
 c.restore()
}
function appFooter(p){
 const white='#f2f6ff',black='#151823',dark='#121522'
 function rect(x,y,w,h,c,r=0){
  p.fillStyle=c
  if(!r)p.fillRect(x,y,w,h)
  else{p.beginPath();p.roundRect(x,y,w,h,r);p.fill()}
 }
 function shape(s,c){p.fillStyle=c;p.fill(new Path2D(s))}
 p.save();p.translate(0,1529)
 rect(0,0,1080,391,black)
 screenType(p,'万博の情報は公式アプリをご覧ください',273,48,538,33,645)
 screenType(p,'For information on the Expo 2025, please see the official app.',155,91,778,27,610)
 rect(33,157,1018,2.7,white)
 for(const [k,x]of [34,516].entries()){
  rect(x,198,129,129,white)
  const grid=footerSymbols[k],d=k?107:108
  modules(p,grid,x+(129-d)/2,198+(129-d)/2,d,dark,white)
  const mark=d*(k?11:13)/grid.length
  appIcon(p,x+(129-mark)/2,198+(129-mark)/2,mark)
 }
 screenType(p,'公式アプリをダウンロード',177,200,303,25,650)
 screenType(p,'Scan here to download',177,233,227,20,540)
 screenType(p,'the official app.',177,256,159,20,540)
 for(const [x,w]of [[176,141],[327,150]]){
  rect(x,281,w,49,white,7);rect(x+2,283,w-4,45,dark,5)
 }
 shape('M201 299Q188 293 188 307C188 314 195 324 199 320L204 319C210 323 212 317 214 313Q206 306 213 301Q208 295 201 299M201 297Q201 290 208 289Q209 295 201 297',white)
 screenType(p,'Download on the',220,290,81,8,510)
 screenType(p,'App Store',217,302,90,21,550)
 shape('M338 287L358 306L338 324Z','#40bbeb')
 shape('M338 287L365 301L357 306Z','#48ae7a')
 shape('M338 324L357 306L365 311Z','#e84a62')
 shape('M365 301L374 306L365 311L357 306Z','#fcd446')
 screenType(p,'GET IT ON',380,290,54,8,540)
 screenType(p,'Google Play',380,302,89,21,540)
 screenType(p,'公式アプリの',662,200,162,26,650)
 screenType(p,'詳細はこちら',663,233,162,26,650)
 screenType(p,'Scan here for details',663,270,206,21,520)
 screenType(p,'about the official app.',663,295,222,21,520)
 rect(906,197,132,132,white);rect(923,214,98,98,'#212033')
 const code=['cpmym','cpycc','pccpc','yyymc','pmycy']
 for(const [i,row]of code.entries())for(const [j,v]of [...row].entries()){
  if(v!=='p')rect(936+j*14.4,227+i*14.4,14.6,14.6,({c:'#0eb8ed',m:'#d11785',y:'#ffdb1d'})[v])
 }
 p.restore()
}
// リング15番柱の来場案内。4月22日公開の日本語の設置事例と同じフレーム。
// 写真の手前の樹や映り込み、別の柱の動画は流用しない。
function pillar15(p){
 const ink='#20273b',white='#fafcff'
 const rect=(x,y,w,h,c,r=0)=>{p.fillStyle=c;p.beginPath();p.roundRect(x,y,w,h,r);p.fill()}
 const disk=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()}
 const shape=(s,c,w=0)=>{const line=new Path2D(s);if(w){p.strokeStyle=c;p.lineWidth=w;p.stroke(line)}else{p.fillStyle=c;p.fill(line)}}
 function trace(n,x,y,w,h,c){
  p.save();p.translate(x,y);p.scale(w,h);p.fillStyle=c
  for(const [j,s]of pillarDetails[n].entries()){
   p.globalAlpha=[.33,.46,.65][j]
   p.fill(new Path2D(s),'evenodd')
  }
  p.restore()
 }
 p.save()
 rect(0,0,1080,608,'#e5f2fa')
 screenType(p,'大阪・関西万博とSDGs',242,42,602,49,670,ink)
 trace(0,80,128,1.83,1.68,ink)
 const colors=['#df3b48','#e6b451','#6ca040','#bb3047','#e9543a','#2eacdf','#fbbc2c','#a8364e','#f27835','#c1317d','#ed9f31','#a88040','#356e45','#2786c1','#5aac4a','#17558a','#263b63']
 for(const [x,y,count,n]of [[372,268,6,1],[140,541,4,7],[89,394,5,11],[717,528,1,16],[717,391,1,17]]){
  for(let i=0;i<count;i++){
   const num=n+i
   rect(x+60*i,y,53,53,colors[num-1],2)
   screenType(p,String(num),x+60*i+3,y+4,num<10?7:12,11,700,white)
   // 写真はアイコンの白い印刷のみ。字列は拡大しても読めない。
   const t=x+i*60
   if(num===1){for(const u of [17,27,37]){disk(t+u,y+26,3.2,white);rect(t+u-3,y+30,6,10,white,2)}}
   if(num===2)shape('M'+(t+12)+' '+(y+29)+'h30a15 14 0 0 1 -30 0',white)
   if(num===3)shape('M'+(t+8)+' '+(y+32)+'h9l4 -7 5 14 6 -18 4 11h9',white,2)
   if(num===4)shape('M'+(t+11)+' '+(y+21)+'l16 5 16 -5v17l-16 6 -16 -6Z',white)
   if(num===5||num===10){rect(t+16,y+27,23,3,white);rect(t+16,y+34,23,3,white)}
   if(num===6)shape('M'+(t+16)+' '+(y+19)+'h24l-4 23h-16Z',white)
   if(num===7){disk(t+27,y+30,11,white);disk(t+27,y+30,6,colors[num-1])}
   if(num===8||num===9||num===11){for(let j=0;j<3;j++)rect(t+13+j*9,y+35-j*6,7,8+j*6,white)}
   if(num===12)shape('M'+(t+27)+' '+(y+32)+'c15 -27 28 25 0 0c-16 -26 -28 24 0 0',white,3)
   if(num===13||num===14)shape('M'+(t+9)+' '+(y+31)+'q17 -16 34 0q-17 17 -34 0',white)
   if(num===15){rect(t+11,y+38,31,3,white);disk(t+28,y+26,9,white)}
   if(num===16){rect(t+13,y+36,28,4,white);rect(t+17,y+30,19,3,white)}
   if(num===17){for(const [i,j]of [[24,26],[34,27],[27,35]]){disk(t+i,y+j,8,white);disk(t+i,y+j,5,colors[num-1])}}
  }
 }
 for(const [x,y,col]of [[561,403,'#796fca'],[634,447,'#eb9932'],[598,517,'#518ccb'],[507,521,'#bf689c'],[482,449,'#5daf77']]){
  disk(x,y,58,col);shape('M'+(x-55)+' '+y+'h110','#ffffff62',1.4)
 }
 for(const [i,[x,y]] of [[539,389],[615,435],[577,497],[481,510],[455,437]].entries())trace(5+i,x,y,1.54,1.36,white)
 // 左の運行表、右の禁止事項3列。
 rect(0,616,528,297,'#e1edf7')
 shape('M34 703L92 653L197 676L222 701V777L165 801L37 769Z','#293349')
 shape('M49 704L96 668L179 684L199 705L179 722Z','#edf4f7')
 shape('M49 716L174 731V772L50 757Z','#8ab8ca')
 shape('M124 719L148 722L176 789L153 784Z','#13848b')
 shape('M184 716L211 703L210 764L185 776Z','#bbd9e7')
 rect(73,715,3,44,ink);rect(104,718,4,52,ink);rect(158,728,3,44,ink)
 for(const [x,y]of [[61,775],[157,793],[206,773]]){disk(x,y,12,ink);disk(x,y,5,'#ccd8df')}
 screenType(p,'e Mover',261,663,174,32,690,ink)
 screenType(p,'Service on',247,716,210,32,670,'#384c87')
 screenType(p,'schedule',260,757,181,32,670,'#384c87')
 trace(1,17,818,1.84,2.3,ink)
 rect(552,616,528,297,'#cc112d')
 for(const x of [658,811,963]){
  rect(x-59,643,118,116,white,4)
  disk(x,700,49,'#b41933');disk(x,700,41,white)
 }
 rect(631,709,56,8,ink);rect(638,706,4,12,ink)
 shape('M634 702Q628 695 634 691Q640 686 633 679',ink,3)
 shape('M812 729Q784 720 793 699L792 684L806 695Q805 680 818 669Q816 683 829 692Q845 714 812 729',ink)
 shape('M811 726Q799 718 812 705Q828 725 811 726',white)
 trace(4,924,659,1.67,1.83,ink)
 for(const x of [658,811,963])shape('M'+(x-32)+' 668l64 64','#b41933',8)
 screenType(p,'禁 煙',595,777,125,35,700)
 screenType(p,'火気厳禁',750,778,117,33,700)
 trace(2,899,767,1.91,1.6,white)
 trace(3,592,843,2,1.97,white)
 // 設置事例の下段1コマ。白い角丸の後ろの赤と青、中央の立像。
 rect(0,921,1080,608,'#0361c9')
 shape('M0 921H535L0 1207ZM1080 1529H664L1080 1303Z','#d01126')
 rect(0,921,1080,608,'#eef9ff',210)
 const red='#c81429',blue='#0963b5'
 shape('M460 1314Q477 1262 511 1270L591 1270Q642 1293 613 1375L618 1490H541V1412L532 1490H448L461 1375Z',blue)
 shape('M471 1382Q507 1394 541 1375V1416L532 1490H448Z','#15518d')
 rect(446,1474,86,21,'#134578',10);rect(541,1474,82,21,'#134578',10)
 shape('M464 1267Q411 1208 427 1174L456 1169L498 1236ZM601 1225L632 1151Q675 1217 610 1253Z',blue)
 disk(544,1163,138,red)
 for(const [x,y,r]of [[422,1169,41],[450,1099,35],[508,1061,41],[567,1020,32],[617,1065,37],[653,1133,40],[661,1198,39],[606,1229,40],[528,1232,38],[489,1235,37]])disk(x,y,r,red)
 disk(545,1170,80,blue)
 for(const [x,y,r]of [[420,1174,16],[507,1060,20],[567,1021,18],[657,1197,19],[479,1242,18]]){
  disk(x,y,r,white);disk(x+3,y-5,r*.55,'#17427c')
 }
 shape('M507 1155Q547 1176 585 1152Q552 1240 507 1155',white)
 p.restore()
}
function pillar37(b){
  // 実写651-1で確認した縦配分。上の小さな明部、中央の青紫の光と下の暗い帯。
  // 696-3の別の番組との時間関係が不明。映像を転載せず、未読の文字・二次元コードを生成しない。
  const fill=(c,y,h)=>{b.fillStyle=c;b.fillRect(0,y,288,h)}
  const lightbox=(x,y,r,center,edge)=>{
    const a=b.createRadialGradient(x,y,0,x,y,r)
    a.addColorStop(0,center);a.addColorStop(1,edge)
    return a
  }
  fill('#111324',0,512)
  fill(lightbox(202,138,193,'#5f6752','#152039'),0,165)
  fill(lightbox(110,102,103,'#473c56','rgba(12,16,48,0)'),0,165)
  for(const [a,y,r] of [[84,45,6],[56,100,4],[165,133,5]]){
    b.fillStyle='#817fcc';b.beginPath();b.arc(a,y,r,0,Math.PI*2);b.fill()
  }
  fill('#191823',165,5)
  fill(lightbox(136,248,186,'#6165ff','#2822d6'),170,172)
  fill(lightbox(42,318,114,'#3837ef','rgba(26,30,168,0)'),170,172)
  fill('#161927',342,170)
  fill('#32364b',346,5)
  fill('#5a6072',379,7)
  fill('#363c4c',393,4)
  fill('#393c4e',421,2)
  fill('#282f40',432,54)
  fill('#131423',487,25)
}
// 主催資料86に載る一覧の一例。870-1で読めるのは横列と右端の画像の並び。
// 撮影日の催事順・開催時刻とは断定せず、開催時刻や未確認のリンクは掲出しない。
function listings(c){
  const row=[
    ['歌い手Ado オープニングスペシャルライブ','EXPO アリーナ「Matsuri」','L','#161628','#534b74'],
    ['いけばなの根源 池坊展','ギャラリーEAST','E','#7e5034','#e3bf84'],
    ['万博サウナ「太陽のつぼみ」','万博サウナ「太陽のつぼみ」','L','#ffa474','#332338'],
    ['Physical Twin Symphony','EXPO ホール「シャインハット」','E','#2c8fc3','#e2d9c9'],
    ['アオと夜の虹のパレード','ウォータープラザ','X','#161736','#14608a'],
    ['点字誕生200年','ギャラリーWEST','L','#fff','#eaf7ff'],
    ['ラジオ体操「TSUNAGU（つなぐ）」','EXPO アリーナ「Matsuri」','L','#c3d7db','#608c9f']
  ]
  c.fillStyle='#26252a';c.fillRect(0,0,1080,1920)
  c.fillStyle='#026a99';c.fillRect(0,0,1080,144)
  c.fillStyle='#f9fcfe';c.font='bold 60px sans-serif';c.fillText('本日のイベント情報',42,97)
  c.beginPath();c.moveTo(790,0);c.lineTo(1080,0);c.lineTo(1080,144);c.lineTo(621,144);c.fill()
  for(const [x,y,r,color] of [[1041,30,49,'#cc213a'],[1023,126,48,'#076393'],[944,44,12,'#ce3549'],[914,118,26,'#0879aa']]){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  row.forEach(([title,venue,zone,start,end],i)=>{
    c.save();c.translate(18,163+i*249)
    c.fillStyle='#16181a';c.fillRect(0,0,1044,121)
    c.fillStyle='#313136';c.fillRect(0,121,1044,120)
    c.fillStyle='#fff';c.font='bold 31px sans-serif';c.fillText(title,17,67,770)
    c.fillStyle=zone==='L'?'#55933a':zone==='E'?'#c13441':'#9964a6'
    c.beginPath();c.arc(57,181,37,0,Math.PI*2);c.fill()
    c.fillStyle='#fff';c.textAlign='center';c.font='42px sans-serif';c.fillText(zone,57,196)
    c.textAlign='left';c.font='30px sans-serif';c.fillText(venue,118,193,664)
    c.translate(807,0);c.beginPath();c.rect(0,0,237,241);c.clip()
    const g=c.createLinearGradient(0,0,0,241);g.addColorStop(0,start);g.addColorStop(1,end)
    c.fillStyle=g;c.fillRect(0,0,237,241)
    if(i===5){
      c.fillStyle='#238db2';c.font='bold 77px sans-serif';c.fillText('点字',39,142)
    }else if(i===4){
      for(const [j,color] of ['#ec7f53','#ffde8e','#8af7ec','#8c83ff'].entries()){
        c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.arc(121,203,155-6*j,Math.PI,Math.PI*2);c.stroke()
      }
      c.fillStyle='#84effe';c.beginPath();c.arc(122,187,26,0,Math.PI*2);c.fill()
    }else if(i===3){
      c.fillStyle='#e0dace';c.beginPath();c.ellipse(120,133,162,53,0,0,Math.PI*2);c.fill()
      c.fillStyle='#715344';c.fillRect(0,166,237,24)
    }else if(i===1){
      c.strokeStyle='#3a563b';c.lineWidth=6
      for(let k=-3;k<=3;k++){
        c.beginPath();c.moveTo(119,182);c.quadraticCurveTo(124,98+k*11,112+27*k,59+9*k);c.stroke()
      }
      c.fillStyle='#473530';c.fillRect(68,178,102,25)
    }else{
      c.fillStyle='#ffffff30'
      for(let j=0;j<9;j++){c.beginPath();c.ellipse((j*37)%235,(j*89)%225,13,82,(i+1)*.44,0,Math.PI*2);c.fill()}
    }
    c.restore()
  })
}
// 4面の構成と固定帯。撮影時に判別できた輪郭と配色を使い、細字の推定や動画の転載はしない。
function notices(c,id){
  const fill=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
  function field(x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x+w*.18,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    fill(x,y,w,h,g)
  }
  function disc(x,y,rx,ry,ink){
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()
  }
  function band(y,ink,max){
    for(let j=0;j<3;j++)fill(60,y+j*28,max*(1-.16*j),8,ink)
  }
  function strip(y,x,ink){
    for(let i=0;i<5;i++)fill(x,y+i*22,203-(i%3)*21,5,ink)
  }
  function hall(x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale)
    fill(0,0,437,106,'#9db6c6');fill(0,68,437,38,'#6d98ae')
    for(let k=0;k<13;k++){
      fill(15+32*k,12,29,70,k%2?'#203f5b':'#31566e')
      fill(39+32*k,0,6,104,'#d6dcda')
    }
    fill(-16,-17,477,22,'#e7edf0');fill(-16,-9,475,11,'#fdfefe')
    c.restore()
  }
  fill(0,0,1080,1920,'#151923')
  if(id===3){
    // 673-0 正面上段の青空、下端の横長の緑色の枠。
    field(0,0,1080,608,['#172342','#5e94c5','#d2e4ed','#7895a4'])
    for(let i=0;i<41;i++)disc((i*193)%1091,108+101*Math.sin(i*.77)+i*5,76+(i%4)*35,29+(i%5)*8,'#eefbff47')
    disc(543,579,631,124,'#28496a');disc(543,567,586,78,'#d5e1ed')
    disc(543,557,519,50,'#a3c7df')
    field(0,615,528,297,['#64b5de','#d1edf2']);fill(544,615,536,297,'#edf2ed')
    hall(38,783,.94);strip(702,586,'#738d9d')
    field(0,918,1080,608,['#b8dbe3','#f0f4ef','#e3eef3'])
    hall(36,1100,.81);strip(1008,646,'#657f89')
    for(let i=0;i<4;i++){
      const x=43+i*255;fill(x,1301,236,181,'#fff')
      field(x+6,1308,224,144,['#bcdeff',['#8baa87','#a4ad9b','#bed499','#95be85'][i]])
      for(let j=0;j<8;j++)disc(x+30+j*24,1394+j%3*12,18,24+j%3*8,'#68986c8c')
    }
  }else if(id===5){
    // 65-0 青い屋内の明暗、中段右の黄、下段の建築の横帯。
    field(0,0,1080,608,['#14223b','#425aa7','#1d407c'])
    for(let i=0;i<16;i++){
      const x=i*68
      fill(x,66+79*Math.cos(i*.51),21,390+58*Math.sin(i),'#9ecbff25')
    }
    disc(573,311,151,159,'#3081ae80');fill(455,301,240,248,'#172f64a1')
    field(0,615,528,297,['#1d6894','#83bad8'])
    fill(544,615,536,297,'#baa247')
    strip(699,612,'#6c6251');strip(710,35,'#9bcbdd')
    field(0,918,1080,608,['#1d92bc','#8dc5dc','#6183a1'])
    hall(19,1220,1.23);strip(1151,685,'#3a7594')
  }else if(id===7){
    field(0,0,1080,608,['#0b2135','#8accfc','#2d3354'])
    for(let i=0;i<5;i++)disc(842+i*64,216+i%3*73,34,121,'#332448b0')
    fill(0,615,528,297,'#e4edf1');fill(544,615,536,297,'#58102b')
    for(let i=0;i<3;i++){
      const x=574+i*162;fill(x,661,120,92,'#f9dcdf')
      disc(x+60,701,28,19,'#bd5364');fill(x,779,120,12,'#d195a8')
    }
    strip(704,213,'#476577');disc(105,759,57,38,'#335066')
    fill(0,918,1080,608,'#e6e9ed')
    c.fillStyle='#152c48';c.font='bold 126px sans-serif';c.fillText('EXPO 2025',98,1128,762)
    band(1246,'#38506c',786)
    for(const [x,y,ink] of [[200,504,'#54cd78c9'],[959,574,'#ff4973c7']]){
      const g=c.createRadialGradient(x,y,0,x,y,321);g.addColorStop(0,ink);g.addColorStop(1,'#ffffff00');fill(0,0,1080,918,g)
    }
  }else if(id===16){
    pillar15(c)
  }else if(id===13||id===14){
    // 609-4 と613-0の上下の白い面と右端の赤紫。反射の強い帯はガラス層で描く。
    field(0,0,1080,608,['#e5e6ee','#f4ede6'])
    band(101,'#a9a3ae',797);band(283,'#bab5b5',615)
    for(let i=0;i<6;i++)disc(847+28*i,532-116*Math.sin(.36*i),25,78,'#8366869e')
    fill(0,615,528,297,'#d8ecf3');strip(681,213,'#5e829e')
    field(544,615,536,297,['#4c476f','#9cc6d8','#7b6999']);strip(701,631,'#cee8ee')
    fill(0,918,1080,608,'#efeeeb')
    band(1046,'#8996a9',571);band(1181,'#a2a9b1',471)
    c.strokeStyle='#9295a8';c.lineWidth=4;c.strokeRect(704,1071,257,257)
  }else if(id===17){
    field(0,0,1080,608,['#15509d','#53b2cf'])
    c.fillStyle='#efcd95';c.beginPath();c.moveTo(0,106);c.lineTo(1080,371);c.lineTo(1080,608);c.lineTo(0,608);c.fill()
    for(let k=0;k<21;k++)fill(39+k*52,303+k*13,6,37,'#85654062')
    fill(0,615,528,297,'#efefe2');fill(544,615,536,297,'#d1e3eb')
    strip(675,127,'#778d9e');strip(699,649,'#539aba')
    fill(0,918,1080,608,'#dce3eb');fill(0,1040,516,131,'#b93854')
    fill(547,1127,533,163,'#5993b3');strip(1077,164,'#ebc5cd')
    band(1352,'#6a8ca5',915)
  }
}
// それぞれの地点で見えるときにだけ作図。同じ筐体の脚と液晶は原稿を共用する。
function bindDisplay(tex,panel,draw,light,anchor){
 const mobile=innerWidth<800||navigator.maxTouchPoints>1
 tex.anisotropy=mobile?4:8
 const set=rangePrint(tex,panel,k=>draw(k===1?(mobile?1:1.5):.25),6.2,9.5)
 const paint=panel.onBeforeRender,here=new T.Vector3(),eye=new T.Vector3()
 function present(r,s,c,g){
  if(anchor)here.copy(anchor)
  else here.setFromMatrixPosition(panel.matrixWorld)
  const dist=here.distanceToSquared(eye.setFromMatrixPosition(c.matrixWorld))
  const n=Math.min(1,light.uniforms.night.value+.67*light.uniforms.after.value)
  panel.material.uniforms.tint.value.set(1-.27*n,1-.295*n,1-.32*n)
  set(dist,true)
  paint(r,s,c,g,panel.material)
 }
 panel.onBeforeRender=function(r,s,c,g,m){if(m===panel.material)present(r,s,c,g)}
 return present
}
function guidePanel(id,scale){
 const face=document.createElement('canvas')
 face.width=1080*scale;face.height=1920*scale
 const pen=face.getContext('2d',{alpha:false})
 if(id===15){
  pen.save()
  pen.scale(face.width/288,face.height/512)
  pillar37(pen)
  pen.restore()
 }
 pen.scale(scale,scale)
 if(id===6||id===18)listings(pen)
 else{
  if(id!==15)notices(pen,id)
  appFooter(pen)
 }
 if(id!==15){
  const glass=pen.createLinearGradient(0,0,1080,258)
  glass.addColorStop(0,'rgba(46,61,82,.19)')
  glass.addColorStop(.42,id===14||id===6?'rgba(208,231,246,.27)':'rgba(239,247,252,.07)')
  glass.addColorStop(.72,id===14||id===7?'rgba(17,31,49,.55)':'rgba(41,62,86,.17)')
  glass.addColorStop(1,'rgba(34,45,68,.08)')
  pen.fillStyle=glass
  pen.fillRect(0,0,1080,1920)
 }
 return face
}
export function guideDisplay(mesh,id,light,w,h,mid,d){
 const tex=new T.Texture()
 const screen=new T.Mesh(new T.PlaneGeometry(w,h),light.material(11,tex,[1,1,1]))
 screen.position.set(0,mid,-d)
 screen.rotation.y=Math.PI
 screen.name='縦型案内'+id+'・正面'
 bindDisplay(tex,screen,scale=>guidePanel(id,scale),light)
 mesh.add(screen)
}

// Inochi-35・Kaze-49 の正面各一場面。表示文・コード・切替時刻は補間しない。
// 資料86の上608・中央2枠297・下608、固定帯391。露出差は保護ガラス側に分離。
function observedNotice(id,scale){
  const source=document.createElement('canvas')
  source.width=1080*scale;source.height=2176*scale
  const c=source.getContext('2d')
  c.scale(scale,scale)
  function block(x,y,w,h,fill){
    c.fillStyle=fill;c.fillRect(x,y,w,h)
  }
  function wash(x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x+w*.18,y+h)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    block(x,y,w,h,g)
  }
  function shape(fill,points){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath();c.fillStyle=fill;c.fill()
  }
  block(0,0,1080,1920,'#182233')
  if(id===4){
    // 緑傘脇。上部は濃紺、中央右は淡い灰紫、下部左に赤紫の区画。
    wash(0,0,1080,608,['#1d3048','#384969','#182438'])
    shape('#53688a',[[0,304],[309,318],[407,552],[0,550]])
    wash(0,616,528,297,['#7684a5','#465a7b','#9baacd'])
    wash(552,616,528,297,['#a0a1bf','#868fac','#728ca1'])
    wash(0,921,1080,608,['#6586ac','#14457b','#4d79a5'])
    block(0,921,496,205,'#95a5c5')
    block(0,1126,496,100,'#532747')
    shape('#26476b',[[499,921],[845,921],[1004,1081],[710,1190],[499,1158]])
    shape('#89a7c1',[[0,1297],[221,1225],[475,1268],[565,1332],[1080,1394],[1080,1529],[0,1529]])
    block(489,1401,506,62,'#375888')
  }else{
    // L07横。上段右端の赤と青の図形、中央右上の青帯。下段コードの模様は未確認。
    wash(0,0,1080,608,['#ecf0fa','#f9fbff','#e4f2ff'])
    shape('#eaacb3',[[676,608],[733,475],[821,389],[907,337],[857,445],[795,522],[815,608]])
    shape('#9c465c',[[738,526],[770,518],[809,574],[790,608],[746,582]])
    shape('#83434e',[[813,436],[837,421],[862,460],[853,483]])
    shape('#567683',[[874,355],[910,330],[924,355],[903,395],[871,391]])
    shape('#4d89b4',[[934,419],[990,466],[1061,526],[1034,591],[956,543]])
    block(0,616,528,297,'#f1f5fb')
    block(552,616,528,297,'#daeff9')
    wash(552,616,528,76,['#82c4ee','#448fc2'])
    wash(0,921,1080,608,['#223249','#394658','#edf6ff','#e8f1fc'])
    block(0,995,1080,534,'#eff6fe')
  }
  appFooter(c)
  // 写真の傘や樹木の像は固定せず、色面を横切る明暗だけを近似。
  const glass=c.createLinearGradient(0,0,1080,id===4?240:35)
  const stops=id===4?[[0,'#a4bde220'],[.31,'#e2edff20'],[.58,'#141e352b'],[1,'#17253660']]:
    [[0,'#182534b8'],[.14,'#29456085'],[.4,'#a1b7e925'],[.7,'#e0f4ff12'],[1,'#448a9929']]
  for(const [x,col] of stops)glass.addColorStop(x,col)
  block(0,0,1080,1920,glass)
  // 同一テクスチャの余白に脚の印刷を格納。発光面とは別の材質で使用。
  c.clearRect(0,1920,1080,256)
  c.translate(25,1940)
  c.fillStyle='#263444';c.font='italic 900 38px sans-serif';c.textAlign='left'
  c.fillText('KEIRIN',48,38,164)
  c.strokeStyle='#216cb3';c.lineWidth=9
  for(const [u,v,a,b] of [[82,132,49,82],[183,100,34,53]]){
    c.beginPath();c.ellipse(u,v,a,b,.48,0,Math.PI*2);c.stroke()
  }
  return source
}

export function observedTerminal(root,light,id,x,z,yaw,mid,offset,foot){
  const tex=new T.Texture()
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function add(name,w,h,u,y,d,kind,left,top,right,bottom){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(left+uv.getX(i)*(right-left))/1080,1-(bottom-uv.getY(i)*(bottom-top))/2176)
    }
    const m=light.material(kind,tex,kind===11?[1.06,1.03,1.03]:[1.55,1.54,1.62])
    const p=new T.Mesh(g,m)
    p.name='縦型案内'+id+'・'+name
    p.position.set(x+s*d+c*u,y,z+c*d-s*u)
    p.rotation.y=yaw
    root.add(p)
    return p
  }
  const screen=add('正面',.6849,1.2176,0,mid,offset,11,1,1,1079,1919)
  const leg=add('脚',.244,.209,.176,id===9?.287:.226,foot,10,25,1940,273,2156)
  const present=bindDisplay(tex,screen,k=>observedNotice(id,k),light,screen.position)
  leg.onBeforeRender=function(r,s,c,g,m){
    if(m===leg.material)present(r,s,c,g)
  }
}
