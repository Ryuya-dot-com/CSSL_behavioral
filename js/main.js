/**
 * Cross-Situational Learning Experiment
 * Main Entry Point
 */

import { CONFIG, PRACTICE_EMOJIS, PRACTICE_WORDS } from './config.js';
import { SET_A, SET_B, getConfusablePhoneme } from './stimuli-data.js';
import { 
    SeededRandom, 
    generateLearningTrials,
    generateBlockTrials,
    generatePracticeTrials,
    generatePracticeTestTrials,
    generatePrelearnedTrainingTrials,
    generateFamiliarizationTrials,
    generateAFCAlternatives
} from './trial-generator.js';

// =============================================================================
// グローバル状態
// =============================================================================

const state = {
    participantId: null,
    counterbalanceGroup: null,
    rng: null,
    prelearnedWords: [],
    toBeLearnedWords: [],
    audioContext: null,
    preloadedAudio: {},
    preloadedImages: {},
    experimentData: {
        participant: null,
        group: null,
        startTime: null,
        endTime: null,
        practice: [],
        prelearning: [],
        familiarization: [],
        mainExperiment: []
    }
};

// =============================================================================
// ユーティリティ
// =============================================================================

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function getRandomITI(config) {
    return state.rng.randFloat(config.min, config.max);
}

// =============================================================================
// 音声
// =============================================================================

async function initAudio() {
    state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

async function loadAudio(word) {
    const url = `${CONFIG.audioPath}${word}.mp3`;
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await state.audioContext.decodeAudioData(arrayBuffer);
        state.preloadedAudio[word] = audioBuffer;
        return true;
    } catch (error) {
        console.error(`Failed to load audio: ${word}`, error);
        return false;
    }
}

function playAudio(word) {
    return new Promise((resolve) => {
        if (!state.preloadedAudio[word]) {
            console.warn(`Audio not preloaded: ${word}`);
            setTimeout(resolve, 500);
            return;
        }
        const source = state.audioContext.createBufferSource();
        source.buffer = state.preloadedAudio[word];
        source.connect(state.audioContext.destination);
        source.onended = resolve;
        source.start(0);
    });
}

function speakWord(word) {
    return new Promise((resolve) => {
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.85;
        utterance.onend = resolve;
        utterance.onerror = () => {
            console.warn('Speech synthesis failed');
            resolve();
        };
        speechSynthesis.speak(utterance);
    });
}

// =============================================================================
// 画像
// =============================================================================

async function loadImage(word) {
    const url = `${CONFIG.imagePath}${word}.png`;
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            state.preloadedImages[word] = img;
            resolve(true);
        };
        img.onerror = () => {
            console.error(`Failed to load image: ${word}`);
            resolve(false);
        };
        img.src = url;
    });
}

// =============================================================================
// UI
// =============================================================================

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(screenId);
    if (screen) screen.classList.add('active');
}

function updateProgress(current, total, label = '') {
    const bar = document.getElementById('progress-bar');
    const text = document.getElementById('progress-text');
    if (bar) bar.style.width = `${(current / total) * 100}%`;
    if (text) text.textContent = label || `${current} / ${total}`;
}

function showFixation() {
    const fix = document.getElementById('fixation');
    if (fix) fix.style.display = 'flex';
}

function hideFixation() {
    const fix = document.getElementById('fixation');
    if (fix) fix.style.display = 'none';
}

function clearStimuli() {
    const area = document.getElementById('stimulus-area');
    if (area) area.innerHTML = '';
    const grid = document.getElementById('grid-container');
    if (grid) grid.innerHTML = '';
}

function showMessage(text) {
    const area = document.getElementById('stimulus-area');
    if (area) {
        area.innerHTML = `<div class="message">${text}</div>`;
    }
}

// =============================================================================
// 学習試行表示
// =============================================================================

const LEARNING_POSITIONS = [
    { x: 25, y: 30 },
    { x: 75, y: 30 },
    { x: 50, y: 70 }
];

function displayLearningStimuli(items, isEmoji = false) {
    const area = document.getElementById('stimulus-area');
    area.innerHTML = '';
    
    const positions = state.rng.shuffle([...LEARNING_POSITIONS]);
    
    items.forEach((item, idx) => {
        const div = document.createElement('div');
        div.className = 'stimulus-item';
        div.style.cssText = `
            position: absolute;
            left: ${positions[idx].x}%;
            top: ${positions[idx].y}%;
            transform: translate(-50%, -50%);
        `;
        
        if (isEmoji) {
            div.innerHTML = `<span class="emoji-large">${item.emoji}</span>`;
        } else {
            const img = document.createElement('img');
            img.src = `${CONFIG.imagePath}${item.word}.png`;
            img.className = 'stimulus-image';
            div.appendChild(img);
        }
        
        area.appendChild(div);
    });
}

// =============================================================================
// テストグリッド表示（9-AFC）
// =============================================================================

function displayTestGrid(alternatives, isEmoji = false) {
    return new Promise((resolve) => {
        const grid = document.getElementById('grid-container');
        grid.innerHTML = '';
        grid.className = 'grid-9afc';
        
        let responded = false;
        const startTime = performance.now();
        
        alternatives.forEach((item, idx) => {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            cell.dataset.index = idx;
            
            if (isEmoji) {
                cell.innerHTML = `<span class="emoji-grid">${item.emoji}</span>`;
            } else {
                const img = document.createElement('img');
                img.src = `${CONFIG.imagePath}${item.word}.png`;
                img.className = 'grid-image';
                cell.appendChild(img);
            }
            
            cell.addEventListener('click', () => {
                if (responded) return;
                responded = true;
                const rt = performance.now() - startTime;
                resolve({ selectedIndex: idx, rt: Math.round(rt) });
            });
            
            grid.appendChild(cell);
        });
        
        // タイムアウト
        setTimeout(() => {
            if (!responded) {
                responded = true;
                resolve({ selectedIndex: -1, rt: null });
            }
        }, CONFIG.maxResponseTime);
    });
}

function highlightCell(index, isCorrect) {
    const cells = document.querySelectorAll('.grid-cell');
    if (cells[index]) {
        cells[index].classList.add(isCorrect ? 'correct' : 'incorrect');
    }
}

function showCorrectCell(index) {
    const cells = document.querySelectorAll('.grid-cell');
    if (cells[index]) {
        cells[index].classList.add('show-correct');
    }
}

// =============================================================================
// 練習フェーズ
// =============================================================================

async function runPracticePhase() {
    showScreen('experiment-screen');
    showMessage('練習を開始します...');
    await sleep(2000);
    
    // 練習アイテムをペアリング
    const practiceItems = PRACTICE_EMOJIS.map((emoji, idx) => ({
        ...emoji,
        ...PRACTICE_WORDS[idx]
    }));
    
    for (let block = 1; block <= CONFIG.nPracticeBlocks; block++) {
        // 学習フェーズ
        showMessage(`練習ブロック ${block} - 学習`);
        await sleep(1500);
        
        const learningTrials = generatePracticeTrials(practiceItems, state.rng);
        
        for (let t = 0; t < learningTrials.length; t++) {
            updateProgress(t + 1, learningTrials.length, `学習 ${t + 1}/${learningTrials.length}`);
            
            const trialItems = learningTrials[t];
            displayLearningStimuli(trialItems, true);
            
            // 単語を順番に再生
            const wordOrder = state.rng.shuffle([0, 1, 2]);
            for (let i = 0; i < wordOrder.length; i++) {
                await sleep(CONFIG.practiceWordInterval);
                await speakWord(trialItems[wordOrder[i]].word);
            }
            
            await sleep(CONFIG.practiceTrialDuration - CONFIG.practiceWordInterval * 3);
            clearStimuli();
            
            // ITI
            showFixation();
            await sleep(getRandomITI(CONFIG.practiceITI));
            hideFixation();
        }
        
        // テストフェーズ
        showMessage(`練習ブロック ${block} - テスト`);
        await sleep(1500);
        
        const testTrials = generatePracticeTestTrials(practiceItems, state.rng);
        
        for (let t = 0; t < testTrials.length; t++) {
            updateProgress(t + 1, testTrials.length, `テスト ${t + 1}/${testTrials.length}`);
            
            const trial = testTrials[t];
            
            // 注視点
            showFixation();
            await sleep(CONFIG.fixationDuration);
            hideFixation();
            
            // グリッド表示
            clearStimuli();
            
            // 音声再生と同時にグリッド表示
            const gridPromise = displayTestGrid(trial.alternatives, true);
            await sleep(CONFIG.preAudioDelay);
            speakWord(trial.target.word);
            
            const response = await gridPromise;
            
            // フィードバック
            const isCorrect = response.selectedIndex === trial.correctPosition;
            if (response.selectedIndex >= 0) {
                highlightCell(response.selectedIndex, isCorrect);
            }
            if (!isCorrect) {
                showCorrectCell(trial.correctPosition);
            }
            
            state.experimentData.practice.push({
                block: block,
                phase: 'test',
                trial: t + 1,
                target: trial.target.word,
                response: response.selectedIndex >= 0 ? trial.alternatives[response.selectedIndex].word : 'timeout',
                correct: isCorrect,
                rt: response.rt
            });
            
            await sleep(CONFIG.feedbackDuration);
            clearStimuli();
            
            // ITI
            showFixation();
            await sleep(getRandomITI(CONFIG.practiceITI));
            hideFixation();
        }
    }
    
    showMessage('練習が終わりました');
    await sleep(2000);
}

// =============================================================================
// Pre-learned訓練フェーズ
// =============================================================================

async function runPrelearnedTraining() {
    showScreen('experiment-screen');
    showMessage('事前学習を開始します...');
    await sleep(2000);
    
    // 明示的符号化（各ペア5回）
    const trainingTrials = generatePrelearnedTrainingTrials(
        state.prelearnedWords, 
        CONFIG.prelearnedRepetitions, 
        state.rng
    );
    
    showMessage('単語と画像の対応を覚えてください');
    await sleep(2000);
    
    for (let t = 0; t < trainingTrials.length; t++) {
        updateProgress(t + 1, trainingTrials.length, `学習 ${t + 1}/${trainingTrials.length}`);
        
        const word = trainingTrials[t];
        const area = document.getElementById('stimulus-area');
        area.innerHTML = '';
        
        // 画像を中央に表示
        const div = document.createElement('div');
        div.className = 'stimulus-center';
        const img = document.createElement('img');
        img.src = `${CONFIG.imagePath}${word.word}.png`;
        img.className = 'stimulus-image-large';
        div.appendChild(img);
        area.appendChild(div);
        
        // 音声再生
        await sleep(500);
        await playAudio(word.word);
        
        await sleep(CONFIG.prelearnedTrialDuration - 500);
        
        state.experimentData.prelearning.push({
            trial: t + 1,
            word: word.word,
            phoneme: word.phoneme,
            phase: 'learning'
        });
        
        clearStimuli();
        showFixation();
        await sleep(500);
        hideFixation();
    }
    
    // 確認テスト（18-AFC）
    showMessage('テストを開始します');
    await sleep(2000);
    
    const testOrder = state.rng.shuffle([...state.prelearnedWords]);
    
    for (let t = 0; t < testOrder.length; t++) {
        updateProgress(t + 1, testOrder.length, `テスト ${t + 1}/${testOrder.length}`);
        
        const target = testOrder[t];
        const alternatives = state.rng.shuffle([...state.prelearnedWords]);
        const correctPos = alternatives.findIndex(w => w.word === target.word);
        
        showFixation();
        await sleep(CONFIG.fixationDuration);
        hideFixation();
        
        const gridPromise = displayTestGrid(alternatives.slice(0, 9), false);
        await sleep(CONFIG.preAudioDelay);
        playAudio(target.word);
        
        const response = await gridPromise;
        const selectedWord = response.selectedIndex >= 0 ? alternatives[response.selectedIndex] : null;
        const isCorrect = response.selectedIndex === correctPos;
        
        if (response.selectedIndex >= 0) {
            highlightCell(response.selectedIndex, isCorrect);
        }
        if (!isCorrect && correctPos < 9) {
            showCorrectCell(correctPos);
        }
        
        state.experimentData.prelearning.push({
            trial: t + 1,
            word: target.word,
            phoneme: target.phoneme,
            phase: 'test',
            response: selectedWord ? selectedWord.word : 'timeout',
            correct: isCorrect,
            rt: response.rt
        });
        
        await sleep(CONFIG.feedbackDuration);
        clearStimuli();
        showFixation();
        await sleep(getRandomITI(CONFIG.testITI));
        hideFixation();
    }
    
    showMessage('事前学習が終わりました');
    await sleep(2000);
}

// =============================================================================
// To-be-learned馴化フェーズ
// =============================================================================

async function runFamiliarization() {
    showScreen('experiment-screen');
    showMessage('馴化フェーズを開始します...');
    await sleep(2000);
    
    const trials = generateFamiliarizationTrials(
        state.toBeLearnedWords,
        CONFIG.familiarizationRepetitions,
        state.rng
    );
    
    for (let t = 0; t < trials.length; t++) {
        updateProgress(t + 1, trials.length, `${t + 1}/${trials.length}`);
        
        const trial = trials[t];
        const area = document.getElementById('stimulus-area');
        area.innerHTML = '';
        
        if (trial.type === 'word_only') {
            // 音声のみ
            await playAudio(trial.word.word);
            await sleep(CONFIG.familiarizationDuration);
        } else {
            // 画像のみ
            const div = document.createElement('div');
            div.className = 'stimulus-center';
            const img = document.createElement('img');
            img.src = `${CONFIG.imagePath}${trial.word.word}.png`;
            img.className = 'stimulus-image-large';
            div.appendChild(img);
            area.appendChild(div);
            await sleep(CONFIG.familiarizationDuration);
        }
        
        state.experimentData.familiarization.push({
            trial: t + 1,
            word: trial.word.word,
            type: trial.type
        });
        
        clearStimuli();
        await sleep(300);
    }
    
    // 再認テスト（簡略化）
    showMessage('再認テストを開始します');
    await sleep(2000);
    
    const recogTrials = state.rng.shuffle([
        ...state.toBeLearnedWords.map(w => ({ word: w, isTarget: true })),
    ]);
    
    showMessage('馴化フェーズが終わりました');
    await sleep(2000);
}

// =============================================================================
// メイン実験フェーズ
// =============================================================================

async function runMainExperiment() {
    showScreen('experiment-screen');
    showMessage('メイン実験を開始します...');
    await sleep(2000);
    
    for (let block = 1; block <= CONFIG.nBlocks; block++) {
        // ブロック開始
        showMessage(`ブロック ${block} / ${CONFIG.nBlocks}`);
        await sleep(2000);
        
        const blockTrials = generateBlockTrials(
            state.toBeLearnedWords,
            state.prelearnedWords,
            block,
            state.rng
        );
        
        // 学習フェーズ
        showMessage('学習フェーズ');
        await sleep(1500);
        
        for (let t = 0; t < blockTrials.learning.length; t++) {
            updateProgress(t + 1, blockTrials.learning.length, `学習 ${t + 1}/${blockTrials.learning.length}`);
            
            const trial = blockTrials.learning[t];
            displayLearningStimuli(trial.words, false);
            
            // 単語を順番に再生
            const wordOrder = state.rng.shuffle([0, 1, 2]);
            for (let i = 0; i < wordOrder.length; i++) {
                await sleep(CONFIG.wordOnsetInterval);
                await playAudio(trial.words[wordOrder[i]].word);
            }
            
            const remainingTime = CONFIG.learningTrialDuration - CONFIG.wordOnsetInterval * 3;
            if (remainingTime > 0) await sleep(remainingTime);
            
            clearStimuli();
            showFixation();
            await sleep(getRandomITI(CONFIG.learningITI));
            hideFixation();
            
            // 学習データ記録
            state.experimentData.mainExperiment.push({
                block: block,
                phase: 'learning',
                trial: t + 1,
                condition: trial.type,
                words: trial.words.map(w => w.word).join(', '),
                wordOrder: wordOrder.map(i => trial.words[i].word).join(', ')
            });
        }
        
        // テストフェーズ
        showMessage('テストフェーズ');
        await sleep(1500);
        
        for (let t = 0; t < blockTrials.test.length; t++) {
            updateProgress(t + 1, blockTrials.test.length, `テスト ${t + 1}/${blockTrials.test.length}`);
            
            const trial = blockTrials.test[t];
            
            showFixation();
            await sleep(CONFIG.fixationDuration);
            hideFixation();
            
            const gridPromise = displayTestGrid(trial.alternatives, false);
            await sleep(CONFIG.preAudioDelay);
            playAudio(trial.target.word);
            
            const response = await gridPromise;
            const selectedWord = response.selectedIndex >= 0 ? trial.alternatives[response.selectedIndex] : null;
            const isCorrect = response.selectedIndex === trial.correctPosition;
            
            if (response.selectedIndex >= 0) {
                highlightCell(response.selectedIndex, isCorrect);
            }
            
            state.experimentData.mainExperiment.push({
                block: block,
                phase: 'test',
                trial: t + 1,
                condition: trial.type,
                target: trial.target.word,
                phoneme: trial.target.phoneme,
                confusable: getConfusablePhoneme(trial.target.phoneme) || '',
                correctPos: trial.correctPosition,
                responsePos: response.selectedIndex,
                responseWord: selectedWord ? selectedWord.word : 'timeout',
                responsePhoneme: selectedWord ? selectedWord.phoneme : '',
                correct: isCorrect,
                rt: response.rt,
                alternatives: trial.alternatives.map(w => w.word).join(', ')
            });
            
            await sleep(CONFIG.feedbackDuration);
            clearStimuli();
            showFixation();
            await sleep(getRandomITI(CONFIG.testITI));
            hideFixation();
        }
        
        // ブロック間休憩
        if (block < CONFIG.nBlocks) {
            showMessage(`休憩\n\nブロック ${block} 完了\n\n準備ができたらクリックしてください`);
            await new Promise(resolve => {
                document.getElementById('stimulus-area').addEventListener('click', resolve, { once: true });
            });
        }
    }
}

// =============================================================================
// データ保存
// =============================================================================

async function saveData() {
    state.experimentData.endTime = new Date().toISOString();
    
    const workbook = new ExcelJS.Workbook();
    
    // 参加者情報
    const infoSheet = workbook.addWorksheet('参加者情報');
    infoSheet.addRows([
        ['項目', '値'],
        ['参加者ID', state.experimentData.participant],
        ['カウンターバランス群', state.experimentData.group],
        ['Pre-learned Set', state.experimentData.group === 1 ? 'Set A' : 'Set B'],
        ['To-be-learned Set', state.experimentData.group === 1 ? 'Set B' : 'Set A'],
        ['開始時刻', state.experimentData.startTime],
        ['終了時刻', state.experimentData.endTime]
    ]);
    
    // メイン実験データ
    const mainSheet = workbook.addWorksheet('メイン実験');
    mainSheet.addRow([
        'ブロック', 'フェーズ', '試行', '条件', 'ターゲット', '音素',
        '混同音素', '正答位置', '反応位置', '反応単語', '反応音素',
        '正誤', '反応時間(ms)', '選択肢'
    ]);
    state.experimentData.mainExperiment.forEach(row => {
        if (row.phase === 'test') {
            mainSheet.addRow([
                row.block, row.phase, row.trial, row.condition, row.target,
                row.phoneme, row.confusable, row.correctPos, row.responsePos,
                row.responseWord, row.responsePhoneme, row.correct ? 1 : 0,
                row.rt, row.alternatives
            ]);
        }
    });
    
    // サマリー
    const summarySheet = workbook.addWorksheet('サマリー');
    summarySheet.addRow(['ブロック', '条件', '正答数', '総数', '正答率(%)', '平均RT(ms)']);
    
    for (let block = 1; block <= CONFIG.nBlocks; block++) {
        for (const cond of ['to_be_learned', 'prelearned']) {
            const trials = state.experimentData.mainExperiment.filter(
                t => t.block === block && t.phase === 'test' && t.condition === cond
            );
            if (trials.length > 0) {
                const nCorrect = trials.filter(t => t.correct).length;
                const rts = trials.filter(t => t.correct && t.rt).map(t => t.rt);
                const meanRT = rts.length > 0 ? rts.reduce((a, b) => a + b, 0) / rts.length : null;
                summarySheet.addRow([
                    block, cond, nCorrect, trials.length,
                    ((nCorrect / trials.length) * 100).toFixed(1),
                    meanRT ? meanRT.toFixed(0) : 'N/A'
                ]);
            }
        }
    }
    
    // ダウンロード
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cssl_p${state.participantId}_${new Date().toISOString().slice(0,10)}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// =============================================================================
// 刺激プリロード
// =============================================================================

async function preloadStimuli() {
    const allWords = [...state.prelearnedWords, ...state.toBeLearnedWords];
    const total = allWords.length * 2;  // 音声 + 画像
    let loaded = 0;
    
    for (const word of allWords) {
        await loadAudio(word.word);
        loaded++;
        updateProgress(loaded, total, `読み込み中... ${loaded}/${total}`);
        
        await loadImage(word.word);
        loaded++;
        updateProgress(loaded, total, `読み込み中... ${loaded}/${total}`);
    }
}

// =============================================================================
// 初期化と実行
// =============================================================================

async function initialize() {
    // 参加者ID取得
    const idInput = document.getElementById('participant-id');
    state.participantId = parseInt(idInput.value);
    
    if (isNaN(state.participantId) || state.participantId < 1) {
        alert('有効な参加者IDを入力してください');
        return false;
    }
    
    // カウンターバランス（偶数/奇数）
    state.counterbalanceGroup = (state.participantId % 2 === 0) ? 2 : 1;
    
    // 乱数生成器初期化
    state.rng = new SeededRandom(state.participantId);
    
    // 刺激割り当て
    if (state.counterbalanceGroup === 1) {
        state.prelearnedWords = [...SET_A];
        state.toBeLearnedWords = [...SET_B];
    } else {
        state.prelearnedWords = [...SET_B];
        state.toBeLearnedWords = [...SET_A];
    }
    
    state.experimentData.participant = state.participantId;
    state.experimentData.group = state.counterbalanceGroup;
    state.experimentData.startTime = new Date().toISOString();
    
    return true;
}

async function startExperiment() {
    if (!await initialize()) return;
    
    // 音声コンテキスト初期化（ユーザーインタラクション後）
    await initAudio();
    
    // 刺激プリロード
    showScreen('loading-screen');
    await preloadStimuli();
    
    // 実験実行
    await runPracticePhase();
    await runPrelearnedTraining();
    await runFamiliarization();
    await runMainExperiment();
    
    // 終了
    showScreen('end-screen');
    await saveData();
}

// =============================================================================
// イベントリスナー
// =============================================================================

document.addEventListener('DOMContentLoaded', () => {
    // 開始ボタン
    document.getElementById('start-btn').addEventListener('click', () => {
        showScreen('instruction-screen');
    });
    
    // 説明了解ボタン
    document.getElementById('understand-btn').addEventListener('click', () => {
        startExperiment();
    });
});

export { startExperiment, state };
