/**
 * Stimuli Data for Cross-Situational Learning Experiment
 */

// Set A: 18語
const SET_A = [
    { word: 'ratchet', phoneme: '/r/', pronunciation: '/ˈrætʃ.ɪt/', meaning: 'ラチェット（歯止め工具）', frequency: 1299 },
    { word: 'rivet', phoneme: '/r/', pronunciation: '/ˈrɪv.ɪt/', meaning: 'リベット（鋲）', frequency: 321 },
    { word: 'lentil', phoneme: '/l/', pronunciation: '/ˈlen.tɪl/', meaning: 'レンズ豆', frequency: 456 },
    { word: 'thistle', phoneme: '/θ/', pronunciation: '/ˈθɪs.əl/', meaning: 'アザミ', frequency: 637 },
    { word: 'thimble', phoneme: '/θ/', pronunciation: '/ˈθɪm.bəl/', meaning: '指ぬき', frequency: 319 },
    { word: 'ferret', phoneme: '/f/', pronunciation: '/ˈfer.ɪt/', meaning: 'フェレット', frequency: 1178 },
    { word: 'vellum', phoneme: '/v/', pronunciation: '/ˈvel.əm/', meaning: '羊皮紙', frequency: 264 },
    { word: 'vestment', phoneme: '/v/', pronunciation: '/ˈvest.mənt/', meaning: '祭服', frequency: 58 },
    { word: 'walrus', phoneme: '/w/', pronunciation: '/ˈwɔːl.rəs/', meaning: 'セイウチ', frequency: 643 },
    { word: 'pewter', phoneme: '/p/', pronunciation: '/ˈpjuː.tər/', meaning: 'ピューター（錫合金製品）', frequency: 684 },
    { word: 'bodice', phoneme: '/b/', pronunciation: '/ˈbɒd.ɪs/', meaning: '胴着', frequency: 757 },
    { word: 'trowel', phoneme: '/t/', pronunciation: '/ˈtraʊ.əl/', meaning: 'こて（左官道具）', frequency: 477 },
    { word: 'tassel', phoneme: '/t/', pronunciation: '/ˈtæs.əl/', meaning: '房飾り', frequency: 312 },
    { word: 'gable', phoneme: '/g/', pronunciation: '/ˈɡeɪ.bəl/', meaning: '切妻', frequency: 1054 },
    { word: 'spindle', phoneme: '/s/', pronunciation: '/ˈspɪn.dəl/', meaning: '紡錘', frequency: 868 },
    { word: 'hatchet', phoneme: '/h/', pronunciation: '/ˈhætʃ.ɪt/', meaning: '手斧', frequency: 1368 },
    { word: 'doublet', phoneme: '/d/', pronunciation: '/ˈdʌb.lɪt/', meaning: 'ダブレット', frequency: 308 },
    { word: 'mallet', phoneme: '/m/', pronunciation: '/ˈmæl.ɪt/', meaning: '木槌', frequency: 909 }
];

// Set B: 18語
const SET_B = [
    { word: 'rafter', phoneme: '/r/', pronunciation: '/ˈræf.tər/', meaning: '垂木', frequency: 423 },
    { word: 'ladle', phoneme: '/l/', pronunciation: '/ˈleɪ.dəl/', meaning: '柄杓・おたま', frequency: 982 },
    { word: 'lintel', phoneme: '/l/', pronunciation: '/ˈlɪn.təl/', meaning: 'まぐさ', frequency: 207 },
    { word: 'thicket', phoneme: '/θ/', pronunciation: '/ˈθɪk.ɪt/', meaning: '茂み・やぶ', frequency: 1343 },
    { word: 'flagon', phoneme: '/f/', pronunciation: '/ˈflæɡ.ən/', meaning: '取っ手付き大瓶', frequency: 87 },
    { word: 'furrow', phoneme: '/f/', pronunciation: '/ˈfɜːr.oʊ/', meaning: '畝・溝', frequency: 640 },
    { word: 'visor', phoneme: '/v/', pronunciation: '/ˈvaɪ.zər/', meaning: 'バイザー', frequency: 1451 },
    { word: 'weasel', phoneme: '/w/', pronunciation: '/ˈwiː.zəl/', meaning: 'イタチ', frequency: 2054 },
    { word: 'wicket', phoneme: '/w/', pronunciation: '/ˈwɪk.ɪt/', meaning: '小門', frequency: 257 },
    { word: 'pestle', phoneme: '/p/', pronunciation: '/ˈpes.əl/', meaning: '乳棒', frequency: 376 },
    { word: 'bellows', phoneme: '/b/', pronunciation: '/ˈbel.oʊz/', meaning: 'ふいご', frequency: 1214 },
    { word: 'turret', phoneme: '/t/', pronunciation: '/ˈtʌr.ɪt/', meaning: '小塔', frequency: 1083 },
    { word: 'gimlet', phoneme: '/g/', pronunciation: '/ˈɡɪm.lɪt/', meaning: '手錐', frequency: 228 },
    { word: 'stirrup', phoneme: '/s/', pronunciation: '/ˈstɪr.əp/', meaning: '鐙', frequency: 335 },
    { word: 'haddock', phoneme: '/h/', pronunciation: '/ˈhæd.ək/', meaning: 'タラ科の魚', frequency: 420 },
    { word: 'cornice', phoneme: '/k/', pronunciation: '/ˈkɔːr.nɪs/', meaning: '軒蛇腹', frequency: 328 },
    { word: 'chisel', phoneme: '/tʃ/', pronunciation: '/ˈtʃɪz.əl/', meaning: 'のみ', frequency: 854 },
    { word: 'anvil', phoneme: '母音', pronunciation: '/ˈæn.vɪl/', meaning: '金床', frequency: 835 }
];

// 混同マッピング
const CONFUSION_MAP = {
    '/r/': '/l/',
    '/l/': '/r/',
    '/v/': '/b/',
    '/b/': '/v/',
    '/θ/': '/s/',
    '/s/': '/θ/',
    '/f/': '/h/',
    '/h/': '/f/'
};

// 混同ペア
const CONFUSION_SETS = [
    new Set(['/r/', '/l/']),
    new Set(['/v/', '/b/']),
    new Set(['/θ/', '/s/']),
    new Set(['/f/', '/h/'])
];

/**
 * 2つの音素が混同しやすいかチェック
 */
function arePhonemeConfusable(p1, p2) {
    for (const confSet of CONFUSION_SETS) {
        if (confSet.has(p1) && confSet.has(p2)) {
            return true;
        }
    }
    return false;
}

/**
 * 3語の組み合わせが音韻制約を満たすかチェック
 */
function isValidTriplet(words) {
    const phonemes = words.map(w => w.phoneme);
    for (let i = 0; i < phonemes.length; i++) {
        for (let j = i + 1; j < phonemes.length; j++) {
            if (arePhonemeConfusable(phonemes[i], phonemes[j])) {
                return false;
            }
        }
    }
    return true;
}

/**
 * 混同しやすい音素を取得
 */
function getConfusablePhoneme(phoneme) {
    return CONFUSION_MAP[phoneme] || null;
}

export { 
    SET_A, 
    SET_B, 
    CONFUSION_MAP, 
    CONFUSION_SETS,
    arePhonemeConfusable, 
    isValidTriplet,
    getConfusablePhoneme
};
