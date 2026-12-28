// Furniture catalog. Sizes in cm (w = width along the front, d = depth).
// Zones: clearance needed in front of a side (front = the side people use).
//   side: front|back|left|right, cm: recommended clear depth, group: 'any' = one of the group is enough,
//   level: 'warn' (needed to use the item) | 'info' (comfort).
// Flags: low (coffee table, ottoman: may sit in another item's zone), floor (rug: no collisions), tall (blocks windows).

const Z = (side, cm, level = 'warn', group) => ({ side, cm, level, ...(group ? { group } : {}) });
const bedZones = (single) => single
  ? [Z('left', 60, 'warn', 'sides'), Z('right', 60, 'warn', 'sides'), Z('front', 60, 'info')]
  : [Z('left', 60), Z('right', 60), Z('front', 60, 'info')];

export const CATEGORIES = ['bedroom', 'living', 'dining', 'office', 'kitchen', 'bath', 'kids', 'storage', 'decor'];

export const CATALOG = [
  // bedroom — EU
  { id: 'bed-eu-90', cat: 'bedroom', w: 90, d: 200, region: 'EU', n: { en: 'Single bed 90×200', ru: 'Кровать односпальная 90×200' }, zones: bedZones(true), tall: false, kind: 'bed' },
  { id: 'bed-eu-140', cat: 'bedroom', w: 140, d: 200, region: 'EU', n: { en: 'Double bed 140×200', ru: 'Кровать двуспальная 140×200' }, zones: bedZones(false), kind: 'bed' },
  { id: 'bed-eu-160', cat: 'bedroom', w: 160, d: 200, region: 'EU', n: { en: 'Double bed 160×200', ru: 'Кровать двуспальная 160×200' }, zones: bedZones(false), kind: 'bed' },
  { id: 'bed-eu-180', cat: 'bedroom', w: 180, d: 200, region: 'EU', n: { en: 'King bed 180×200', ru: 'Кровать 180×200' }, zones: bedZones(false), kind: 'bed' },
  // bedroom — US
  { id: 'bed-us-twin', cat: 'bedroom', w: 99, d: 190, region: 'US', n: { en: 'Twin bed 39×75″', ru: 'Кровать US Twin 99×190' }, zones: bedZones(true), kind: 'bed' },
  { id: 'bed-us-full', cat: 'bedroom', w: 137, d: 190, region: 'US', n: { en: 'Full bed 54×75″', ru: 'Кровать US Full 137×190' }, zones: bedZones(false), kind: 'bed' },
  { id: 'bed-us-queen', cat: 'bedroom', w: 152, d: 203, region: 'US', n: { en: 'Queen bed 60×80″', ru: 'Кровать US Queen 152×203' }, zones: bedZones(false), kind: 'bed' },
  { id: 'bed-us-king', cat: 'bedroom', w: 193, d: 203, region: 'US', n: { en: 'King bed 76×80″', ru: 'Кровать US King 193×203' }, zones: bedZones(false), kind: 'bed' },
  // bedroom — UK
  { id: 'bed-uk-double', cat: 'bedroom', w: 135, d: 190, region: 'UK', n: { en: 'UK double 135×190', ru: 'Кровать UK Double 135×190' }, zones: bedZones(false), kind: 'bed' },
  { id: 'bed-uk-king', cat: 'bedroom', w: 150, d: 200, region: 'UK', n: { en: 'UK king 150×200', ru: 'Кровать UK King 150×200' }, zones: bedZones(false), kind: 'bed' },
  { id: 'nightstand', cat: 'bedroom', w: 45, d: 40, low: true, n: { en: 'Nightstand', ru: 'Прикроватная тумба' }, zones: [] },
  { id: 'dresser', cat: 'bedroom', w: 120, d: 50, n: { en: 'Dresser', ru: 'Комод' }, zones: [Z('front', 90)] },
  // storage
  { id: 'wardrobe-100', cat: 'storage', w: 100, d: 60, tall: true, n: { en: 'Wardrobe 100 cm', ru: 'Шкаф 100 см' }, zones: [Z('front', 90)] },
  { id: 'wardrobe-150', cat: 'storage', w: 150, d: 60, tall: true, n: { en: 'Wardrobe 150 cm', ru: 'Шкаф 150 см' }, zones: [Z('front', 90)] },
  { id: 'wardrobe-200', cat: 'storage', w: 200, d: 60, tall: true, n: { en: 'Wardrobe 200 cm', ru: 'Шкаф 200 см' }, zones: [Z('front', 90)] },
  { id: 'wardrobe-sliding', cat: 'storage', w: 180, d: 62, tall: true, n: { en: 'Sliding wardrobe', ru: 'Шкаф-купе' }, zones: [Z('front', 60)] },
  { id: 'bookshelf', cat: 'storage', w: 80, d: 30, tall: true, n: { en: 'Bookshelf', ru: 'Стеллаж' }, zones: [Z('front', 60)] },
  { id: 'shoe-cabinet', cat: 'storage', w: 80, d: 30, n: { en: 'Shoe cabinet', ru: 'Обувница' }, zones: [Z('front', 60)] },
  // living
  { id: 'sofa-2', cat: 'living', w: 160, d: 90, n: { en: '2-seat sofa', ru: 'Диван двухместный' }, zones: [Z('front', 40)], kind: 'sofa' },
  { id: 'sofa-3', cat: 'living', w: 210, d: 95, n: { en: '3-seat sofa', ru: 'Диван трёхместный' }, zones: [Z('front', 40)], kind: 'sofa' },
  { id: 'sofa-corner', cat: 'living', w: 260, d: 160, n: { en: 'Corner sofa (footprint)', ru: 'Угловой диван (габарит)' }, zones: [Z('front', 40)], kind: 'sofa' },
  { id: 'sofa-bed', cat: 'living', w: 200, d: 100, n: { en: 'Sofa bed (open: 200×210)', ru: 'Диван-кровать (разложенный 200×210)' }, zones: [Z('front', 110)], kind: 'sofa' },
  { id: 'armchair', cat: 'living', w: 85, d: 85, n: { en: 'Armchair', ru: 'Кресло' }, zones: [Z('front', 40)] },
  { id: 'coffee-table', cat: 'living', w: 110, d: 60, low: true, n: { en: 'Coffee table', ru: 'Журнальный столик' }, zones: [] },
  { id: 'ottoman', cat: 'living', w: 60, d: 60, low: true, n: { en: 'Ottoman / pouf', ru: 'Пуф' }, zones: [] },
  { id: 'tv-stand', cat: 'living', w: 160, d: 40, n: { en: 'TV stand', ru: 'ТВ-тумба' }, zones: [Z('front', 60, 'info')] },
  { id: 'side-table', cat: 'living', w: 45, d: 45, low: true, n: { en: 'Side table', ru: 'Приставной столик' }, zones: [] },
  { id: 'piano', cat: 'living', w: 150, d: 60, n: { en: 'Upright piano', ru: 'Пианино' }, zones: [Z('front', 80)] },
  // dining
  { id: 'dining-4', cat: 'dining', w: 120, d: 80, n: { en: 'Dining table, 4 seats', ru: 'Обеденный стол на 4' }, zones: [Z('front', 75), Z('back', 75), Z('left', 75, 'info'), Z('right', 75, 'info')] },
  { id: 'dining-6', cat: 'dining', w: 180, d: 90, n: { en: 'Dining table, 6 seats', ru: 'Обеденный стол на 6' }, zones: [Z('front', 75), Z('back', 75), Z('left', 75, 'info'), Z('right', 75, 'info')] },
  { id: 'dining-round', cat: 'dining', w: 100, d: 100, shape: 'round', n: { en: 'Round table Ø100', ru: 'Круглый стол Ø100' }, zones: [Z('front', 75), Z('back', 75), Z('left', 75), Z('right', 75)] },
  { id: 'dining-chair', seat: true, cat: 'dining', w: 45, d: 50, n: { en: 'Dining chair', ru: 'Стул' }, zones: [] },
  { id: 'bar-stool', seat: true, cat: 'dining', w: 40, d: 40, shape: 'round', n: { en: 'Bar stool', ru: 'Барный стул' }, zones: [] },
  // office
  { id: 'desk-120', cat: 'office', w: 120, d: 60, n: { en: 'Desk 120×60', ru: 'Стол письменный 120×60' }, zones: [Z('front', 90)] },
  { id: 'desk-160', cat: 'office', w: 160, d: 80, n: { en: 'Desk 160×80', ru: 'Стол 160×80' }, zones: [Z('front', 90)] },
  { id: 'desk-corner', cat: 'office', w: 150, d: 150, n: { en: 'Corner desk (footprint)', ru: 'Угловой стол (габарит)' }, zones: [Z('front', 90)] },
  { id: 'office-chair', seat: true, cat: 'office', w: 60, d: 60, shape: 'round', n: { en: 'Office chair', ru: 'Офисное кресло' }, zones: [] },
  { id: 'filing-cabinet', cat: 'office', w: 45, d: 60, n: { en: 'Filing cabinet', ru: 'Тумба для документов' }, zones: [Z('front', 70)] },
  // kitchen
  { id: 'counter-60', cat: 'kitchen', w: 60, d: 60, n: { en: 'Base cabinet 60', ru: 'Кухонный модуль 60' }, zones: [Z('front', 100)] },
  { id: 'counter-120', cat: 'kitchen', w: 120, d: 60, n: { en: 'Counter run 120', ru: 'Столешница 120' }, zones: [Z('front', 100)] },
  { id: 'fridge', cat: 'kitchen', w: 70, d: 70, tall: true, n: { en: 'Fridge', ru: 'Холодильник' }, zones: [Z('front', 90)] },
  { id: 'stove', cat: 'kitchen', w: 60, d: 60, n: { en: 'Cooker / range', ru: 'Плита' }, zones: [Z('front', 100)] },
  { id: 'island', cat: 'kitchen', w: 180, d: 90, n: { en: 'Kitchen island', ru: 'Кухонный остров' }, zones: [Z('front', 105), Z('back', 105)] },
  // bath
  { id: 'bathtub', cat: 'bath', w: 170, d: 75, n: { en: 'Bathtub', ru: 'Ванна' }, zones: [Z('front', 70)] },
  { id: 'shower', cat: 'bath', w: 90, d: 90, n: { en: 'Shower 90×90', ru: 'Душевая 90×90' }, zones: [Z('front', 70)] },
  { id: 'toilet', cat: 'bath', w: 40, d: 70, n: { en: 'Toilet', ru: 'Унитаз' }, zones: [Z('front', 60), Z('left', 20, 'info'), Z('right', 20, 'info')] },
  { id: 'sink', cat: 'bath', w: 60, d: 45, n: { en: 'Washbasin', ru: 'Раковина' }, zones: [Z('front', 70)] },
  { id: 'washer', cat: 'bath', w: 60, d: 60, n: { en: 'Washing machine', ru: 'Стиральная машина' }, zones: [Z('front', 80)] },
  // kids
  { id: 'crib', cat: 'kids', w: 70, d: 130, n: { en: 'Crib 70×130', ru: 'Детская кроватка 70×130' }, zones: [Z('left', 60, 'warn', 'sides'), Z('right', 60, 'warn', 'sides')] },
  { id: 'bunk-bed', cat: 'kids', w: 100, d: 205, tall: true, n: { en: 'Bunk bed', ru: 'Двухъярусная кровать' }, zones: [Z('left', 60, 'warn', 'sides'), Z('right', 60, 'warn', 'sides')], kind: 'bed' },
  { id: 'changing-table', cat: 'kids', w: 80, d: 55, n: { en: 'Changing table', ru: 'Пеленальный комод' }, zones: [Z('front', 80)] },
  { id: 'toy-storage', cat: 'kids', w: 100, d: 40, n: { en: 'Toy storage', ru: 'Ящики для игрушек' }, zones: [Z('front', 60, 'info')] },
  // decor
  { id: 'rug-160', cat: 'decor', w: 160, d: 230, floor: true, n: { en: 'Rug 160×230', ru: 'Ковёр 160×230' }, zones: [] },
  { id: 'rug-200', cat: 'decor', w: 200, d: 300, floor: true, n: { en: 'Rug 200×300', ru: 'Ковёр 200×300' }, zones: [] },
  { id: 'plant', cat: 'decor', w: 40, d: 40, shape: 'round', n: { en: 'Floor plant', ru: 'Напольное растение' }, zones: [] },
  { id: 'floor-lamp', cat: 'decor', w: 35, d: 35, shape: 'round', n: { en: 'Floor lamp', ru: 'Торшер' }, zones: [] },
  { id: 'radiator', cat: 'decor', w: 100, d: 10, n: { en: 'Radiator', ru: 'Радиатор' }, zones: [Z('front', 10, 'info')] },
  { id: 'wall-part', cat: 'decor', w: 100, d: 60, fixed: true, n: { en: 'Wall part, column', ru: 'Выступ стены, колонна' }, zones: [] },
  { id: 'box', cat: 'decor', w: 100, d: 50, n: { en: 'Custom box', ru: 'Свой предмет' }, zones: [] },
];

export const byId = Object.fromEntries(CATALOG.map((c) => [c.id, c]));
