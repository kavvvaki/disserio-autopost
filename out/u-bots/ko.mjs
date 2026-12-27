// Korean. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "봇",
  "nav_build": "빌더",
  "nav_help": "맞춤형 봇 제작",
  "t_home": "노코드 텔레그램 봇 빌더: 플로우, 라이브 채팅 테스트, 완성된 코드 | DISSERIO",
  "d_home": "단계와 버튼으로 텔레그램 봇 시나리오를 구성하고, 페이지 내 채팅에서 바로 테스트한 뒤 Python (aiogram 3) 또는 Cloudflare Workers용 코드를 다운로드하세요. 회원가입이나 토큰이 필요 없습니다.",
  "h1": "봇 시나리오 — 다이어그램에서 작동하는 코드까지",
  "lead": "단계, 버튼, 질문을 조합해 다이어그램을 만들면, 오른쪽의 봇이 실제 텔레그램처럼 답변합니다. 확인이 끝나면 코드를 다운로드하여 본인의 토큰으로 실행하세요.",
  "tpl": "템플릿",
  "tpl_book": "예약하기",
  "tpl_faq": "쇼핑 FAQ",
  "tpl_lead": "문의 접수",
  "tpl_empty": "비어 있음",
  "scheme": "다이어그램",
  "step": "단계",
  "add": "단계 추가",
  "del_": "단계 삭제",
  "title_": "단계 이름",
  "text": "봇 메시지",
  "text_h": "답변 입력: {name}",
  "btns": "버튼",
  "add_btn": "버튼",
  "to": "이동:",
  "none": "— 없음 —",
  "kind": "메시지 이후",
  "k_btn": "버튼",
  "k_in": "텍스트 답변 대기",
  "var": "답변 저장 위치:",
  "next": "다음 이동:",
  "notify": "관리자에게 문의 접수 (모든 저장된 답변)",
  "chat": "채팅 테스트",
  "restart": "처음부터",
  "say": "메시지를 입력하세요…",
  "send": "전송",
  "admin": "관리자에게 문의가 전송됩니다",
  "issues": "시나리오 체크",
  "ok_all": "오류 없음 — 시나리오를 실행할 수 있습니다",
  "i_start": "시작 단계가 없습니다",
  "i_empty": "메시지가 비어 있습니다",
  "i_label": "버튼 레이블이 없습니다",
  "i_link": "존재하지 않는 단계로 연결됨",
  "i_long": "버튼 레이블이 64자를 초과했습니다",
  "i_var": "변수 이름: 영문자, 숫자, _ 만 사용 가능",
  "i_both": "버튼과 텍스트 입력 중 하나만 선택하세요",
  "i_orphan": "해당 단계에 도달할 수 없습니다",
  "exp": "다운로드",
  "exp_json": "시나리오 (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "시나리오 열기",
  "run_h": "실행 방법",
  "run1": "@BotFather를 통해 봇을 만들고 토큰을 복사하세요. 이곳을 포함해 누구에게도 토큰을 보내지 마세요.",
  "run2": "Python: pip install aiogram 설치 후, BOT_TOKEN=… python bot.py 실행. 문의 접수를 위해 ADMIN_CHAT_ID를 본인의 chat id로 설정하세요.",
  "run3": "Cloudflare Workers: STATE로 바인딩된 KV 네임스페이스, BOT_TOKEN 비밀값, wrangler deploy 실행 후 secret_token으로 setWebhook 설정.",
  "local": "시나리오는 현재 브라우저에 저장됩니다. 봇 토큰은 입력하거나 필요하지 않습니다. 코드는 사용자 측에서 실행됩니다.",
  "help_h": "결제, CRM 또는 카탈로그 기능이 있는 봇이 필요하신가요?",
  "help_p": "예약, 카탈로그, 결제, 스프레드시트 또는 CRM 연동 등 용도에 맞는 봇과 미니 앱을 제작해 드립니다. 작업 내용을 설명해 주시면 견적을 안내해 드립니다.",
  "help_ph": "봇의 기능과 작동 환경",
  "related": "DISSERIO의 다른 서비스",
  "rel_auto": "프로세스 자동화",
  "rel_soft": "소프트웨어 개발",
  "rel_post": "포스트 플래너"
 },
 "TEMPLATES": {
  "book": {
   "name": "예약하기",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "환영합니다",
     "text": "안녕하세요! Mint 스튜디오 봇입니다. 무엇을 도와드릴까요?",
     "buttons": [
      {
       "label": "방문 예약",
       "to": "name"
      },
      {
       "label": "가격 안내",
       "to": "price"
      },
      {
       "label": "주소 및 영업시간",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "가격 안내",
     "text": "커트 — 디자이너에게 문의하세요. 염색 — 모발 길이에 따라 다릅니다. 메시지를 남겨주시면 관리자가 정확한 견적을 안내해 드립니다.",
     "buttons": [
      {
       "label": "방문 예약",
       "to": "name"
      },
      {
       "label": "뒤로",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "주소",
     "text": "주소 예시: Abay St. 10. 매일 10:00–20:00 영업합니다.",
     "buttons": [
      {
       "label": "뒤로",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "이름",
     "text": "성함이 어떻게 되시나요?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "전화번호",
     "text": "{name}님, 예약을 확정하기 위해 전화번호를 남겨주세요.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "시간",
     "text": "언제가 편하신가요? 예: 내일 오후 6시 이후",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "완료",
     "text": "감사합니다, {name}님! 관리자가 {phone}으로 연락하여 예약 시간({time})을 확정해 드립니다.",
     "buttons": [
      {
       "label": "처음부터",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "쇼핑 FAQ",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "쇼핑 FAQ",
     "text": "안녕하세요! 질문을 선택해 주세요:\n\n예시 문구입니다 — 본인의 내용으로 수정하세요.",
     "buttons": [
      {
       "label": "배송",
       "to": "q0"
      },
      {
       "label": "결제",
       "to": "q1"
      },
      {
       "label": "반품",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "배송",
     "text": "시내 배송은 1–2일, 전국 배송은 택배로 진행됩니다. 배송비는 결제 시 표시됩니다.",
     "buttons": [
      {
       "label": "뒤로",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "결제",
     "text": "카드 결제 및 계좌 이체가 가능합니다. 영수증은 이메일이나 메신저로 발송됩니다.",
     "buttons": [
      {
       "label": "뒤로",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "반품",
     "text": "제품의 상태와 포장이 원형 그대로인 경우 14일 이내에 반품이 가능합니다.",
     "buttons": [
      {
       "label": "뒤로",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "문의 접수",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "문의 접수",
     "text": "안녕하세요! 요청 사항을 간단히 말씀해 주세요. 담당자에게 전달하겠습니다.",
     "buttons": [
      {
       "label": "문의 남기기",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "문의 남기기",
     "text": "요청 사항을 한 메시지로 작성해 주세요.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "감사합니다! 연락 가능한 수단은 무엇인가요? 전화 또는 Telegram",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "문의가 접수되었습니다. 영업 시간 내에 {contact}로 답변해 드리겠습니다.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
