// Japanese. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "ボット",
  "nav_build": "ビルダー",
  "nav_help": "ボット作成代行",
  "t_home": "ノーコード Telegram ボットビルダー: フロー、ライブチャットテスト、即時利用可能なコード | DISSERIO",
  "d_home": "ステップとボタンから Telegram ボットのフローを作成し、ページ上のチャットでテストして、Python (aiogram 3) または Cloudflare Workers 用のコードをダウンロードできます。登録やトークンは不要です。",
  "h1": "ボットのフロー — 図解から動作するコードまで",
  "lead": "ステップ、ボタン、質問が図解となり、右側のボットは Telegram での動作通りに回答します。確認後、コードをダウンロードして自身のトークンで実行してください。",
  "tpl": "テンプレート",
  "tpl_book": "予約受付",
  "tpl_faq": "ショップFAQ",
  "tpl_lead": "リード獲得",
  "tpl_empty": "空",
  "scheme": "図解",
  "step": "ステップ",
  "add": "ステップを追加",
  "del_": "ステップを削除",
  "title_": "ステップ名",
  "text": "ボットのメッセージ",
  "text_h": "回答を入力: {name}",
  "btns": "ボタン",
  "add_btn": "ボタン",
  "to": "へ移動",
  "none": "— 移動なし —",
  "kind": "メッセージの後に",
  "k_btn": "ボタン",
  "k_in": "テキスト回答を待機",
  "var": "回答を以下に保存:",
  "next": "次に以下へ移動:",
  "notify": "管理者にリードを送信 (保存されたすべての回答)",
  "chat": "チャットテスト",
  "restart": "最初から",
  "say": "メッセージを入力…",
  "send": "送信",
  "admin": "管理者にリードが届きます",
  "issues": "フローのチェック",
  "ok_all": "エラーなし — フローは実行可能です",
  "i_start": "開始ステップがありません",
  "i_empty": "メッセージが空です",
  "i_label": "ボタンのラベルがありません",
  "i_link": "存在しないステップへのリンクです",
  "i_long": "ボタンのラベルが64文字を超えています",
  "i_var": "変数名: 半角英数字と _ を使用してください",
  "i_both": "ボタンとテキスト入力はどちらか一方のみにしてください",
  "i_orphan": "このステップには到達できません",
  "exp": "ダウンロード",
  "exp_json": "フロー (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "フローを開く",
  "run_h": "実行方法",
  "run1": "@BotFather でボットを作成し、トークンをコピーしてください。ここを含め、誰にも送信しないでください。",
  "run2": "Python: pip install aiogram を実行後、BOT_TOKEN=… python bot.py。リード用に ADMIN_CHAT_ID に自身のチャットIDを設定してください。",
  "run3": "Cloudflare Workers: STATE としてバインドされた KV 名前空間、BOT_TOKEN シークレット、wrangler deploy、その後 secret_token を使用して setWebhook を設定します。",
  "local": "フローはこのブラウザに保存されます。ボットトークンの登録は不要です。コードはお客様の環境で実行されます。",
  "help_h": "決済、CRM、またはカタログ機能付きのボットが必要ですか？",
  "help_p": "予約、カタログ、決済、スプレッドシートや CRM との連携など、用途に合わせたボットやミニアプリを構築します。お見積もりのため、タスクの詳細をお知らせください。",
  "help_ph": "ボットの機能と動作場所",
  "related": "DISSERIO のその他のサービス",
  "rel_auto": "プロセス自動化",
  "rel_soft": "ソフトウェア開発",
  "rel_post": "投稿プランナー"
 },
 "TEMPLATES": {
  "book": {
   "name": "予約受付",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "ウェルカム",
     "text": "こんにちは！Mint studio のボットです。何かお手伝いできることはありますか？",
     "buttons": [
      {
       "label": "予約する",
       "to": "name"
      },
      {
       "label": "料金",
       "to": "price"
      },
      {
       "label": "住所と営業時間",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "料金",
     "text": "カットについてはスタイリストにお問い合わせください。カラーリングは髪の長さによります。メッセージをいただければ、管理者から正確な見積もりをお伝えします。",
     "buttons": [
      {
       "label": "予約する",
       "to": "name"
      },
      {
       "label": "戻る",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "住所",
     "text": "住所例: Abay St. 10。毎日 10:00–20:00 まで営業しています。",
     "buttons": [
      {
       "label": "戻る",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "お名前",
     "text": "お名前を教えてください。",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "電話番号",
     "text": "{name} 様、予約確定のため電話番号を残してください。",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "時間",
     "text": "ご希望の時間はいつですか？ 例: 明日の18時以降。",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "完了",
     "text": "ありがとうございます、{name} 様！ 管理者から {phone} に連絡し、時間 {time} を確定させていただきます。",
     "buttons": [
      {
       "label": "最初からやり直す",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "ショップFAQ",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "ショップFAQ",
     "text": "こんにちは！質問を選択してください:\n\nサンプル内容 — ご自身の内容に書き換えてください。",
     "buttons": [
      {
       "label": "配送",
       "to": "q0"
      },
      {
       "label": "支払い",
       "to": "q1"
      },
      {
       "label": "返品",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "配送",
     "text": "市内配送は 1–2 日、全国配送は宅配便で行います。送料はチェックアウト時に表示されます。",
     "buttons": [
      {
       "label": "戻る",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "支払い",
     "text": "カードおよび銀行振込がご利用いただけます。領収書はメールまたはメッセンジャーで届きます。",
     "buttons": [
      {
       "label": "戻る",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "返品",
     "text": "商品の状態とパッケージが保持されている場合に限り、14日以内であれば返品可能です。",
     "buttons": [
      {
       "label": "戻る",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "リード獲得",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "リード獲得",
     "text": "こんにちは！ご依頼内容を簡単にお聞かせください。担当者に共有いたします。",
     "buttons": [
      {
       "label": "リクエストを送る",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "リクエストを送る",
     "text": "タスクの内容を 1 つのメッセージで説明してください。",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "ありがとうございます！ご連絡先は電話と Telegram のどちらがよろしいですか？",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "リクエストを受け付けました。営業時間内に {contact} へ回答いたします。",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
