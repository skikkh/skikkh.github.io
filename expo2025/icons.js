const paths={
  mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6M22 9l-6 6',
  more:'M5 12h.15m6.78 0h.15m6.78 0h.15',
  clearView:'M3 3l18 18M4 7c-1 .9-2 2.4-3 5 4 7 10 9 15 6M8 5c6-2 11 1 15 7-.8 1.7-1.9 3.1-3 4M9 10a3.6 3.6 0 0 0 5 5',
  sliders:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 0-4 0 2 2 0 1 0 4 0ZM18 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0Z',
  down:'M5 9l7 7 7-7',
  grip:'M9 4v.2m0 7.8v.2m0 7.8v.2M15 4v.2m0 7.8v.2m0 7.8v.2',
  mini:'M3 13V5a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v4M8 19H4a1 1 0 0 1-1-1v-2m9-4h10v8H12Z',
  rain:'M5 16C0 14 2 6 7 7c1-6 10-5 11 1 6 0 6 8 1 8M8 14l-1 3m6-3-2 6m7-6-2 6m-10 0-.3 1',
  haze:'M2 16h15M6 20h15M8 12h14M2 8h1c1-5 7-6 10-2 4-2 8-.4 9 2M2 12h2',
  moon:'M20 15a9 9 0 0 1-11-11a9 9 0 1 0 11 11Z',
  dream:'m10 4 1.9 6.1L18 12l-6.1 1.9L10 20l-1.9-6.1L2 12l6.1-1.9L10 4Zm8-2v5m-2.5-2.5h5M20 15v6m-3-3h6',
  camera:'M5 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm10 4 6-3.5v11L15 14 M6 9h2',
  fire:'M12 13V8m0-4v-2m3 8 3-4m2-2 .6-.5M9 10 6 6 4 4m12 9 4-1m-12 1-4-1m11 4 3 2m-9-2-3 2m6-1v5M3 8l-1-.5M21 8l1-.5',
  pin:'M19.7 9.8c0 5.8-7.7 12.1-7.7 12.1S4.3 15.6 4.3 9.8a7.7 7.7 0 1 1 15.4 0Z M15 9.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5',
  sunset:'M2 17h20M5 21h14M6 17a6 6 0 1 1 12 0M12 7V3m-2 2 2 2 2-2M3 9l2.3 2.3M21 9l-2.3 2.3',
  swap:'M2 8h17l-4-4m7 12H5l4 4',
  music:'M9 17V5l12-2v12M9 17a3.5 2.8-18 1 1-6.7 1.8A3.5 2.8-18 1 1 9 17M21 15a3.5 2.8-18 1 1-6.7 1.8A3.5 2.8-18 1 1 21 15M9 9l12-2',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.6',
  full:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',shrink:'M9 3v6H3M21 9h-6V3M3 15h6v6M15 21v-6h6',
  drone:'M3 5h.2M8 3.2h.2M13 6h.2M18 3h.2M21.2 7h.2M6 9h.2M10 10.5h.2M16 9h.2M20 12h.2M3 14h.2M8 15h.2M13 14h.2M17 17h.2M12 20h.2',
  blue:'M12 2c1 0 1.5 1.6 1.5 3v4l8 5v2l-8-2v4l2.5 2v1l-4-1-4 1v-1l2.5-2v-4l-8 2v-2l8-5V5c0-1.4.5-3 1.5-3Z',
  fountain:'M2 21h20M6 17c0-3-2-5-4-4M9 17C9 9 4 6 2 9M10 9Q9 3 6 3M12 17V5M18 17c0-3 2-5 4-4M15 17c0-8 5-11 7-8M14 9q1-6 4-6',
  rainbow:'M2 18v-2a10 10 0 0 1 20 0v2M5.6 18v-2a6.4 6.4 0 1 1 12.8 0v2M9.2 18v-2a2.8 2.8 0 1 1 5.6 0v2',
  air:'m12 3 10 5-10 5L2 8 12 3ZM2 12l10 5 10-5M2 16l10 5 10-5',
  walk:'M15.7 4a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0M5 13l2-4 5-1 3.5 4L19 13M12 8l-2 6 5 3 1 5M10 14l-2 5-4 2',
  map:'m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3V6ZM9 3v15M15 6v15',
  play:'M7 4.6c0-.75.83-1.23 1.48-.84l12.05 7.41c.63.38.63 1.28 0 1.66L8.48 20.24A.98.98 0 0 1 7 19.4Z',
  pause:'M8 5v14M16 5v14',restart:'M4 5v6h6M4 11a8.3 8.3 0 1 1 1.3 6',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  reset:'M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 2v4M12 18v4M2 12h4M18 12h4M12 11v2',
  label:'M3 4h18v13H10l-5 4v-4H3ZM7 8h10M7 12h7',
  x:'M5 5l14 14M19 5 5 19',left:'m14.5 5-7 7 7 7',right:'m9.5 5 7 7-7 7',up:'m5 15 7-7 7 7',back:'M4 12h16M11 5l-7 7 7 7',
  sound:'M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8M19 4.5a10.5 10.5 0 0 1 0 15',
  list:'M4 6h.1M4 12h.1M4 18h.1M9 6h11M9 12h11M9 18h11',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  arrows:'m9 5 3-3 3 3M5 9l-3 3 3 3M19 9l3 3-3 3M9 19l3 3 3-3',
  compass:'m12 2 9 20-9-4-9 4 9-20Z'
}
export function icon(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24')
 svg.setAttribute('aria-hidden','true')
 svg.setAttribute('class','i-'+key)
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',paths[key])
 svg.append(path);return svg
}
export function icons(){
  document.querySelectorAll('i[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)))
}
