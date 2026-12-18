/**
 * Installment (ตารางผ่อน) tables per model — transcribed from WULING CHONBURI's
 * own finance sheets sent by the dealer on 18 Dec 2569. Figures are the
 * dealer's, not computed here: update them only from a new dealer sheet.
 *
 * MINI EV: the sheet prices by colour and computes every row on the price
 * AFTER a ฿20,000 discount (`basePrice`), so each MINI EV plan says so.
 */
export interface InstallmentRow {
  /** Down payment %, or null for the sheet's fixed-amount "ดาวน์ 8,888" row. */
  downPct: number | null;
  down: number;
  financed: number;
  /** Monthly payment (บาท) per term, in the same order as `terms`. */
  monthly: number[];
  /** Flat interest rate % per term, where the sheet states one (PORTA only). */
  ratePct?: number[];
}

export interface InstallmentPlan {
  /** Heading for this table, e.g. "LITE" or "LITE สีเทา / ฟ้า". */
  label: string;
  /** Price every row is computed on. */
  basePrice: number;
  /** Price before the discount, when the sheet shows one. */
  listPrice?: number;
  discount?: number;
  terms: number[];
  rows: InstallmentRow[];
}

export interface InstallmentInfo {
  asOf: string;
  plans: InstallmentPlan[];
}

export const installments: Record<string, InstallmentInfo> = {  'porta': {
    asOf: 'ธ.ค. 2569',
    plans: [
      {
        label: 'PORTA EV',
        basePrice: 659000,
        terms: [48, 60, 72],
        rows: [
          { downPct: 20, down: 131800, financed: 527200, monthly: [12649, 10671, 9383], ratePct: [3.79, 4.29, 4.69] },
          { downPct: 25, down: 164750, financed: 494250, monthly: [11817, 9947, 8755], ratePct: [3.69, 4.15, 4.59] },
        ],
      },
    ],
  },
  'darion': {
    asOf: 'ธ.ค. 2569',
    plans: [
      {
        label: 'Comfort',
        basePrice: 839000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 30, down: 251700, financed: 587300, monthly: [13205, 10959, 9572, 8700] },
          { downPct: 25, down: 209750, financed: 629250, monthly: [14148, 11846, 10308, 9374] },
          { downPct: 20, down: 167800, financed: 671200, monthly: [15488, 12804, 11051, 10111] },
          { downPct: 15, down: 125850, financed: 713150, monthly: [16694, 13901, 12039, 11040] },
          { downPct: 10, down: 83900, financed: 755100, monthly: [18054, 15096, 13187, 11878] },
        ],
      },
      {
        label: 'Premium',
        basePrice: 899000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 30, down: 269700, financed: 629300, monthly: [14149, 11742, 10256, 9322] },
          { downPct: 25, down: 224750, financed: 674250, monthly: [15160, 12693, 11045, 10044] },
          { downPct: 20, down: 179800, financed: 719200, monthly: [16596, 13719, 11841, 10834] },
          { downPct: 15, down: 134850, financed: 764150, monthly: [17888, 14895, 12900, 11829] },
          { downPct: 10, down: 89900, financed: 809100, monthly: [19345, 16176, 14131, 12727] },
        ],
      },
    ],
  },
  'binguo': {
    asOf: 'ธ.ค. 2569',
    plans: [
      {
        label: 'LITE',
        basePrice: 399000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 30, down: 119700, financed: 279300, monthly: [6352, 5342, 4668, 4289] },
          { downPct: 25, down: 99750, financed: 299250, monthly: [6805, 5723, 5002, 4595] },
          { downPct: 20, down: 79800, financed: 319200, monthly: [7392, 6142, 5362, 4954] },
          { downPct: 15, down: 59850, financed: 339150, monthly: [8024, 6695, 5951, 5490] },
          { downPct: 10, down: 39900, financed: 359100, monthly: [8645, 7269, 6451, 5846] },
          { downPct: 5, down: 19950, financed: 379050, monthly: [9442, 7957, 6967, 6281] },
          { downPct: null, down: 8888, financed: 390112, monthly: [9750, 8222, 7171, 6465] },
        ],
      },
      {
        label: 'PRO',
        basePrice: 429000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 30, down: 128700, financed: 300300, monthly: [6829, 5743, 5019, 4611] },
          { downPct: 25, down: 107250, financed: 321750, monthly: [7317, 6153, 5378, 4940] },
          { downPct: 20, down: 85800, financed: 343200, monthly: [7948, 6604, 5765, 5327] },
          { downPct: 15, down: 64350, financed: 364650, monthly: [8627, 7199, 6399, 5903] },
          { downPct: 10, down: 42900, financed: 386100, monthly: [9295, 7816, 6936, 6286] },
          { downPct: 5, down: 21450, financed: 407550, monthly: [10151, 8505, 7491, 6754] },
          { downPct: null, down: 8888, financed: 420112, monthly: [10500, 8854, 7722, 6962] },
        ],
      },
    ],
  },
  'ekxion': {
    asOf: 'ธ.ค. 2569',
    plans: [
      {
        label: 'Comfort',
        basePrice: 799000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 30, down: 239700, financed: 559300, monthly: [12575, 10529, 9208, 8378] },
          { downPct: 25, down: 199750, financed: 599250, monthly: [13473, 11381, 9916, 9027] },
          { downPct: 20, down: 159800, financed: 639200, monthly: [14856, 12299, 10630, 9735] },
          { downPct: 15, down: 119850, financed: 679150, monthly: [16011, 13351, 11578, 10626] },
          { downPct: 10, down: 79900, financed: 719100, monthly: [17312, 14496, 12678, 11431] },
        ],
      },
      {
        label: 'Premium',
        basePrice: 859000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 30, down: 257700, financed: 601300, monthly: [13519, 11319, 9900, 9007] },
          { downPct: 25, down: 214750, financed: 644250, monthly: [14485, 12235, 10661, 9704] },
          { downPct: 20, down: 171800, financed: 687200, monthly: [15972, 13223, 11429, 10466] },
          { downPct: 15, down: 128850, financed: 730150, monthly: [17213, 14354, 12447, 11424] },
          { downPct: 10, down: 85900, financed: 773100, monthly: [18612, 15584, 13630, 12290] },
        ],
      },
    ],
  },
  'mini-ev-gen5': {
    asOf: 'ธ.ค. 2569',
    plans: [
      {
        label: 'LITE สีเทา / ฟ้า',
        basePrice: 319990,
        listPrice: 339990,
        discount: 20000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 10, down: 31999, financed: 287991, monthly: [7006, 5878, 5150, 4651] },
          { downPct: 15, down: 47999, financed: 271991, monthly: [6481, 5415, 4751, 4324] },
          { downPct: 20, down: 63998, financed: 255992, monthly: [5993, 4969, 4322, 3963] },
          { downPct: 25, down: 79998, financed: 239992, monthly: [5538, 4598, 4032, 3696] },
        ],
      },
      {
        label: 'LITE สีดำ',
        basePrice: 309990,
        listPrice: 329990,
        discount: 20000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 10, down: 30999, financed: 278991, monthly: [6787, 5694, 4989, 4505] },
          { downPct: 15, down: 46499, financed: 263491, monthly: [6278, 5246, 4602, 4189] },
          { downPct: 20, down: 61998, financed: 247992, monthly: [5806, 4814, 4187, 3839] },
          { downPct: 25, down: 77498, financed: 232492, monthly: [5365, 4455, 3906, 3580] },
        ],
      },
      {
        label: 'PRO สีเทา / ฟ้า / ชานม',
        basePrice: 349990,
        listPrice: 369990,
        discount: 20000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 10, down: 34999, financed: 314991, monthly: [7663, 6429, 5633, 5086] },
          { downPct: 15, down: 52499, financed: 297491, monthly: [7088, 5923, 5196, 4730] },
          { downPct: 20, down: 69998, financed: 279992, monthly: [6555, 5435, 4727, 4335] },
          { downPct: 25, down: 87498, financed: 262492, monthly: [6058, 5029, 4410, 4042] },
        ],
      },
      {
        label: 'PRO สีดำ',
        basePrice: 339990,
        listPrice: 359990,
        discount: 20000,
        terms: [48, 60, 72, 84],
        rows: [
          { downPct: 10, down: 33999, financed: 305991, monthly: [7444, 6245, 5472, 4941] },
          { downPct: 15, down: 50999, financed: 288991, monthly: [6886, 5754, 5047, 4594] },
          { downPct: 20, down: 67998, financed: 271992, monthly: [6367, 5279, 4592, 4211] },
          { downPct: 25, down: 84998, financed: 254992, monthly: [5884, 4886, 4284, 3926] },
        ],
      },
    ],
  },
};
