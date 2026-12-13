export interface NavLink {
  label: string;
  href: string;
}

export interface WoodOption {
  id: string;
  name: string;
  subtitle: string;
  swatch: string;
  priceDelta: number;
}

export interface TextileOption {
  id: string;
  name: string;
  subtitle: string;
  swatch: string;
  priceDelta: number;
}

export interface CableOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface AngleView {
  id: string;
  label: string;
  src: string;
}

export interface SpecRow {
  parameter: string;
  specification: string;
  note: string;
}

export interface SpecHighlight {
  value: string;
  label: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: 'Craft', href: '#craft' },
  { label: 'Configurator', href: '#configurator' },
  { label: 'Specs', href: '#specs' },
];

export const BASE_PRICE = 399;

export const ANGLE_VIEWS: AngleView[] = [
  { id: 'front-34', label: 'Hero', src: '/zteak/8_chinh_dien.png' },
  { id: 'front', label: 'Front', src: '/zteak/7_mat_truoc.png' },
  { id: 'left', label: 'Left', src: '/zteak/5_mat_trai.png' },
  { id: 'right', label: 'Right', src: '/zteak/6_mat_phai.png' },
  { id: 'back', label: 'Back', src: '/zteak/4_mat_sau.png' },
];

export const WOOD_OPTIONS: WoodOption[] = [
  {
    id: 'obsidian-alu',
    name: '6061-T6 Brushed',
    subtitle: 'Dark anodized aluminum',
    swatch: '#1F1F1E',
    priceDelta: 0,
  },
  {
    id: 'raw-titanium',
    name: 'Bead-Blasted Slate',
    subtitle: 'Matte anodized alloy',
    swatch: '#464542',
    priceDelta: 30,
  },
];

export const TEXTILE_OPTIONS: TextileOption[] = [
  {
    id: 'canvas',
    name: 'Beige Cotton-Linen',
    subtitle: 'Loomed breathable weave',
    swatch: '#DDD5C7',
    priceDelta: 0,
  },
  {
    id: 'charcoal-weave',
    name: 'Charcoal Canvas',
    subtitle: 'Heavyweight studio linen',
    swatch: '#262523',
    priceDelta: 40,
  },
];

export const CABLE_OPTIONS: CableOption[] = [
  { id: 'cat', label: 'Minimalist Cat', priceDelta: 0 },
  { id: 'wave', label: 'Soundwave', priceDelta: 15 },
  { id: 'mono', label: 'K-Monogram', priceDelta: 15 },
  { id: 'blank', label: 'Blank', priceDelta: 0 },
];

export const SPEC_HIGHLIGHTS: SpecHighlight[] = [
  { value: '50 mm', label: 'Beryllium Driver' },
  { value: '32 Ω', label: 'Nominal Impedance' },
  { value: '310 g', label: 'Total Weight' },
];

export const SPEC_ROWS: SpecRow[] = [
  {
    parameter: 'Driver Architecture',
    specification: '50 mm Dynamic Beryllium-Coated',
    note: 'Matched ±0.5 dB pair',
  },
  {
    parameter: 'Frequency Response',
    specification: '10 Hz — 42,000 Hz',
    note: 'Reference studio curve',
  },
  {
    parameter: 'Acoustic Chamber',
    specification: '6061-T6 Brushed Anodized Aluminum',
    note: 'Zero internal resonance',
  },
  {
    parameter: 'Weight & Clamp',
    specification: '310 g / Spring-Steel Yoke',
    note: 'Balanced 3.2 N force',
  },
  {
    parameter: 'Included Cables',
    specification: 'Braided OFC Copper (1.8 m)',
    note: 'Dual 3.5 mm entry',
  },
  {
    parameter: 'Crafted & Assembled',
    specification: 'Hand-Finished in Small Batches',
    note: 'Serialized brass badge',
  },
];

export const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Katten Reference', href: '#hero' },
      { label: 'Materials', href: '#craft' },
      { label: 'Configurator', href: '#configurator' },
      { label: 'Specifications', href: '#specs' },
    ],
  },
  {
    title: 'Atelier',
    links: [
      { label: 'Acoustic Lab', href: '#craft' },
      { label: 'Metal & Weave', href: '#craft' },
      { label: 'Care & Service', href: '#specs' },
    ],
  },
  {
    title: 'Connect',
    links: [
      { label: 'Instagram', href: '#footer' },
      { label: 'Journal', href: '#footer' },
      { label: 'Support', href: '#footer' },
    ],
  },
];
