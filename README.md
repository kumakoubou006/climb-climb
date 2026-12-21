# クライムクライム

ロープでつながったライバルと、山頂を目指すボードゲーム。全員が同時に出したカードの数字が、**順番・進む数・滑落の目**の3つを決めます。

**遊ぶ:** https://kumakoubou006.github.io/climb-climb/

- 2〜4人(人とCPUの組み合わせは自由)
- 招待リンクとランダムマッチで、オンライン対戦もできます
- 無料。登録・課金・広告はありません

ゲーム内の数値やランクは架空のもので、お金や景品とは交換できません。現実の賭けに使わないでください。

- [利用規約](https://kumakoubou006.github.io/climb-climb/terms.html)
- [プライバシーポリシー](https://kumakoubou006.github.io/climb-climb/privacy.html)

## しくみ

`index.html` 1つで動く静的ページです。絵は canvas、音は Web Audio で作っています。オンライン対戦は WebRTC の直接通信で、相手を見つけるときだけ公開の Nostr リレーを使います。運営者のサーバーはありません。

## 開発

```
npm install
npx esbuild src/trystero-entry.js --bundle --minify --format=iife --target=es2022 --charset=ascii --legal-comments=none --outfile=build/trystero.js
python3 tools/build.py      # index.html を作る(fonttools と brotli が必要)
python3 tools/pages.py      # 規約ページを作る
node tools/sim.js 800 4 A   # CPUどうしの自動対戦
node test/rules.js          # ルールの確認
node test/auto.js           # 最後まで自動で遊ぶ(Playwright が必要)
node test/online.js         # オンライン対戦の確認
```

フォントの元ファイルは `fonts/` に Google Fonts から取得して置きます(`delagothicone_DelaGothicOne-Regular.ttf`、`zenkakugothicnew_ZenKakuGothicNew-Bold.ttf`、`zenkakugothicnew_ZenKakuGothicNew-Black.ttf`)。
数値の決め方は [docs/balance.md](docs/balance.md) にあります。

## ライセンス

ゲーム本体(プログラム・絵・音・文章)の権利は作者に帰属します。

同梱しているもの:

| 名前 | 用途 | ライセンス |
| --- | --- | --- |
| [Trystero](https://github.com/dmotz/trystero) 0.27.0 | オンライン対戦の接続 | MIT License, © 2021 Dan Motzenbecker |
| [@noble/secp256k1](https://github.com/paulmillr/noble-secp256k1) | Trystero が使う署名 | MIT License, © Paul Miller |
| [Dela Gothic One](https://github.com/syakuzen/DelaGothic) | 見出しと数字(使う文字だけに縮小) | SIL Open Font License 1.1, © 2020 The Dela Gothic Project Authors |
| [Zen Kaku Gothic New](https://github.com/googlefonts/zen-kakugothic) | 本文(使う文字だけに縮小) | SIL Open Font License 1.1, © 2022 The Zen Kaku Gothic Project Authors |

ライセンスの全文は [licenses](licenses) にあります。

## 作者・お問い合わせ

作者:[@kuma_koubou006](https://x.com/kuma_koubou006)。不具合やご意見は [Issues](https://github.com/kumakoubou006/climb-climb/issues) か作者の X へ。
