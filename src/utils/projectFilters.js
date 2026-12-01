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
  const prices = [sharePrice, totalPrice].filter(v => v > 0);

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
