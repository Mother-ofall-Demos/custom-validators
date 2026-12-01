/** Positional weights for the selected national VAT and equivalent tax schemes. */
export const VAT_WEIGHTS = {
    british: [8, 7, 6, 5, 4, 3, 2, 10, 1],
    mexican: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
    taiwan: [1, 2, 1, 2, 1, 2, 4, 1],
    belarus: [29, 23, 19, 17, 13, 7, 5, 3],
    singaporeBusiness: [10, 4, 9, 3, 8, 2, 7, 1],
    singaporeCompany: [10, 8, 6, 4, 9, 7, 5, 3, 1],
    singaporeOther: [4, 3, 5, 3, 10, 2, 2, 5, 7],
    salvadoranLegacy: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
    salvadoranCurrent: [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
    australian: [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19],
    azerbaijan: [4, 1, 8, 6, 2, 7, 5, 3],
    swiss: [5, 4, 3, 2, 7, 6, 5, 4, 1],
    chilean: [3, 2, 7, 6, 5, 4, 3, 2],
    chinese: [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28],
    colombian: [71, 67, 59, 53, 47, 43, 41, 37, 29, 23, 19, 17, 13, 7, 3],
    guatemalan: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
    japanese: [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
    norwegian: [3, 2, 7, 6, 5, 4, 3, 2, 1],
    paraguayan: [9, 8, 7, 6, 5, 4, 3, 2],
    romanian: [7, 5, 3, 2, 1, 7, 5, 3, 2],
    senegalese: [1, 2, 1, 2, 1, 2, 1, 2, 1],
    uruguayan: [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
    vietnamese: [31, 29, 23, 19, 17, 13, 7, 5, 3],
    cypriotSubstitution: [1, 0, 5, 7, 9, 13, 15, 17, 19, 21],
} as const;

/** Character alphabets and residue mappings used by the selected national checksums. */
export const VAT_CHECKSUM_CHARACTERS = {
    base36: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    usccAlphabet: '0123456789ABCDEFGHJKLMNPQRTUWXY',
    complement11: '00987654321',
    strictComplement11: '0X987654321',
} as const;
