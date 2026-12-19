export const SKILL_CATEGORIES = [
  { id: 'construction', name: 'Construction', icon: 'HardHat', color: 'bg-amber-50 text-amber-700 border-amber-200', description: 'Helpers, site work, concrete, scaffolding' },
  { id: 'plumbing', name: 'Plumbing', icon: 'Wrench', color: 'bg-sky-50 text-sky-700 border-sky-200', description: 'Pipe fitting, leak repair, sanitary work' },
  { id: 'electrical', name: 'Electrical work', icon: 'Zap', color: 'bg-yellow-50 text-yellow-700 border-yellow-200', description: 'Wiring, switchboards, fan & light fitting' },
  { id: 'painting', name: 'Painting', icon: 'Paintbrush', color: 'bg-rose-50 text-rose-700 border-rose-200', description: 'Interior, exterior, putty & waterproofing' },
  { id: 'carpentry', name: 'Carpentry', icon: 'Hammer', color: 'bg-orange-50 text-orange-700 border-orange-200', description: 'Furniture, doors, cupboards & woodwork' },
  { id: 'gardening', name: 'Gardening', icon: 'Trees', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', description: 'Lawn care, pruning, landscaping' },
  { id: 'cleaning', name: 'Cleaning', icon: 'Sparkles', color: 'bg-cyan-50 text-cyan-700 border-cyan-200', description: 'Home deep clean, office & site cleanup' },
  { id: 'cooking', name: 'Cooking', icon: 'Utensils', color: 'bg-red-50 text-red-700 border-red-200', description: 'Home cooks, catering & kitchen helpers' },
  { id: 'driving', name: 'Driving', icon: 'Car', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', description: 'Car, auto, pickup & delivery driving' },
  { id: 'agriculture', name: 'Agriculture', icon: 'Sprout', color: 'bg-lime-50 text-lime-700 border-lime-200', description: 'Planting, harvesting, farm maintenance' },
  { id: 'masonry', name: 'Masonry', icon: 'Layers', color: 'bg-stone-100 text-stone-700 border-stone-300', description: 'Bricklaying, plastering & tile work' },
  { id: 'welding', name: 'Welding', icon: 'Flame', color: 'bg-purple-50 text-purple-700 border-purple-200', description: 'Gates, grills, fabrication & steel work' },
  { id: 'other', name: 'Other', icon: 'MoreHorizontal', color: 'bg-slate-100 text-slate-700 border-slate-200', description: 'Loading, packing, events & general help' },
];

export const CATEGORY_NAMES = SKILL_CATEGORIES.map((c) => c.name);

export const EMPLOYER_TYPES = [
  'Individual',
  'Small business',
  'Contractor',
  'Company',
  'Local shop',
  'Other',
];

export const JOB_DURATIONS = [
  '1 Day',
  '2–3 Days',
  '1 Week',
  '2 Weeks',
  '1 Month',
  '3 Months',
  'Ongoing / Regular',
];

export const EXPERIENCE_LEVELS = [
  { label: 'Any experience', minYears: 0, value: '0' },
  { label: 'Fresher (0–1 yr)', minYears: 0, value: '0-1' },
  { label: '1+ years', minYears: 1, value: '1' },
  { label: '2+ years', minYears: 2, value: '2' },
  { label: '3+ years', minYears: 3, value: '3' },
  { label: '5+ years', minYears: 5, value: '5' },
];

export const WAGE_FILTERS = [
  { label: 'Any daily wage', min: 0, max: 99999 },
  { label: '₹400 – ₹600 / day', min: 400, max: 600 },
  { label: '₹600 – ₹800 / day', min: 600, max: 800 },
  { label: '₹800 – ₹1,000 / day', min: 800, max: 1000 },
  { label: '₹1,000+ / day', min: 1000, max: 99999 },
];

export const AVAILABILITY_OPTIONS = [
  { value: 'available', label: 'Available Now' },
  { value: 'busy', label: 'Currently Engaged' },
  { value: 'weekends', label: 'Weekends Only' },
];

export const REPORT_REASONS = [
  'Fake or scam job posting',
  'Wage or payment issue',
  'Unsafe working conditions',
  'Inappropriate or abusive content',
  'Duplicate or spam listing',
  'Incorrect location or contact info',
  'Other',
];

export const COMMON_LOCATIONS = [
  'Mangalore',
  'Surathkal',
  'Ullal',
  'Bantwal',
  'Moodabidri',
  'Puttur',
  'Mulki',
  'Udupi',
  'Karkala',
  'Beltangady',
  'Manipal',
  'Kundapura',
  'Sullia',
  'Mysuru',
  'Bengaluru',
  'Hubballi',
];

// Nearby cluster graph used by the transparent location compatibility scorer
export const LOCATION_CLUSTERS = {
  mangalore: ['surathkal', 'ullal', 'bantwal', 'mulki', 'moodabidri', 'kavoor', 'kankanady', 'bejai', 'kadri', 'derebail', 'panambur', 'thokkottu', 'mangaluru'],
  mangaluru: ['mangalore', 'surathkal', 'ullal', 'bantwal', 'mulki', 'moodabidri', 'kavoor', 'kankanady', 'bejai', 'kadri', 'derebail', 'panambur', 'thokkottu'],
  surathkal: ['mangalore', 'mangaluru', 'mulki', 'panambur', 'kateel', 'bajpe', 'kavoor'],
  ullal: ['mangalore', 'mangaluru', 'thokkottu', 'deralakatte', 'konaje', 'bantwal'],
  bantwal: ['mangalore', 'mangaluru', 'bc road', 'farangipete', 'puttur', 'beltangady', 'moodabidri', 'ullal'],
  moodabidri: ['mangalore', 'mangaluru', 'karkala', 'bantwal', 'mulki', 'bajpe', 'beltangady'],
  puttur: ['bantwal', 'sullia', 'beltangady', 'uppinangady', 'vitla', 'mangalore'],
  mulki: ['surathkal', 'mangalore', 'mangaluru', 'karkala', 'udupi', 'moodabidri'],
  udupi: ['manipal', 'mulki', 'karkala', 'kundapura', 'brahmavar', 'kaup', 'mangalore'],
  manipal: ['udupi', 'karkala', 'brahmavar', 'kaup', 'kundapura'],
  karkala: ['moodabidri', 'udupi', 'manipal', 'beltangady', 'mulki'],
  beltangady: ['bantwal', 'puttur', 'karkala', 'moodabidri', 'ujire'],
  kundapura: ['udupi', 'manipal', 'brahmavar', 'byndoor'],
  sullia: ['puttur', 'subrahmanya', 'beltangady'],
  mysuru: ['mysore', 'nanjangud', 'mandya', 'srirangapatna', 'hunsur'],
  bengaluru: ['bangalore', 'whitefield', 'yelahanka', 'electronic city', 'peenya', 'hebbal', 'kengeri'],
  hubballi: ['dharwad', 'hubli', 'kalghatgi', 'kundgol'],
};

// Related skills used for smart partial matching and AI upskilling suggestions
export const RELATED_SKILLS_MAP = {
  plumbing: ['pipe fitting', 'sanitary', 'water tank', 'leak repair', 'bathroom', 'motor pump', 'solar water heater', 'borewell'],
  'electrical work': ['wiring', 'inverter', 'solar panel', 'ac repair', 'switchboard', 'cctv', 'motor winding', 'earthing'],
  construction: ['masonry', 'concrete', 'centring', 'bar bending', 'scaffolding', 'tile work', 'plastering', 'demolition'],
  masonry: ['construction', 'bricklaying', 'plastering', 'tile work', 'granite', 'interlock', 'waterproofing'],
  painting: ['putty', 'waterproofing', 'texture', 'wood polish', 'wall primer', 'exterior painting'],
  carpentry: ['modular kitchen', 'furniture', 'plywood', 'door fitting', 'wood polish', 'false ceiling'],
  welding: ['fabrication', 'gate', 'grill', 'shed work', 'stainless steel', 'sheet metal', 'cutting'],
  gardening: ['landscaping', 'lawn care', 'nursery', 'irrigation', 'pruning', 'agriculture'],
  agriculture: ['harvesting', 'planting', 'irrigation', 'arecanut', 'coconut', 'tractor', 'gardening'],
  cleaning: ['deep cleaning', 'housekeeping', 'office cleaning', 'sanitization', 'water tank cleaning'],
  cooking: ['catering', 'tiffin', 'south indian', 'north indian', 'kitchen helper', 'event cooking'],
  driving: ['commercial license', 'pickup van', 'delivery', 'auto', 'tempo', 'tractor', 'loader'],
  other: ['loading', 'unloading', 'packing', 'event helper', 'warehouse', 'security'],
};

export const UPSKILL_SUGGESTIONS = {
  Plumbing: ['Waterproofing basics', 'Solar water heater fitting', 'Booster pump installation'],
  'Electrical work': ['Inverter & UPS setup', 'Solar rooftop wiring', 'CCTV installation'],
  Construction: ['Tile laying basics', 'Bar bending & centring', 'Basic blueprint reading'],
  Masonry: ['Interlock paving', 'Granite & marble fitting', 'Damp-proof plastering'],
  Painting: ['Texture wall finish', 'Terrace waterproofing', 'Wood polish & lacquer'],
  Carpentry: ['Modular kitchen hardware', 'Aluminium partition fitting', 'False ceiling work'],
  Welding: ['Stainless steel TIG welding', 'Roofing shed fabrication', 'Rolling shutter repair'],
  Gardening: ['Drip irrigation setup', 'Landscape layout basics', 'Terrace garden care'],
  Agriculture: ['Drip irrigation maintenance', 'Brush cutter operation', 'Organic composting'],
  Cleaning: ['Sofa & carpet shampooing', 'Overhead tank sanitization', 'Post-construction deep clean'],
  Cooking: ['Bulk event catering prep', 'Basic hygiene certification', 'Bakery & snack prep'],
  Driving: ['Light commercial vehicle badge', 'Basic vehicle maintenance', 'GPS route planning'],
  Other: ['Inventory packing skills', 'Safety gear certification', 'Forklift / trolley handling'],
};
