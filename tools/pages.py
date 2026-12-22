"""terms.html と privacy.html を作る"""
import pathlib;R=pathlib.Path(__file__).resolve().parent.parent
D='2026年12月21日(12月22日 改定)'
def page(t,body):
    return f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{t} | クライムクライム</title><meta name="theme-color" content="#1c2440">
<style>:root{{--ink:#1c2440;--snow:#fbf6ea;--sun:#ff7a45}}*{{box-sizing:border-box}}body{{margin:0;background:#26305c;color:var(--ink);font-family:"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif;line-height:1.9}}main{{max-width:760px;margin:0 auto;padding:20px 16px 48px}}.top{{display:flex;justify-content:space-between;align-items:center;gap:12px;color:#fff}}.top b{{font-size:18px}}.btn{{background:var(--sun);color:#fff;border:2.5px solid var(--ink);border-radius:12px;box-shadow:0 3px 0 var(--ink);padding:6px 14px;font-weight:900;text-decoration:none}}article{{background:var(--snow);border:3px solid var(--ink);border-radius:20px;padding:10px 20px 20px;margin-top:16px}}h1{{font-size:24px;margin:12px 0 0}}h2{{font-size:17px;margin:26px 0 4px;border-left:7px solid var(--sun);padding-left:10px;line-height:1.5}}.d{{font-size:13px;color:#5b6382;margin:0}}ul,ol{{padding-left:1.4em;margin:6px 0}}p{{margin:6px 0}}.lead{{background:#fff;border:2px solid var(--ink);border-radius:12px;padding:10px 14px}}footer{{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:18px;font-size:14px}}footer a{{color:#fff}}a{{color:#1a4c96}}</style></head>
<body><main><div class="top"><b>クライムクライム</b><a class="btn" href="./">ゲームに戻る</a></div><article><h1>{t}</h1><p class="d">制定日:{D}</p>{body}</article>
<footer><a href="./">ゲーム</a><a href="terms.html">利用規約</a><a href="privacy.html">プライバシーポリシー</a><a href="https://github.com/kumakoubou006/climb-climb/issues">お問い合わせ(GitHub Issues)</a><a href="https://x.com/kuma_koubou006">作者 @kuma_koubou006</a></footer></main></body></html>
'''
ISS='<a href="https://github.com/kumakoubou006/climb-climb/issues">GitHub の Issues</a> か、作者の X(<a href="https://x.com/kuma_koubou006">@kuma_koubou006</a>)'
terms=f'''<p class="lead">クライムクライム(以下「本ゲーム」)は、無料で遊べるブラウザゲームです。ゲーム内の数値・ランクは架空のもので、お金や景品とは交換できません。現実の賭けに使うことを禁止します。</p>
<h2>1. 適用</h2><p>この規約は、本ゲームを遊ぶすべての方(以下「利用者」)に適用されます。本ゲームを遊んだ時点で、この規約に同意したものとみなします。</p>
<h2>2. 料金</h2><p>本ゲームは無料です。登録・課金・広告はありません。通信にかかる費用は利用者の負担です。</p>
<h2>3. ゲーム内の数値とランク</h2><p>マス数・順位・そのほかの数値は、ゲームの中だけで使う架空のものです。現金・景品・ほかのサービスの価値との交換や売買はできません。</p>
<h2>4. オンライン対戦</h2><ul><li>利用者どうしのブラウザが直接つながります。そのため、IPアドレスが対戦相手と中継サーバーに伝わります。くわしくは<a href="privacy.html">プライバシーポリシー</a>をご覧ください。</li><li>ランダムマッチの相手がだれかを、運営者は確かめられません。不安な方は、知っている人との招待対戦を使ってください。</li><li>通信環境によっては、つながらないことや途中で切れることがあります。切れた人の席は、CPUが代わりに遊びます。</li></ul>
<h2>5. 禁止事項</h2><ul><li>本ゲームの結果を使って、現実のお金や物を賭けること</li><li>法令や公序良俗に反すること</li><li>人を傷つける名前やメッセージ、差別的・わいせつな表現を使うこと</li><li>自分やほかの人の個人情報を、名前やチャットに書くこと</li><li>いやがらせ、なりすまし、宣伝の連投</li><li>プログラムの改ざんや不正な通信で、ほかの利用者のじゃまをすること</li></ul>
<h2>6. 変更と停止</h2><p>運営者は、予告なく本ゲームの内容を変えたり、公開をやめたりすることがあります。</p>
<h2>7. 免責</h2><p>本ゲームは現状のまま提供します。不具合がないことや、いつでも遊べることは保証しません。本ゲームの利用や利用者どうしのやりとりで生じた損害について、運営者は、故意または重大な過失がある場合を除き、責任を負いません。</p>
<h2>8. 権利</h2><p>本ゲームのプログラム・絵・音・文章の権利は、運営者に帰属します。同梱しているソフトウェアとフォントは、それぞれのライセンスに従います(<a href="https://github.com/kumakoubou006/climb-climb#ライセンス">一覧</a>)。結果画像は、SNSなどに自由に投稿できます。</p>
<h2>9. 規約の変更</h2><p>運営者は、必要に応じてこの規約を変えることがあります。変更後の規約は、このページに載せた時点から有効です。</p>
<h2>10. 準拠法</h2><p>この規約は日本法に従って解釈します。</p>
<h2>お問い合わせ</h2><p>{ISS}へお願いします。</p>'''
priv=f'''<p class="lead">アカウント登録・アクセス解析・広告はありません。運営者が利用者の個人情報を集めることもありません。ただし、オンライン対戦では、IPアドレスが対戦相手と中継サーバーに伝わります。</p>
<h2>1. 運営者が集める情報</h2><p>ありません。Cookie による追跡も使っていません。</p>
<h2>2. 端末に保存するもの</h2><p>次のものは、あなたのブラウザの中にだけ保存します。ブラウザの設定から消せます。</p><ul><li>localStorage:音量・ミュート・CPU早送り・軽い表示の設定、前回のルールの数値とCPUの強さ、入力した名前、チュートリアルを見たかどうか</li><li>localStorage と sessionStorage:オンライン対戦で同じ席に戻るための、部屋ごとのランダムな文字列。あなたを特定する情報は含みません。localStorage の分は24時間たつと、次に開いたときに消します</li></ul>
<h2>3. オンライン対戦で伝わるもの</h2><ul><li>対戦相手:IPアドレス、プレイヤー名、出したカードなどの操作内容、チャット</li><li>中継サーバー(だれでも使える公開の Nostr リレー):IPアドレス、接続のための暗号化した情報、部屋を見分けるための値</li><li>STUN サーバー(Google・Cloudflare):IPアドレス</li></ul><p>中継サーバーと STUN サーバーは第三者が運営していて、運営者は管理していません。IPアドレスを知られたくない場合は、「ゲームを始める」から1台で遊んでください。この場合、対戦中に外部への通信はありません。</p><p>チャットは運営者には届かず、保存もされません。</p>
<h2>4. ページの配信</h2><p>本ゲームは GitHub Pages で配信しています。GitHub が、アクセスの記録(IPアドレスなど)を取ることがあります。くわしくは <a href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">GitHub のプライバシーステートメント</a>をご覧ください。</p>
<h2>5. 名前と共有</h2><p>プレイヤー名は対戦相手の画面に出ます。本名や連絡先は入れないでください。</p><p>結果を共有するとき、オンラインの相手の名前は、初期設定で「プレイヤーA」のように伏せます。共有する人が「画像に相手の名前を表示する」にチェックを入れたときだけ、名前が入ります。表示するときは、相手の了承をとってください。</p>
<h2>6. 変更</h2><p>内容を変えたときは、このページでお知らせします。</p>
<h2>お問い合わせ</h2><p>{ISS}へお願いします。</p>'''
(R/'terms.html').write_text(page('利用規約',terms),encoding='utf-8');(R/'privacy.html').write_text(page('プライバシーポリシー',priv),encoding='utf-8')
