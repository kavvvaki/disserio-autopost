// Simplified Chinese. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "meta": {
  "og": "zh_CN"
 },
 "site": {
  "tagline": "每个颜色都包含代码、对比度、配色方案以及色盲人士的视觉效果。提供免费的调色板选择和检查工具。",
  "skip": "跳到正文",
  "lang": "语言",
  "theme": "切换主题",
  "search": "查找颜色或 HEX 代码",
  "none": "未找到颜色",
  "nav": {
   "colors": "颜色",
   "tools": "工具"
  },
  "footer": "Tintory 是由 Disserio 提供的免费颜色参考指南。颜色名称来源：color-name-list (MIT) 和 CSS 标准。",
  "legal": {
   "about": "关于",
   "privacy": "隐私政策",
   "terms": "服务条款",
   "contact": "联系我们"
  },
  "notFound": "未找到颜色",
  "notFoundText": "此页面不存在。请在搜索框中输入 HEX 代码，例如 #3A7BD5。",
  "copy": "复制",
  "copied": "已复制",
  "faq": "常见问题",
  "prev": "上一页",
  "next": "下一页",
  "page": "第 {n} 页",
  "home": "Tintory"
 },
 "fam": {
  "red": "红色系",
  "orange": "橙色系",
  "yellow": "黄色系",
  "green": "绿色系",
  "teal": "青色系",
  "blue": "蓝色系",
  "purple": "紫色系",
  "pink": "粉色系",
  "brown": "棕色系",
  "grey": "灰色系",
  "white": "白色系",
  "black": "黑色系"
 },
 "famDesc": "{f} 系列：{n} 种命名颜色，从最浅到最深，包含 HEX、RGB 和 HSL 代码。",
 "home": {
  "title": "Tintory — 色彩代码、色板与对比度检查",
  "description": "{n} 种命名颜色，包含 HEX、RGB、HSL、CMYK 和 OKLCH 代码、配色方案、色调与阴影，以及免费的色板、对比度和渐变工具。",
  "h1": "解码每一种颜色",
  "lead": "点击任意色块查看其代码、可承载的文本颜色、搭配颜色以及色盲模式下的视觉效果。",
  "field": "遍历光谱：Tintory 会找到最接近的命名颜色。点击即可打开。",
  "open": "打开",
  "map": "全部 {n} 种颜色，按色相和亮度排序",
  "families": "按色系浏览",
  "tools": "工具"
 },
 "color": {
  "title": "{name} {hex}：色彩代码、色板与对比度",
  "desc": "{name} 是 {hex} — RGB {rgb}, HSL {hsl}。包含色调、阴影、搭配颜色、文本对比度及色盲预览。",
  "codes": "色彩代码",
  "tone": "明度",
  "sat": "饱和度",
  "family": "色系",
  "tones": [
   "极深",
   "深",
   "中等",
   "浅",
   "极浅"
  ],
  "sats": [
   "偏灰",
   "柔和",
   "中等",
   "鲜艳"
  ],
  "text": "此颜色上的文本",
  "textWhite": "白色文本",
  "textBlack": "黑色文本",
  "ratio": "对比度 {r}:1",
  "aa": "AA 正文文本",
  "aaa": "AAA 正文文本",
  "large": "AA 大文本",
  "pass": "通过",
  "fail": "未通过",
  "tints": "浅色",
  "shades": "深色",
  "tintsNote": "与白色和黑色按十个步骤混合。点击色块以复制。",
  "harm": "搭配色",
  "harmNote": "在 OKLCH 中进行色相旋转，因此整组颜色的明度保持一致。",
  "h": {
   "complementary": "互补色",
   "analogous": "类比色",
   "triadic": "三角色",
   "split": "分裂互补色",
   "tetradic": "四角色"
  },
  "cvd": "色盲模拟效果",
  "cvdNote": "使用 Machado (2009) 模型进行完全程度的模拟。",
  "cv": {
   "protanopia": "红色盲（无红色视锥细胞）",
   "deuteranopia": "绿色盲（无绿色视锥细胞）",
   "tritanopia": "蓝色盲（无蓝色视锥细胞）",
   "achromatopsia": "全色盲（无颜色）"
  },
  "similar": "名称相似的颜色",
  "css": "在 CSS 中使用",
  "q1": "{name} 的十六进制代码是什么？",
  "a1": "{name} 的十六进制代码是 {hex}。RGB 为 {rgb}，HSL 为 {hsl}。",
  "q2": "哪些颜色与 {name} 搭配得好？",
  "a2": "它的互补色是 {comp}。如需更柔和的配色，请使用类比色 {ana}。",
  "q3": "我可以在 {name} 上放置文本吗？",
  "a3": "{best} 文本效果最好：对比度为 {ratio}:1，这 {verdict} 正文文本的 WCAG AA 级标准。",
  "nearest": "最近的命名颜色"
 },
 "tools": {
  "palette": [
   "调色板生成器",
   "根据一种颜色创建五色调色板，锁定喜欢的颜色并复制代码。"
  ],
  "contrast": [
   "对比度检查器",
   "根据 WCAG 2 AA 和 AAA 标准检查任何文本与背景的组合。"
  ],
  "converter": [
   "颜色转换器",
   "支持 HEX, RGB, HSL, HSV, CMYK, LAB 和 OKLCH 之间的转换。"
  ],
  "picker": [
   "图片取色器",
   "拖入照片并从中取色。图片不会离开您的设备。"
  ],
  "gradient": [
   "渐变生成器",
   "在 OKLCH 或 sRGB 中混合两种或三种颜色，并复制 CSS。"
  ],
  "base": "基色",
  "generate": "新调色板",
  "lock": "锁定",
  "unlock": "解锁",
  "mode": "配色方案",
  "text": "文本",
  "background": "背景",
  "sample": "快速的棕色狐狸跳过懒狗。",
  "input": "任意颜色代码",
  "drop": "将图片拖到此处或选择文件",
  "pickHint": "点击图片以取色。",
  "from": "从",
  "via": "经",
  "to": "到",
  "angle": "角度",
  "space": "混合空间",
  "swap": "切换",
  "modes": {
   "analogous": "类比色",
   "complementary": "互补色",
   "triadic": "三色调",
   "tetradic": "四色调",
   "monochrome": "单色"
  }
 },
 "pages": {
  "about": {
   "title": "关于 Tintory",
   "h1": "关于 Tintory",
   "description": "Tintory 是什么。",
   "body": "<p>Tintory 是一个免费的色彩参考工具箱。每个颜色页面都会显示其七种格式的代码、文本可读性、配色方案、色调与阴影，以及色盲人士眼中的效果。</p><p>颜色名称源自 CSS 标准和开源的 color-name-list 项目 (MIT)。所有计算均基于标准的 sRGB、WCAG 2 对比度和 OKLab 公式。</p>"
  },
  "privacy": {
   "title": "隐私政策 — Tintory",
   "h1": "隐私政策",
   "description": "Tintory 收集哪些数据。",
   "body": "<p>Tintory 无需账户。您的主题和保存的调色板存储在浏览器中。您在颜色选择器中打开的图像在您的设备上处理，绝不会上传。匿名流量统计以及（在显示时）广告可能会根据您的同意使用 cookie。</p>"
  },
  "terms": {
   "title": "使用条款 — Tintory",
   "h1": "使用条款",
   "description": "Tintory 的使用条款。",
   "body": "<p>Tintory 按原样提供。屏幕颜色取决于您的显示器；请使用实物色卡检查印刷颜色。来自 color-name-list 的颜色名称采用 MIT 许可。设计和代码归 Disserio 所有。</p>"
  },
  "contact": {
   "title": "联系我们 — Tintory",
   "h1": "联系我们",
   "description": "报告错误或建议新功能。",
   "body": "<p>发现错误代码或需要新工具？请写信告诉我们，我们会回复您。</p>"
  }
 }
};
