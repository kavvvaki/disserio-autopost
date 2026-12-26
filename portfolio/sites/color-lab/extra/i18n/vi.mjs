// Vietnamese. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Cách sử dụng",
 "faq": "Câu hỏi thường gặp",
 "tools": {
  "palette": {
   "p": [
    "Chọn một màu chủ đạo và một bảng màu, hoặc nhấn nút để nhận một bộ màu ngẫu nhiên. Khóa các sắc độ bạn thích bằng cách sao chép chúng: địa chỉ trang web sẽ lưu giữ bảng màu, vì vậy bạn có thể gửi liên kết cho đồng nghiệp.",
    "Bắt đầu với một màu chính, thêm một màu trung tính dịu nhẹ và để dành sắc độ sáng nhất cho các nút và điểm nhấn. Tỷ lệ phổ biến là 60% nền, 30% màu thứ hai và 10% điểm nhấn."
   ],
   "q": [
    [
     "Một website cần bao nhiêu màu?",
     "Thông thường là một màu chính, một màu nhấn, hai hoặc ba màu trung tính và các màu riêng biệt cho trạng thái thành công và lỗi. Các màu còn lại là các bước sáng hơn và tối hơn của cùng một màu đó."
    ],
    [
     "Sự khác biệt giữa các bảng màu là gì?",
     "Màu bổ túc nằm đối diện nhau và tạo sự tương phản mạnh mẽ. Màu tương đồng là các màu lân cận và trông hài hòa hơn. Bộ ba (triad) gồm ba màu cách đều nhau: sinh động, nhưng cần một màu chủ đạo."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Thiết lập màu văn bản và màu nền: tỷ lệ sẽ thay đổi ngay lập tức, từ 1:1 (không nhìn thấy) đến 21:1 (đen trên trắng). Phần xem trước hiển thị văn bản lớn và văn bản thường.",
    "WCAG yêu cầu tỷ lệ ít nhất là 4,5:1 cho văn bản thường và 3:1 cho văn bản lớn, biểu tượng và viền nút. Mức độ AAA nghiêm ngặt yêu cầu 7:1."
   ],
   "q": [
    [
     "Thế nào được coi là văn bản lớn?",
     "Từ 24 pixel, hoặc khoảng 19 pixel nếu là chữ đậm."
    ],
    [
     "Màu này là màu thương hiệu nhưng không đạt kiểm tra. Tôi phải làm gì?",
     "Hãy giữ nó cho các tiêu đề lớn và trang trí, sau đó chọn một bước sáng hơn hoặc tối hơn của cùng một tông màu cho văn bản. Thường thì chỉ cần thay đổi độ sáng khoảng 10% là đủ."
    ]
   ]
  },
  "converter": {
   "p": [
    "Nhập màu dưới bất kỳ dạng nào: HEX, rgb(), hsl(), oklch() hoặc tên CSS. Tất cả các định dạng khác sẽ xuất hiện bên dưới, mỗi định dạng đều có nút sao chép.",
    "HEX và RGB mô tả ánh sáng trên màn hình. HSL rất tiện lợi khi bạn muốn \"cùng một màu nhưng sáng hơn\". OKLCH thực hiện việc này đồng đều hơn: hai màu có cùng độ sáng sẽ thực sự trông sáng như nhau."
   ],
   "q": [
    [
     "Tại sao màu in ra lại khác?",
     "Màn hình phát sáng, còn mực in chỉ phản xạ ánh sáng. Các giá trị CMYK ở đây là một phép tính đơn giản không có profile máy in; hãy yêu cầu nhà in cung cấp profile và bản in thử của họ."
    ],
    [
     "Tôi có thể sử dụng OKLCH trong CSS ngay bây giờ không?",
     "Có, tất cả các trình duyệt hiện đại đều hiểu nó. Đối với các trình duyệt rất cũ, hãy đặt một dòng mã HEX phía trước."
    ]
   ]
  },
  "picker": {
   "p": [
    "Thả một ảnh hoặc ảnh chụp màn hình vào đây. Chúng tôi sẽ tìm các màu chính, và khi nhấp vào ảnh, bạn sẽ lấy được màu chính xác tại điểm đó.",
    "Hình ảnh được giữ lại trong trình duyệt của bạn: không có gì được tải lên, vì vậy các tệp công việc của bạn vẫn an toàn."
   ],
   "q": [
    [
     "Tại sao sắc độ được chọn không giống như tôi thấy?",
     "Ảnh có độ nhiễu và ánh sáng: các pixel lân cận sẽ khác nhau. Hãy nhấp vài lần ở khu vực xung quanh hoặc lấy màu từ bảng màu đã tìm thấy, vì màu đó đã được tính trung bình."
    ],
    [
     "Những định dạng nào được hỗ trợ?",
     "JPEG, PNG, WebP, GIF và tất cả những gì trình duyệt của bạn có thể mở."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Chọn hai hoặc ba màu và một góc, sau đó sao chép mã CSS hoàn chỉnh.",
    "So sánh hai chế độ. Trong sRGB, màu xanh dương và vàng gặp nhau ở giữa bằng một màu xám; trong OKLCH, sự chuyển đổi đi qua các màu sống động và giữ được độ sáng."
   ],
   "q": [
    [
     "Làm thế nào để tránh các vệt màu (banding)?",
     "Đừng chọn các màu quá gần nhau, hãy thêm một màu thứ ba ở giữa hoặc thêm một chút nhiễu (noise) lên trên."
    ],
    [
     "Văn bản có đọc được trên nền gradient không?",
     "Hãy kiểm tra độ tương phản với điểm sáng nhất và tối nhất. Nếu một trong hai không đạt, hãy đặt một lớp bán trong suốt bên dưới văn bản."
    ]
   ]
  }
 }
};
