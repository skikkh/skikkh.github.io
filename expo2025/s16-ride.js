// 3階を選んだ時の次の一往復。2階へ行く従来の乗り方は変えない。
let event=false
export function planTrip(enabled){event=!!enabled}
export function boarding(){const toEvent=event;event=false;return toEvent}
