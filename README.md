# Cross-Situational Learning Experiment

日本語母語話者向けの英語語彙学習実験プログラム  
Berens et al. (2018) Current Biology に基づく

## 📁 ディレクトリ構造

```
cssl_experiment/
├── index.html              # メインHTML
├── css/
│   └── styles.css          # スタイルシート
├── js/
│   ├── main.js             # メインスクリプト
│   ├── config.js           # 実験設定
│   ├── stimuli-data.js     # 刺激データ
│   └── trial-generator.js  # 試行生成
└── stimuli/
    ├── audio/
    │   └── female/         # 女性音声ファイル（*.mp3）
    └── images/             # 物体画像ファイル（*.png）
```

## 🚀 セットアップ

### 1. 刺激ファイルの配置

音声ファイル（mp3）を `stimuli/audio/female/` に配置:
```
anvil.mp3, bellows.mp3, bodice.mp3, chisel.mp3, ...
```

画像ファイル（png）を `stimuli/images/` に配置:
```
anvil.png, bellows.png, bodice.png, chisel.png, ...
```

### 2. GitHub Pagesでのホスティング

1. GitHubリポジトリを作成
2. このフォルダの内容をリポジトリにプッシュ
3. Settings → Pages → Source: main branch を選択
4. 公開されたURLにアクセス

### 3. ローカルでのテスト

ローカルサーバーが必要です（file://では動作しません）:

```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .
```

ブラウザで `http://localhost:8000` にアクセス

## 🎮 実験の流れ

1. **参加者ID入力** - IDに基づいてカウンターバランスとランダム化が決定
2. **練習フェーズ** - 絵文字を使った2ブロックの練習
3. **Pre-learned訓練** - 18単語の明示的学習（各5回）+ 確認テスト
4. **馴化フェーズ** - To-be-learned単語への馴化
5. **メイン実験** - 学習とテストを6ブロック繰り返し
6. **結果保存** - Excelファイルが自動ダウンロード

## ⚙️ カウンターバランス

- **奇数ID (1, 3, 5, ...)**: Pre-learned = Set A, To-be-learned = Set B
- **偶数ID (2, 4, 6, ...)**: Pre-learned = Set B, To-be-learned = Set A

## 📊 出力データ

`cssl_p{ID}_{日付}.xlsx` に以下のシートが含まれます:

- **参加者情報**: ID、カウンターバランス群、開始/終了時刻
- **メイン実験**: 全テスト試行の詳細（反応、正誤、RT、選択肢）
- **サマリー**: ブロック×条件ごとの正答率と平均RT

## 📝 刺激一覧

### Set A (18語)
ratchet, rivet, lentil, thistle, thimble, ferret, vellum, vestment, walrus, pewter, bodice, trowel, tassel, gable, spindle, hatchet, doublet, mallet

### Set B (18語)
rafter, ladle, lintel, thicket, flagon, furrow, visor, weasel, wicket, pestle, bellows, turret, gimlet, stirrup, haddock, cornice, chisel, anvil

## 🔧 設定変更

`js/config.js` で以下の設定を変更できます:

- `nBlocks`: ブロック数（デフォルト: 6）
- `learningTrialDuration`: 学習試行時間（デフォルト: 6000ms）
- `maxResponseTime`: 最大反応時間（デフォルト: 6000ms）
- など

## ⚠️ 注意事項

- モダンブラウザ（Chrome, Firefox, Safari, Edge）推奨
- 音声再生のため、ユーザーインタラクション後に実験開始
- プライベートブラウジングモードでは一部機能が制限される場合あり

## 📚 参考文献

Berens, S. C., Horst, J. S., & Bird, C. M. (2018). Cross-situational learning is supported by propose-but-verify hypothesis testing. *Current Biology*, 28(7), 1132-1136.
