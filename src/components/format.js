// Number formatting with Latin digits and comma grouping. In Khmer, pass the result through num() from useI18n()
// to show Khmer digits.
const int = new Intl.NumberFormat('en-US');

export const formatInt = (n) => int.format(n);
/** For headlines: rounded to the nearest 10,000, because the population figures are estimates */
export const formatPeople = (n) => int.format(Math.round(n / 1e4) * 1e4);
