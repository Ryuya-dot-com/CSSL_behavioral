/**
 * Cross-Situational Learning Experiment - Configuration
 * Based on Berens et al. (2018) Current Biology
 */

const CONFIG = {
    // === 実験構造 ===
    nBlocks: 6,
    repetitionsPerBlock: 2,  // 各単語のブロック内出現回数
    objectsPerTrial: 3,      // 学習試行あたりのオブジェクト数
    
    // === 刺激数 ===
    nWordsPerSet: 18,        // Set A / Set B 各18語
    nPracticeItems: 6,       // 練習用絵文字数
    nPracticeBlocks: 2,      // 練習ブロック数
    
    // === Pre-learned訓練 ===
    prelearnedRepetitions: 5,  // 各ペアの学習回数
    prelearnedTrialDuration: 4000,  // 明示的学習の呈示時間(ms)
    
    // === To-be-learned馴化 ===
    familiarizationRepetitions: 3,  // 馴化の反復回数
    familiarizationDuration: 2000,  // 馴化の呈示時間(ms)
    
    // === 学習フェーズタイミング ===
    learningTrialDuration: 6000,   // 学習試行の総時間(ms)
    wordOnsetInterval: 2000,        // 単語間のインターバル(ms)
    learningITI: { min: 3000, max: 5000 },  // 試行間インターバル(ms)
    
    // === テストフェーズタイミング ===
    fixationDuration: 500,         // 注視点の時間(ms)
    preAudioDelay: 500,            // 音声前の遅延(ms)
    maxResponseTime: 6000,         // 最大反応時間(ms)
    testITI: { min: 2000, max: 3000 },  // 試行間インターバル(ms)
    feedbackDuration: 500,         // フィードバック表示時間(ms)
    
    // === 練習フェーズタイミング ===
    practiceTrialDuration: 5000,
    practiceWordInterval: 1500,
    practiceResponseTime: 8000,
    practiceITI: { min: 1500, max: 2500 },
    
    // === 9-AFC設定 ===
    gridSize: 3,                   // 3x3グリッド
    nAlternatives: 9,
    
    // === 画面サイズ ===
    imageSize: {
        learning: 180,             // 学習時の画像サイズ(px)
        test: 120,                 // テスト時の画像サイズ(px)
        practice: 100              // 練習時の画像サイズ(px)
    },
    
    // === 音声設定 ===
    audioGender: 'female',         // 女性の声を使用
    
    // === パス設定 ===
    stimuliPath: 'stimuli/',
    audioPath: 'stimuli/audio/female/',
    imagePath: 'stimuli/images/',
    
    // === 混同ペア定義 ===
    confusionPairs: [
        ['/r/', '/l/'],
        ['/v/', '/b/'],
        ['/θ/', '/s/'],
        ['/f/', '/h/']
    ]
};

// 練習用絵文字
const PRACTICE_EMOJIS = [
    { id: 'p1', emoji: '🍎', name: 'apple' },
    { id: 'p2', emoji: '🚗', name: 'car' },
    { id: 'p3', emoji: '🏠', name: 'house' },
    { id: 'p4', emoji: '⭐', name: 'star' },
    { id: 'p5', emoji: '🌸', name: 'flower' },
    { id: 'p6', emoji: '🎵', name: 'music' }
];

// 練習用の擬似語（発音しやすいもの）
const PRACTICE_WORDS = [
    { id: 'p1', word: 'bloop', audioFile: null },  // 音声合成を使用
    { id: 'p2', word: 'grint', audioFile: null },
    { id: 'p3', word: 'plonk', audioFile: null },
    { id: 'p4', word: 'skreb', audioFile: null },
    { id: 'p5', word: 'twang', audioFile: null },
    { id: 'p6', word: 'zorch', audioFile: null }
];

export { CONFIG, PRACTICE_EMOJIS, PRACTICE_WORDS };
