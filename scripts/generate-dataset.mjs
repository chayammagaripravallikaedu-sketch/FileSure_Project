import fs from 'node:fs';
import path from 'node:path';

// Deterministic PRNG (Mulberry32) so dataset is reproducible
function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(20261230);

function pick(arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function weightedPick(items) {
  const total = items.reduce((s, x) => s + x.weight, 0);
  let r = rng() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

const STATES = [
  { state: 'Maharashtra', code: 'MH', rocs: ['ROC Mumbai', 'ROC Pune'], weight: 18 },
  { state: 'Karnataka', code: 'KA', rocs: ['ROC Bangalore'], weight: 14 },
  { state: 'Delhi', code: 'DL', rocs: ['ROC Delhi'], weight: 12 },
  { state: 'Tamil Nadu', code: 'TN', rocs: ['ROC Chennai', 'ROC Coimbatore'], weight: 10 },
  { state: 'Telangana', code: 'TG', rocs: ['ROC Hyderabad'], weight: 9 },
  { state: 'Gujarat', code: 'GJ', rocs: ['ROC Ahmedabad'], weight: 8 },
  { state: 'Uttar Pradesh', code: 'UP', rocs: ['ROC Kanpur'], weight: 6 },
  { state: 'West Bengal', code: 'WB', rocs: ['ROC Kolkata'], weight: 6 },
  { state: 'Andhra Pradesh', code: 'AP', rocs: ['ROC Vijayawada'], weight: 4 },
  { state: 'Kerala', code: 'KL', rocs: ['ROC Ernakulam'], weight: 4 },
  { state: 'Rajasthan', code: 'RJ', rocs: ['ROC Jaipur'], weight: 4 },
  { state: 'Madhya Pradesh', code: 'MP', rocs: ['ROC Gwalior'], weight: 3 },
  { state: 'Haryana', code: 'HR', rocs: ['ROC Delhi'], weight: 2 },
];

const STATUSES = [
  { value: 'Active', weight: 68 },
  { value: 'Inactive', weight: 10 },
  { value: 'Under Process of Strike Off', weight: 8 },
  { value: 'Strike Off', weight: 8 },
  { value: 'Dormant', weight: 6 },
];

const COMPANY_TYPES = [
  { value: 'Private Limited', code: 'PTC', suffix: 'Private Limited', weight: 68 },
  { value: 'Public Limited', code: 'PLC', suffix: 'Limited', weight: 18 },
  { value: 'One Person Company', code: 'OPC', suffix: '(OPC) Private Limited', weight: 5 },
  { value: 'LLP', code: 'LLP', suffix: 'LLP', weight: 5 },
  { value: 'Section 8 Company', code: 'NPL', suffix: 'Foundation', weight: 4 },
];

const INDUSTRIES = [
  { name: 'Information Technology', nic: ['72900', '72200', '62011', '62099'] },
  { name: 'Manufacturing', nic: ['28110', '29100', '25910', '24100'] },
  { name: 'Healthcare', nic: ['85110', '24230', '86100', '21001'] },
  { name: 'Finance', nic: ['65990', '67120', '64990', '66190'] },
  { name: 'Infrastructure', nic: ['45200', '41001', '42101', '45300'] },
  { name: 'Education', nic: ['80904', '85499', '80300', '85300'] },
  { name: 'Logistics', nic: ['63090', '52291', '49231', '60230'] },
  { name: 'Retail', nic: ['52190', '47912', '51909', '47110'] },
  { name: 'Consulting', nic: ['74140', '70200', '74999', '74120'] },
  { name: 'Renewable Energy', nic: ['40108', '35105', '40106', '35109'] },
];

const PREFIXES = [
  'Aarav', 'Aditi', 'Agni', 'Akash', 'Alok', 'Amrit', 'Anand', 'Ananya', 'Apex', 'Arjun',
  'Arvind', 'Asha', 'Ashoka', 'Astra', 'Athena', 'Avani', 'Axis', 'Bajaj', 'Banyan', 'Bharat',
  'Bhaskar', 'Bluewave', 'Brihaspati', 'Cascade', 'Cauvery', 'Centurion', 'Chaitanya', 'Chanakya',
  'Chetak', 'Crest', 'Deccan', 'Deepak', 'Delta', 'Dhanush', 'Dharma', 'Dhruv', 'Divya', 'Drona',
  'Eastern', 'Eklavya', 'Elixir', 'Emerald', 'Equinox', 'Everest', 'Falcon', 'FinEdge', 'Fortis',
  'Ganga', 'Garuda', 'Gati', 'Godavari', 'Gokul', 'Greenfield', 'Harbor', 'Harsha', 'Helios',
  'Himalaya', 'Horizon', 'Indus', 'Infinity', 'Innova', 'Insight', 'Integra', 'Jain', 'Janata',
  'Jaya', 'Jindal', 'Jupiter', 'Kailash', 'Kalyani', 'Kamdhenu', 'Kanishka', 'Kaveri', 'Kiran',
  'Konark', 'Kores', 'Krishna', 'Kuber', 'Lakshmi', 'Landmark', 'Lotus', 'Lumina', 'Madhav',
  'Magnum', 'Maharaja', 'Mahindra', 'Malabar', 'Manas', 'Mandovi', 'Marigold', 'Matrix', 'Maya',
  'Meghna', 'Meridian', 'Metro', 'Mithila', 'Modern', 'Monarch', 'Narmada', 'National', 'Navaratna',
  'Neev', 'Neptune', 'Nexus', 'Nilgiri', 'Nirman', 'Niti', 'Noble', 'Nova', 'Oakridge', 'Oasis',
  'Oceanic', 'Omega', 'Oorja', 'Orbit', 'Orient', 'Orion', 'Pacific', 'Padma', 'Pallava', 'Panchsheel',
  'Paramount', 'Parvati', 'Pawan', 'Peak', 'Pegasus', 'Peninsula', 'Phoenix', 'Pinnacle', 'Pioneer',
  'Polaris', 'Pragati', 'Prakash', 'Prana', 'Pratham', 'Precision', 'Premier', 'Prime', 'Prism',
  'Propel', 'Pulse', 'Punarvasu', 'Purva', 'Quantum', 'Quest', 'Radiant', 'Raghav', 'Rajdhani',
  'Rama', 'Rapid', 'Ratna', 'Ritu', 'Rivera', 'Rohini', 'Royal', 'Rudra', 'Sagar', 'Sahara',
  'Sahyadri', 'Sakthi', 'Samrat', 'Sankalp', 'Sapphire', 'Saraswati', 'Sarvodaya', 'Satluj',
  'Satyam', 'Shakti', 'Shanti', 'Shikhar', 'Shivam', 'Shree', 'Siddharth', 'Sigma', 'Silverline',
  'Skyline', 'Solaris', 'Southern', 'Spectrum', 'Spire', 'Starlight', 'Sterling', 'Summit',
  'Sunbeam', 'Surya', 'Swadeshi', 'Swastik', 'Synergy', 'Tara', 'Tattva', 'Tejas', 'Terra',
  'Thar', 'Trident', 'Triveni', 'Tulsi', 'Udaan', 'Uday', 'Ultra', 'Unicorn', 'United', 'Unity',
  'Universal', 'Usha', 'Utkarsh', 'Vanguard', 'Varun', 'Vasu', 'Vayu', 'Vector', 'Vedanta',
  'Vega', 'Velocity', 'Venture', 'Veritas', 'Vetri', 'Vibha', 'Vidyut', 'Vijaya', 'Vikram',
  'Vindhya', 'Virasat', 'Vishal', 'Vision', 'Vista', 'Vivid', 'Vortex', 'Vyapar', 'Western',
  'Yash', 'Yatra', 'Zenith', 'Zephyr', 'Zest', 'Zircon'
];

const INDUSTRY_DESCRIPTORS = {
  'Information Technology': ['Technologies', 'Systems', 'Software', 'Infotech', 'Digital', 'Cloud', 'Data Labs', 'Cybernetics', 'Tech Solutions', 'Computing'],
  'Manufacturing': ['Industries', 'Engineering', 'Precision Works', 'Auto Components', 'Polymers', 'Alloys', 'Machinery', 'Manufacturing', 'Steels', 'Fabrics'],
  'Healthcare': ['Healthcare', 'Pharma', 'Life Sciences', 'Diagnostics', 'Medical Systems', 'Biotech', 'Hospitals', 'Remedies', 'MedTech', 'Care'],
  'Finance': ['Capital', 'Finserv', 'Financial Services', 'Microfinance', 'Asset Management', 'Wealth', 'Credit', 'Securities', 'Holdings', 'Investments'],
  'Infrastructure': ['Infra', 'Projects', 'Constructions', 'Developers', 'Buildcon', 'Infratech', 'Civil Works', 'Urban Spaces', 'Realty', 'Highways'],
  'Education': ['EdTech', 'Learning', 'Academy', 'Education', 'Skill Labs', 'Scholars', 'Knowledge Systems', 'Training', 'Institute', 'Eduventures'],
  'Logistics': ['Logistics', 'Supply Chain', 'Freight', 'Express', 'Cargo', 'Warehousing', 'Transport', 'Shipping', 'Movers', 'Fleet'],
  'Retail': ['Retail', 'Commerce', 'Mart', 'Consumer Goods', 'Trading', 'Merchants', 'Bazaar', 'Stores', 'Brands', 'Distribution'],
  'Consulting': ['Consulting', 'Advisory', 'Partners', 'Management Services', 'Analytics', 'Strategy', 'Associates', 'Corporate Advisors', 'Consultants', 'Ventures'],
  'Renewable Energy': ['Solar', 'Renewables', 'Clean Energy', 'Green Power', 'Wind Energy', 'Power', 'Energy Solutions', 'Hydro', 'Grid', 'EnviroTech'],
};

const OLD_DESCRIPTORS = [
  'Enterprises', 'Consultancy', 'Services', 'Trading', 'Ventures', 'Solutions', 'Exports', 'Agencies', 'Holdings', 'Associates'
];

const usedNames = new Set();
const usedCins = new Set();

function generateCin(stateCode, year, typeCode, nic, isListed) {
  let cin = '';
  let attempts = 0;
  do {
    const prefix = isListed ? 'L' : 'U';
    const seq = String(Math.floor(100000 + rng() * 899999));
    cin = `${prefix}${nic}${stateCode}${year}${typeCode}${seq}`;
    attempts++;
  } while (usedCins.has(cin) && attempts < 100);
  usedCins.add(cin);
  return cin;
}

function generateDate(minYear = 1992, maxYear = 2024) {
  const year = Math.floor(minYear + rng() * (maxYear - minYear + 1));
  const month = String(Math.floor(1 + rng() * 12)).padStart(2, '0');
  const day = String(Math.floor(1 + rng() * 28)).padStart(2, '0');
  return { date: `${year}-${month}-${day}`, year };
}

function generateCapitals(companyType) {
  const tiers =
    companyType === 'Public Limited'
      ? [50000000, 100000000, 250000000, 500000000, 1000000000]
      : companyType === 'One Person Company' || companyType === 'Section 8 Company'
      ? [100000, 500000, 1000000, 2500000]
      : [500000, 1000000, 2500000, 5000000, 10000000, 25000000, 50000000];
  const auth = pick(tiers);
  const ratio = 0.25 + rng() * 0.7;
  const paid = Math.round((auth * ratio) / 10000) * 10000;
  return { authorizedCapital: auth, paidUpCapital: Math.max(100000, Math.min(auth, paid)) };
}

// Curated seed records so prompt examples, near-duplicates, and previous-name cases work deterministically
const SEED_RECORDS = [
  {
    companyName: 'Reliance Industries Limited',
    cin: 'L17110MH1973PLC019786',
    previousNames: ['Reliance Textile Industries Limited'],
    state: 'Maharashtra',
    status: 'Active',
    incorporationDate: '1973-05-08',
    companyType: 'Public Limited',
    industry: 'Manufacturing',
    roc: 'ROC Mumbai',
    authorizedCapital: 1500000000,
    paidUpCapital: 676500000,
  },
  {
    companyName: 'Tata Motors Limited',
    cin: 'L28920MH1945PLC004520',
    previousNames: ['Tata Engineering and Locomotive Company Limited'],
    state: 'Maharashtra',
    status: 'Active',
    incorporationDate: '1945-09-01',
    companyType: 'Public Limited',
    industry: 'Manufacturing',
    roc: 'ROC Mumbai',
    authorizedCapital: 1000000000,
    paidUpCapital: 765000000,
  },
  {
    companyName: 'Nexus Cloud Systems Private Limited',
    cin: 'U72900KA2014PTC074219',
    previousNames: ['ABC Technologies Private Limited', 'ABC Software Services Private Limited'],
    state: 'Karnataka',
    status: 'Active',
    incorporationDate: '2014-03-19',
    companyType: 'Private Limited',
    industry: 'Information Technology',
    roc: 'ROC Bangalore',
    authorizedCapital: 25000000,
    paidUpCapital: 18500000,
  },
  {
    companyName: 'Vanguard Digital Labs Private Limited',
    cin: 'U72200TG2016PTC108341',
    previousNames: ['ABC Technologies India Private Limited'],
    state: 'Telangana',
    status: 'Active',
    incorporationDate: '2016-08-11',
    companyType: 'Private Limited',
    industry: 'Information Technology',
    roc: 'ROC Hyderabad',
    authorizedCapital: 10000000,
    paidUpCapital: 6400000,
  },
  // Near-duplicate cluster 1: Apex Infotech
  {
    companyName: 'Apex Infotech Private Limited',
    cin: 'U72900KA2012PTC063412',
    previousNames: [],
    state: 'Karnataka',
    status: 'Active',
    incorporationDate: '2012-04-14',
    companyType: 'Private Limited',
    industry: 'Information Technology',
    roc: 'ROC Bangalore',
    authorizedCapital: 10000000,
    paidUpCapital: 8200000,
  },
  {
    companyName: 'Apex Infotech Solutions Private Limited',
    cin: 'U72900MH2018PTC314892',
    previousNames: ['Apex Webcraft Private Limited'],
    state: 'Maharashtra',
    status: 'Active',
    incorporationDate: '2018-11-05',
    companyType: 'Private Limited',
    industry: 'Information Technology',
    roc: 'ROC Pune',
    authorizedCapital: 5000000,
    paidUpCapital: 3500000,
  },
  {
    companyName: 'Apex Infotech Systems Limited',
    cin: 'L72200DL2009PLC192834',
    previousNames: [],
    state: 'Delhi',
    status: 'Under Process of Strike Off',
    incorporationDate: '2009-07-22',
    companyType: 'Public Limited',
    industry: 'Information Technology',
    roc: 'ROC Delhi',
    authorizedCapital: 50000000,
    paidUpCapital: 22000000,
  },
  {
    companyName: 'Apex Info-Tech India Private Limited',
    cin: 'U62011TN2020PTC139045',
    previousNames: [],
    state: 'Tamil Nadu',
    status: 'Dormant',
    incorporationDate: '2020-02-17',
    companyType: 'Private Limited',
    industry: 'Information Technology',
    roc: 'ROC Chennai',
    authorizedCapital: 2500000,
    paidUpCapital: 1000000,
  },
  // Near-duplicate cluster 2: Surya Renewable
  {
    companyName: 'Surya Renewable Energy Private Limited',
    cin: 'U40108GJ2017PTC098231',
    previousNames: ['Surya Solar Power Projects Private Limited'],
    state: 'Gujarat',
    status: 'Active',
    incorporationDate: '2017-01-25',
    companyType: 'Private Limited',
    industry: 'Renewable Energy',
    roc: 'ROC Ahmedabad',
    authorizedCapital: 50000000,
    paidUpCapital: 38000000,
  },
  {
    companyName: 'Surya Renewables Private Limited',
    cin: 'U35105RJ2021PTC076512',
    previousNames: [],
    state: 'Rajasthan',
    status: 'Inactive',
    incorporationDate: '2021-06-09',
    companyType: 'Private Limited',
    industry: 'Renewable Energy',
    roc: 'ROC Jaipur',
    authorizedCapital: 10000000,
    paidUpCapital: 4000000,
  },
  // Near-duplicate cluster 3: Bharat Precision
  {
    companyName: 'Bharat Precision Engineering Private Limited',
    cin: 'U28110MH2011PTC219044',
    previousNames: [],
    state: 'Maharashtra',
    status: 'Active',
    incorporationDate: '2011-09-12',
    companyType: 'Private Limited',
    industry: 'Manufacturing',
    roc: 'ROC Pune',
    authorizedCapital: 25000000,
    paidUpCapital: 19500000,
  },
  {
    companyName: 'Bharat Precision Engineers Limited',
    cin: 'U29100TN2006PLC058911',
    previousNames: ['Bharat Tooling & Dies Limited'],
    state: 'Tamil Nadu',
    status: 'Strike Off',
    incorporationDate: '2006-12-03',
    companyType: 'Public Limited',
    industry: 'Manufacturing',
    roc: 'ROC Coimbatore',
    authorizedCapital: 50000000,
    paidUpCapital: 31000000,
  },
];

const companies = [];

for (const seed of SEED_RECORDS) {
  usedNames.add(seed.companyName.toLowerCase());
  usedCins.add(seed.cin);
  companies.push({
    id: companies.length + 1,
    ...seed,
  });
}

while (companies.length < 600) {
  const stateObj = weightedPick(
    STATES.map((s) => ({ value: s, weight: s.weight }))
  );
  const status = weightedPick(STATUSES);
  const typeObj = weightedPick(
    COMPANY_TYPES.map((t) => ({ value: t, weight: t.weight }))
  );
  const industryObj = pick(INDUSTRIES);
  const prefix = pick(PREFIXES);
  const descriptor = pick(INDUSTRY_DESCRIPTORS[industryObj.name]);
  const useIndia = rng() < 0.18;
  const middle = useIndia ? `${descriptor} India` : descriptor;
  const companyName = `${prefix} ${middle} ${typeObj.suffix}`;

  if (usedNames.has(companyName.toLowerCase())) {
    continue;
  }
  usedNames.add(companyName.toLowerCase());

  const { date, year } = generateDate(1995, 2024);
  const nic = pick(industryObj.nic);
  const isListed = typeObj.value === 'Public Limited' && rng() < 0.35;
  const cin = generateCin(stateObj.code, year, typeObj.code, nic, isListed);
  const roc = pick(stateObj.rocs);
  const { authorizedCapital, paidUpCapital } = generateCapitals(typeObj.value);

  const previousNames = [];
  if (rng() < 0.28) {
    const oldDesc = pick(OLD_DESCRIPTORS);
    const oldName = `${prefix} ${oldDesc} ${typeObj.suffix}`;
    if (oldName.toLowerCase() !== companyName.toLowerCase()) {
      previousNames.push(oldName);
    }
    if (rng() < 0.2) {
      const altPrefix = pick(PREFIXES);
      const secondOld = `${altPrefix} ${pick(OLD_DESCRIPTORS)} ${typeObj.suffix}`;
      if (
        secondOld.toLowerCase() !== companyName.toLowerCase() &&
        !previousNames.includes(secondOld)
      ) {
        previousNames.push(secondOld);
      }
    }
  }

  companies.push({
    id: companies.length + 1,
    companyName,
    cin,
    previousNames,
    state: stateObj.state,
    status,
    incorporationDate: date,
    companyType: typeObj.value,
    industry: industryObj.name,
    roc,
    authorizedCapital,
    paidUpCapital,
  });
}

const outPath = path.resolve('src/data/companies.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(companies, null, 2), 'utf8');
console.log(`Generated ${companies.length} companies at ${outPath}`);
