// Vietnamese. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Bộ vi sai",
  "lines": [
   "Bánh xe trái",
   "Bánh xe phải"
  ],
  "turn": "Góc trục các-đăng",
  "name": "Bộ vi sai",
  "title": "Cách bộ vi sai hoạt động: mô hình 3D tương tác",
  "description": "Cho cầu xe đi qua khúc cua, đặt một bánh lên băng và khóa bộ vi sai. Xem tốc độ, mô-men xoắn và lực kéo của mỗi bánh thay đổi.",
  "lead": "Khi vào cua, bánh ngoài đi quãng đường dài hơn bánh trong. Bộ vi sai cho phép chúng quay với tốc độ khác nhau mà vẫn dẫn động được cả hai.",
  "strokes": [
   [
    "Mở",
    "Các bánh xe có thể quay với tốc độ khác nhau, nhưng cả hai luôn nhận được mô-men xoắn như nhau."
   ],
   [
    "Khóa",
    "Cả hai bánh quay như một. Bánh có độ bám có thể nhận gần như toàn bộ mô-men xoắn."
   ]
  ],
  "groups": [
   [
    "Truyền động cuối",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Bộ vi sai",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Cầu xe",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Răng",
  "spin": "Tốc độ",
  "leftW": "Bánh xe trái",
  "rightW": "Bánh xe phải",
  "final": "Tỷ số truyền cầu",
  "track": "Khoảng cách giữa hai bánh",
  "k": {
   "turn": "Bán kính quay",
   "left": "Độ bám, bánh trái",
   "right": "Độ bám, bánh phải",
   "torque": "Mô-men xoắn trên trục",
   "speed": "Tốc độ xe",
   "lock": "Bộ vi sai"
  },
  "r": {
   "pull": "Lực kéo của cầu, N",
   "tr": "Mô-men xoắn, bánh phải, N·m",
   "tl": "Mô-men xoắn, bánh trái, N·m",
   "nl": "Bánh trái, vòng/phút",
   "nr": "Bánh phải, vòng/phút",
   "cage": "Vỏ vi sai, vòng/phút",
   "spider": "Bánh răng hành tinh trên trục, vòng/phút",
   "hill": "Độ dốc xe 1.600 kg có thể leo, %",
   "used": "Mô-men xoắn truyền đến mặt đường, %",
   "scrub": "Độ xoắn giữa các bánh xe, N·m"
  },
  "shareH": "Bánh xe nào nhận được công suất",
  "energy": {
   "left": "Trái",
   "right": "Phải"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "vòng/phút",
   "turns": "vòng",
   "straight": "thẳng"
  },
  "warn": {
   "spin": "Một bánh quay trượt. Bánh kia không nhận được mô-men xoắn lớn hơn bánh đang trượt, nên xe hầu như không kéo đi được.",
   "both": "Cả hai bánh đều quay trượt: mô-men xoắn lớn hơn khả năng bám của mặt đường.",
   "wind": "Khóa khi vào cua: các bánh không thể quay với tốc độ khác nhau, khiến lốp bị trượt và cầu xe bị xoắn."
  },
  "strokesH": "Mở và khóa",
  "parts": {
   "pinion": [
    "Bánh răng chủ động",
    "Truyền chuyển động quay từ trục các-đăng vào cầu xe và chuyển hướng 90°.",
    "Nếu hỏng: bánh răng chủ động bị mòn sẽ kêu hú khi có tải, sau đó bị mất răng."
   ],
   "crown": [
    "Bánh răng bị động",
    "Có số răng gần gấp bốn lần bánh răng chủ động, nên nó quay chậm hơn nhưng có mô-men xoắn lớn hơn.",
    "Nếu hỏng: cầu xe sẽ gõ một tiếng sau mỗi vòng quay và mất truyền động."
   ],
   "cage": [
    "Vỏ vi sai",
    "Được bắt vít vào bánh răng bị động và mang theo các bánh răng nhỏ quay cùng.",
    "Nếu hỏng: các bánh răng mất đồng trục và bị gãy."
   ],
   "spiders": [
    "Bánh răng hành tinh",
    "Trên đường thẳng, chúng không quay quanh trục của mình. Khi vào cua, chúng lăn, làm chậm một bánh và tăng tốc bánh kia.",
    "Nếu hỏng: sau khi quay trượt lâu mà thiếu dầu, chúng sẽ bị kẹt cứng trên trục."
   ],
   "sides": [
    "Bánh răng phụ",
    "Mỗi bánh có một cái. Cả hai đều tiếp xúc với cùng một bộ bánh răng nhỏ, nên cả hai đều nhận mô-men xoắn như nhau.",
    "Nếu một cái hỏng: không bánh nào được dẫn động."
   ],
   "shafts": [
    "Bán trục",
    "Truyền mô-men xoắn từ bánh răng phụ đến các bánh xe.",
    "Nếu một cái gãy: bộ vi sai mở sẽ ngừng dẫn động cả hai bánh xe."
   ],
   "wheels": [
    "Bánh xe",
    "Các chấm trắng cho biết mỗi bánh xe đã quay được bao xa.",
    "Nếu lốp xe khác kích thước: các bánh răng nhỏ sẽ quay liên tục và bị mòn."
   ],
   "housing": [
    "Vỏ cầu",
    "Giữ các bánh răng tại chỗ, giữ dầu bên trong và chịu tải trọng của xe.",
    "Nếu bị hỏng: dầu sẽ rò rỉ qua các phớt và bánh răng sẽ chạy khô."
   ]
  },
  "tries": [
   [
    "Vào cua gắt",
    "Đặt bán kính là 5 m. Bánh ngoài quay nhanh hơn bánh trong 35 %, và mô-men xoắn vẫn giữ nguyên."
   ],
   [
    "Đặt bánh xe lên băng",
    "Giảm độ bám của bánh trái xuống 0,05. Bánh phải nằm trên đường khô, nhưng lực kéo giảm xuống còn 400 N."
   ],
   [
    "Khóa vi sai",
    "Cùng là mặt băng trên đường thẳng, nhưng đã khóa. Bánh khô sẽ nhận hết mô-men xoắn và lực kéo trở lại mức 1.804 N."
   ],
   [
    "Khóa vi sai khi vào cua",
    "Lúc này việc khóa vi sai sẽ gây hại: lốp xe phải trượt, và các bánh xe hoạt động chống lại nhau."
   ]
  ],
  "modelText": [
   "Tốc độ quay là chính xác: chúng dựa trên số răng, bán kính quay và khoảng cách 1,5 m giữa hai bánh xe. Các răng là bánh răng côn thực thụ.",
   "Mô-men xoắn đã được đơn giản hóa. Bộ vi sai mở chia đều mô-men, và bánh xe có độ bám kém hơn sẽ tạo ra giới hạn. Mỗi bánh xe chịu 4.000 N và có bán kính 0,31 m.",
   "Tốc độ quay của bánh xe đang trượt chỉ là mô phỏng. Ma sát trong bánh răng, sự trượt lốp và sự chuyển dịch trọng lượng khi vào cua không được tính đến. Khi khóa trong cua, độ xoắn được ước tính từ độ bám của lốp yếu hơn.",
   "Bộ vi sai chống trượt thực tế hoạt động giữa hai trạng thái này."
  ]
 },
 "brake": {
  "short": "Phanh",
  "step": "Bước",
  "lines": [
   "Tốc độ",
   "Nhiệt độ đĩa phanh"
  ],
  "turn": "Mô-men phanh",
  "name": "Phanh đĩa",
  "title": "Cách phanh đĩa hoạt động: mô hình 3D tương tác",
  "description": "Dừng xe từ bất kỳ tốc độ nào và xem năng lượng đi đâu. Thay đổi áp suất, kích thước đĩa và pít-tông, lặp lại việc phanh và quan sát hiện tượng mất phanh do nhiệt.",
  "lead": "Phanh chuyển động năng thành nhiệt năng. Nhấn bàn đạp, và trong vài giây, đĩa phanh sẽ hấp thụ toàn bộ năng lượng mà động cơ đã cung cấp cho xe.",
  "strokes": [
   [
    "Một phần ba đầu tiên",
    "Hiện tại hơn một nửa năng lượng đã mất đi, vì năng lượng tăng theo bình phương tốc độ."
   ],
   [
    "Một phần ba thứ hai",
    "Xe chạy chậm hơn, nên đĩa phanh ít nóng hơn."
   ],
   [
    "Một phần ba cuối cùng",
    "Chỉ còn lại khoảng một phần mười năng lượng."
   ]
  ],
  "groups": [
   [
    "Quay cùng bánh xe",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Ép",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Giữ",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Nhiệt độ bề mặt",
  "thick": "Độ dày",
  "muN": "Ma sát thấp nhất",
  "clampN": "Lực kẹp",
  "press": "Áp suất",
  "mass": "Tải trọng lên bánh này",
  "k": {
   "speed": "Tốc độ",
   "bar": "Áp suất phanh",
   "disc": "Đường kính đĩa",
   "bore": "Đường kính pít-tông",
   "stops": "Số lần phanh liên tiếp"
  },
  "r": {
   "dist": "Quãng đường phanh, m",
   "peak": "Điểm nóng nhất, °C",
   "time": "Thời gian, s",
   "decel": "Gia tốc âm trung bình, g",
   "clamp": "Lực kẹp, kN",
   "torque": "Mô-men xoắn phanh, N·m",
   "power": "Công suất lúc đầu, kW",
   "heat": "Nhiệt lượng mỗi lần phanh, kJ",
   "bulk": "Đĩa sau khi phanh, °C",
   "mu": "Ma sát má phanh thấp nhất"
  },
  "shareH": "Khi năng lượng tiêu tán",
  "energy": {
   "first": "Một phần ba đầu tiên",
   "second": "Một phần ba thứ hai",
   "third": "Một phần ba cuối cùng"
  },
  "u": {
   "kmh": "km/h",
   "bar": "bar",
   "mm": "mm",
   "s": "s",
   "kn": "kN",
   "kg": "kg"
  },
  "warn": {
   "never": "Xe không dừng lại trong vòng 90 giây.",
   "fade": "Hiện tượng mất phanh: má phanh quá nóng nên độ bám giảm. Chân phanh vẫn nhấn như cũ, nhưng quãng đường phanh dài ra.",
   "slip": "Lốp xe đã đạt giới hạn. Tăng áp suất không giúp rút ngắn quãng đường phanh; lúc này ABS sẽ can thiệp."
  },
  "strokesH": "Một lần phanh chia làm ba phần",
  "parts": {
   "disc": [
    "Đĩa phanh",
    "Quay cùng bánh xe và tản nhiệt. Các rãnh giữa hai nửa đĩa giúp bơm không khí đi qua.",
    "Nếu hỏng: đĩa quá nhiệt sẽ bị vênh và chân phanh bị rung giật."
   ],
   "pads": [
    "Má phanh",
    "Hai khối má ép đĩa từ hai phía. Ma sát của chúng tạo ra mô-men xoắn phanh.",
    "Nếu bị mòn: kim loại cọ xát vào kim loại sẽ làm cắt mặt đĩa."
   ],
   "piston": [
    "Pít-tông",
    "Chất lỏng đẩy pít-tông ra ngoài và nó ép má phanh trong vào đĩa.",
    "Nếu bị kẹt: má phanh sẽ tì liên tục làm đĩa quá nhiệt."
   ],
   "caliper": [
    "Cùm phanh trượt",
    "Khi pít-tông đẩy về một hướng, cùm phanh sẽ trượt theo hướng ngược lại để kéo má phanh ngoài vào.",
    "Nếu bị kẹt cứng: chỉ có một má phanh hoạt động và sẽ bị mòn rất nhanh."
   ],
   "bracket": [
    "Giá đỡ và chốt",
    "Giữ cùm phanh vào trục và cho phép nó trượt trên hai chốt.",
    "Nếu chốt bị rỉ sét: cùm phanh không thể căn chỉnh chính xác với đĩa."
   ],
   "line": [
    "Ống dẫn dầu phanh",
    "Truyền áp suất từ bàn đạp. Chất lỏng gần như không nén được, nên lực truyền đến ngay lập tức.",
    "Nếu có không khí hoặc hơi nước lọt vào: chân phanh sẽ bị hẫng và phanh không ăn."
   ],
   "hub": [
    "Moay-ơ",
    "Kết nối đĩa, bánh xe và vòng bi.",
    "Nếu vòng bi bị mòn: bánh xe sẽ kêu ù và đĩa bị đảo."
   ]
  },
  "tries": [
   [
    "Gấp đôi tốc độ",
    "Phanh từ 200 km/h thay vì 100 km/h. Quãng đường dài hơn khoảng bốn lần: 268 m thay vì 64 m."
   ],
   [
    "Làm nóng quá mức hệ thống phanh",
    "Mười lần phanh liên tiếp. Đĩa vượt quá 550 °C và lần phanh cuối cùng dài hơn gần 50% so với lần đầu."
   ],
   [
    "Nhấn mạnh hơn",
    "Ở mức 120 bar, lốp đạt đến giới hạn. Quãng đường là 41 m, và ở 100 bar kết quả cũng tương tự."
   ],
   [
    "Lắp đĩa lớn hơn",
    "Cùng mười lần phanh với đĩa 360 mm. Nó có khối lượng lớn hơn và cánh tay đòn dài hơn: 54 m thay vì 95 m."
   ]
  ],
  "modelText": [
   "Lực kẹp chính xác: áp suất nhân với diện tích pít-tông. Má phanh ngoài được ép với cùng một lực.",
   "Quá trình phanh được tính theo từng bước nhỏ: tốc độ, quãng đường và nhiệt lượng truyền vào đĩa phanh. Một bánh xe chịu tải 400 kg, độ bám của lốp là 0,95, và toàn bộ nhiệt lượng truyền vào đĩa phanh.",
   "Hệ số ma sát của má phanh là 0,40 lên đến 350 °C và sau đó giảm một nửa ở 650 °C. Đây là dạng điển hình, không phải của một sản phẩm cụ thể. Các má phanh thực tế khác nhau rất nhiều.",
   "Đĩa phanh làm bằng gang xám. Nhiệt độ bề mặt được tính theo công thức dòng nhiệt trên vật thể dày, nên đây chỉ là ước tính. Các điểm nóng, tốc độ không khí và sự chuyển dịch trọng tâm về phía trước không được tính đến."
  ]
 },
 "pump": {
  "short": "Bơm",
  "lines": [
   "Lưu lượng",
   "Trung bình"
  ],
  "turn": "Góc bánh răng dẫn",
  "name": "Bơm bánh răng",
  "title": "Cách thức hoạt động của bơm bánh răng: mô hình 3D tương tác",
  "description": "Theo dõi dòng dầu quanh các bánh răng để xem tại sao nó không chảy ngược. Thay đổi áp suất, tốc độ, khe hở và độ nhớt của dầu để xem lưu lượng và hiệu suất.",
  "lead": "Hai bánh răng đưa dầu đi quanh phía ngoài và đóng đường thoát tại điểm chúng tiếp xúc. Các loại bơm này cung cấp dầu cho động cơ, máy xúc và máy ép.",
  "strokes": [
   [
    "Đẩy ra",
    "Răng lọt vào khe và đẩy dầu ra cửa ra."
   ],
   [
    "Đầy",
    "Các răng tách nhau ra, không gian tăng lên và dầu chảy vào từ cửa vào."
   ],
   [
    "Đưa lên",
    "Vách ngăn đóng khe hở. Dầu di chuyển cùng với bánh răng."
   ],
   [
    "Đưa đến cửa ra",
    "Khe hở chạm đến cửa ra và gặp áp suất cao."
   ]
  ],
  "groups": [
   [
    "Bánh răng",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Thân bơm",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Gối đỡ",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Răng",
  "dia": "Đường kính ngoài",
  "load": "Tải trọng lên bánh răng",
  "module": "Modun răng",
  "k": {
   "bar": "Áp suất",
   "rpm": "Tốc độ",
   "gap": "Khe hở đỉnh răng",
   "oil": "Độ nhớt của dầu",
   "z": "Răng",
   "width": "Chiều rộng bánh răng"
  },
  "r": {
   "real": "Lưu lượng, l/phút",
   "eff": "Hiệu suất, %",
   "V": "Thể tích mỗi vòng quay, cm³/vòng",
   "leak": "Rò rỉ ngược, l/phút",
   "ev": "Hiệu suất thể tích, %",
   "torque": "Mô-men xoắn trục, N·m",
   "pin": "Công suất đầu vào, kW",
   "out": "Công suất thủy lực, kW",
   "ripple": "Độ nhấp nhô lưu lượng, %",
   "speed": "Tốc độ đỉnh răng, m/s",
   "force": "Lực tác dụng ngang lên bánh răng, kN"
  },
  "shareH": "Nơi tiêu hao công suất",
  "energy": {
   "oil": "Vào trong dầu",
   "leak": "Rò rỉ",
   "drag": "Ma sát"
  },
  "u": {
   "bar": "bar",
   "rpm": "vòng/phút",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/phút"
  },
  "warn": {
   "dry": "Không có gì thoát ra: toàn bộ dầu rò rỉ ngược qua các khe hở.",
   "fill": "Quá nhanh: các rãnh có thể không kịp đầy, và bơm bắt đầu bị xâm thực.",
   "worn": "Một phần ba lượng dầu hoặc nhiều hơn bị rò rỉ ngược lại. Đây là biểu hiện của một bơm đã bị mòn."
  },
  "strokesH": "Đường đi của một rãnh",
  "parts": {
   "drive": [
    "Bánh răng dẫn động",
    "Động cơ quay bánh răng này, và nó sẽ quay bánh răng thứ hai.",
    "Nếu bị hỏng: các răng bị trầy xước do bụi bẩn sẽ làm dầu rò rỉ ngược lại."
   ],
   "driven": [
    "Bánh răng bị dẫn",
    "Quay ngược chiều và mang theo một nửa lượng dầu của nó.",
    "Nếu bị kẹt: trục sẽ bị gãy hoặc bộ truyền động bị dừng."
   ],
   "body": [
    "Thân máy",
    "Vách ngăn gần như chạm vào các răng và giữ dầu trong các rãnh.",
    "Nếu bị mòn: áp suất đẩy các bánh răng về phía cửa vào và chúng sẽ cọ xát vào vách ngăn."
   ],
   "cover": [
    "Nắp máy",
    "Đóng kín các đầu của bánh răng. Khe hở ở đây cũng quan trọng không kém gì ở đỉnh răng.",
    "Nếu bị cong: dầu sẽ rò rỉ qua các mặt đầu bánh răng."
   ],
   "bushes": [
    "Vòng bi",
    "Chịu tải trọng bên, vì áp suất đẩy cả hai bánh răng về phía cửa vào.",
    "Nếu bị mòn: các bánh răng sẽ lệch tâm và làm hỏng thân máy."
   ],
   "seal": [
    "Phớt trục",
    "Giữ dầu ở bên trong tại vị trí trục đi ra khỏi nắp máy.",
    "Nếu bị hỏng: bơm sẽ bị rò rỉ dầu hoặc hút phải không khí."
   ],
   "ports": [
    "Đầu vào và đầu ra",
    "Màu xanh là dầu từ bình chứa, màu cam là dầu dưới áp suất.",
    "Nếu đầu vào quá hẹp: bơm sẽ kêu rít và bề mặt kim loại bị rỗ."
   ]
  },
  "tries": [
   [
    "Làm mòn bơm",
    "Tăng khe hở đỉnh răng từ 25 lên 80 µm. Độ rò rỉ tăng theo lập phương của khe hở: gấp 33 lần."
   ],
   [
    "Đun nóng dầu",
    "Dầu nóng sẽ loãng. Với 10 mPa·s và khe hở 50 µm, bơm mất gần một phần ba lưu lượng."
   ],
   [
    "Sử dụng ít răng hơn",
    "Chín răng thay vì mười hai răng: lưu lượng sẽ xung động mạnh hơn, 23 % thay vì 18 %."
   ],
   [
    "Quay chậm lại",
    "Ở tốc độ 200 vòng/phút với khe hở 60 µm, mọi thứ đều rò rỉ ngược lại và không có dầu ở đầu ra."
   ]
  ],
  "modelText": [
   "Hình học và dung tích được tính toán chính xác cho răng e-vô-lút chuẩn: mô-đun 3 mm, góc áp lực 20°. Sự xung động đến từ điểm tiếp xúc di động của các răng.",
   "Sự rò rỉ được tính là dòng chảy tầng qua khe hẹp ở đỉnh răng và ở mặt đầu bánh răng. Nó tăng theo lập phương của khe hở và giảm khi độ nhớt tăng.",
   "Ma sát bao gồm lượng dầu bị cắt trong các khe hở cộng với 3,5 % mô-men xoắn áp suất. Các bơm thực tế còn mất nhiều hơn ở vòng bi và phớt.",
   "Rãnh màu vàng chỉ được đánh dấu để bạn dễ theo dõi. Giới hạn tốc độ 9 m/s là một quy tắc kinh nghiệm."
  ]
 },
 "motor": {
  "short": "Động cơ",
  "best": "Đỉnh {v} tại {n} vòng/phút",
  "lines": [
   "Pha A",
   "Pha B",
   "Pha C"
  ],
  "turn": "Góc rô-to",
  "name": "Động cơ điện",
  "title": "Cách thức hoạt động của động cơ điện không chổi than: mô hình 3D tương tác",
  "description": "Quan sát dòng điện chạy qua các cuộn dây và kéo các nam châm đi theo. Thay đổi điện áp, dòng điện, số vòng dây và số cực để xem mô-men xoắn, tốc độ và nhiệt độ.",
  "lead": "Ba nhóm cuộn dây luân phiên đóng ngắt, và các nam châm sẽ đi theo. Các động cơ như thế này dùng để chạy xe điện, xe scooter, flycam và dụng cụ điện.",
  "strokes": [
   [
    "Pha A dẫn đầu",
    "Các cuộn dây A mang dòng điện mạnh nhất và kéo mạnh nhất."
   ],
   [
    "Pha B dẫn đầu",
    "Dòng điện đã chuyển sang các cuộn dây B, và từ trường đã quay theo nó."
   ],
   [
    "Pha C dẫn đầu",
    "Các cuộn dây C tiếp quản. Sau đó lại đến lượt của pha A."
   ]
  ],
  "groups": [
   [
    "Đứng yên",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Quay",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Giữa chúng",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Nam châm",
  "field": "Từ trường trong khe hở",
  "heat": "Nhiệt",
  "temp": "Nhiệt độ",
  "slots": "Răng stato",
  "kt": "Mô-men xoắn trên mỗi ampe",
  "length": "Chiều dài lõi",
  "k": {
   "rpm": "Tốc độ",
   "amp": "Dòng điện",
   "volt": "Điện áp nguồn",
   "turns": "Số vòng trên mỗi cuộn dây",
   "poles": "Nam châm"
  },
  "r": {
   "torque": "Mô-men xoắn, N·m",
   "out": "Công suất, kW",
   "eff": "Hiệu suất, %",
   "i": "Dòng điện thực tế, A",
   "emf": "Sức điện động phản hồi, V",
   "room": "Điện áp khả dụng, V",
   "free": "Tốc độ tối đa, vòng/phút",
   "copper": "Nhiệt trong đồng, W",
   "iron": "Nhiệt trong sắt, W",
   "temp": "Nhiệt độ cuộn dây, °C",
   "freq": "Tần số dòng điện, Hz"
  },
  "shareH": "Nơi tiêu tán công suất",
  "energy": {
   "work": "Đến trục",
   "copper": "Đồng",
   "iron": "Sắt và vòng bi"
  },
  "u": {
   "rpm": "vòng/phút",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Quá nhiệt: nếu chạy như thế này lâu, cuộn dây sẽ vượt quá 155 °C. Lớp cách điện sẽ bị cháy.",
   "fast": "Không có mô-men xoắn: ở tốc độ này, nam châm tạo ra điện áp bằng với điện áp nguồn, nên không có dòng điện chạy qua.",
   "weak": "Điện áp không đủ để duy trì dòng điện tối đa ở tốc độ này."
  },
  "strokesH": "Dòng điện chạy vòng quanh",
  "parts": {
   "stator": [
    "Lõi stato",
    "Các lá thép mỏng với mười hai răng. Chúng dẫn từ trường đến rô-to.",
    "Nếu các lá thép chạm nhau: dòng điện xoáy sẽ làm nóng thép."
   ],
   "coils": [
    "Cuộn dây",
    "Dòng điện biến mỗi răng thành một nam châm. Màu cam và xanh lam cho thấy hai hướng dòng điện.",
    "Nếu lớp cách điện bị cháy: các vòng dây sẽ bị ngắn mạch và động cơ dừng lại."
   ],
   "magnets": [
    "Nam châm",
    "Các cực Bắc và Nam xen kẽ nhau. Các cuộn dây thực hiện hút và đẩy.",
    "Nếu chúng quá nhiệt: chúng sẽ mất từ tính vĩnh viễn."
   ],
   "rotor": [
    "Lõi rô-to",
    "Giữ các nam châm và khép kín đường đi của từ trường. Các lỗ giúp lõi nhẹ hơn.",
    "Nếu một nam châm bị lỏng: nó sẽ cọ xát vào stato."
   ],
   "shaft": [
    "Trục",
    "Truyền mô-men xoắn ra ngoài. Chốt then giúp puly không bị trượt.",
    "Nếu trục bị cong: khe hở hẹp sẽ bị đóng lại ở một phía."
   ],
   "bearings": [
    "Vòng bi",
    "Giữ rô-to ở chính giữa, cách răng một milimét.",
    "Nếu bị mòn: mô-tơ sẽ kêu ù và sau đó rô-to chạm vào stato."
   ],
   "housing": [
    "Thân máy",
    "Các cánh tản nhiệt giúp truyền nhiệt ra không khí.",
    "Nếu bị bám bẩn: mô-tơ sẽ quá nhiệt khi tải bình thường."
   ],
   "cover": [
    "Nắp trước",
    "Giữ vòng bi trước và che các cuộn dây.",
    "Nếu bị lỏng: rô-to sẽ chạy lệch tâm."
   ]
  },
  "tries": [
   [
    "Tìm tốc độ tối đa",
    "Đặt ở 3.500 vòng/phút. Các nam châm quay tạo ra điện áp lớn hơn nguồn cấp, và mô-men xoắn sẽ mất đi."
   ],
   [
    "Quấn ít vòng hơn",
    "Sáu vòng thay vì mười hai vòng: mô-tơ đạt trên 5.000 vòng/phút, nhưng mô-men xoắn trên mỗi ampe giảm đi một nửa."
   ],
   [
    "Quá tải nó",
    "Dòng điện gấp ba lần cho mô-men xoắn gấp ba lần và nhiệt lượng trong đồng tăng gần chín lần."
   ],
   [
    "Giảm điện áp đi một nửa",
    "Ở mức 24 V mô-tơ vẫn kéo mạnh như vậy, nhưng tốc độ tối đa chỉ bằng một nửa."
   ]
  ],
  "modelText": [
   "Dòng điện, tần số và thứ tự cuộn dây phải chính xác để có bộ truyền động lý tưởng giúp dòng điện đồng bộ với rô-to.",
   "Mô-men xoắn đến từ từ trường trong khe hở (0,85 T), chiều dài dây dẫn và hệ số quấn: 0,866 với 8 nam châm, 0,933 với 10 và 14 nam châm.",
   "Tổn hao đồng do điện trở của dây khi nóng. Tổn hao sắt và nhiệt độ là ước tính: 0,9 °C trên mỗi watt sau khi chạy lâu.",
   "Sự biến thiên mô-men xoắn, sự suy giảm từ tính của nam châm do nhiệt và việc chạy quá tốc độ tối đa bằng cách làm yếu từ trường chưa được tính đến."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Cơ cấu",
  "practice": "Luyện tập",
  "workshop": "Xưởng bánh răng",
  "sheets": "Bài tập",
  "experiments": "Thí nghiệm",
  "saved": "Thí nghiệm của tôi",
  "glossary": "Thuật ngữ",
  "method": "Cách chúng tôi tính toán",
  "pricing": "Gói dịch vụ"
 },
 "cat": {
  "title": "Cơ cấu 3D: động cơ, bánh răng, phanh, bơm, mô-tơ",
  "description": "Mô hình 3D hoạt động của sáu cơ cấu và danh sách tất cả các bộ phận. Mở bất kỳ mô hình nào trong phòng thí nghiệm, tháo rời và thay đổi kích thước của chúng.",
  "lead": "Mỗi mô hình đều có thể chạy, tháo rời và thay đổi.",
  "find": "Tìm cơ cấu hoặc bộ phận",
  "parts": "Tất cả bộ phận",
  "none": "Không tìm thấy gì. Hãy thử từ khác.",
  "more": "Mô tả"
 },
 "exp": {
  "title": "Thí nghiệm với các cơ cấu",
  "description": "Thí nghiệm có sẵn: đặt bánh xe lên băng, làm quá nhiệt phanh, làm mòn bơm, làm hỏng động cơ. Mỗi thí nghiệm đều được thiết lập sẵn khi mở trong phòng thí nghiệm.",
  "lead": "Chỉ cần một cú nhấp chuột để thiết lập mọi thứ. Sau đó thay đổi tùy ý bạn."
 },
 "prac": {
  "title": "Luyện tập: bạn có biết các bộ phận không?",
  "description": "Mười câu hỏi nhanh về các bộ phận của động cơ, hộp số, bộ vi sai, phanh, bơm và mô-tơ. Đáp án được kiểm tra ngay lập tức.",
  "lead": "Mười câu hỏi. Gọi tên bộ phận qua hình ảnh hoặc qua chức năng của nó.",
  "start": "Bắt đầu",
  "which": "Đây là bộ phận nào?",
  "does": "Bộ phận này có chức năng gì?",
  "right": "Chính xác",
  "wrong": "Không, đây là: {x}",
  "next": "Tiếp theo",
  "of": "Câu hỏi {a} trên {b}",
  "score": "{a}/{b}",
  "again": "Thử lại",
  "best": "Kết quả tốt nhất: {a}/{b}",
  "review": "Cần xem lại",
  "all": "Tất cả cơ cấu"
 },
 "saved": {
  "title": "Thí nghiệm của tôi",
  "description": "Các thí nghiệm bạn đã lưu trong phòng thí nghiệm.",
  "lead": "Chúng chỉ được lưu trong trình duyệt này. Để mở ở thiết bị khác, hãy sao chép liên kết.",
  "empty": "Chưa có dữ liệu. Hãy thay đổi thứ gì đó trong phòng thí nghiệm và nhấn Lưu.",
  "open": "Mở",
  "copy": "Sao chép liên kết"
 },
 "gl": {
  "title": "Từ điển cơ cấu",
  "description": "Giải thích ngắn gọn các thuật ngữ trong mô hình: mô-men xoắn, tỷ số truyền, mô-đun, tỷ số nén, hiện tượng mất phanh, dung tích xy-lanh và các thuật ngữ khác.",
  "lead": "Mỗi thuật ngữ được giải thích trong một hoặc hai câu.",
  "terms": [
   [
    "Khe hở cạnh răng",
    "Khoảng hở nhỏ giữa các răng ăn khớp. Nếu không có nó, các bánh răng sẽ bị kẹt khi nóng lên."
   ],
   [
    "Hiện tượng mất phanh",
    "Sự sụt giảm lực phanh khi má phanh quá nóng."
   ],
   [
    "Hiện tượng xâm thực",
    "Các bong bóng hình thành khi áp suất chất lỏng xuống quá thấp. Khi chúng vỡ ra, chúng sẽ làm rỗ bề mặt kim loại."
   ],
   [
    "Tỷ số nén",
    "Số lần thể tích phía trên pít-tông co lại từ điểm thấp nhất đến điểm cao nhất."
   ],
   [
    "Tỷ số tiếp xúc",
    "Trung bình có bao nhiêu cặp răng ăn khớp cùng lúc. Nó phải lớn hơn một, nếu không truyền động sẽ bị giật."
   ],
   [
    "Dung tích xy-lanh",
    "Thể tích mà bơm hoặc động cơ dịch chuyển trong một chu kỳ đầy đủ."
   ],
   [
    "Hiệu suất",
    "Phần năng lượng đầu vào chuyển hóa thành công có ích."
   ],
   [
    "Hệ số ma sát",
    "Độ lớn của ma sát so với lực ép hai bề mặt lại với nhau."
   ],
   [
    "Tỷ số truyền",
    "Số vòng quay của trục vào để đạt được một vòng quay của trục ra."
   ],
   [
    "Đường thân khai",
    "Đường cong tạo nên hình dạng răng bánh răng. Bánh răng có biên dạng này sẽ quay êm ngay cả khi các trục đặt hơi xa nhau."
   ],
   [
    "Mô-đun",
    "Kích thước răng: đường kính vòng chia chia cho số răng. Các bánh răng chỉ ăn khớp khi chúng có cùng mô-đun."
   ],
   [
    "Vòng chia",
    "Vòng tròn giả định nơi hai bánh răng lăn trên nhau mà không trượt."
   ],
   [
    "Công suất",
    "Công thực hiện được trong một giây. Trong chuyển động quay, nó bằng mô-men xoắn nhân với tốc độ."
   ],
   [
    "Góc ăn khớp",
    "Góc mà tại đó một răng đẩy một răng khác. Thường là 20 độ."
   ],
   [
    "Hành trình pít-tông",
    "Quãng đường của pít-tông từ đầu này đến đầu kia."
   ],
   [
    "Mô-men xoắn",
    "Lực quay: lực nhân với chiều dài của cánh tay đòn."
   ],
   [
    "Chân răng bị cắt chân",
    "Gốc răng bị mỏng ở các bánh răng có ít răng. Dụng cụ cắt sẽ làm mỏng phần này."
   ],
   [
    "Độ nhớt",
    "Độ đặc của chất lỏng. Dầu nóng sẽ loãng hơn dầu lạnh."
   ]
  ]
 },
 "meth": {
  "title": "Cách Mechanica tính toán",
  "description": "Những gì chính xác, những gì được đơn giản hóa và những gì không được tính đến trong mỗi mô hình cơ cấu.",
  "lead": "Mỗi con số đi kèm với một trong ba nhãn. Dưới đây là ý nghĩa của chúng."
 },
 "ws": {
  "title": "Bộ tạo bánh răng: tệp STL, DXF và SVG",
  "description": "Thiết kế một cặp bánh răng, bánh răng vành trong hoặc bộ bánh răng hành tinh, xem chúng ăn khớp và tải tệp để in 3D, cắt laser hoặc dùng cho CAD.",
  "h1": "Xưởng bánh răng",
  "lead": "Thiết lập kích thước, xem bánh răng ăn khớp và tải tệp cho máy in 3D, máy cắt laser hoặc CAD.",
  "kinds": [
   "Hai bánh răng",
   "Bánh răng trong vành răng",
   "Bộ bánh răng hành tinh"
  ],
  "k": {
   "m": "Mô-đun, mm",
   "z1": "Số răng, bánh răng thứ nhất",
   "z2": "Số răng, bánh răng thứ hai",
   "zs": "Số răng, bánh răng mặt trời",
   "zp": "Số răng, bánh răng hành tinh",
   "zr": "Số răng, bánh răng vành trong",
   "n": "Số lượng bánh răng hành tinh",
   "angle": "Góc áp lực",
   "width": "Độ dày, mm",
   "shape": "Lỗ trục",
   "hole": "Kích thước lỗ, mm",
   "play": "Khe hở răng để in, mm"
  },
  "shapes": [
   "Tròn",
   "Hình chữ D",
   "Lục giác"
  ],
  "r": {
   "ratio": "Tỷ số truyền",
   "a": "Khoảng cách giữa các trục, mm",
   "d1": "Đường kính ngoài, bánh răng thứ nhất, mm",
   "d2": "Đường kính ngoài, bánh răng thứ hai, mm",
   "rim": "Đường kính ngoài của vành răng, mm",
   "contact": "Số răng ăn khớp",
   "zr": "Số răng trên vành răng"
  },
  "bad": {
   "hole": "Lỗ quá lớn: chạm đến các răng.",
   "clash": "Vành răng cần nhiều hơn bánh răng bên trong ít nhất mười răng.",
   "fit": "Bộ này không thể lắp ráp: tổng số răng của bánh răng mặt trời và vành răng phải chia hết cho số lượng bánh răng hành tinh.",
   "touch": "Các bánh răng hành tinh chạm nhau. Hãy giảm số lượng hoặc dùng bánh răng mặt trời lớn hơn.",
   "thin": "Ít răng: chân răng bị mỏng đi giống như khi dùng dao phay thật. Bánh răng vẫn hoạt động nhưng yếu hơn.",
   "point": "Răng sẽ bị nhọn, nên chúng được làm ngắn hơn một chút."
  },
  "files": "Tệp",
  "svgT": "Đường nét cho bản vẽ và laser",
  "dxfT": "Đường nét cho CAD và laser",
  "stlT": "Khối đặc để in 3D",
  "run": "Quay",
  "stop": "Dừng",
  "link": "Sao chép liên kết",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Đang in",
    "Để khe hở răng từ 0,1–0,2 mm. Nếu bánh răng bị kẹt, hãy tăng thêm một chút."
   ],
   [
    "Hình dạng chính xác",
    "Răng là đường thân khai chuẩn với chân răng được để lại bởi dao phay thẳng. Đơn vị tính là milimét."
   ],
   [
    "Độ bền",
    "Công cụ này không kiểm tra xem bánh răng có chịu được tải trọng của bạn hay không."
   ]
  ]
 },
 "sh": {
  "title": "Bài tập vật lý về máy móc, có đáp án",
  "description": "Tạo các phiếu bài tập có thể in về động cơ, bánh răng, phanh, bơm và mô tơ. Mỗi học sinh sẽ có các con số khác nhau và đáp án đã có sẵn.",
  "h1": "Phiếu bài tập",
  "lead": "Các bài tập giống nhau, nhưng số liệu khác nhau cho mỗi sinh viên. Đáp án nằm ở một trang riêng.",
  "topics": "Chủ đề",
  "count": "Bài tập",
  "variants": "Biến thể",
  "make": "Số khác",
  "print": "In hoặc lưu dưới dạng PDF",
  "answers": "Đáp án",
  "variant": "Biến thể {n}",
  "name": "Họ tên",
  "cls": "Lớp",
  "key": "Có đáp án",
  "link": "Sao chép liên kết",
  "pick": "Vui lòng chọn ít nhất một chủ đề.",
  "q": {
   "swept": [
    "Xi-lanh có đường kính {b} mm và hành trình {s} mm. Thể tích quét của pít-tông là bao nhiêu?",
    "cm³"
   ],
   "ratio": [
    "Pít-tông quét được {v} cm³, và còn lại {c} cm³ ở phía trên tại điểm chết trên. Hãy tìm tỷ số nén.",
    ""
   ],
   "piston": [
    "Hành trình là {s} mm và trục quay với tốc độ {n} vòng/phút. Hãy tìm vận tốc trung bình của pít-tông.",
    "m/s"
   ],
   "sun": [
    "Một bộ bánh răng hành tinh có {s} răng ở bánh răng mặt trời và {r} răng ở bánh răng vành trong. Bánh răng vành trong được giữ cố định và bánh răng mặt trời được dẫn động. Cần dẫn quay chậm hơn bao nhiêu lần?",
    ""
   ],
   "planet": [
    "Bánh răng mặt trời có {s} răng và bánh răng vành trong có {r} răng. Mỗi bánh răng hành tinh có bao nhiêu răng?",
    ""
   ],
   "outer": [
    "Một ô tô đang rẽ với bán kính {r} m. Khoảng cách giữa hai bánh xe là 1,5 m và chúng quay trung bình {n} vòng/phút. Bánh xe phía ngoài quay nhanh bao nhiêu?",
    "vòng/phút"
   ],
   "clamp": [
    "Áp suất phanh là {p} bar và pít-tông có đường kính {d} mm. Với lực bao nhiêu thì nó ép vào má phanh?",
    "kN"
   ],
   "heat": [
    "Một ô tô nặng {m} kg dừng lại từ tốc độ {v} km/h. Phanh đã hấp thụ bao nhiêu nhiệt lượng?",
    "kJ"
   ],
   "stop": [
    "Một ô tô đang chạy với tốc độ {v} km/h và giảm tốc với gia tốc {a} m/s². Hãy tìm quãng đường phanh.",
    "m"
   ],
   "flow": [
    "Một bơm dịch chuyển {v} cm³ mỗi vòng tại tốc độ {n} vòng/phút. Hiệu suất thể tích là {e} %. Hãy tìm lưu lượng.",
    "l/phút"
   ],
   "hydro": [
    "Một bơm cung cấp lưu lượng {q} l/phút ở áp suất {p} bar. Hãy tìm công suất dòng chảy.",
    "kW"
   ],
   "hertz": [
    "Một động cơ có {m} nam châm và quay với tốc độ {n} vòng/phút. Hãy tìm tần số dòng điện.",
    "Hz"
   ],
   "shaft": [
    "Động cơ tạo ra mô-men xoắn {t} N·m tại tốc độ {n} vòng/phút. Hãy tìm công suất của nó.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Mua hàng và hoàn tiền",
  "seller": "Người bán",
  "title": "Gói dịch vụ",
  "description": "Phòng thí nghiệm là miễn phí. Gói trả phí sẽ bổ sung các tệp bánh răng để in 3D và CAD, các phiếu bài tập cho cả lớp, cùng hình ảnh và video chất lượng cao của các mô hình.",
  "lead": "Phòng thí nghiệm, thực hành và thuật ngữ là miễn phí cho tất cả mọi người và sẽ luôn như vậy.",
  "free": "Miễn phí",
  "pro": "Xưởng thực hành",
  "now": "Chức năng thanh toán chưa được mở. Cho đến lúc đó, tất cả các công cụ dưới đây đều có thể sử dụng miễn phí.",
  "rows": [
   [
    "Tất cả cơ cấu và thí nghiệm",
    1,
    1
   ],
   [
    "Thiết kế bánh răng và đường bao SVG",
    1,
    1
   ],
   [
    "Tệp STL và DXF",
    0,
    1
   ],
   [
    "Phiếu bài tập, một biến thể",
    1,
    1
   ],
   [
    "Phiếu bài tập, lên đến 30 biến thể kèm đáp án",
    0,
    1
   ],
   [
    "Hình ảnh lên đến 1600 px",
    1,
    1
   ],
   [
    "Hình ảnh 4K không nền và video",
    0,
    1
   ],
   [
    "Sử dụng hình ảnh và tệp trong công việc thương mại",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Một tháng",
   "year": "Một năm",
   "school": "Trường học, một năm"
  },
  "planT": {
   "month": "một người",
   "year": "một người",
   "school": "tất cả giáo viên của một trường"
  },
  "ways": {
   "card": "Thẻ, PayPal, Apple Pay",
   "kz": "Thẻ phát hành tại Kazakhstan",
   "crypto": "Tiền điện tử"
  },
  "pay": "Cách thanh toán",
  "have": "Tôi có mã",
  "keyL": "Mã truy cập",
  "use": "Sử dụng mã",
  "bad": "Mã không hợp lệ. Hãy kiểm tra xem bạn đã sao chép đầy đủ chưa.",
  "ok": "Xưởng mở cửa đến {d}.",
  "wait": "Đang chờ xác nhận thanh toán. Trang này sẽ tự động cập nhật.",
  "save": "Hãy lưu mã này. Nó giúp mở các công cụ trên các thiết bị khác của bạn.",
  "once": "Thanh toán một lần, không tự động gia hạn.",
  "back": "Nếu công cụ không phù hợp, hãy viết thư cho chúng tôi trong vòng 14 ngày và chúng tôi sẽ hoàn tiền.",
  "need": "Yêu cầu gói Workshop.",
  "yes": "có",
  "no": "không"
 },
 "media": {
  "pic": "Hình ảnh",
  "pic4": "Hình ảnh 4K",
  "vid": "Video",
  "rec": "Đang ghi…",
  "no3d": "Chạy 3D trước",
  "noVid": "Trình duyệt này không thể quay video"
 },
 "site": {
  "tagline": "Nhìn xuyên thấu máy",
  "skip": "Chuyển đến nội dung",
  "home": "Phòng thí nghiệm",
  "lang": "Ngôn ngữ",
  "foot": "Mô hình hoạt động của các cơ cấu thực tế. Thay đổi kích thước và xem máy phản ứng như thế nào.",
  "pages": {
   "about": "Giới thiệu",
   "privacy": "Quyền riêng tư",
   "terms": "Điều khoản",
   "contact": "Liên hệ"
  }
 },
 "home": {
  "title": "Mechanica: động cơ đang chạy mà bạn có thể nhìn xuyên thấu và thay đổi",
  "description": "Xem bên trong động cơ đang chạy dưới dạng 3D. Ẩn và tách biệt các bộ phận, thay đổi độ nén, hành trình hoặc thời điểm đóng mở xu-páp và quan sát áp suất, công suất và khe hở thay đổi.",
  "open": "Tất cả về động cơ này",
  "next": "Cơ cấu khác"
 },
 "ui": {
  "play": "Chạy",
  "pause": "Tạm dừng",
  "step": "Bước 1°",
  "speedL": "Tốc độ",
  "casing": "Vỏ",
  "solid": "Nguyên vẹn",
  "glass": "Trong suốt",
  "cutaway": "Mặt cắt",
  "open": "Tháo rời",
  "spread": "Khoảng cách giữa các bộ phận",
  "reset": "Đặt lại",
  "zin": "Phóng to",
  "zout": "Thu nhỏ",
  "full": "Toàn màn hình",
  "names": "Nhãn",
  "close": "Đóng",
  "find": "Tìm bộ phận",
  "none": "Không tìm thấy bộ phận",
  "only": "Chỉ bộ phận này",
  "all": "Tất cả bộ phận",
  "hide": "Ẩn",
  "show": "Hiện",
  "part": "Bộ phận",
  "list": "Danh sách bộ phận",
  "exp": "Nếu như…",
  "pick": "Chọn một bộ phận trong danh sách hoặc nhấp vào nó trên mô hình.",
  "save": "Lưu",
  "share": "Sao chép liên kết",
  "csv": "Tải CSV",
  "saved": "Đã lưu trong trình duyệt này",
  "noStore": "Trình duyệt không cho phép lưu",
  "copied": "Đã sao chép liên kết",
  "copy": "Sao chép liên kết",
  "del": "Xóa",
  "mine": "Thí nghiệm đã lưu",
  "base": "Phiên bản gốc",
  "was": "đã là",
  "tick": "Vạch màu xanh hiển thị phiên bản gốc.",
  "start3d": "Chạy 3D",
  "load3d": "Đang tải mô hình",
  "fail3d": "Mô hình không tải được. Kiểm tra kết nối và thử lại.",
  "retry": "Thử lại",
  "marks": [
   "chính xác",
   "đơn giản hóa",
   "mô phỏng"
  ],
  "marksH": "Nguồn gốc các con số",
  "marksT": [
   "hình học của cơ cấu",
   "mô hình giảng dạy theo công thức có sẵn",
   "màu sắc và độ sáng, không tính toán"
  ],
  "res": "Kết quả",
  "lab": "Mở trong phòng thí nghiệm",
  "partsH": "Cấu tạo",
  "how": "Thử nghiệm",
  "model": "Độ chính xác của mô hình này",
  "noGl": "Trình duyệt của bạn không thể hiển thị 3D tại đây. Các thông số và mô tả chi tiết vẫn hoạt động."
 },
 "eng": {
  "short": "Động cơ",
  "lines": [
   "Áp suất",
   "Xu-páp nạp",
   "Xu-páp xả"
  ],
  "turn": "Góc quay trục khuỷu",
  "name": "Động cơ xăng bốn kỳ",
  "title": "Cách hoạt động của động cơ bốn kỳ: mô hình 3D tương tác",
  "description": "Khởi động, cắt lớp và tháo rời động cơ xăng bốn kỳ ở dạng 3D. Thay đổi hành trình, tỷ số nén, bướm ga và thời điểm cam để xem công suất, áp suất và khe hở xu-páp.",
  "lead": "Một xi-lanh, hai xu-páp, 720 độ quay trục khuỷu. Mọi thứ trên màn hình chuyển động theo cùng một phép tính.",
  "strokes": [
   [
    "Nạp",
    "Pít-tông đi xuống và xu-páp nạp mở ra cho hỗn hợp nhiên liệu và không khí đi vào."
   ],
   [
    "Nén",
    "Cả hai xu-páp đều đóng. Pít-tông nén hỗn hợp và làm nó nóng lên."
   ],
   [
    "Sinh công",
    "Bugi đánh lửa hỗn hợp. Áp suất đẩy pít-tông xuống: đây là kỳ duy nhất sinh công."
   ],
   [
    "Xả",
    "Xu-páp xả mở và pít-tông đi lên đẩy khí thải ra ngoài."
   ]
  ],
  "groups": [
   [
    "Cụm pít-tông",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Cơ cấu phân phối khí",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Thân máy và đánh lửa",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Đường kính",
  "strokeN": "Hành trình",
  "pNow": "Áp suất",
  "mps": "Tốc độ trung bình",
  "k": {
   "stroke": "Hành trình pít-tông",
   "cr": "Tỷ số nén",
   "throttle": "Tải (bướm ga)",
   "rpm": "Tốc độ động cơ",
   "timing": "Lỗi thời điểm cam"
  },
  "r": {
   "power": "Công suất, kW",
   "torque": "Mô-men xoắn, N·m",
   "eff": "Hiệu suất, %",
   "ve": "Độ nạp khí, %",
   "peak": "Áp suất đỉnh, bar",
   "piston": "Đáy pít-tông, °C",
   "exhaust": "Khí xả, °C",
   "retard": "Độ trễ đánh lửa, °",
   "clear": "Khoảng cách xu-páp đến pít-tông, mm",
   "cc": "Thể tích xi-lanh, cm³"
  },
  "shareH": "Nơi tiêu hao năng lượng nhiên liệu",
  "energy": {
   "work": "Công",
   "friction": "Ma sát",
   "heat": "Làm mát",
   "exhaust": "Khí xả"
  },
  "best": "lên đến {v} tại {n}",
  "tPis": "Nhiệt độ đáy pít-tông",
  "u": {
   "mm": "mm",
   "rpm": "vòng/phút",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Xu-páp va chạm với pít-tông. Với thời điểm này, động cơ thật sẽ bị phá hủy.",
   "stall": "Động cơ chết máy: công của khí không đủ bù cho ma sát và tổn thất nạp.",
   "knock": "Kích nổ: thời điểm đánh lửa đã bị trễ đến giới hạn, nhưng xăng A95 vẫn tự bùng cháy.",
   "speed": "Tốc độ trung bình của pít-tông trên 20 m/s, ngưỡng của động cơ đua."
  },
  "strokesH": "Bốn kỳ",
  "parts": {
   "piston": [
    "Pít-tông",
    "Tiếp nhận áp suất khí và truyền lực tới thanh truyền. Các vòng gân giúp làm kín với thành xi lanh.",
    "Nếu hỏng: xéc-măng bị mòn làm lọt khí và dầu, công suất giảm và khí thải bốc khói."
   ],
   "rod": [
    "Thanh truyền",
    "Kết nối pít-tông với trục khuỷu và biến chuyển động thẳng thành chuyển động quay.",
    "Nếu hỏng: thanh truyền bị gãy thường sẽ đâm thủng cácte."
   ],
   "crankshaft": [
    "Trục khuỷu",
    "Chuyển lực đẩy của pít-tông thành mô-men xoắn. Các đối trọng giúp cân bằng khối lượng chuyển động.",
    "Nếu hỏng: bạc lót bị mòn sẽ gây tiếng gõ, sau đó làm kẹt trục."
   ],
   "flywheel": [
    "Bánh đà",
    "Tích trữ năng lượng từ kỳ nổ và duy trì động cơ qua ba kỳ còn lại.",
    "Nếu không có nó: động cơ một xi-lanh sẽ chết máy ở tốc độ thấp."
   ],
   "camshafts": [
    "Trục cam",
    "Các vấu cam mở xu-páp. Trục cam quay với tốc độ bằng một nửa trục khuỷu, nên mỗi xu-páp chỉ mở một lần sau mỗi hai vòng quay.",
    "Nếu hỏng: vấu cam bị mòn làm xu-páp mở ít hơn và xi-lanh nạp khí kém."
   ],
   "valves": [
    "Xu-páp và lò xo",
    "Cho hỗn hợp đi vào và khí thải đi ra. Lò xo đóng xu-páp và ép chúng vào vấu cam.",
    "Nếu hỏng: xu-páp bị hở làm mất áp suất nén; xu-páp bị cháy cần phải thay thế."
   ],
   "timing": [
    "Dây đai cam",
    "Giữ các trục cam đồng bộ với trục khuỷu theo tỷ lệ hai một.",
    "Nếu hỏng: xu-páp dừng lại trong khi pít-tông vẫn chuyển động, và ở nhiều loại động cơ chúng sẽ va chạm nhau."
   ],
   "plug": [
    "Bugi",
    "Đánh lửa hỗn hợp ngay trước khi pít-tông lên đến điểm chết trên.",
    "Nếu hỏng: xi-lanh bị bỏ máy và nhiên liệu chưa cháy sẽ đi vào đường xả."
   ],
   "head": [
    "Nắp máy",
    "Đóng kín phía trên xi-lanh và giữ các cửa nạp xả, xu-páp và bugi.",
    "Nếu hỏng: nắp máy bị vênh làm rò rỉ khí hoặc nước làm mát qua gioăng."
   ],
   "block": [
    "Thân máy",
    "Dẫn hướng pít-tông. Nước làm mát chảy qua áo nước màu xanh quanh xi-lanh.",
    "Nếu hỏng: nếu không có nước làm mát, pít-tông sẽ giãn nở và làm xước thành xi-lanh."
   ],
   "crankcase": [
    "Cácte",
    "Chứa các ổ đỡ trục khuỷu và dầu bôi trơn.",
    "Nếu hỏng: thiếu dầu sẽ làm hỏng các bạc lót trước tiên."
   ]
  },
  "tries": [
   [
    "Làm xu-páp va chạm với pít-tông",
    "Tăng tỷ số nén lên 13 và điều chỉnh sai số thời điểm cam thành −60°. Khe hở giảm xuống bằng không, giống như khi bị nhảy dây đai cam. Động cơ lúc này hầu như không kéo nổi."
   ],
   [
    "Đổi hành trình lấy tốc độ",
    "Hành trình dài hơn cho mô-men xoắn lớn hơn ở tốc độ thấp. Ở 7000 vòng/phút, xi-lanh không kịp nạp khí, ma sát tăng và công suất giảm."
   ],
   [
    "Đóng bướm ga",
    "Quan sát hiệu suất giảm. Động cơ hiện đang phải tiêu tốn công năng chỉ để hút không khí qua bướm ga đang đóng, đó là lý do tại sao động cơ xăng rất tốn nhiên liệu khi tải nhẹ."
   ],
   [
    "Gây kích nổ",
    "Tỷ số nén 13, toàn tải, tốc độ thấp. Thời điểm đánh lửa được lùi lại ngày càng muộn để cứu động cơ, nhưng với xăng A95 thì không còn đủ nữa."
   ]
  ],
  "modelText": [
   "Chuyển động chính xác: pít-tông, thanh truyền, xu-páp và trục cam tuân theo hình học thực tế của cơ cấu thanh truyền - trục khuỷu và con đội cam phẳng.",
   "Áp suất và nhiệt độ được tính toán từng bước theo góc quay trục khuỷu. Không khí đi qua bướm ga và các xu-páp đang mở, hỗn hợp cần thời gian để cháy, một phần nhiệt truyền vào thành xi lanh và ma sát tiêu tốn một phần công năng. Các công thức đã được biết đến: truyền nhiệt theo Woschni (1967), ma sát theo Chen và Flynn (1965), kích nổ theo Douaud và Eyzat (1978) cho xăng A95.",
   "Chúng tôi đã kiểm tra đối chiếu với Opel C20NE: cùng kích thước 86 × 86 mm, tỷ số nén 9,2, thông số định mức là 170 N·m và 85 kW, tương đương 42,5 N·m và 21 kW mỗi xi lanh. Mô hình với kích thước này cho ra tối đa 39 N·m và 14 kW. Mô-men xoắn khá gần. Ở tốc độ cao, mô hình yếu hơn vì các xu-páp nhỏ hơn và không tính đến sóng khí trong đường ống nạp.",
   "Việc làm giàu hỗn hợp, khởi động lạnh và độ mòn không được tính đến. Nhiệt độ và công suất chỉ là xấp xỉ. Không dùng các số liệu này để thiết kế hoặc sửa chữa động cơ."
  ]
 },
 "planetary": {
  "short": "Hộp giảm tốc",
  "lines": [
   "Đầu vào",
   "Đầu ra"
  ],
  "turn": "Góc trục vào",
  "name": "Bộ bánh răng hành tinh",
  "title": "Cách bộ bánh răng hành tinh hoạt động: mô hình 3D tương tác",
  "description": "Giữ cố định bánh răng vành trong, cần dẫn hoặc bánh răng mặt trời để xem bộ bánh răng giảm tốc, tăng tốc hoặc quay ngược. Thay đổi số răng và số bánh răng hành tinh để xem mô-men xoắn và tải trọng răng.",
  "lead": "Cùng một bộ bánh răng nhưng cho ba tỷ số truyền khác nhau. Quan trọng là bạn giữ cố định bộ phận nào: hộp số tự động, máy khoan pin và tuabin gió đều hoạt động theo cách này.",
  "strokes": [
   [
    "Giữ bánh răng vành trong",
    "Đầu vào ở bánh răng mặt trời, đầu ra ở cần dẫn. Tỷ số giảm lớn nhất, quay cùng chiều."
   ],
   [
    "Giữ cần dẫn",
    "Đầu vào ở bánh răng mặt trời, đầu ra ở bánh răng vành trong. Các bánh răng hành tinh quay tại chỗ và bánh răng vành trong quay ngược: đây là số lùi."
   ],
   [
    "Giữ bánh răng mặt trời",
    "Đầu vào ở bánh răng vành trong, đầu ra ở cần dẫn. Tỷ số giảm nhỏ, quay cùng chiều."
   ]
  ],
  "groups": [
   [
    "Bánh răng",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Cần dẫn",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Vỏ",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Răng",
  "dia": "Đường kính vòng chia",
  "spin": "Quay quanh trục",
  "force": "Lực lên răng",
  "k": {
   "zs": "Răng bánh răng mặt trời",
   "n": "Bánh răng hành tinh",
   "torque": "Mô-men xoắn đầu vào",
   "rpm": "Tốc độ đầu vào"
  },
  "r": {
   "out": "Mô-men xoắn đầu ra, N·m",
   "stress": "Áp suất răng, MPa",
   "ratio": "Tỷ số truyền",
   "rpmOut": "Tốc độ đầu ra, vòng/phút",
   "eff": "Hiệu suất ăn khớp, %",
   "loss": "Nhiệt ma sát, W",
   "safety": "Hệ số an toàn của răng",
   "hold": "Lực giữ chốt chặn, N·m",
   "top": "Lực lên bánh răng hành tinh chịu tải nhất, N",
   "planet": "Tốc độ bánh răng hành tinh, vòng/phút",
   "zp": "Số răng bánh răng hành tinh",
   "gap": "Khe hở giữa các bánh răng hành tinh, mm"
  },
  "shareH": "Nơi truyền công suất",
  "energy": {
   "useful": "Ra đầu ra",
   "sun": "Ma sát tại bánh răng mặt trời",
   "ring": "Ma sát tại bánh răng vành trong"
  },
  "u": {
   "mm": "mm",
   "rpm": "vòng/phút",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Không thể lắp ráp: tổng số răng bánh răng mặt trời và bánh răng vành trong phải chia hết cho số bánh răng hành tinh. Các bánh răng hành tinh màu đỏ không khớp với răng bánh răng vành trong.",
   "touch": "Không thể lắp ráp: các bánh răng hành tinh chạm nhau. Hãy dùng ít bánh răng hành tinh hơn hoặc dùng bánh răng mặt trời lớn hơn.",
   "over": "Quá tải: áp suất vượt quá giới hạn của thép tôi. Răng sẽ bắt đầu bị rỗ bề mặt.",
   "near": "Gần giới hạn: dự phòng còn ít hơn 20%."
  },
  "locked": "Các bánh răng bị kẹt và không quay được",
  "strokesH": "Ba bộ truyền trong một",
  "ringT": "Răng bánh răng vành trong",
  "module": "Modun răng",
  "range": "Giảm tốc",
  "parts": {
   "sun": [
    "Bánh răng mặt trời",
    "Nằm ở trung tâm và tiếp xúc với tất cả các bánh răng hành tinh cùng lúc, nhờ đó lực được chia đều cho chúng.",
    "Nếu bị hỏng: răng của nó làm việc nhiều hơn các bánh khác và thường bị rỗ bề mặt đầu tiên."
   ],
   "planets": [
    "Bánh răng hành tinh",
    "Lăn giữa bánh răng mặt trời và bánh răng vành trong. Mỗi bánh tự quay quanh trục của nó và di chuyển quanh bánh răng mặt trời cùng với cần dẫn.",
    "Nếu một bánh bị hỏng: một mảnh răng gãy rơi vào khớp ăn khớp tiếp theo và làm kẹt hộp số."
   ],
   "ring": [
    "Bánh răng vành trong",
    "Răng của nó nằm ở phía trong. Các bánh răng hành tinh đẩy vào nó khi chúng dẫn động cần dẫn.",
    "Nếu chốt chặn bị trượt: bánh răng vành trong quay tự do và mô-men xoắn đầu ra bị mất."
   ],
   "carrier": [
    "Cần dẫn",
    "Giữ các trục bánh răng hành tinh cách đều nhau và truyền chuyển động của chúng về một trục.",
    "Nếu bị hỏng: một trục bị cong sẽ làm bánh răng hành tinh bị nghiêng, và toàn bộ tải trọng sẽ dồn lên cạnh răng."
   ],
   "bearings": [
    "Vòng bi kim",
    "Mỗi bánh răng hành tinh quay trên các con lăn mỏng quanh trục của nó. Hai khớp ăn khớp cùng lúc tác động lên vòng bi.",
    "Nếu bị hỏng: nếu thiếu dầu, các con lăn sẽ quá nhiệt, bánh răng hành tinh sẽ kêu rít và bị kẹt."
   ],
   "housing": [
    "Thân hộp",
    "Giữ các trục trên một trục, chứa dầu và chịu lực từ chốt chặn.",
    "Nếu bị hỏng: nếu bu lông bị lỏng, toàn bộ thân hộp sẽ bị xoay theo mô-men xoắn."
   ],
   "cover": [
    "Nắp trước",
    "Đậy kín các bánh răng và giữ vòng bi trục vào.",
    "Nếu bị hỏng: dầu bị rò rỉ qua phớt bị mòn."
   ],
   "lock": [
    "Chốt chặn",
    "Giữ một trong ba bộ phận. Trong hộp số tự động, phanh và ly hợp thực hiện việc này.",
    "Nếu không có nó: mọi thứ quay tự do và đầu ra không kéo được."
   ]
  },
  "tries": [
   [
    "Lắp ráp điều không thể",
    "Sử dụng bánh răng mặt trời 26 răng và ba bánh răng hành tinh. 26 + 84 = 110 không chia hết cho ba, và các bánh răng hành tinh không khớp với bánh răng vành trong."
   ],
   [
    "Số lùi",
    "Giữ cần dẫn. Các bánh răng vẫn vậy, nhưng đầu ra quay ngược lại và chậm hơn đầu vào 3,5 lần."
   ],
   [
    "Gấp đôi số bánh răng hành tinh",
    "Sáu bánh răng hành tinh thay vì ba không làm tăng gấp đôi độ bền: do sai số chế tạo, bánh răng chịu tải nặng nhất sẽ cao hơn 44% so với trung bình. Hãy so sánh với trường hợp ba bánh răng trên cùng một bánh răng mặt trời."
   ],
   [
    "Quá tải răng",
    "Tăng mô-men xoắn đầu vào lên 170 N·m. Hệ số an toàn giảm xuống dưới một. Tăng kích thước bánh răng mặt trời sẽ đưa hệ số này trở lại, nhưng tỷ số giảm sẽ nhỏ đi."
   ]
  ],
  "modelText": [
   "Chuyển động và hình học chính xác: biên dạng răng là đường thân khai chuẩn, mô-đun 1,5 mm, góc ăn khớp 20°. Các vận tốc đều được tính từ số răng. Việc kiểm tra lắp ráp cũng rất chính xác.",
   "Ma sát răng được tính theo hệ số tổn hao Ohlendorf (1958) và công thức ma sát Schlenk (1994). Áp suất răng tính theo Hertz, giới hạn 1240 MPa là giá trị AGMA cho thép tôi thấm cacbon. Sự phân bổ tải không đều giữa các bánh răng hành tinh là 1,10 cho ba bánh, 1,25 cho bốn bánh, 1,35 cho năm bánh và 1,44 cho sáu bánh, theo tiêu chuẩn IEC 61400-4.",
   "Để so sánh, Neugart niêm yết hiệu suất 97–98% cho các hộp số hành tinh một cấp. Mô hình này đạt khoảng 99% vì chỉ tính ma sát răng. Các phớt chặn, vòng bi và sự khuấy dầu sẽ chiếm phần còn lại.",
   "Chưa tính đến việc gãy răng tại chân răng, va đập, mài mòn và nóng dầu. Không sử dụng các con số này để thiết kế hộp số."
  ]
 },
 "pagesText": {
  "about": [
   "Về Mechanica",
   "Mechanica là tập hợp các cơ cấu hoạt động trực tiếp trên trình duyệt. Mỗi mô hình được xây dựng theo kích thước riêng, nên khi bạn thay đổi một thông số, hình dạng, chuyển động và các con số sẽ thay đổi theo.",
   "Mỗi mô hình đều ghi rõ thông số nào được tính toán chính xác và thông số nào được đơn giản hóa.",
   "Mechanica là một phần của Disserio."
  ],
  "privacy": [
   "Quyền riêng tư",
   "Các mô hình chạy trên trình duyệt của bạn. Các cài đặt bạn chọn và các thử nghiệm bạn lưu lại sẽ ở lại trên thiết bị của bạn và không được gửi cho chúng tôi.",
   "Không cần đăng ký tài khoản.",
   "Một số trang tham khảo có hiển thị quảng cáo từ Google. Google có thể sử dụng cookie để hiển thị, đo lường và tùy chỉnh quảng cáo. Bạn có thể chặn hoặc xóa cookie trong trình duyệt và tắt cá nhân hóa quảng cáo tại adssettings.google.com."
  ],
  "terms": [
   "Điều khoản",
   "Các mô hình này dùng để học tập. Không sử dụng chúng để thiết kế, sửa chữa hoặc chứng nhận máy móc.",
   "Bạn có thể dẫn link đến bất kỳ trang nào và trình chiếu mô hình trong lớp học."
  ],
  "contact": [
   "Liên hệ",
   "Tìm thấy lỗi trong cơ cấu hoặc muốn đề xuất cơ cấu tiếp theo? Hãy viết cho info@soavtor.org."
  ]
 },
 "nf": [
  "Thiếu bộ phận này",
  "Không tìm thấy trang này. Động cơ ở đây đang thiếu pít-tông, nên nó cũng không thể hoạt động được.",
  "Đến phòng thí nghiệm"
 ]
};
