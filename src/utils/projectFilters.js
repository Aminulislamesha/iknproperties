export const FLAT_CATEGORIES = [
  'Ready Flats (with land share)',
  'Ready Flats (without land share)',
  'Upcoming Flats',
  'Ongoing Flats'
];

export const LAND_CATEGORY = 'Lands/ Plots';

export const ALL_CATEGORIES = [
  'Ready Flats (with land share)',
  'Ready Flats (without land share)',
  'Upcoming Flats',
  'Ongoing Flats',
  'Lands/ Plots'
];

export function isLandProject(project) {
  const cat = (project?.category || '').trim();
  return (
    project?.projectType === 'land' ||
    [
      'Lands/ Plots',
      'Land Projects',
      'Residential Plot',
      'Commercial Land',
      'Industrial / Agro Land'
    ].includes(cat)
  );
}

export function isReadyFlatProject(project) {
  if (isLandProject(project)) return false;
  const cat = (project?.category || '').trim();
  return cat.startsWith('Ready Flats');
}

export function getNormalizedCategory(project) {
  if (!project) return 'Ongoing Flats';
  if (isLandProject(project)) return 'Lands/ Plots';

  const cat = (project.category || '').trim();
  if (ALL_CATEGORIES.includes(cat)) return cat;

  if (cat === 'Ready Flats') {
    return Number(project.landSharePrice) > 0
      ? 'Ready Flats (with land share)'
      : 'Ready Flats (without land share)';
  }
  if (cat === 'Upcoming Projects') return 'Upcoming Flats';
  if (cat === 'Land Share Flats') {
    if (project.status === 'Upcoming') return 'Upcoming Flats';
    if (project.status === 'Ready') return 'Ready Flats (with land share)';
    return 'Ongoing Flats';
  }

  return project.status === 'Upcoming'
    ? 'Upcoming Flats'
    : project.status === 'Ready'
      ? 'Ready Flats (with land share)'
      : 'Ongoing Flats';
}

export function matchesCategoryFilter(project, filterCategory) {
  if (!filterCategory || filterCategory === 'All') return true;
  if (filterCategory === 'Land Projects' || filterCategory === 'Lands/ Plots') {
    return isLandProject(project);
  }
  if (filterCategory === 'Ready Flats') {
    return isReadyFlatProject(project);
  }
  return getNormalizedCategory(project) === filterCategory || project?.category === filterCategory;
}

export function getDynamicCategories(projects) {
  if (!Array.isArray(projects) || projects.length === 0) {
    return [];
  }
  return ALL_CATEGORIES.filter(cat =>
    projects.some(p => matchesCategoryFilter(p, cat))
  );
}

export const BUDGET_BRACKETS = [
  {
    value: '0-2500000',
    min: 0,
    max: 2500000,
    labelEn: 'Under 25 Lakh BDT',
    labelBn: '২৫ লাখ টাকার নিচে'
  },
  {
    value: '2500000-5000000',
    min: 2500000,
    max: 5000000,
    labelEn: '25 - 50 Lakh BDT',
    labelBn: '২৫ - ৫০ লাখ টাকা'
  },
  {
    value: '5000000-10000000',
    min: 5000000,
    max: 10000000,
    labelEn: '50 Lakh - 1 Crore BDT',
    labelBn: '৫০ লাখ - ১ কোটি টাকা'
  },
  {
    value: '10000000-20000000',
    min: 10000000,
    max: 20000000,
    labelEn: '1 - 2 Crore BDT',
    labelBn: '১ - ২ কোটি টাকা'
  },
  {
    value: '20000000-50000000',
    min: 20000000,
    max: 50000000,
    labelEn: '2 - 5 Crore BDT',
    labelBn: '২ - ৫ কোটি টাকা'
  },
  {
    value: '50000000+',
    min: 50000000,
    max: Infinity,
    labelEn: '5 Crore+ BDT',
    labelBn: '৫ কোটি+ টাকা'
  }
];

export function matchesBudgetRange(project, rangeValue) {
  if (!rangeValue) return true;

  const bracket = BUDGET_BRACKETS.find(b => b.value === rangeValue);
  let min = 0;
  let max = Infinity;

  if (bracket) {
    min = bracket.min;
    max = bracket.max;
  } else if (rangeValue.endsWith('+')) {
    min = Number(rangeValue.replace('+', '')) || 0;
  } else if (rangeValue.includes('-')) {
    const [rawMin, rawMax] = rangeValue.split('-').map(Number);
    min = Number.isFinite(rawMin) ? rawMin : 0;
    max = Number.isFinite(rawMax) ? rawMax : Infinity;
  } else {
    return true;
  }

  const sharePrice = Number(project?.landSharePrice) || 0;
  const totalPrice = Number(project?.estimatedTotalCost) || 0;
  const perUnitPrice = Number(project?.perUnitPrice) || 0;
  const prices = [sharePrice, totalPrice, perUnitPrice].filter(v => v > 0);

  if (prices.length === 0) return false;
  return prices.some(p => p >= min && (max === Infinity ? true : p < max));
}

export function getDynamicBudgetOptions(projects, lang = 'en') {
  if (!Array.isArray(projects) || projects.length === 0) {
    return [];
  }

  return BUDGET_BRACKETS
    .map(b => {
      const count = projects.filter(p => matchesBudgetRange(p, b.value)).length;
      if (count === 0) return null;
      const baseLabel = lang === 'bn' ? b.labelBn : b.labelEn;
      return {
        value: b.value,
        count,
        label: `${baseLabel} (${count})`
      };
    })
    .filter(Boolean);
}

export const FLAT_CONDITIONS = [
  {
    value: 'Intake',
    labelAdmin: 'Intake (Brand New / ইনটেক)',
    labelEn: 'Intake (Brand New)',
    labelBn: 'ইনটেক (নতুন)'
  },
  {
    value: 'স্বল্প ব্যবহৃত',
    labelAdmin: 'স্বল্প ব্যবহৃত (Slightly Used)',
    labelEn: 'Slightly Used (স্বল্প ব্যবহৃত)',
    labelBn: 'স্বল্প ব্যবহৃত'
  },
  {
    value: 'ব্যবহৃত',
    labelAdmin: 'ব্যবহৃত (Used)',
    labelEn: 'Used (ব্যবহৃত)',
    labelBn: 'ব্যবহৃত'
  },
  {
    value: 'পুরানো',
    labelAdmin: 'পুরানো (Old)',
    labelEn: 'Old / Pre-Owned (পুরানো)',
    labelBn: 'পুরানো'
  }
];

export function formatFlatCondition(val, lang = 'en') {
  if (!val) return '';
  const found = FLAT_CONDITIONS.find(c => c.value === val);
  if (!found) return val;
  return lang === 'bn' ? found.labelBn : found.labelEn;
}

export function getGoogleMapEmbedUrl(googleMapUrl, fallbackLocation) {
  const url = (googleMapUrl || '').trim();
  if (url.includes('/maps/embed')) {
    return url;
  }
  const coordMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (coordMatch) {
    return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }
  if (fallbackLocation) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackLocation)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }
  return '';
}
