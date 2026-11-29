/* 葉澄 HASUMI MATCHA — データと文言（モックアップ・内容はすべて仮） */
window.HS = {};

HS.SIZES = [
  { id: 30, price: 3480, cups: 15 },
  { id: 60, price: 6500, cups: 30 },
  { id: 90, price: 9000, cups: 45 },
];

HS.AXES = [
  { key: 'b', ja: '苦味', en: 'Bitterness', levels: [
    { ja: 'やさしい', en: 'Gentle', dja: '苦味はほとんど感じません。初めての方やラテに。', den: 'Barely bitter. Good for first-timers and lattes.' },
    { ja: 'ほどよい', en: 'Balanced', dja: '後味にほんのり。甘さと釣り合う、いちばん人気の強さ。', den: 'A light finish that balances sweetness. Our most popular.' },
    { ja: 'しっかり', en: 'Structured', dja: '輪郭のある苦味。和菓子と合わせると引き立ちます。', den: 'Clear bitterness that stands up to Japanese sweets.' },
    { ja: '深く残る', en: 'Deep', dja: '飲んだあとも長く残る、通好みの苦味。', den: 'Long, lingering bitterness for seasoned drinkers.' },
  ]},
  { key: 'a', ja: '香り', en: 'Aroma', levels: [
    { ja: 'ほのか', en: 'Subtle', dja: '控えめで、ほかの素材の邪魔をしません。', den: 'Quiet, never overpowers other ingredients.' },
    { ja: '若葉の香り', en: 'Fresh', dja: '刈りたての若葉のような青い香り。', den: 'Green, like freshly cut young leaves.' },
    { ja: '華やか', en: 'Fragrant', dja: '点てた瞬間にふわっと立つ、甘い香り。', den: 'A sweet aroma that rises as you whisk.' },
    { ja: '重なり広がる', en: 'Expansive', dja: '海苔や焙じたような香りが幾重にも。', den: 'Layered notes of nori and light roast.' },
  ]},
  { key: 'u', ja: 'うまみ', en: 'Umami', levels: [
    { ja: 'あっさり', en: 'Light', dja: '軽やかで、毎日飲んでも重くない。', den: 'Light enough for every day.' },
    { ja: 'まろやか', en: 'Rounded', dja: '角のない、やわらかなうまみ。', den: 'Soft, rounded savoriness.' },
    { ja: '豊か', en: 'Rich', dja: '出汁のようにじんわり広がるうまみ。', den: 'Broth-like umami that slowly opens up.' },
    { ja: '奥深い', en: 'Profound', dja: '玉露のような濃いうまみ。濃茶向き。', den: 'Gyokuro-like depth. Ideal for koicha.' },
  ]},
  { key: 'm', ja: '口当たり', en: 'Mouthfeel', levels: [
    { ja: 'すっきり', en: 'Clean', dja: 'さらりと喉を通る、軽い飲み口。', den: 'Light and quick to finish.' },
    { ja: 'なめらか', en: 'Silky', dja: '細かい泡で、舌ざわりがなめらか。', den: 'Fine foam, a silky texture.' },
    { ja: 'クリーミー', en: 'Creamy', dja: 'ミルクに負けない、もったりした厚み。', den: 'Thick enough to hold its own in milk.' },
    { ja: '濃厚', en: 'Dense', dja: 'とろみを感じるほどの重さ。', den: 'So dense it feels almost syrupy.' },
  ]},
];

HS.PRESETS = [
  { id: 'first', b: 1, a: 2, u: 2, m: 2, ja: 'はじめての一缶', en: 'Your first tin', dja: '苦味をおさえ、香りとうまみを少しずつ。迷ったらこれ。', den: 'Low bitterness with a little aroma and umami. Start here.' },
  { id: 'morning', b: 2, a: 2, u: 1, m: 1, ja: '朝のすっきり', en: 'Morning clean', dja: '軽くて香りが立つ。朝の一杯や水出しに。', den: 'Light and fresh — for mornings and cold brew.' },
  { id: 'latte', b: 3, a: 1, u: 3, m: 3, ja: 'ラテにする', en: 'For lattes', dja: 'ミルクに負けない苦味と厚み。', den: 'Bitterness and body that stand up to milk.' },
  { id: 'koicha', b: 4, a: 4, u: 4, m: 4, ja: '濃茶好き', en: 'Koicha lover', dja: 'すべてを深く。和菓子と静かに味わう一缶。', den: 'Everything turned up. For quiet tea with sweets.' },
];

HS.CONTAINERS = [
  { id: 'tin', price: 0, ja: '缶', en: 'Tin', img: 'cont-tin', box: [38.5, 39.6, 22.7, 34.1] },
  { id: 'pouch', price: -300, ja: '詰め替え袋', en: 'Refill pouch', img: 'cont-pouch', box: [37.9, 37.5, 23.9, 36.0] },
  { id: 'jar', price: 500, ja: 'ガラス瓶', en: 'Glass jar', img: 'cont-jar', box: [36.8, 43.0, 26.3, 30.9] },
];

HS.WRAPS = [
  { id: 'none', price: 0, ja: 'なし（簡易包装）', en: 'None (simple)', dja: '缶のみ。ご自宅用に。', den: 'Tin only, for yourself.' },
  { id: 'washi', price: 330, ja: '和紙包み', en: 'Washi wrap', dja: '手漉き和紙と緑の紐で包みます。', den: 'Handmade washi tied with green cord.' },
  { id: 'kiri', price: 1200, ja: '桐箱入り', en: 'Paulownia box', dja: '茶杓を添えて桐の箱に。改まった贈り物に。', den: 'In a paulownia box with a tea scoop. For formal gifts.' },
];

HS.SUBS = [
  { id: 'once', ja: '今回だけ', en: 'One time', off: 0 },
  { id: 'm1', ja: '定期便・毎月', en: 'Every month', off: 0.1 },
  { id: 'm2', ja: '定期便・2か月ごと', en: 'Every 2 months', off: 0.1 },
];

HS.SHIP_FEE = 660;
HS.FREE_SHIP = 8000;
HS.COD_FEE = 330;
HS.COUPON = { code: 'HASUMI10', off: 0.1 };

HS.PREFS = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];

/* 郵便番号の自動入力（モック：代表的な番号だけ） */
HS.ZIP = {
  '1500001': ['東京都', '渋谷区神宮前'],
  '1500042': ['東京都', '渋谷区宇田川町'],
  '1000005': ['東京都', '千代田区丸の内'],
  '1600022': ['東京都', '新宿区新宿'],
  '2200012': ['神奈川県', '横浜市西区みなとみらい'],
  '5300001': ['大阪府', '大阪市北区梅田'],
  '6008216': ['京都府', '京都市下京区東塩小路町'],
  '8100001': ['福岡県', '福岡市中央区天神'],
  '0600001': ['北海道', '札幌市中央区北一条西'],
  '4600008': ['愛知県', '名古屋市中区栄'],
};

HS.QUIZ = [
  { ja: 'どうやって飲みますか？', en: 'How will you drink it?', opts: [
    { ja: 'お湯で点てて', en: 'Whisked with hot water', set: { m: 2 } },
    { ja: 'ミルクでラテに', en: 'As a latte', set: { m: 3, b: 3 } },
    { ja: 'お菓子づくりに', en: 'For baking', set: { m: 1, b: 3, a: 1 } },
  ]},
  { ja: '苦いのは？', en: 'How do you feel about bitterness?', opts: [
    { ja: '苦手', en: 'Not for me', set: { b: 1 } },
    { ja: '少しなら', en: 'A little is fine', set: { b: 2 } },
    { ja: '好き', en: 'I love it', set: { b: 4 } },
  ]},
  { ja: '好きな後味は？', en: 'Which finish do you like?', opts: [
    { ja: '爽やか', en: 'Fresh and green', set: { a: 2, u: 1 } },
    { ja: 'やさしい甘み', en: 'Soft and sweet', set: { a: 3, u: 2 } },
    { ja: '濃いうまみ', en: 'Deep and savory', set: { a: 4, u: 4 } },
  ]},
];

HS.REVIEWS = [
  { name: '30代・会社員', ja: '苦いのが苦手でしたが「やさしい」で頼んだら毎朝飲めるように。缶に名前が入っているのも嬉しい。', en: 'I never liked bitter tea, but "Gentle" became my morning cup. Love my name on the tin.', blend: '1-2-2-2' },
  { name: '50代・茶道の稽古中', ja: '濃茶用に4-4-4-4。お店で挽いているからか香りの立ち方が違います。', en: 'I ordered 4-4-4-4 for koicha. The aroma is noticeably fresher.', blend: '4-4-4-4' },
  { name: '20代・カフェ店員', ja: 'ラテ用に作ってもらいました。ミルクに負けない色と苦味。定期便にしました。', en: 'Made one for lattes — the color and bitterness hold up in milk. I switched to a subscription.', blend: '3-1-3-3' },
];

HS.FAQ = [
  { ja: '注文してから届くまで何日かかりますか？', en: 'How long does delivery take?',
    aja: 'ご注文から2営業日以内に店舗でブレンドし、発送します。お届けは発送から1〜2日です。配送日はご注文画面で4日後以降から選べます。', aen: 'We blend and ship within 2 business days. Delivery takes 1–2 days after shipping. You can choose a date 4+ days out at checkout.' },
  { ja: '賞味期限はどのくらいですか？', en: 'What is the shelf life?',
    aja: '未開封で製造から6か月です。開封後は冷暗所で保存し、1か月を目安にお飲みください。', aen: '6 months unopened. After opening, keep it cool and dark and enjoy within about a month.' },
  { ja: '選んだ味が合わなかったら？', en: 'What if I don’t like my blend?',
    aja: '初回のご注文に限り、30gで一度だけ配合を作り直します（送料のみご負担）。お問い合わせからご連絡ください。', aen: 'For your first order, we’ll re-blend a 30g tin once — you only pay shipping. Contact us.' },
  { ja: '缶に入れられる文字は？', en: 'What can go on the label?',
    aja: '英数字20文字まで（ローマ字・数字・記号の一部）。贈る方のお名前やメッセージも承ります。', aen: 'Up to 20 Latin letters, numbers, and some symbols — your name or the recipient’s.' },
  { ja: '定期便はいつでもやめられますか？', en: 'Can I cancel a subscription anytime?',
    aja: 'はい。次回発送の5日前までにマイページから停止・スキップ・配合の変更ができます。回数の縛りはありません。', aen: 'Yes. Pause, skip, or change your blend up to 5 days before the next shipment. No minimum.' },
  { ja: '同じ配合をもう一度頼めますか？', en: 'Can I reorder the same blend?',
    aja: '缶のラベルにある配合番号（例：2-2-2-2）を入れるだけで同じ味をお作りします。', aen: 'Just enter the blend number on your label (e.g. 2-2-2-2) and we’ll make it again.' },
  { ja: '海外にも送れますか？', en: 'Do you ship internationally?',
    aja: '現在は日本国内のみです。海外発送は準備中です。', aen: 'Japan only for now. International shipping is coming.' },
];

/* 文言 */
HS.T = {
  ja: {
    demo: 'モックアップ（試作）です。注文・決済は行われず、入力内容はこの端末の外に送られません。',
    nav_sheet: '注文用紙', nav_blend: '配合をつくる', nav_about: '抹茶と店のこと', nav_gift: '贈り物', nav_faq: 'よくある質問',
    cart: 'カート', menu: 'メニュー', close: '閉じる',
    hero_v: '好みの抹茶を、\n一缶ずつ。',
    hero_lead: '苦味・香り・うまみ・口当たりを選ぶと、東京・清澄白河の店舗でその日のうちにブレンドし、お名前入りの缶でお届けします。',
    hero_cta: '配合をつくる', hero_cta2: '3つの質問で選ぶ',
    hero_note: '30g ¥3,480から・8,000円以上で送料無料',
    how_title: '届くまで',
    how: [
      ['選ぶ', '4つの好みを、それぞれ4段階から。迷ったら質問に答えるだけ。'],
      ['店で合わせる', 'ご注文ごとに、石臼で挽いた数種の茶葉を職人が配合します。'],
      ['名前入りで届く', '配合番号とお名前をラベルに刷り、2営業日以内に発送。'],
    ],
    axes_title: '4つの好み',
    axes_lead: 'それぞれ4段階。組み合わせは256通り。あなたの配合には番号が付き、同じ味をいつでも頼めます。',
    presets_title: 'よく選ばれる配合',
    presets_lead: 'ここから始めて、あとで少しずつ変えても。',
    use_preset: 'この配合で始める',
    gift_title: '名前を刷った一缶を、贈り物に',
    gift_lead: '贈る方のお名前をラベルに。和紙包みと桐箱、メッセージカードもお選びいただけます。',
    gift_cta: '贈り物の選び方',
    shop_title: '清澄白河の小さな茶房で',
    shop_lead: '宇治と八女の茶葉を石臼で挽き、ご注文ごとに配合しています。店頭では配合の相談も。',
    shop_cta: '抹茶と店のこと',
    reviews_title: 'お客様の声',
    reviews_note: '※ 掲載の声は試作用の例文です。',
    faq_more: 'よくある質問をすべて見る',
    footer_about: '東京都江東区清澄（試作用の架空の住所） 営業 11:00〜18:00 火曜定休',
    legal_tokusho: '特定商取引法に基づく表記', legal_privacy: 'プライバシーポリシー', legal_ship: '配送・返品について',
    contact: 'お問い合わせ',
    // blend
    blend_title: 'オーダーメイド抹茶',
    blend_lead: 'ご注文ごとに店舗でブレンドし、お名前入りの缶に詰めてお届けします。',
    step_size: 'サイズ', step_taste: '味の好み', step_name: '缶のお名前', step_gift: '包装', step_plan: 'お届けの頻度', step_qty: '数量',
    per_g: '1gあたり', cups: '約{n}杯分',
    taste_help: '各行から1つずつ。迷ったら「3つの質問で選ぶ」か、よく選ばれる配合から。',
    quiz_open: '3つの質問で選ぶ', presets_inline: 'よく選ばれる配合',
    name_label: 'ラベルに入れるお名前（任意）', name_ph: '例：SAKURA', name_help: '英数字20文字まで。空欄なら「HASUMI」と入ります。',
    name_err: '英字・数字・スペース・「 . & - ' + "'" + ' 」だけ入れられます。',
    card_label: 'メッセージカード（任意・無料）', card_ph: '例：いつもありがとう。お誕生日おめでとう。', card_help: '100文字まで。手書き風の印字で添えます。',
    sub_help: '定期便は10%オフ。いつでもスキップ・停止・配合の変更ができます。',
    add_cart: 'カートに入れる', update_cart: 'カートの内容を変更', subtotal: '小計',
    your_tin: 'お届けする缶の見本', blend_no: '配合番号',
    ship_eta: '{d}ごろお届け（今日ご注文の場合）',
    added: 'カートに入れました', updated: 'カートを変更しました',
    profile: 'この配合の味わい',
    // quiz
    quiz_title: '3つの質問で選ぶ', quiz_q: '質問 {i} / 3', quiz_back: '前の質問へ', quiz_result: 'あなたへのおすすめ', quiz_apply: 'この配合にする', quiz_retry: 'もう一度',
    // cart
    cart_title: 'カート', cart_empty: 'カートは空です。まずは好みの配合をつくりましょう。', cart_empty_cta: '配合をつくる',
    edit: '配合を変える', remove: '削除', qty: '数量',
    ship: '送料', free: '無料', to_free: 'あと{n}で送料無料', got_free: '送料無料でお届けします',
    total: '合計（税込）', checkout: 'ご購入手続きへ', continue: '買い物を続ける', view_cart: 'カートを見る',
    sub_off: '定期便割引', wrap: '包装', card: 'メッセージカード', none: 'なし',
    // checkout
    co_title: 'ご購入手続き', co_steps: ['お届け先', '配送日時', 'お支払い', '確認'],
    email: 'メールアドレス', email_help: 'ご注文の確認と発送のお知らせを送ります。',
    last: '姓', first: '名', last_k: 'セイ', first_k: 'メイ', zip: '郵便番号', zip_help: 'ハイフンなし7桁。入れると住所が入ります（例：1500001）',
    pref: '都道府県', city: '市区町村・番地', bldg: '建物名・部屋番号（任意）', tel: '電話番号', tel_help: '配送業者からの連絡に使います。',
    gift_toggle: '贈り物として別の住所に送る', sender_note: 'ご注文者（あなた）のお名前',
    hide_price: '納品書に金額を載せない',
    next: '次へ', back: '戻る', place: '注文を確定する', edit_step: '変更',
    date: 'お届け日', date_any: '最短', time: '時間帯', time_any: '指定なし',
    times: ['午前中', '14〜16時', '16〜18時', '18〜20時', '19〜21時'],
    ship_method: '配送方法', ship_std: 'ヤマト運輸（宅急便）',
    pay: 'お支払い方法', pay_card: 'クレジットカード', pay_apple: 'Apple Pay', pay_konbini: 'コンビニ払い', pay_cod: '代金引換（+¥330）',
    card_no: 'カード番号', card_exp: '有効期限（MM/YY）', card_cvc: 'セキュリティコード', card_name: 'カード名義',
    card_demo: '試作なのでカード情報は入力しないでください。「テスト用の番号を入れる」を押すと仮の値が入ります。',
    card_fill: 'テスト用の番号を入れる',
    apple_note: '注文確定のあと、Apple Pay の画面が開きます（試作では開きません）。',
    konbini_note: '注文確定のあと、払込票番号をメールでお送りします。お支払いの確認後にブレンドします。',
    cod_note: '商品お届け時に、配送員へ現金でお支払いください。',
    coupon: 'クーポンコード', coupon_apply: '適用', coupon_ok: 'クーポンを適用しました（10%オフ）', coupon_ng: 'このコードは使えません。お試しは HASUMI10',
    discount: '割引',
    summary: 'ご注文内容', show_summary: '注文内容を表示', hide_summary: '注文内容を隠す',
    agree: '利用規約とプライバシーポリシーに同意する', agree_err: '同意にチェックを入れてください。',
    req: '必須', err_req: '入力してください。', err_email: 'メールアドレスの形で入れてください（例：name@example.com）。', err_zip: '7桁の数字で入れてください。', err_tel: '10〜11桁の数字で入れてください。', err_kana: 'カタカナで入れてください。', err_card: 'カード情報をすべて入れてください。',
    zip_found: '住所を入れました。番地からご入力ください。', zip_none: 'この番号は試作の住所録にありません。手で入れてください。',
    review_note: '内容をご確認のうえ「注文を確定する」を押してください。',
    // done
    done_title: 'ご注文ありがとうございます',
    done_lead: '注文番号 {no}。確認メールを {email} にお送りしました（試作のため実際には送られません）。',
    done_next: 'このあとの流れ',
    done_steps: ['2営業日以内に、店舗でブレンドします', '発送したら、追跡番号をメールでお知らせします', '{d}ごろお届けの予定です'],
    done_blend: 'あなたの配合番号',
    done_blend_help: 'ラベルにも刷られています。次からはこの番号で同じ味を頼めます。',
    done_again: 'もう一缶つくる', done_home: 'トップへ戻る',
    // pages
    about_title: '抹茶と店のこと',
    gift_page_title: '贈り物',
    faq_title: 'よくある質問',
    notfound: 'ページが見つかりません。',
  },
  en: {
    demo: 'This is a mockup. No orders or payments are processed, and nothing you enter leaves this device.',
    nav_sheet: 'Order sheet', nav_blend: 'Make your blend', nav_about: 'Our tea & shop', nav_gift: 'Gifts', nav_faq: 'FAQ',
    cart: 'Cart', menu: 'Menu', close: 'Close',
    hero_v: 'Matcha blended\nfor you, one tin\nat a time.',
    hero_lead: 'Choose bitterness, aroma, umami, and mouthfeel. We blend it the same day at our Kiyosumi-Shirakawa shop in Tokyo and send it in a tin with your name.',
    hero_cta: 'Make your blend', hero_cta2: 'Choose with 3 questions',
    hero_note: 'From ¥3,480 for 30g · Free shipping over ¥8,000',
    how_title: 'How it works',
    how: [
      ['Choose', 'Pick four preferences, four levels each — or just answer three questions.'],
      ['We blend', 'For every order, our blender combines several stone-milled teas.'],
      ['Named and sent', 'Your blend number and name go on the label. Ships within 2 business days.'],
    ],
    axes_title: 'Four preferences',
    axes_lead: 'Four levels each — 256 combinations. Your blend gets a number so you can reorder the same taste anytime.',
    presets_title: 'Popular blends',
    presets_lead: 'Start here and fine-tune later.',
    use_preset: 'Start with this blend',
    gift_title: 'A tin with their name on it',
    gift_lead: 'Put the recipient’s name on the label. Choose washi wrapping or a paulownia box, and add a card.',
    gift_cta: 'Gift options',
    shop_title: 'From a small tea room in Kiyosumi',
    shop_lead: 'We stone-mill leaves from Uji and Yame and blend for each order. Drop by to talk through your blend.',
    shop_cta: 'Our tea & shop',
    reviews_title: 'What customers say',
    reviews_note: '* Sample reviews written for this mockup.',
    faq_more: 'See all questions',
    footer_about: 'Kiyosumi, Koto-ku, Tokyo (fictional address for this mockup) · 11:00–18:00 · Closed Tuesdays',
    legal_tokusho: 'Legal notice (Tokushoho)', legal_privacy: 'Privacy policy', legal_ship: 'Shipping & returns',
    contact: 'Contact',
    blend_title: 'Made-to-order matcha',
    blend_lead: 'Blended at our shop for every order and packed in a tin with your name.',
    step_size: 'Size', step_taste: 'Your taste', step_name: 'Name on tin', step_gift: 'Wrapping', step_plan: 'How often', step_qty: 'Quantity',
    per_g: 'per g', cups: 'about {n} cups',
    taste_help: 'Pick one per row. Not sure? Try the 3 questions or a popular blend.',
    quiz_open: 'Choose with 3 questions', presets_inline: 'Popular blends',
    name_label: 'Name on the label (optional)', name_ph: 'e.g. SAKURA', name_help: 'Up to 20 letters or numbers. Left blank, we print “HASUMI”.',
    name_err: 'Use letters, numbers, spaces, and . & - ’ only.',
    card_label: 'Message card (optional, free)', card_ph: 'e.g. Happy birthday!', card_help: 'Up to 100 characters.',
    sub_help: 'Subscriptions are 10% off. Skip, pause, or change your blend anytime.',
    add_cart: 'Add to cart', update_cart: 'Update cart', subtotal: 'Subtotal',
    your_tin: 'Preview of your tin', blend_no: 'Blend no.',
    ship_eta: 'Arrives around {d} if ordered today',
    added: 'Added to cart', updated: 'Cart updated',
    profile: 'How this blend tastes',
    quiz_title: 'Choose with 3 questions', quiz_q: 'Question {i} of 3', quiz_back: 'Previous question', quiz_result: 'Our suggestion', quiz_apply: 'Use this blend', quiz_retry: 'Start over',
    cart_title: 'Cart', cart_empty: 'Your cart is empty. Start by making a blend.', cart_empty_cta: 'Make your blend',
    edit: 'Change blend', remove: 'Remove', qty: 'Qty',
    ship: 'Shipping', free: 'Free', to_free: '{n} more for free shipping', got_free: 'You get free shipping',
    total: 'Total (tax incl.)', checkout: 'Check out', continue: 'Keep shopping', view_cart: 'View cart',
    sub_off: 'Subscription discount', wrap: 'Wrapping', card: 'Message card', none: 'None',
    co_title: 'Checkout', co_steps: ['Address', 'Delivery', 'Payment', 'Review'],
    email: 'Email', email_help: 'For your order confirmation and shipping updates.',
    last: 'Last name', first: 'First name', last_k: 'Last name (kana)', first_k: 'First name (kana)', zip: 'Postal code', zip_help: '7 digits, no hyphen. We’ll fill the address (try 1500001).',
    pref: 'Prefecture', city: 'City and street', bldg: 'Building, room (optional)', tel: 'Phone', tel_help: 'Used by the courier only.',
    gift_toggle: 'Send as a gift to another address', sender_note: 'Your name (sender)',
    hide_price: 'Don’t show prices on the packing slip',
    next: 'Continue', back: 'Back', place: 'Place order', edit_step: 'Edit',
    date: 'Delivery date', date_any: 'Earliest', time: 'Time', time_any: 'Any time',
    times: ['Morning', '14–16', '16–18', '18–20', '19–21'],
    ship_method: 'Shipping method', ship_std: 'Yamato Transport',
    pay: 'Payment', pay_card: 'Credit card', pay_apple: 'Apple Pay', pay_konbini: 'Convenience store', pay_cod: 'Cash on delivery (+¥330)',
    card_no: 'Card number', card_exp: 'Expiry (MM/YY)', card_cvc: 'Security code', card_name: 'Name on card',
    card_demo: 'This is a mockup — don’t enter real card details. Use “Fill test card” instead.',
    card_fill: 'Fill test card',
    apple_note: 'Apple Pay opens after you place the order (not in this mockup).',
    konbini_note: 'We’ll email a payment slip number. We blend after payment is confirmed.',
    cod_note: 'Pay the courier in cash on delivery.',
    coupon: 'Coupon code', coupon_apply: 'Apply', coupon_ok: 'Coupon applied (10% off)', coupon_ng: 'That code doesn’t work. Try HASUMI10',
    discount: 'Discount',
    summary: 'Order summary', show_summary: 'Show order summary', hide_summary: 'Hide order summary',
    agree: 'I agree to the terms and privacy policy', agree_err: 'Please check the box to agree.',
    req: 'Required', err_req: 'Please fill this in.', err_email: 'Enter an email like name@example.com.', err_zip: 'Enter 7 digits.', err_tel: 'Enter 10–11 digits.', err_kana: 'Use katakana.', err_card: 'Fill in all card fields.',
    zip_found: 'Address filled. Add your street number.', zip_none: 'That code isn’t in this mockup’s list. Please type the address.',
    review_note: 'Check your order, then press “Place order”.',
    done_title: 'Thank you for your order',
    done_lead: 'Order {no}. A confirmation was sent to {email} (not really — this is a mockup).',
    done_next: 'What happens next',
    done_steps: ['We blend your tea at the shop within 2 business days', 'We email you a tracking number when it ships', 'It should arrive around {d}'],
    done_blend: 'Your blend number',
    done_blend_help: 'It’s printed on your label. Use it to reorder the same taste.',
    done_again: 'Make another tin', done_home: 'Back to home',
    about_title: 'Our tea & shop',
    gift_page_title: 'Gifts',
    faq_title: 'FAQ',
    notfound: 'Page not found.',
  },
};
