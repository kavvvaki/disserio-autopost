"""The look of Word files that we make: A4, Calibri 11, tables with lines, code on grey. python3 reference.py <any docx made by Pandoc>"""
import re, sys, zipfile
z = zipfile.ZipFile(sys.argv[1]); st = z.read('word/styles.xml').decode()
F = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri" />'
st = re.sub(r'<w:rFonts w:asciiTheme[^>]*/>', F, st)
st = st.replace('<w:sz w:val="24" />\n        <w:szCs w:val="24" />', '<w:sz w:val="22" />\n        <w:szCs w:val="22" />', 1).replace('<w:spacing w:after="200" />', '<w:spacing w:after="120" w:line="264" w:lineRule="auto" />', 1)
st = re.sub(r'<w:color w:val="0F4761"[^>]*/>', '<w:color w:val="1F2933" />', st)
def size(st, sid, sz): return re.sub(r'(w:styleId="%s">.*?<w:sz w:val=")\d+(" />\s*<w:szCs w:val=")\d+' % sid, r'\g<1>%d\g<2>%d' % (sz, sz), st, count=1, flags=re.S)
for sid, sz in (('Title', 40), ('Heading1', 32), ('Heading2', 27), ('Heading3', 24)): st = size(st, sid, sz)
B = ''.join(f'<w:{s} w:val="single" w:sz="4" w:space="0" w:color="A6A6A6" />' for s in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'))
i = st.index('w:styleId="Table">'); j = st.index('</w:style>', i); t = st[i:j]
t = t.replace('<w:tblCellMar>', f'<w:tblBorders>{B}</w:tblBorders><w:tblCellMar>', 1).replace('<w:top w:w="0"', '<w:top w:w="40"').replace('<w:bottom w:w="0"', '<w:bottom w:w="40"')
t = re.sub(r'<w:tblStylePr.*?</w:tblStylePr>', '', t, flags=re.S)   # the first row is made bold in strip.lua: viewers give this rule to every row
st = st[:i] + t + st[j:]
st = st.replace('<w:link w:val="VerbatimChar" /><w:pPr>', '<w:link w:val="VerbatimChar" /><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F5F5F3" />', 1)
doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>.</w:t></w:r></w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838" /><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0" /></w:sectPr></w:body></w:document>'
with zipfile.ZipFile('reference.docx', 'w', zipfile.ZIP_DEFLATED) as o:
    for n in z.namelist(): o.writestr(zipfile.ZipInfo(n, (2026, 1, 1, 0, 0, 0)), st if n == 'word/styles.xml' else doc if n == 'word/document.xml' else z.read(n), zipfile.ZIP_DEFLATED)
