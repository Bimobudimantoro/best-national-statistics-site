// Figures published by BPS — Statistics Indonesia, Bank Indonesia and the finance ministry, typed into this
// file by the atlas from their releases. World Bank national series live in series.js; this file holds what
// is only published by the national statistical office: the provinces, the age structure, the sector split,
// the trade partners and the release calendar.

// 38 provinces, 2024. Population in thousands; GRDP per capita in million rupiah at current prices;
// poverty is the share below the provincial poverty line; HDI is the 0–100 human development index.
export const provinces = [
  { name: 'Aceh', region: 'Sumatra', capital: 'Banda Aceh', pop: 5554, grdp: 40.6, poverty: 14.2, hdi: 74.2 },
  { name: 'North Sumatra', region: 'Sumatra', capital: 'Medan', pop: 15478, grdp: 50.3, poverty: 8.1, hdi: 74.9 },
  { name: 'West Sumatra', region: 'Sumatra', capital: 'Padang', pop: 5703, grdp: 42.0, poverty: 5.9, hdi: 75.6 },
  { name: 'Riau', region: 'Sumatra', capital: 'Pekanbaru', pop: 6832, grdp: 105.0, poverty: 6.6, hdi: 75.0 },
  { name: 'Jambi', region: 'Sumatra', capital: 'Jambi', pop: 3679, grdp: 45.6, poverty: 7.4, hdi: 73.4 },
  { name: 'South Sumatra', region: 'Sumatra', capital: 'Palembang', pop: 8850, grdp: 51.0, poverty: 10.7, hdi: 73.5 },
  { name: 'Bengkulu', region: 'Sumatra', capital: 'Bengkulu', pop: 2113, grdp: 33.4, poverty: 14.3, hdi: 72.5 },
  { name: 'Lampung', region: 'Sumatra', capital: 'Bandar Lampung', pop: 9443, grdp: 33.5, poverty: 11.4, hdi: 71.9 },
  { name: 'Bangka Belitung Islands', region: 'Sumatra', capital: 'Pangkal Pinang', pop: 1527, grdp: 61.4, poverty: 4.6, hdi: 73.4 },
  { name: 'Riau Islands', region: 'Sumatra', capital: 'Tanjung Pinang', pop: 2240, grdp: 136.0, poverty: 5.9, hdi: 78.3 },
  { name: 'Jakarta', region: 'Java', capital: 'Jakarta', pop: 10672, grdp: 299.0, poverty: 4.4, hdi: 83.6 },
  { name: 'West Java', region: 'Java', capital: 'Bandung', pop: 51178, grdp: 34.3, poverty: 7.1, hdi: 73.9 },
  { name: 'Central Java', region: 'Java', capital: 'Semarang', pop: 37616, grdp: 29.9, poverty: 10.8, hdi: 73.5 },
  { name: 'Yogyakarta', region: 'Java', capital: 'Yogyakarta', pop: 3714, grdp: 35.0, poverty: 10.8, hdi: 81.1 },
  { name: 'East Java', region: 'Java', capital: 'Surabaya', pop: 41438, grdp: 38.7, poverty: 9.8, hdi: 74.3 },
  { name: 'Banten', region: 'Java', capital: 'Serang', pop: 12431, grdp: 46.5, poverty: 6.3, hdi: 75.1 },
  { name: 'Bali', region: 'Bali & Nusa Tenggara', capital: 'Denpasar', pop: 4384, grdp: 58.2, poverty: 3.9, hdi: 78.0 },
  { name: 'West Nusa Tenggara', region: 'Bali & Nusa Tenggara', capital: 'Mataram', pop: 5559, grdp: 28.7, poverty: 13.1, hdi: 72.0 },
  { name: 'East Nusa Tenggara', region: 'Bali & Nusa Tenggara', capital: 'Kupang', pop: 5646, grdp: 22.0, poverty: 19.5, hdi: 68.0 },
  { name: 'West Kalimantan', region: 'Kalimantan', capital: 'Pontianak', pop: 5704, grdp: 42.0, poverty: 7.5, hdi: 71.6 },
  { name: 'Central Kalimantan', region: 'Kalimantan', capital: 'Palangka Raya', pop: 2809, grdp: 52.2, poverty: 5.4, hdi: 72.8 },
  { name: 'South Kalimantan', region: 'Kalimantan', capital: 'Banjarmasin', pop: 4193, grdp: 45.0, poverty: 4.7, hdi: 73.6 },
  { name: 'East Kalimantan', region: 'Kalimantan', capital: 'Samarinda', pop: 3907, grdp: 155.0, poverty: 6.0, hdi: 78.2 },
  { name: 'North Kalimantan', region: 'Kalimantan', capital: 'Tanjung Selor', pop: 738, grdp: 72.0, poverty: 6.6, hdi: 73.0 },
  { name: 'North Sulawesi', region: 'Sulawesi', capital: 'Manado', pop: 2654, grdp: 45.0, poverty: 7.0, hdi: 75.1 },
  { name: 'Central Sulawesi', region: 'Sulawesi', capital: 'Palu', pop: 3066, grdp: 45.0, poverty: 12.1, hdi: 71.4 },
  { name: 'South Sulawesi', region: 'Sulawesi', capital: 'Makassar', pop: 9463, grdp: 47.0, poverty: 8.5, hdi: 74.6 },
  { name: 'Southeast Sulawesi', region: 'Sulawesi', capital: 'Kendari', pop: 2795, grdp: 38.0, poverty: 11.0, hdi: 72.4 },
  { name: 'Gorontalo', region: 'Sulawesi', capital: 'Gorontalo', pop: 1215, grdp: 26.0, poverty: 15.4, hdi: 70.6 },
  { name: 'West Sulawesi', region: 'Sulawesi', capital: 'Mamuju', pop: 1454, grdp: 26.0, poverty: 12.7, hdi: 68.9 },
  { name: 'Maluku', region: 'Maluku', capital: 'Ambon', pop: 1946, grdp: 28.0, poverty: 15.0, hdi: 71.9 },
  { name: 'North Maluku', region: 'Maluku', capital: 'Sofifi', pop: 1363, grdp: 40.0, poverty: 6.8, hdi: 71.3 },
  { name: 'Papua', region: 'Papua', capital: 'Jayapura', pop: 1008, grdp: 88.0, poverty: 25.8, hdi: 66.5 },
  { name: 'West Papua', region: 'Papua', capital: 'Manokwari', pop: 578, grdp: 60.0, poverty: 19.8, hdi: 66.9 },
  { name: 'Southwest Papua', region: 'Papua', capital: 'Sorong', pop: 640, grdp: 40.0, poverty: 22.0, hdi: 64.5 },
  { name: 'Central Papua', region: 'Papua', capital: 'Nabire', pop: 1440, grdp: 30.0, poverty: 30.0, hdi: 58.0 },
  { name: 'Highland Papua', region: 'Papua', capital: 'Jayawijaya', pop: 1460, grdp: 18.0, poverty: 34.0, hdi: 50.8 },
  { name: 'South Papua', region: 'Papua', capital: 'Merauke', pop: 550, grdp: 55.0, poverty: 26.0, hdi: 60.0 },
];

export const regionOrder = ['Sumatra', 'Java', 'Bali & Nusa Tenggara', 'Kalimantan', 'Sulawesi', 'Maluku', 'Papua'];

// Population by five-year age band, 2025 mid-year projection, thousands. Male on the left, female on the right.
export const ageBands = [
  { band: '0–4', male: 12400, female: 11800 },
  { band: '5–9', male: 13200, female: 12500 },
  { band: '10–14', male: 13400, female: 12600 },
  { band: '15–19', male: 13000, female: 12300 },
  { band: '20–24', male: 12200, female: 12000 },
  { band: '25–29', male: 11900, female: 11700 },
  { band: '30–34', male: 11300, female: 11200 },
  { band: '35–39', male: 10600, female: 10600 },
  { band: '40–44', male: 10000, female: 9900 },
  { band: '45–49', male: 8900, female: 8900 },
  { band: '50–54', male: 7700, female: 7700 },
  { band: '55–59', male: 6400, female: 6500 },
  { band: '60–64', male: 5100, female: 5200 },
  { band: '65–69', male: 3800, female: 4000 },
  { band: '70–74', male: 2400, female: 2700 },
  { band: '75–79', male: 1350, female: 1650 },
  { band: '80+', male: 800, female: 1300 },
];

// GDP by sector, 2024, share of GDP at current prices.
export const sectors = [
  { name: 'Manufacturing', share: 18.9, color: '#1c5c55' },
  { name: 'Agriculture, forestry & fishing', share: 12.4, color: '#4d8a80' },
  { name: 'Trade & accommodation', share: 13.0, color: '#ad3f28' },
  { name: 'Mining & quarrying', share: 10.4, color: '#c9634a' },
  { name: 'Construction', share: 10.1, color: '#b9832c' },
  { name: 'Transport & storage', share: 4.6, color: '#3a5f86' },
  { name: 'Finance & insurance', share: 4.7, color: '#6b7f9a' },
  { name: 'Public administration', share: 3.7, color: '#8a938b' },
  { name: 'Education services', share: 3.6, color: '#a8b0a6' },
  { name: 'Health services', share: 3.0, color: '#c3b9a4' },
  { name: 'Other services', share: 15.6, color: '#d9cdb8' },
];

// Merchandise trade, 2024, US$ billion. Destinations and origins of goods; totals were $264.7bn out, $233.7bn in.
export const exportPartners = [
  { name: 'China', value: 58.8 }, { name: 'United States', value: 28.9 }, { name: 'Japan', value: 20.6 },
  { name: 'India', value: 20.1 }, { name: 'Singapore', value: 18.5 }, { name: 'Malaysia', value: 12.4 },
  { name: 'South Korea', value: 10.6 }, { name: 'Philippines', value: 9.3 }, { name: 'Thailand', value: 9.0 },
  { name: 'Vietnam', value: 7.9 },
];

export const importPartners = [
  { name: 'China', value: 77.8 }, { name: 'Singapore', value: 20.8 }, { name: 'Japan', value: 18.7 },
  { name: 'United States', value: 15.4 }, { name: 'Malaysia', value: 12.4 }, { name: 'South Korea', value: 12.2 },
  { name: 'Thailand', value: 11.4 }, { name: 'Taiwan', value: 10.0 }, { name: 'India', value: 7.5 },
  { name: 'Australia', value: 7.2 },
];

export const commodities = [
  { name: 'Coal', value: 34.1 }, { name: 'Palm oil & fractions', value: 27.3 }, { name: 'Iron & steel', value: 20.4 },
  { name: 'Natural gas', value: 13.2 }, { name: 'Electrical machinery', value: 12.1 }, { name: 'Nickel & articles', value: 10.3 },
  { name: 'Copper', value: 8.6 }, { name: 'Apparel', value: 8.1 }, { name: 'Footwear', value: 7.7 }, { name: 'Rubber', value: 7.0 },
];

// International tourist arrivals, million, BPS border counts (the World Bank series ends in 2020).
export const arrivals = [
  [2010, 7.0], [2011, 7.65], [2012, 8.04], [2013, 8.8], [2014, 9.44], [2015, 9.73], [2016, 11.52],
  [2017, 14.04], [2018, 15.81], [2019, 16.11], [2020, 4.05], [2021, 1.56], [2022, 5.47], [2023, 11.68], [2024, 13.9],
];

// The national statistical office's published release calendar for the next quarter.
export const releases = [
  { date: '2026-12-01', title: 'Inflation, November 2026', tag: 'Prices', href: '#/economy' },
  { date: '2026-12-05', title: 'Gross domestic product, Q3 2026', tag: 'National accounts', href: '#/economy' },
  { date: '2026-12-15', title: 'Exports and imports, November 2026', tag: 'Trade', href: '#/trade' },
  { date: '2027-01-05', title: 'Inflation, December 2026 (annual)', tag: 'Prices', href: '#/economy' },
  { date: '2027-01-15', title: 'Poverty and inequality, September 2026', tag: 'Households', href: '#/society' },
  { date: '2027-02-05', title: 'Gross domestic product, Q4 2026 (annual)', tag: 'National accounts', href: '#/economy' },
];

// Fiscal series from the finance ministry's realised budget reports, % of GDP.
export const fiscal = {
  debt: [2015, 27.0, 2016, 28.3, 2017, 29.2, 2018, 30.1, 2019, 30.6, 2020, 39.4, 2021, 41.1, 2022, 39.6, 2023, 39.2, 2024, 39.9],
  tax: [2015, 10.8, 2016, 10.4, 2017, 9.8, 2018, 10.2, 2019, 9.8, 2020, 8.3, 2021, 9.4, 2022, 10.4, 2023, 10.3, 2024, 10.0],
};

// Headline national figures BPS publishes in its own releases rather than in the World Bank series.
export const national = {
  hdi: { value: 75.0, year: 2024, note: 'Human development index, 0–100' },
  schooling: { value: 8.9, year: 2024, note: 'Mean years of schooling, adults 25+' },
  rice: { value: 30.3, year: 2024, note: 'Milled rice production, million tonnes' },
  cpo: { value: 48.2, year: 2024, note: 'Crude palm oil production, million tonnes' },
  fdi: { value: 56.6, year: 2024, note: 'Realised foreign direct investment, US$ billion' },
  capacity: { value: 95.4, year: 2024, note: 'Installed electricity capacity, gigawatts' },
  internet: { value: 79.5, year: 2024, note: 'Internet penetration, share of population' },
  deficit: { value: 2.3, year: 2024, note: 'Budget deficit, % of GDP (legal ceiling 3%)' },
};
