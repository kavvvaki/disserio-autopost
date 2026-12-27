// Simplified Chinese. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "机器人",
  "nav_build": "构建器",
  "nav_help": "为您定制机器人",
  "t_home": "无需代码的 Telegram 机器人构建器：流程图、实时聊天测试、现成代码 | DISSERIO",
  "d_home": "通过步骤和按钮构建 Telegram 机器人流程，直接在页面上进行聊天测试，并下载 Python (aiogram 3) 或 Cloudflare Workers 的现成代码。无需注册，无需 Token。",
  "h1": "机器人流程 — 从图表到运行代码",
  "lead": "步骤、按钮和问题将组成流程图，右侧的机器人会像在 Telegram 中一样进行回答。检查无误后，下载代码并使用您自己的 Token 运行。",
  "tpl": "模板",
  "tpl_book": "预约挂号",
  "tpl_faq": "商店常见问题",
  "tpl_lead": "线索收集",
  "tpl_empty": "空",
  "scheme": "流程图",
  "step": "步骤",
  "add": "添加步骤",
  "del_": "删除步骤",
  "title_": "步骤名称",
  "text": "机器人消息",
  "text_h": "插入回答：{name}",
  "btns": "按钮",
  "add_btn": "按钮",
  "to": "跳转至",
  "none": "— 无 —",
  "kind": "消息之后",
  "k_btn": "按钮",
  "k_in": "等待文本回复",
  "var": "将回复保存为",
  "next": "然后跳转至",
  "notify": "向管理员发送线索（所有保存的回复）",
  "chat": "聊天测试",
  "restart": "重新开始",
  "say": "输入消息…",
  "send": "发送",
  "admin": "管理员将收到线索",
  "issues": "流程检查",
  "ok_all": "无错误 — 流程已准备就绪",
  "i_start": "缺少起始步骤",
  "i_empty": "消息为空",
  "i_label": "按钮没有标签",
  "i_link": "链接到不存在的步骤",
  "i_long": "按钮标签超过 64 个字符",
  "i_var": "变量名：仅限拉丁字母、数字和 _",
  "i_both": "同时使用了按钮和文本输入 — 请二选一",
  "i_orphan": "无法到达该步骤",
  "exp": "下载",
  "exp_json": "流程 (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "打开流程",
  "run_h": "如何运行",
  "run1": "通过 @BotFather 创建机器人并复制 Token。请勿将其发送给任何人 — 包括此处。",
  "run2": "Python: pip install aiogram，然后运行 BOT_TOKEN=… python bot.py。若要收集线索，请将 ADMIN_CHAT_ID 设置为您的聊天 ID。",
  "run3": "Cloudflare Workers: 绑定为 STATE 的 KV 命名空间，BOT_TOKEN 密钥，运行 wrangler deploy，然后使用 secret_token 进行 setWebhook。",
  "local": "流程存储在当前浏览器中。此处不需要也不需要输入机器人 Token：代码将在您本地运行。",
  "help_h": "需要带有支付、CRM 或目录功能的机器人吗？",
  "help_p": "我们可以根据您的需求构建机器人或小程序：预约、目录、支付、表格或 CRM 链接。请描述您的任务以获取报价。",
  "help_ph": "机器人应该做什么以及在哪里运行",
  "related": "更多来自 DISSERIO",
  "rel_auto": "流程自动化",
  "rel_soft": "软件开发",
  "rel_post": "发布计划器"
 },
 "TEMPLATES": {
  "book": {
   "name": "预约挂号",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "欢迎",
     "text": "您好！这里是 Mint 工作室机器人。有什么可以帮您的？",
     "buttons": [
      {
       "label": "预约访问",
       "to": "name"
      },
      {
       "label": "价格",
       "to": "price"
      },
      {
       "label": "地址与营业时间",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "价格",
     "text": "剪发 — 请咨询发型师。染发 — 取决于头发长度。请联系我们，管理员会为您提供准确报价。",
     "buttons": [
      {
       "label": "预约访问",
       "to": "name"
      },
      {
       "label": "返回",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "地址",
     "text": "示例地址：Abay St. 10 号。每日营业时间 10:00–20:00。",
     "buttons": [
      {
       "label": "返回",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "姓名",
     "text": "请问怎么称呼您？",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "电话",
     "text": "{name}，请留下您的电话号码以确认预约。",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "时间",
     "text": "什么时间方便？例如：明天下午 6 点后。",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "完成",
     "text": "谢谢，{name}！管理员将拨打 {phone} 与您确认时间：{time}。",
     "buttons": [
      {
       "label": "重新开始",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "商店常见问题",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "商店常见问题",
     "text": "您好！请选择一个问题：\n\n示例条款 — 请替换为您自己的内容。",
     "buttons": [
      {
       "label": "配送",
       "to": "q0"
      },
      {
       "label": "支付",
       "to": "q1"
      },
      {
       "label": "退货",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "配送",
     "text": "市内配送需 1–2 天，全国范围内通过快递配送。费用将在结账时显示。",
     "buttons": [
      {
       "label": "返回",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "支付",
     "text": "我们接受银行卡和银行转账。收据将通过电子邮件或即时通讯工具发送。",
     "buttons": [
      {
       "label": "返回",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "退货",
     "text": "在保持原状和包装完整的情况下，可在 14 天内退货。",
     "buttons": [
      {
       "label": "返回",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "线索收集",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "线索收集",
     "text": "您好！请简要说明您的任务 — 我们会将信息转交给专家。",
     "buttons": [
      {
       "label": "提交申请",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "提交申请",
     "text": "请用一条消息描述您的任务。",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "谢谢！我们该如何联系您 — 电话还是 Telegram？",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "申请已收到。我们将在工作时间内通过 {contact} 回复您。",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
