// Every drawing is 24 by 24, one line weight, in the colour of the text around it.
const DRAWN = {
  // Pages
  today: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="m9 14.5 2 2 4-4"/>',
  items: '<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M4 8.5 12 13l8-4.5M12 13v7"/>',
  bookings: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="2.4"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  customers: '<circle cx="9" cy="8" r="3.5"/><path d="M2.8 20c.5-3.6 3-5.5 6.2-5.5s5.700 1.900 6.200 5.500"/><path d="M15.500 5a3.500 3.500 0 0 1 0 6.500M17.500 14.900c2.200.6 3.500 2.300 3.800 5.100"/>',
  invoices: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.500 8h5M9.500 12h5"/>',
  reports: '<path d="M4 20h16"/><path d="M7 20v-7M12 20V5M17 20v-10" stroke-width="2.600"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.600 2.200c-.8.400-1.100 1-1.100 1.800"/><path d="M12 16.500h.01" stroke-width="2.200"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  // Small marks
  search: '<circle cx="11" cy="11" r="6"/><path d="m15.500 15.500 4.500 4.500"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  minus: '<path d="M6 12h12"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7.500" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',
  text: '<path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M8 9.500h8M8 12.500h5"/>',
  print: '<path d="M7 9V4h10v5M7 17H4V9h16v8h-3"/><path d="M7 14h10v6H7z"/>',
  down: '<path d="M12 4v11M7.500 11 12 15.500 16.500 11M5 20h14"/>',
  back: '<path d="M14.500 6 8.500 12l6 6"/>',
  next: '<path d="m9.500 6 6 6-6 6"/>',
  moon: '<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
  warn: '<path d="M12 4 2.800 19.500h18.400z"/><path d="M12 10v4.500"/><path d="M12 17h.01" stroke-width="2.200"/>',
  // Things for hire
  box: '<path d="M4 8h16v11H4zM4 8l2-4h12l2 4M10 12h4"/>',
  drill: '<path d="M3 6h12v5H3zM15 7.500h3v2h-3M18 8.500h3"/><path d="M6 11l-1 6h4l1-6M4 17h7v3H4z"/>',
  hammerdrill: '<path d="M4 6h9l3 2v3H4zM16 8.500h6M20 7v3"/><path d="M5 11v7h4v-7M12 11v5"/>',
  sander: '<path d="M9 15 6 4h5"/><path d="M8 12h8l2 3v3H6v-3z"/><path d="M4 20h16"/><circle cx="17" cy="9" r="1.800"/>',
  tiles: '<path d="M3 15h18M5 15v5M19 15v5"/><path d="M7 15a5 5 0 0 1 10 0"/><path d="M12 10V6h5"/><circle cx="12" cy="14" r=".8"/>',
  mixer: '<path d="m7 5 9 3-1 7-6 2-5-6z"/><path d="M10 17v3M6 20h12M15 14l3 6"/><circle cx="6" cy="19" r="1.500"/>',
  washer: '<path d="M5 9h8v9H5z"/><circle cx="6.500" cy="19" r="1.500"/><path d="M13 13c4 0 3-7 6-7M18 4l3 3M6 9V5h5v4"/>',
  steamer: '<path d="M4 12h9v7H4zM6 12V9h5v3"/><path d="M13 15c3 0 3-5 3-7M13.500 4.500h5v3.500h-5z"/>',
  tower: '<path d="M6 21V3M18 21V3M6 6h12M6 13h12M6 19h12M6 13l12-7M6 19l12-6"/>',
  ladder: '<path d="M8 3 6 21M16 3l2 18M7.700 7h8.600M7.300 11h9.400M6.800 15h10.400M6.400 19h11.200"/>',
  compactor: '<path d="M5 18h13l2-3H7z"/><path d="M9 15V9h6v6M12 9 8 3H4"/><path d="M4 21h15"/>',
  rotavator: '<path d="M8 12h8v4H8zM8 13 4 4H2M16 13l2-3"/><circle cx="10" cy="18.500" r="2.200"/><path d="M15 17v4M13.500 19h3"/>',
  hedge: '<path d="M10 12h11M11 10.500v3M13.500 10.500v3M16 10.500v3M18.500 10.500v3"/><path d="M3 9h7v6H3zM5 9V6h4"/>',
  rake: '<path d="M7 13h11v4H7zM8 13 4 4H2"/><path d="M8.500 17v3M11 17v3M13.500 17v3M16 17v3"/>',
  axe: '<path d="m5 20 9-13"/><path d="M12 5.500c2-2 5-2 7.500 0-.5 3-2.500 5-5.500 5.500z"/><path d="M12 20h8"/>',
  shredder: '<path d="M7 4h10l-2 6H9zM9 10h6v6H9zM15 13l4 5M8 16v4M14 16v4"/>',
  marquee: '<path d="M3 11 12 4l9 7zM4.500 11v9M19.500 11v9M12 4V2.500"/><path d="M4.500 13.500c1.500 1.500 3 1.500 4.500 0 1.500 1.500 4.500 1.500 6 0 1.500 1.500 3 1.500 4.500 0"/>',
  table: '<path d="M3 8h18v2.500H3zM6 10.500 9 19M18 10.500 15 19M7.500 15h9"/>',
  chair: '<path d="M8 3 7 12h9M7 12l-2 8M16 12l2 8M7.400 8.500h6M8 3h6l-.6 9"/>',
  castle: '<path d="M4 20V8h2V6h2v2h2V6h4v2h2V6h2v2h2v12z"/><path d="M9.500 20v-4a2.500 2.500 0 0 1 5 0v4"/>',
  heater: '<path d="M6 7c1-2.500 3.500-4 6-4s5 1.500 6 4zM12 7v10M8.500 17h7l1 4h-9z"/><path d="M9.500 9.500v1.500M14.500 9.500v1.500"/>',
  barbecue: '<path d="M4 10h16a8 6 0 0 1-16 0zM5 10a7 5 0 0 1 14 0M8 15l-2 6M16 15l2 6M8 18.500h8"/>',
  speaker: '<rect x="4" y="3" width="10" height="18" rx="1.500"/><circle cx="9" cy="14.500" r="3"/><path d="M9 7h.01" stroke-width="2.600"/><path d="M17.500 6a2 2 0 0 1 3 0v3a1.500 1.500 0 0 1-3 0zM19 10.500V19"/>',
  lights: '<path d="M7 3h10M12 3v3"/><circle cx="12" cy="12" r="6"/><path d="M6.500 10h11M6.500 14h11M12 6c-3 3.500-3 8.500 0 12 3-3.500 3-8.500 0-12"/><path d="m4 20 2-2M20 20l-2-2"/>',
  urn: '<path d="M7 7h10v12H7zM8 7l1-3h6l1 3M6 21h12M17 16h3v2M5 11h2"/>',
  glasses: '<path d="M4 4h6l-.5 6a2.500 2.500 0 0 1-5 0zM7 12.500V20M4.500 20h5M14 4h6l-.5 6a2.500 2.500 0 0 1-5 0zM17 12.500V20M14.500 20h5"/>',
};

export function icon(name, size = 20) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = DRAWN[name] || DRAWN.box;
  return svg;
}
