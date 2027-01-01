// 後から単独で読み込む館（インドネシア、オランダ、くら寿司、月化粧）のための口。
// 本体の輪郭の仕組みを二重に読み込まないよう、world.js が渡した関数を使う。渡されていない時は、元の画布のまま描く。
export const pen=ctx=>globalThis.expoInk?.(ctx)??ctx
