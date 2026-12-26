const drawings={
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  route:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h7a3 3 0 1 1 0 6H8a3 3 0 1 0 0 6h7"/>',
  clock:'<circle cx="12" cy="12" r="9.2"/><path d="M12 6v6l4 2"/>',
  mountain:'<path d="m2 19 8-14 4 7 2-3 6 10H2Zm5-9 3 2 2-2"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
  link:'<path d="m10 14 4-4m-6 1-2 2a4.24 4.24 0 0 0 6 6l2-2m-4-10 2-2a4.24 4.24 0 1 1 6 6l-2 2"/>',
  arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  compass:'<circle cx="12" cy="12" r="9.3"/><path d="m8 16 2.5-5.5L16 8l-2.5 5.5L8 16Z"/>',
  left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.75 2.75 0 1 1 4.5 2.1c-1.3 1-1.8 1.4-1.8 2.7m0 3v.1"/>',
  full:'<path d="M3 9V4h5M16 4h5v5m0 6v5h-5M8 20H3v-5"/>',
  exit:'<path d="M8 4v5H3m18 0h-5V4M3 15h5v5m8 0v-5h5"/>',
  sunset:'<path d="M2 16h20M5 20h14M7 16a5 5 0 1 1 10 0M12 2v3M4.5 7.5 6.6 9.6M19.5 7.5l-2.1 2.1M2 12h2m16 0h2"/>',
  afternoon:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  dusk_2:'<path d="M19.8 15.3A9 9 0 0 1 8.8 4.2a9 9 0 1 0 11 11.1Z"/><path d="M16 3v6m-3-3h6"/>',
  map:'<path d="M3 5.5 9 3l6 2.5 6-2.5v15.5L15 21l-6-2.5L3 21zM9 3v15.5m6-13V21"/>',
  walk:'<circle cx="14" cy="3.8" r="1.8"/><path d="m5 14 1.5-4 5-2 3.5 4 4 1m-7.5-5-1.3 6.3 4.3 2.7 1.6 5m-6-8-1.6 4L5 22"/>',
  orbit:'<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-28 12 12)"/><circle cx="12" cy="12" r="7"/>',
  play:'<path d="M7 4.5 19 12 7 19.5z" fill="currentColor"/>',
  pause:'<path stroke-width="3" d="M8 5v14M16 5v14"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',
  open:'<path d="M8 16 19 5M9 5h10v10M5 9v10h10"/>',
  eye:'<path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
}
export function icon(s){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+drawings[s]+'</svg>'
}
