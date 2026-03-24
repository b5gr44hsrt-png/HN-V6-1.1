export const CATEGORIES = [
  { value: 'garten', label: 'Garten & Grünfläche', icon: '🌿', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'transport', label: 'Transport & Fahrten', icon: '🚗', color: 'bg-blue-100 text-blue-700' },
  { value: 'entsorgung', label: 'Entsorgung & Sperrmüll', icon: '🗑️', color: 'bg-orange-100 text-orange-700' },
  { value: 'hausarbeit', label: 'Hausarbeit', icon: '🏠', color: 'bg-purple-100 text-purple-700' },
  { value: 'handwerk', label: 'Handwerkliche Hilfe', icon: '🔧', color: 'bg-red-100 text-red-700' },
  { value: 'einkauf', label: 'Einkäufe & Besorgungen', icon: '🛒', color: 'bg-teal-100 text-teal-700' },
  { value: 'umzug', label: 'Umzugshilfe', icon: '📦', color: 'bg-amber-100 text-amber-700' },
  { value: 'reinigung', label: 'Reinigung', icon: '✨', color: 'bg-cyan-100 text-cyan-700' },
  { value: 'tierpflege', label: 'Tierpflege', icon: '🐕', color: 'bg-pink-100 text-pink-700' },
  { value: 'sonstiges', label: 'Sonstiges', icon: '📋', color: 'bg-gray-100 text-gray-700' },
];

export const PRICE_TYPES = [
  { value: 'festpreis', label: 'Festpreis' },
  { value: 'stundenlohn', label: 'Stundenlohn' },
  { value: 'verhandlungsbasis', label: 'Verhandlungsbasis (VB)' },
];

export const STATUS_CONFIG = {
  offen: { label: 'Offen', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  angenommen: { label: 'Angenommen', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  in_bearbeitung: { label: 'In Bearbeitung', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  erledigt: { label: 'Erledigt', color: 'bg-gray-100 text-gray-500 border-gray-200' },
  abgebrochen: { label: 'Abgebrochen', color: 'bg-red-100 text-red-700 border-red-200' },
};

export const PAYMENT_METHODS = [
  { value: 'bar', label: 'Bar (vor Ort)', icon: '💵' },
  { value: 'paypal', label: 'PayPal', icon: '💙' },
  { value: 'ueberweisung', label: 'Banküberweisung', icon: '🏦' },
  { value: 'nach_vereinbarung', label: 'Nach Vereinbarung', icon: '🤝' },
];

export const SKILLS_OPTIONS = [
  'Führerschein Klasse B',
  'Führerschein Anhänger (BE)',
  'Kettensägenschein',
  'Gartenarbeit',
  'Malerarbeiten',
  'Elektriker-Kenntnisse',
  'Klempner-Kenntnisse',
  'Möbelmontage',
  'IT & Technik',
  'Kochen & Haushalt',
  'Tierpflege',
  'Seniorenbetreuung',
];
