/**
 * Internal ASCII-lookalike inventory: 1,861 non-ASCII source characters with nonempty,
 * entirely printable ASCII targets (U+0020–U+007E) in Unicode 17.0.0 confusables.txt,
 * plus all 94 fullwidth ASCII forms U+FF01–U+FF5E (1,916 distinct characters total).
 * Sources are single code points. Targets may contain multiple ASCII characters.
 * Sorted by code point and escaped to keep invisible and lookalike data reviewable.
 *
 * Source: https://www.unicode.org/Public/17.0.0/security/confusables.txt
 * Date: 2025-07-22, 05:49:37 GMT
 * Source SHA-256: 091c7f82fc39ef208faf8f94d29c244de99254675e09de163160c810d13ef22a
 * Refresh: parse the semicolon-delimited source/target fields before each # comment;
 * retain single non-ASCII sources whose target code points are all U+0020–U+007E;
 * union U+FF01–U+FF5E, sort, deduplicate and encode with Unicode escapes below.
 * Update the version, date, digest, counts, API documentation and regression tests.
 * This set is internal; ReadonlySet does not freeze it at runtime. Do not mutate it.
 *
 * UNICODE LICENSE V3
 *
 * COPYRIGHT AND PERMISSION NOTICE
 *
 * Copyright © 2025 Unicode, Inc.
 *
 * NOTICE TO USER: Carefully read the following legal agreement. BY
 * DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
 * SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
 * TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
 * DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a
 * copy of data files and any associated documentation (the "Data Files") or
 * software and any associated documentation (the "Software") to deal in the
 * Data Files or Software without restriction, including without limitation
 * the rights to use, copy, modify, merge, publish, distribute, and/or sell
 * copies of the Data Files or Software, and to permit persons to whom the
 * Data Files or Software are furnished to do so, provided that either (a)
 * this copyright and permission notice appear with all copies of the Data
 * Files or Software, or (b) this copyright and permission notice appear in
 * associated Documentation.
 *
 * THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
 * KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
 * THIRD PARTY RIGHTS.
 *
 * IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
 * BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
 * OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
 * WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
 * ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
 * FILES OR SOFTWARE.
 *
 * Except as contained in this notice, the name of a copyright holder shall
 * not be used in advertising or otherwise to promote the sale, use or other
 * dealings in these Data Files or Software without prior written
 * authorization of the copyright holder.
 */
export const ASCII_CONFUSABLE_CHARACTERS: ReadonlySet<string> = new Set(
    '\u00a0\u00b4\u00b8\u00c6\u00d7\u00e6\u00fe\u0131' +
        '\u0132\u0133\u0149\u0152\u0153\u017f\u0181\u0184' +
        '\u0187\u018a\u018d\u0192\u0193\u0196\u0198\u01a0' +
        '\u01a1\u01a4\u01a6\u01a7\u01ac\u01b3\u01b7\u01bc' +
        '\u01bd\u01bf\u01c0\u01c1\u01c3\u01c7\u01c8\u01c9' +
        '\u01ca\u01cb\u01cc\u01f1\u01f2\u01f3\u021c\u0222' +
        '\u0223\u0241\u0251\u0261\u0263\u0269\u026a\u026f' +
        '\u028b\u028f\u0294\u02a3\u02a6\u02aa\u02ab\u02b9' +
        '\u02ba\u02bb\u02bc\u02bd\u02be\u02c2\u02c3\u02c4' +
        '\u02c6\u02c8\u02ca\u02cb\u02d0\u02d7\u02db\u02dc' +
        '\u02dd\u02ee\u02f4\u02f6\u02f8\u0374\u037a\u037e' +
        '\u037f\u0384\u0391\u0392\u0395\u0396\u0397\u0399' +
        '\u039a\u039c\u039d\u039f\u03a1\u03a4\u03a5\u03a7' +
        '\u03b1\u03b3\u03b9\u03bd\u03bf\u03c1\u03c3\u03c5' +
        '\u03d2\u03dc\u03e8\u03ec\u03ed\u03f1\u03f2\u03f3' +
        '\u03f8\u03f9\u03fa\u0405\u0406\u0408\u0410\u0412' +
        '\u0415\u0417\u041a\u041c\u041d\u041e\u0420\u0421' +
        '\u0422\u0423\u0425\u042b\u042c\u042e\u0430\u0431' +
        '\u0433\u0435\u043e\u0440\u0441\u0443\u0445\u0448' +
        '\u0455\u0456\u0458\u0461\u0474\u0475\u0491\u04ae' +
        '\u04af\u04bb\u04bd\u04c0\u04cf\u04d4\u04d5\u04e0' +
        '\u0501\u050c\u051b\u051c\u051d\u054d\u054f\u0555' +
        '\u055a\u055d\u0561\u0563\u0566\u0570\u0578\u057c' +
        '\u057d\u0581\u0582\u0584\u0585\u0589\u05c0\u05c3' +
        '\u05d5\u05d8\u05d9\u05df\u05e1\u05f0\u05f1\u05f2' +
        '\u05f3\u05f4\u060d\u0627\u0647\u0660\u0661\u0665' +
        '\u0667\u066b\u066d\u06be\u06c1\u06d4\u06d5\u06f0' +
        '\u06f1\u06f5\u06f7\u0701\u0702\u0703\u0704\u07c0' +
        '\u07ca\u07f4\u07f5\u07fa\u0903\u0966\u0969\u097d' +
        '\u09e6\u09ea\u09ed\u0a66\u0a67\u0a6a\u0a83\u0ae6' +
        '\u0ae9\u0b03\u0b20\u0b66\u0b68\u0be6\u0c02\u0c66' +
        '\u0c82\u0ce6\u0d02\u0d1f\u0d20\u0d66\u0d6d\u0d82' +
        '\u0e50\u0ed0\u1004\u101d\u1040\u105a\u10e7\u10ff' +
        '\u1200\u12d0\u13a0\u13a1\u13a2\u13a4\u13a5\u13a9' +
        '\u13aa\u13ab\u13ac\u13ae\u13b3\u13b7\u13bb\u13bd' +
        '\u13c0\u13c2\u13c3\u13ce\u13cf\u13d2\u13d4\u13d5' +
        '\u13d9\u13da\u13de\u13df\u13e2\u13e6\u13e7\u13ee' +
        '\u13f3\u13f4\u1400\u142f\u1433\u1438\u144a\u144c' +
        '\u1467\u146d\u146f\u1472\u1486\u1487\u1488\u148d' +
        '\u14aa\u14bf\u1541\u157c\u157d\u1587\u15af\u15b4' +
        '\u15c5\u15de\u15ea\u15f0\u15f7\u166d\u166e\u1680' +
        '\u16b2\u16b7\u16c1\u16cc\u16d5\u16d6\u16ec\u16ed' +
        '\u1735\u17e0\u1803\u1809\u1cd3\u1d04\u1d0f\u1d11' +
        '\u1d1c\u1d20\u1d21\u1d22\u1d26\u1d6b\u1d83\u1d8c' +
        '\u1e9d\u1eff\u1fbd\u1fbe\u1fbf\u1fc0\u1fef\u1ffd' +
        '\u1ffe\u2000\u2001\u2002\u2003\u2004\u2005\u2006' +
        '\u2007\u2008\u2009\u200a\u2010\u2011\u2012\u2013' +
        '\u2016\u2018\u2019\u201a\u201b\u201c\u201d\u201f' +
        '\u2024\u2025\u2026\u2028\u2029\u202f\u2032\u2033' +
        '\u2034\u2035\u2036\u2037\u2039\u203a\u203c\u2041' +
        '\u2043\u2044\u2047\u2048\u2049\u204e\u2053\u2057' +
        '\u205a\u205f\u20a8\u20b6\u2100\u2101\u2102\u2105' +
        '\u2106\u210a\u210b\u210c\u210d\u210e\u2110\u2111' +
        '\u2112\u2113\u2115\u2116\u2119\u211a\u211b\u211c' +
        '\u211d\u2121\u2124\u2128\u212a\u212c\u212d\u212e' +
        '\u212f\u2130\u2131\u2133\u2134\u2139\u213b\u213d' +
        '\u2145\u2146\u2147\u2148\u2149\u2160\u2161\u2162' +
        '\u2163\u2164\u2165\u2166\u2167\u2168\u2169\u216a' +
        '\u216b\u216c\u216d\u216e\u216f\u2170\u2171\u2172' +
        '\u2173\u2174\u2175\u2176\u2177\u2178\u2179\u217a' +
        '\u217b\u217c\u217d\u217e\u217f\u2212\u2215\u2216' +
        '\u2217\u221e\u2223\u2225\u2228\u222a\u2236\u223c' +
        '\u226a\u226b\u22a4\u22c1\u22c3\u22d8\u22d9\u22ff' +
        '\u2373\u2374\u237a\u23fd\u244a\u2474\u2475\u2476' +
        '\u2477\u2478\u2479\u247a\u247b\u247c\u247d\u247e' +
        '\u247f\u2480\u2481\u2482\u2483\u2484\u2485\u2486' +
        '\u2487\u2488\u2489\u248a\u248b\u248c\u248d\u248e' +
        '\u248f\u2490\u2491\u2492\u2493\u2494\u2495\u2496' +
        '\u2497\u2498\u2499\u249a\u249b\u249c\u249d\u249e' +
        '\u249f\u24a0\u24a1\u24a2\u24a3\u24a4\u24a5\u24a6' +
        '\u24a7\u24a8\u24a9\u24aa\u24ab\u24ac\u24ad\u24ae' +
        '\u24af\u24b0\u24b1\u24b2\u24b3\u24b4\u24b5\u2571' +
        '\u2573\u2768\u2769\u276e\u276f\u2772\u2773\u2774' +
        '\u2775\u2795\u2796\u27cb\u27cd\u27d9\u292b\u292c' +
        '\u29f5\u29f8\u29f9\u2a20\u2a2f\u2a74\u2a75\u2a76' +
        '\u2aa5\u2afb\u2afd\u2c82\u2c85\u2c8e\u2c92\u2c93' +
        '\u2c94\u2c98\u2c9a\u2c9c\u2c9e\u2c9f\u2ca2\u2ca3' +
        '\u2ca4\u2ca5\u2ca6\u2ca8\u2ca9\u2cac\u2cba\u2cbb' +
        '\u2cbd\u2cc4\u2cc6\u2cc7\u2cca\u2ccb\u2ccc\u2cce' +
        '\u2ccf\u2cd0\u2cd2\u2cd3\u2cdc\u2cf9\u2d38\u2d39' +
        '\u2d4f\u2d51\u2d54\u2d55\u2d5d\u2e28\u2e29\u2e40' +
        '\u2f02\u2f03\u3003\u3007\u3014\u3015\u3033\u30a0' +
        '\u30ce\u31d3\u31d4\u4e36\u4e3f\ua4d0\ua4d1\ua4d2' +
        '\ua4d3\ua4d4\ua4d6\ua4d7\ua4d9\ua4da\ua4dc\ua4dd' +
        '\ua4df\ua4e0\ua4e1\ua4e2\ua4e3\ua4e6\ua4e7\ua4ea' +
        '\ua4eb\ua4ec\ua4ee\ua4f0\ua4f2\ua4f3\ua4f4\ua4f8' +
        '\ua4f9\ua4fa\ua4fb\ua4fd\ua4fe\ua4ff\ua60e\ua644' +
        '\ua647\ua698\ua699\ua6df\ua6eb\ua6ef\ua728\ua731' +
        '\ua732\ua733\ua734\ua735\ua736\ua737\ua738\ua739' +
        '\ua73a\ua73b\ua73c\ua73d\ua74e\ua74f\ua75a\ua76a' +
        '\ua76e\ua777\ua778\ua789\ua78c\ua798\ua799\ua79f' +
        '\ua7ab\ua7b2\ua7b3\ua7b4\uab32\uab35\uab3d\uab47' +
        '\uab48\uab4e\uab52\uab5a\uab63\uab75\uab81\uab83' +
        '\uab93\uaba9\uabaa\uabaf\ufb00\ufb01\ufb02\ufb03' +
        '\ufb04\ufb06\ufba6\ufba7\ufba8\ufba9\ufbaa\ufbab' +
        '\ufbac\ufbad\ufd3e\ufd3f\ufe30\ufe4d\ufe4e\ufe4f' +
        '\ufe58\ufe68\ufe8d\ufe8e\ufee9\ufeea\ufeeb\ufeec' +
        '\uff01\uff02\uff03\uff04\uff05\uff06\uff07\uff08' +
        '\uff09\uff0a\uff0b\uff0c\uff0d\uff0e\uff0f\uff10' +
        '\uff11\uff12\uff13\uff14\uff15\uff16\uff17\uff18' +
        '\uff19\uff1a\uff1b\uff1c\uff1d\uff1e\uff1f\uff20' +
        '\uff21\uff22\uff23\uff24\uff25\uff26\uff27\uff28' +
        '\uff29\uff2a\uff2b\uff2c\uff2d\uff2e\uff2f\uff30' +
        '\uff31\uff32\uff33\uff34\uff35\uff36\uff37\uff38' +
        '\uff39\uff3a\uff3b\uff3c\uff3d\uff3e\uff3f\uff40' +
        '\uff41\uff42\uff43\uff44\uff45\uff46\uff47\uff48' +
        '\uff49\uff4a\uff4b\uff4c\uff4d\uff4e\uff4f\uff50' +
        '\uff51\uff52\uff53\uff54\uff55\uff56\uff57\uff58' +
        '\uff59\uff5a\uff5b\uff5c\uff5d\uff5e\uffe8\u{10282}' +
        '\u{10286}\u{10287}\u{1028a}\u{10290}\u{10292}\u{10295}\u{10296}\u{10297}' +
        '\u{1029b}\u{102a0}\u{102a1}\u{102a2}\u{102a5}\u{102ab}\u{102b0}\u{102b1}' +
        '\u{102b2}\u{102b4}\u{102cf}\u{102f5}\u{10301}\u{10302}\u{10309}\u{10311}' +
        '\u{10315}\u{10317}\u{1031a}\u{1031f}\u{10320}\u{10322}\u{10404}\u{10415}' +
        '\u{1041b}\u{10420}\u{1042c}\u{1043d}\u{10448}\u{104b4}\u{104c2}\u{104ce}' +
        '\u{104d2}\u{104ea}\u{104f6}\u{10513}\u{10516}\u{10518}\u{1051c}\u{1051d}' +
        '\u{10525}\u{10526}\u{10527}\u{10a50}\u{114d0}\u{11700}\u{11706}\u{1170a}' +
        '\u{1170e}\u{1170f}\u{118a0}\u{118a2}\u{118a3}\u{118a4}\u{118a6}\u{118a9}' +
        '\u{118ac}\u{118ae}\u{118af}\u{118b2}\u{118b5}\u{118b8}\u{118bb}\u{118bc}' +
        '\u{118c0}\u{118c1}\u{118c2}\u{118c3}\u{118c4}\u{118c6}\u{118c8}\u{118ca}' +
        '\u{118cc}\u{118d5}\u{118d6}\u{118d7}\u{118d8}\u{118dc}\u{118e0}\u{118e3}' +
        '\u{118e5}\u{118e6}\u{118e9}\u{118ec}\u{118ef}\u{118f2}\u{11dd9}\u{11dda}' +
        '\u{11de0}\u{11de1}\u{16eaa}\u{16eb6}\u{16f08}\u{16f0a}\u{16f16}\u{16f28}' +
        '\u{16f35}\u{16f3a}\u{16f3b}\u{16f3f}\u{16f40}\u{16f42}\u{16f43}\u{16f51}' +
        '\u{16f52}\u{1ccd6}\u{1ccd7}\u{1ccd8}\u{1ccd9}\u{1ccda}\u{1ccdb}\u{1ccdc}' +
        '\u{1ccdd}\u{1ccde}\u{1ccdf}\u{1cce0}\u{1cce1}\u{1cce2}\u{1cce3}\u{1cce4}' +
        '\u{1cce5}\u{1cce6}\u{1cce7}\u{1cce8}\u{1cce9}\u{1ccea}\u{1cceb}\u{1ccec}' +
        '\u{1cced}\u{1ccee}\u{1ccef}\u{1ccf0}\u{1ccf1}\u{1ccf2}\u{1ccf3}\u{1ccf4}' +
        '\u{1ccf5}\u{1ccf6}\u{1ccf7}\u{1ccf8}\u{1ccf9}\u{1d114}\u{1d16d}\u{1d206}' +
        '\u{1d20d}\u{1d20f}\u{1d212}\u{1d213}\u{1d216}\u{1d22a}\u{1d236}\u{1d237}' +
        '\u{1d23a}\u{1d23b}\u{1d400}\u{1d401}\u{1d402}\u{1d403}\u{1d404}\u{1d405}' +
        '\u{1d406}\u{1d407}\u{1d408}\u{1d409}\u{1d40a}\u{1d40b}\u{1d40c}\u{1d40d}' +
        '\u{1d40e}\u{1d40f}\u{1d410}\u{1d411}\u{1d412}\u{1d413}\u{1d414}\u{1d415}' +
        '\u{1d416}\u{1d417}\u{1d418}\u{1d419}\u{1d41a}\u{1d41b}\u{1d41c}\u{1d41d}' +
        '\u{1d41e}\u{1d41f}\u{1d420}\u{1d421}\u{1d422}\u{1d423}\u{1d424}\u{1d425}' +
        '\u{1d426}\u{1d427}\u{1d428}\u{1d429}\u{1d42a}\u{1d42b}\u{1d42c}\u{1d42d}' +
        '\u{1d42e}\u{1d42f}\u{1d430}\u{1d431}\u{1d432}\u{1d433}\u{1d434}\u{1d435}' +
        '\u{1d436}\u{1d437}\u{1d438}\u{1d439}\u{1d43a}\u{1d43b}\u{1d43c}\u{1d43d}' +
        '\u{1d43e}\u{1d43f}\u{1d440}\u{1d441}\u{1d442}\u{1d443}\u{1d444}\u{1d445}' +
        '\u{1d446}\u{1d447}\u{1d448}\u{1d449}\u{1d44a}\u{1d44b}\u{1d44c}\u{1d44d}' +
        '\u{1d44e}\u{1d44f}\u{1d450}\u{1d451}\u{1d452}\u{1d453}\u{1d454}\u{1d456}' +
        '\u{1d457}\u{1d458}\u{1d459}\u{1d45a}\u{1d45b}\u{1d45c}\u{1d45d}\u{1d45e}' +
        '\u{1d45f}\u{1d460}\u{1d461}\u{1d462}\u{1d463}\u{1d464}\u{1d465}\u{1d466}' +
        '\u{1d467}\u{1d468}\u{1d469}\u{1d46a}\u{1d46b}\u{1d46c}\u{1d46d}\u{1d46e}' +
        '\u{1d46f}\u{1d470}\u{1d471}\u{1d472}\u{1d473}\u{1d474}\u{1d475}\u{1d476}' +
        '\u{1d477}\u{1d478}\u{1d479}\u{1d47a}\u{1d47b}\u{1d47c}\u{1d47d}\u{1d47e}' +
        '\u{1d47f}\u{1d480}\u{1d481}\u{1d482}\u{1d483}\u{1d484}\u{1d485}\u{1d486}' +
        '\u{1d487}\u{1d488}\u{1d489}\u{1d48a}\u{1d48b}\u{1d48c}\u{1d48d}\u{1d48e}' +
        '\u{1d48f}\u{1d490}\u{1d491}\u{1d492}\u{1d493}\u{1d494}\u{1d495}\u{1d496}' +
        '\u{1d497}\u{1d498}\u{1d499}\u{1d49a}\u{1d49b}\u{1d49c}\u{1d49e}\u{1d49f}' +
        '\u{1d4a2}\u{1d4a5}\u{1d4a6}\u{1d4a9}\u{1d4aa}\u{1d4ab}\u{1d4ac}\u{1d4ae}' +
        '\u{1d4af}\u{1d4b0}\u{1d4b1}\u{1d4b2}\u{1d4b3}\u{1d4b4}\u{1d4b5}\u{1d4b6}' +
        '\u{1d4b7}\u{1d4b8}\u{1d4b9}\u{1d4bb}\u{1d4bd}\u{1d4be}\u{1d4bf}\u{1d4c0}' +
        '\u{1d4c1}\u{1d4c2}\u{1d4c3}\u{1d4c5}\u{1d4c6}\u{1d4c7}\u{1d4c8}\u{1d4c9}' +
        '\u{1d4ca}\u{1d4cb}\u{1d4cc}\u{1d4cd}\u{1d4ce}\u{1d4cf}\u{1d4d0}\u{1d4d1}' +
        '\u{1d4d2}\u{1d4d3}\u{1d4d4}\u{1d4d5}\u{1d4d6}\u{1d4d7}\u{1d4d8}\u{1d4d9}' +
        '\u{1d4da}\u{1d4db}\u{1d4dc}\u{1d4dd}\u{1d4de}\u{1d4df}\u{1d4e0}\u{1d4e1}' +
        '\u{1d4e2}\u{1d4e3}\u{1d4e4}\u{1d4e5}\u{1d4e6}\u{1d4e7}\u{1d4e8}\u{1d4e9}' +
        '\u{1d4ea}\u{1d4eb}\u{1d4ec}\u{1d4ed}\u{1d4ee}\u{1d4ef}\u{1d4f0}\u{1d4f1}' +
        '\u{1d4f2}\u{1d4f3}\u{1d4f4}\u{1d4f5}\u{1d4f6}\u{1d4f7}\u{1d4f8}\u{1d4f9}' +
        '\u{1d4fa}\u{1d4fb}\u{1d4fc}\u{1d4fd}\u{1d4fe}\u{1d4ff}\u{1d500}\u{1d501}' +
        '\u{1d502}\u{1d503}\u{1d504}\u{1d505}\u{1d507}\u{1d508}\u{1d509}\u{1d50a}' +
        '\u{1d50d}\u{1d50e}\u{1d50f}\u{1d510}\u{1d511}\u{1d512}\u{1d513}\u{1d514}' +
        '\u{1d516}\u{1d517}\u{1d518}\u{1d519}\u{1d51a}\u{1d51b}\u{1d51c}\u{1d51e}' +
        '\u{1d51f}\u{1d520}\u{1d521}\u{1d522}\u{1d523}\u{1d524}\u{1d525}\u{1d526}' +
        '\u{1d527}\u{1d528}\u{1d529}\u{1d52a}\u{1d52b}\u{1d52c}\u{1d52d}\u{1d52e}' +
        '\u{1d52f}\u{1d530}\u{1d531}\u{1d532}\u{1d533}\u{1d534}\u{1d535}\u{1d536}' +
        '\u{1d537}\u{1d538}\u{1d539}\u{1d53b}\u{1d53c}\u{1d53d}\u{1d53e}\u{1d540}' +
        '\u{1d541}\u{1d542}\u{1d543}\u{1d544}\u{1d546}\u{1d54a}\u{1d54b}\u{1d54c}' +
        '\u{1d54d}\u{1d54e}\u{1d54f}\u{1d550}\u{1d552}\u{1d553}\u{1d554}\u{1d555}' +
        '\u{1d556}\u{1d557}\u{1d558}\u{1d559}\u{1d55a}\u{1d55b}\u{1d55c}\u{1d55d}' +
        '\u{1d55e}\u{1d55f}\u{1d560}\u{1d561}\u{1d562}\u{1d563}\u{1d564}\u{1d565}' +
        '\u{1d566}\u{1d567}\u{1d568}\u{1d569}\u{1d56a}\u{1d56b}\u{1d56c}\u{1d56d}' +
        '\u{1d56e}\u{1d56f}\u{1d570}\u{1d571}\u{1d572}\u{1d573}\u{1d574}\u{1d575}' +
        '\u{1d576}\u{1d577}\u{1d578}\u{1d579}\u{1d57a}\u{1d57b}\u{1d57c}\u{1d57d}' +
        '\u{1d57e}\u{1d57f}\u{1d580}\u{1d581}\u{1d582}\u{1d583}\u{1d584}\u{1d585}' +
        '\u{1d586}\u{1d587}\u{1d588}\u{1d589}\u{1d58a}\u{1d58b}\u{1d58c}\u{1d58d}' +
        '\u{1d58e}\u{1d58f}\u{1d590}\u{1d591}\u{1d592}\u{1d593}\u{1d594}\u{1d595}' +
        '\u{1d596}\u{1d597}\u{1d598}\u{1d599}\u{1d59a}\u{1d59b}\u{1d59c}\u{1d59d}' +
        '\u{1d59e}\u{1d59f}\u{1d5a0}\u{1d5a1}\u{1d5a2}\u{1d5a3}\u{1d5a4}\u{1d5a5}' +
        '\u{1d5a6}\u{1d5a7}\u{1d5a8}\u{1d5a9}\u{1d5aa}\u{1d5ab}\u{1d5ac}\u{1d5ad}' +
        '\u{1d5ae}\u{1d5af}\u{1d5b0}\u{1d5b1}\u{1d5b2}\u{1d5b3}\u{1d5b4}\u{1d5b5}' +
        '\u{1d5b6}\u{1d5b7}\u{1d5b8}\u{1d5b9}\u{1d5ba}\u{1d5bb}\u{1d5bc}\u{1d5bd}' +
        '\u{1d5be}\u{1d5bf}\u{1d5c0}\u{1d5c1}\u{1d5c2}\u{1d5c3}\u{1d5c4}\u{1d5c5}' +
        '\u{1d5c6}\u{1d5c7}\u{1d5c8}\u{1d5c9}\u{1d5ca}\u{1d5cb}\u{1d5cc}\u{1d5cd}' +
        '\u{1d5ce}\u{1d5cf}\u{1d5d0}\u{1d5d1}\u{1d5d2}\u{1d5d3}\u{1d5d4}\u{1d5d5}' +
        '\u{1d5d6}\u{1d5d7}\u{1d5d8}\u{1d5d9}\u{1d5da}\u{1d5db}\u{1d5dc}\u{1d5dd}' +
        '\u{1d5de}\u{1d5df}\u{1d5e0}\u{1d5e1}\u{1d5e2}\u{1d5e3}\u{1d5e4}\u{1d5e5}' +
        '\u{1d5e6}\u{1d5e7}\u{1d5e8}\u{1d5e9}\u{1d5ea}\u{1d5eb}\u{1d5ec}\u{1d5ed}' +
        '\u{1d5ee}\u{1d5ef}\u{1d5f0}\u{1d5f1}\u{1d5f2}\u{1d5f3}\u{1d5f4}\u{1d5f5}' +
        '\u{1d5f6}\u{1d5f7}\u{1d5f8}\u{1d5f9}\u{1d5fa}\u{1d5fb}\u{1d5fc}\u{1d5fd}' +
        '\u{1d5fe}\u{1d5ff}\u{1d600}\u{1d601}\u{1d602}\u{1d603}\u{1d604}\u{1d605}' +
        '\u{1d606}\u{1d607}\u{1d608}\u{1d609}\u{1d60a}\u{1d60b}\u{1d60c}\u{1d60d}' +
        '\u{1d60e}\u{1d60f}\u{1d610}\u{1d611}\u{1d612}\u{1d613}\u{1d614}\u{1d615}' +
        '\u{1d616}\u{1d617}\u{1d618}\u{1d619}\u{1d61a}\u{1d61b}\u{1d61c}\u{1d61d}' +
        '\u{1d61e}\u{1d61f}\u{1d620}\u{1d621}\u{1d622}\u{1d623}\u{1d624}\u{1d625}' +
        '\u{1d626}\u{1d627}\u{1d628}\u{1d629}\u{1d62a}\u{1d62b}\u{1d62c}\u{1d62d}' +
        '\u{1d62e}\u{1d62f}\u{1d630}\u{1d631}\u{1d632}\u{1d633}\u{1d634}\u{1d635}' +
        '\u{1d636}\u{1d637}\u{1d638}\u{1d639}\u{1d63a}\u{1d63b}\u{1d63c}\u{1d63d}' +
        '\u{1d63e}\u{1d63f}\u{1d640}\u{1d641}\u{1d642}\u{1d643}\u{1d644}\u{1d645}' +
        '\u{1d646}\u{1d647}\u{1d648}\u{1d649}\u{1d64a}\u{1d64b}\u{1d64c}\u{1d64d}' +
        '\u{1d64e}\u{1d64f}\u{1d650}\u{1d651}\u{1d652}\u{1d653}\u{1d654}\u{1d655}' +
        '\u{1d656}\u{1d657}\u{1d658}\u{1d659}\u{1d65a}\u{1d65b}\u{1d65c}\u{1d65d}' +
        '\u{1d65e}\u{1d65f}\u{1d660}\u{1d661}\u{1d662}\u{1d663}\u{1d664}\u{1d665}' +
        '\u{1d666}\u{1d667}\u{1d668}\u{1d669}\u{1d66a}\u{1d66b}\u{1d66c}\u{1d66d}' +
        '\u{1d66e}\u{1d66f}\u{1d670}\u{1d671}\u{1d672}\u{1d673}\u{1d674}\u{1d675}' +
        '\u{1d676}\u{1d677}\u{1d678}\u{1d679}\u{1d67a}\u{1d67b}\u{1d67c}\u{1d67d}' +
        '\u{1d67e}\u{1d67f}\u{1d680}\u{1d681}\u{1d682}\u{1d683}\u{1d684}\u{1d685}' +
        '\u{1d686}\u{1d687}\u{1d688}\u{1d689}\u{1d68a}\u{1d68b}\u{1d68c}\u{1d68d}' +
        '\u{1d68e}\u{1d68f}\u{1d690}\u{1d691}\u{1d692}\u{1d693}\u{1d694}\u{1d695}' +
        '\u{1d696}\u{1d697}\u{1d698}\u{1d699}\u{1d69a}\u{1d69b}\u{1d69c}\u{1d69d}' +
        '\u{1d69e}\u{1d69f}\u{1d6a0}\u{1d6a1}\u{1d6a2}\u{1d6a3}\u{1d6a4}\u{1d6a8}' +
        '\u{1d6a9}\u{1d6ac}\u{1d6ad}\u{1d6ae}\u{1d6b0}\u{1d6b1}\u{1d6b3}\u{1d6b4}' +
        '\u{1d6b6}\u{1d6b8}\u{1d6bb}\u{1d6bc}\u{1d6be}\u{1d6c2}\u{1d6c4}\u{1d6ca}' +
        '\u{1d6ce}\u{1d6d0}\u{1d6d2}\u{1d6d4}\u{1d6d6}\u{1d6e0}\u{1d6e2}\u{1d6e3}' +
        '\u{1d6e6}\u{1d6e7}\u{1d6e8}\u{1d6ea}\u{1d6eb}\u{1d6ed}\u{1d6ee}\u{1d6f0}' +
        '\u{1d6f2}\u{1d6f5}\u{1d6f6}\u{1d6f8}\u{1d6fc}\u{1d6fe}\u{1d704}\u{1d708}' +
        '\u{1d70a}\u{1d70c}\u{1d70e}\u{1d710}\u{1d71a}\u{1d71c}\u{1d71d}\u{1d720}' +
        '\u{1d721}\u{1d722}\u{1d724}\u{1d725}\u{1d727}\u{1d728}\u{1d72a}\u{1d72c}' +
        '\u{1d72f}\u{1d730}\u{1d732}\u{1d736}\u{1d738}\u{1d73e}\u{1d742}\u{1d744}' +
        '\u{1d746}\u{1d748}\u{1d74a}\u{1d754}\u{1d756}\u{1d757}\u{1d75a}\u{1d75b}' +
        '\u{1d75c}\u{1d75e}\u{1d75f}\u{1d761}\u{1d762}\u{1d764}\u{1d766}\u{1d769}' +
        '\u{1d76a}\u{1d76c}\u{1d770}\u{1d772}\u{1d778}\u{1d77c}\u{1d77e}\u{1d780}' +
        '\u{1d782}\u{1d784}\u{1d78e}\u{1d790}\u{1d791}\u{1d794}\u{1d795}\u{1d796}' +
        '\u{1d798}\u{1d799}\u{1d79b}\u{1d79c}\u{1d79e}\u{1d7a0}\u{1d7a3}\u{1d7a4}' +
        '\u{1d7a6}\u{1d7aa}\u{1d7ac}\u{1d7b2}\u{1d7b6}\u{1d7b8}\u{1d7ba}\u{1d7bc}' +
        '\u{1d7be}\u{1d7c8}\u{1d7ca}\u{1d7ce}\u{1d7cf}\u{1d7d0}\u{1d7d1}\u{1d7d2}' +
        '\u{1d7d3}\u{1d7d4}\u{1d7d5}\u{1d7d6}\u{1d7d7}\u{1d7d8}\u{1d7d9}\u{1d7da}' +
        '\u{1d7db}\u{1d7dc}\u{1d7dd}\u{1d7de}\u{1d7df}\u{1d7e0}\u{1d7e1}\u{1d7e2}' +
        '\u{1d7e3}\u{1d7e4}\u{1d7e5}\u{1d7e6}\u{1d7e7}\u{1d7e8}\u{1d7e9}\u{1d7ea}' +
        '\u{1d7eb}\u{1d7ec}\u{1d7ed}\u{1d7ee}\u{1d7ef}\u{1d7f0}\u{1d7f1}\u{1d7f2}' +
        '\u{1d7f3}\u{1d7f4}\u{1d7f5}\u{1d7f6}\u{1d7f7}\u{1d7f8}\u{1d7f9}\u{1d7fa}' +
        '\u{1d7fb}\u{1d7fc}\u{1d7fd}\u{1d7fe}\u{1d7ff}\u{1e6e9}\u{1e8c7}\u{1e8cb}' +
        '\u{1ee00}\u{1ee24}\u{1ee64}\u{1ee80}\u{1ee84}\u{1f100}\u{1f101}\u{1f102}' +
        '\u{1f103}\u{1f104}\u{1f105}\u{1f106}\u{1f107}\u{1f108}\u{1f109}\u{1f10a}' +
        '\u{1f110}\u{1f111}\u{1f112}\u{1f113}\u{1f114}\u{1f115}\u{1f116}\u{1f117}' +
        '\u{1f118}\u{1f119}\u{1f11a}\u{1f11b}\u{1f11c}\u{1f11d}\u{1f11e}\u{1f11f}' +
        '\u{1f120}\u{1f121}\u{1f122}\u{1f123}\u{1f124}\u{1f125}\u{1f126}\u{1f127}' +
        '\u{1f128}\u{1f129}\u{1f12a}\u{1f700}\u{1f707}\u{1f74c}\u{1f75c}\u{1f768}' +
        '\u{1f76b}\u{1f76c}\u{1fbf0}\u{1fbf1}\u{1fbf2}\u{1fbf3}\u{1fbf4}\u{1fbf5}' +
        '\u{1fbf6}\u{1fbf7}\u{1fbf8}\u{1fbf9}'
);
