// Vietnamese. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Bot",
  "nav_build": "Trình xây dựng",
  "nav_help": "Bot trọn gói",
  "t_home": "Trình xây dựng bot Telegram không cần code: kịch bản, thử nghiệm chat trực tiếp, mã nguồn sẵn có | DISSERIO",
  "d_home": "Xây dựng kịch bản bot Telegram từ các bước và nút bấm, thử nghiệm trực tiếp trong cửa sổ chat ngay trên trang và tải mã nguồn Python (aiogram 3) hoặc Cloudflare Workers có sẵn. Không cần đăng ký, không cần token.",
  "h1": "Kịch bản bot — từ sơ đồ đến mã hoạt động",
  "lead": "Các bước, nút bấm và câu hỏi tạo nên một sơ đồ, và bot bên phải sẽ phản hồi chính xác như trong Telegram. Sau khi kiểm tra, hãy tải mã nguồn và chạy bằng token của bạn.",
  "tpl": "Mẫu",
  "tpl_book": "Đặt lịch hẹn",
  "tpl_faq": "Câu hỏi thường gặp về cửa hàng",
  "tpl_lead": "Thu thập thông tin",
  "tpl_empty": "Trống",
  "scheme": "Sơ đồ",
  "step": "Bước",
  "add": "Thêm bước",
  "del_": "Xóa bước",
  "title_": "Tên bước",
  "text": "Tin nhắn bot",
  "text_h": "Chèn câu trả lời: {name}",
  "btns": "Nút bấm",
  "add_btn": "Nút",
  "to": "chuyển đến",
  "none": "— không đi đâu —",
  "kind": "Sau tin nhắn",
  "k_btn": "Nút bấm",
  "k_in": "Chờ phản hồi bằng văn bản",
  "var": "Lưu câu trả lời vào",
  "next": "Sau đó chuyển đến",
  "notify": "Gửi thông tin khách hàng cho quản trị viên (tất cả câu trả lời đã lưu)",
  "chat": "Kiểm tra trong chat",
  "restart": "Bắt đầu lại",
  "say": "Nhập tin nhắn…",
  "send": "Gửi",
  "admin": "Quản trị viên sẽ nhận được thông tin khách hàng",
  "issues": "Kiểm tra kịch bản",
  "ok_all": "Không có lỗi — kịch bản đã sẵn sàng để chạy",
  "i_start": "không có bước bắt đầu",
  "i_empty": "tin nhắn trống",
  "i_label": "nút không có nhãn",
  "i_link": "liên kết đến bước không tồn tại",
  "i_long": "nhãn nút dài quá 64 ký tự",
  "i_var": "tên biến: chữ cái Latinh, chữ số và _",
  "i_both": "vừa có nút vừa có nhập văn bản — chỉ chọn một",
  "i_orphan": "không thể truy cập bước này",
  "exp": "Tải xuống",
  "exp_json": "Kịch bản (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Mở kịch bản",
  "run_h": "Cách chạy kịch bản",
  "run1": "Tạo bot với @BotFather và sao chép mã token. Đừng gửi nó cho bất kỳ ai — kể cả ở đây.",
  "run2": "Python: pip install aiogram, sau đó BOT_TOKEN=… python bot.py. Để nhận thông tin khách hàng, hãy đặt ADMIN_CHAT_ID thành chat id của bạn.",
  "run3": "Cloudflare Workers: một KV namespace được liên kết dưới dạng STATE, một secret BOT_TOKEN, wrangler deploy, sau đó setWebhook với secret_token.",
  "local": "Luồng chạy được lưu trong trình duyệt này. Không cần nhập bot token ở đây: mã sẽ chạy trên máy của bạn.",
  "help_h": "Bạn cần bot có thanh toán, CRM hay danh mục sản phẩm?",
  "help_p": "Chúng tôi xây dựng bot và mini app theo yêu cầu: đặt lịch, danh mục, thanh toán, kết nối với bảng tính hoặc CRM. Hãy mô tả yêu cầu để được báo giá.",
  "help_ph": "Bot cần làm gì và hoạt động ở đâu",
  "related": "Xem thêm từ DISSERIO",
  "rel_auto": "Tự động hóa quy trình",
  "rel_soft": "Phát triển phần mềm",
  "rel_post": "Lập kế hoạch đăng bài"
 },
 "TEMPLATES": {
  "book": {
   "name": "Đặt lịch hẹn",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Chào mừng",
     "text": "Xin chào! Đây là bot của studio Mint. Chúng tôi có thể giúp gì cho bạn?",
     "buttons": [
      {
       "label": "Đặt lịch",
       "to": "name"
      },
      {
       "label": "Bảng giá",
       "to": "price"
      },
      {
       "label": "Địa chỉ & giờ làm việc",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Bảng giá",
     "text": "Cắt tóc — hãy hỏi thợ làm tóc. Nhuộm — tùy thuộc vào độ dài tóc. Hãy nhắn cho chúng tôi để quản trị viên báo giá chính xác.",
     "buttons": [
      {
       "label": "Đặt lịch",
       "to": "name"
      },
      {
       "label": "Quay lại",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Địa chỉ",
     "text": "Địa chỉ mẫu: 10 đường Abay. Mở cửa hàng hàng ngày từ 10:00–20:00.",
     "buttons": [
      {
       "label": "Quay lại",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Tên",
     "text": "Bạn tên là gì?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Số điện thoại",
     "text": "{name}, vui lòng để lại số điện thoại để xác nhận đặt lịch.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Thời gian",
     "text": "Khi nào thì thuận tiện cho bạn? Ví dụ: sau 18:00 ngày mai.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Hoàn tất",
     "text": "Cảm ơn {name}! Quản trị viên sẽ gọi đến {phone} để xác nhận thời gian: {time}.",
     "buttons": [
      {
       "label": "Bắt đầu lại",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Câu hỏi thường gặp về cửa hàng",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Câu hỏi thường gặp về cửa hàng",
     "text": "Xin chào! Hãy chọn một câu hỏi:\n\nĐiều khoản mẫu — hãy thay thế bằng nội dung của bạn.",
     "buttons": [
      {
       "label": "Giao hàng",
       "to": "q0"
      },
      {
       "label": "Thanh toán",
       "to": "q1"
      },
      {
       "label": "Trả hàng",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Giao hàng",
     "text": "Giao hàng trong thành phố mất 1–2 ngày, toàn quốc — qua chuyển phát nhanh. Chi phí sẽ được hiển thị khi thanh toán.",
     "buttons": [
      {
       "label": "Quay lại",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Thanh toán",
     "text": "Chúng tôi chấp nhận thẻ và chuyển khoản ngân hàng. Hóa đơn sẽ được gửi qua email hoặc tin nhắn.",
     "buttons": [
      {
       "label": "Quay lại",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Trả hàng",
     "text": "Sản phẩm còn nguyên trạng và bao bì có thể được trả lại trong vòng 14 ngày.",
     "buttons": [
      {
       "label": "Quay lại",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Thu thập thông tin",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Thu thập thông tin",
     "text": "Xin chào! Hãy mô tả ngắn gọn yêu cầu của bạn — chúng tôi sẽ chuyển nó cho chuyên viên.",
     "buttons": [
      {
       "label": "Để lại yêu cầu",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Để lại yêu cầu",
     "text": "Hãy mô tả yêu cầu trong một tin nhắn.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Cảm ơn bạn! Chúng tôi có thể liên hệ với bạn qua đâu — điện thoại hay Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Yêu cầu đã được tiếp nhận. Chúng tôi sẽ phản hồi qua {contact} trong giờ làm việc.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
