import type { MathString } from '../types';

/** أزواج لعبة المطابقة: قانون ومثال تطبيقي عليه */
export interface MatchPair {
  id: string;
  law: MathString;
  example: MathString;
}

export const matchPairs: MatchPair[] = [
  { id: 'mp-1', law: 'أ^م × أ^ن = أ^{م + ن}', example: 'س^2 × س^3 = س^5' },
  { id: 'mp-2', law: '(أ + ب)^2 = أ^2 + 2أب + ب^2', example: '(س + 1)^2 = س^2 + 2س + 1' },
  { id: 'mp-3', law: 'أ^2 − ب^2 = (أ − ب)(أ + ب)', example: 'س^2 − 9 = (س − 3)(س + 3)' },
  { id: 'mp-4', law: 'م = {ص_2 − ص_1/س_2 − س_1}', example: '(1، 1) و (3، 5) ⟸ م = 2' },
  { id: 'mp-5', law: 'أ^0 = 1', example: '2026^0 = 1' },
  { id: 'mp-6', law: 'أ^{−ن} = {1/أ^ن}', example: '2^{−3} = {1/8}' },
  { id: 'mp-7', law: 'م = ط نق^2', example: 'نق = 10 ⟸ م = 100ط' },
  { id: 'mp-8', law: 'أ^2 + ب^2 = ج^2', example: '3^2 + 4^2 = 5^2' },
  { id: 'mp-9', law: '(ن − 2) × 180°', example: 'السداسي: 720°' },
  { id: 'mp-10', law: 'ح = ل × ض × ع', example: '2 × 3 × 4 = 24 سم^3' },
  { id: 'mp-11', law: 'م = {1/2} × ق × ع', example: '{1/2} × 6 × 4 = 12' },
  { id: 'mp-12', law: 'ص = ك س', example: 'ص = 7س' },
  { id: 'mp-13', law: 'أ_ن = أ_1 + (ن − 1)د', example: '2، 5، 8 ⟸ أ_4 = 11' },
  { id: 'mp-14', law: '|س| = أ ⟸ س = ±أ', example: '|س| = 4 ⟸ س = ±4' },
  { id: 'mp-15', law: 'ح(ليس أ) = 1 − ح(أ)', example: 'ح(أ) = 0.3 ⟸ ح(ليس أ) = 0.7' },
  { id: 'mp-16', law: 'ص = م س + ب', example: 'ص = 2س + 5' },
];
