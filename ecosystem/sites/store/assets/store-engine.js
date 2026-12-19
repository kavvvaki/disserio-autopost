/* store.disserio.com — шаблоны собираются прямо в браузере: XLSX (с формулами и сохранёнными значениями), рамка чертежа (DXF и SVG).
   Чистые функции; JSZip передаётся снаружи. */
(function (root) {
  "use strict";
  const X = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const col = (i) => { let s = ""; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const ref = (r, c) => col(c) + (r + 1);
  // дата → серийный номер Excel (1900)
  const serial = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5); };
  const isoAdd = (iso, days) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };

  // ---------- XLSX ----------
  // стили: 0 обычный, 1 заголовок, 2 целое, 3 деньги, 4 дата, 5 процент, 6 ввод (подсвеченный), 7 итог
  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00"/><numFmt numFmtId="165" formatCode="dd.mm.yyyy"/></numFmts>
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEDE7F6"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF8E1"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8F5E9"/></patternFill></fill></fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFD0C8BC"/></left><right style="thin"><color rgb="FFD0C8BC"/></right><top style="thin"><color rgb="FFD0C8BC"/></top><bottom style="thin"><color rgb="FFD0C8BC"/></bottom></border></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="8"><xf borderId="1" applyBorder="1"/><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment wrapText="1" vertical="center"/></xf>
<xf numFmtId="3" borderId="1" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="164" borderId="1" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="165" borderId="1" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="9" borderId="1" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="164" fillId="3" borderId="1" applyNumberFormat="1" applyFill="1" applyBorder="1"/><xf numFmtId="164" fontId="1" fillId="4" borderId="1" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
<dxfs count="1"><dxf><font><color rgb="FFC62828"/><b/></font><fill><patternFill><bgColor rgb="FFFFEBEE"/></patternFill></fill></dxf></dxfs></styleSheet>`;
  function cellXml(c, r, ci) {
    if (c == null || c === "") return "";
    const o = typeof c === "object" ? c : { v: c }, at = ref(r, ci), st = o.s ? ` s="${o.s}"` : "";
    if (o.t === "d" && o.v) return `<c r="${at}"${st}>${o.f ? `<f>${X(o.f)}</f>` : ""}<v>${serial(o.v)}</v></c>`;
    if (typeof o.v === "number" || o.f) return `<c r="${at}"${st}>${o.f ? `<f>${X(o.f)}</f>` : ""}${o.v != null && o.v !== "" ? `<v>${typeof o.v === "number" ? +o.v.toFixed(10) : X(o.v)}</v>` : ""}</c>`;
    return `<c r="${at}"${st} t="inlineStr"><is><t xml:space="preserve">${X(o.v)}</t></is></c>`;
  }
  function sheetXml(sh) {
    const cols = (sh.cols || []).map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");
    const rows = sh.rows.map((row, r) => `<row r="${r + 1}"${r === 0 ? ' ht="30" customHeight="1"' : ""}>${row.map((c, ci) => cellXml(c, r, ci)).join("")}</row>`).join("");
    const dv = (sh.lists || []).map((l) => `<dataValidation type="list" allowBlank="1" sqref="${l.range}"><formula1>"${X(l.items.join(","))}"</formula1></dataValidation>`).join("");
    const cf = (sh.cf || []).map((c, i) => `<conditionalFormatting sqref="${c.range}"><cfRule type="expression" dxfId="0" priority="${i + 1}"><formula>${X(c.formula)}</formula></cfRule></conditionalFormatting>`).join("");
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${cols ? `<cols>${cols}</cols>` : ""}<sheetData>${rows}</sheetData>${sh.autofilter ? `<autoFilter ref="${sh.autofilter}"/>` : ""}${cf}${dv ? `<dataValidations count="${sh.lists.length}">${dv}</dataValidations>` : ""}</worksheet>`;
  }
  async function xlsx(JSZip, sheets) {
    const z = new JSZip();
    z.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`);
    z.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    z.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${X(s.name.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`);
    z.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    z.file("xl/styles.xml", STYLES);
    sheets.forEach((s, i) => z.file(`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s)));
    return z.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  }

  // ---------- шаблоны таблиц ----------
  // юнит-экономика: ввод — жёлтые ячейки, расчёт — формулами
  function unitEconomics(L, items) {
    const head = L.ue_head; // [Товар, Цена, Себестоимость, Комиссия %, Логистика, Реклама %, Налог %, Комиссия, Реклама, Налог, Прибыль, Маржа]
    const rows = [head.map((h) => ({ v: h, s: 1 }))];
    items.forEach((it, i) => {
      const r = i + 2, [name, price, cost, comm, logi, ads, tax] = it;
      const cm = price * comm, ad = price * ads, tx = price * tax, pr = price - cost - cm - logi - ad - tx;
      rows.push([{ v: name }, { v: price, s: 6 }, { v: cost, s: 6 }, { v: comm, s: 5 }, { v: logi, s: 6 }, { v: ads, s: 5 }, { v: tax, s: 5 },
        { v: cm, f: `B${r}*D${r}`, s: 3 }, { v: ad, f: `B${r}*F${r}`, s: 3 }, { v: tx, f: `B${r}*G${r}`, s: 3 }, { v: pr, f: `B${r}-C${r}-H${r}-E${r}-I${r}-J${r}`, s: 7 }, { v: price ? pr / price : 0, f: `IF(B${r}=0,0,K${r}/B${r})`, s: 5 }]);
    });
    return { name: L.ue_sheet, cols: [28, 11, 13, 12, 11, 11, 10, 12, 12, 11, 13, 9], rows, autofilter: `A1:L${items.length + 1}`, cf: [{ range: `K2:K${items.length + 1}`, formula: "K2<0" }] };
  }
  function contentPlan(L, startIso, weeks = 4) {
    const rows = [L.cp_head.map((h) => ({ v: h, s: 1 }))]; const d0 = new Date(startIso + "T00:00:00Z"); const shift = (8 - (d0.getUTCDay() || 7)) % 7; let iso = isoAdd(startIso, shift);
    const days = [0, 2, 4]; let n = 0;
    for (let w = 0; w < weeks; w++) for (const dd of days) { const di = isoAdd(iso, w * 7 + dd); const r = rows.length + 1; rows.push([{ v: di, t: "d", s: 4 }, { v: L.cp_days[dd], f: `TEXT(A${r},"ddd")` }, { v: L.cp_nets[n % L.cp_nets.length] }, { v: L.cp_formats[n % L.cp_formats.length] }, "", "", { v: L.cp_status[0] }]); n++; }
    return { name: L.cp_sheet, cols: [12, 8, 14, 14, 40, 16, 14], rows, autofilter: `A1:G${rows.length}`, lists: [{ range: `G2:G${rows.length}`, items: L.cp_status }, { range: `C2:C${rows.length}`, items: L.cp_nets }] };
  }
  function equipment(L, todayIso, items) {
    const rows = [L.eq_head.map((h) => ({ v: h, s: 1 }))]; const t = serial(todayIso);
    items.forEach((it, i) => { const r = i + 2, [inv, name, place, every, last] = it; const next = isoAdd(last, every); rows.push([{ v: inv }, { v: name }, { v: place }, { v: every, s: 2 }, { v: last, t: "d", s: 4 }, { v: next, t: "d", s: 4, f: `E${r}+D${r}` }, { v: serial(next) - t, f: `F${r}-TODAY()`, s: 2 }, ""]); });
    return { name: L.eq_sheet, cols: [12, 30, 20, 12, 14, 14, 12, 24], rows, autofilter: `A1:H${items.length + 1}`, cf: [{ range: `G2:G${items.length + 1}`, formula: "G2<0" }] };
  }

  // ---------- рамка чертежа: ГОСТ 2.301 (формат) и 2.104 (основная надпись, форма 1) ----------
  function frame(fmt = "A4") {
    const [W, H] = fmt === "A3" ? [420, 297] : [210, 297]; const L = [], T = [];
    const line = (x1, y1, x2, y2, thick = true) => L.push({ x1, y1, x2, y2, thick });
    const rect = (x, y, w, h, thick = true) => { line(x, y, x + w, y, thick); line(x + w, y, x + w, y + h, thick); line(x + w, y + h, x, y + h, thick); line(x, y + h, x, y, thick); };
    const text = (x, y, s, h = 2.5) => T.push({ x, y, s, h });
    rect(0, 0, W, H, false); rect(20, 5, W - 25, H - 10, true);       // лист и рамка: поле 20 мм слева, 5 мм с остальных сторон (координаты от нижнего левого угла)
    const x0 = W - 5 - 185, y0 = 5;                                    // основная надпись 185×55 в правом нижнем углу
    rect(x0, y0, 185, 55, true);
    // левая часть: 11 строк по 5 мм, столбцы 7/10/23/15/10
    const cx = [0, 7, 17, 40, 55, 65].map((v) => x0 + v);
    for (let i = 1; i < 11; i++) line(x0, y0 + i * 5, x0 + 65, y0 + i * 5, i === 5 || i === 6 || i === 8);
    for (const x of cx.slice(1, 5)) line(x, y0 + 30, x, y0 + 55, true);
    for (const x of [cx[2], cx[3], cx[4]]) line(x, y0, x, y0 + 30, true);
    line(x0 + 65, y0, x0 + 65, y0 + 55, true);
    // обозначение 120×15 сверху, наименование 70×40, справа блок 50 мм
    line(x0 + 65, y0 + 40, x0 + 185, y0 + 40, true); line(x0 + 135, y0, x0 + 135, y0 + 40, true);
    line(x0 + 135, y0 + 35, x0 + 185, y0 + 35, true); line(x0 + 135, y0 + 20, x0 + 185, y0 + 20, true); line(x0 + 135, y0 + 15, x0 + 185, y0 + 15, true);
    line(x0 + 150, y0 + 20, x0 + 150, y0 + 40, true); line(x0 + 167, y0 + 20, x0 + 167, y0 + 40, true);
    line(x0 + 140, y0 + 20, x0 + 140, y0 + 35, false); line(x0 + 145, y0 + 20, x0 + 145, y0 + 35, false);
    line(x0 + 155, y0 + 15, x0 + 155, y0 + 20, true);
    const lab = ["Изм.", "Лист", "№ докум.", "Подп.", "Дата"]; [1, 9, 21, 42, 57].forEach((x, i) => text(x0 + x, y0 + 31, lab[i]));
    ["Разраб.", "Пров.", "Т. контр.", "", "Н. контр.", "Утв."].forEach((s, i) => s && text(x0 + 1, y0 + 26 - i * 5, s));
    text(x0 + 137, y0 + 36, "Лит."); text(x0 + 153, y0 + 36, "Масса"); text(x0 + 169, y0 + 36, "Масштаб"); text(x0 + 137, y0 + 16, "Лист"); text(x0 + 157, y0 + 16, "Листов");
    return { W, H, lines: L, texts: T };
  }
  function frameDxf(fr) {
    const out = ["0", "SECTION", "2", "HEADER", "9", "$INSUNITS", "70", "4", "0", "ENDSEC", "0", "SECTION", "2", "ENTITIES"];
    for (const l of fr.lines) out.push("0", "LINE", "8", l.thick ? "FRAME_THICK" : "FRAME_THIN", "62", l.thick ? "7" : "8", "10", l.x1, "20", l.y1, "30", "0", "11", l.x2, "21", l.y2, "31", "0");
    for (const t of fr.texts) out.push("0", "TEXT", "8", "TEXT", "10", t.x, "20", t.y, "30", "0", "40", t.h, "1", t.s);
    out.push("0", "ENDSEC", "0", "EOF");
    return out.join("\r\n") + "\r\n";
  }
  function frameSvg(fr) {
    const y = (v) => fr.H - v;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${fr.W}mm" height="${fr.H}mm" viewBox="0 0 ${fr.W} ${fr.H}" font-family="Arial, sans-serif"><rect width="${fr.W}" height="${fr.H}" fill="#fff"/>` +
      fr.lines.map((l) => `<line x1="${l.x1}" y1="${y(l.y1)}" x2="${l.x2}" y2="${y(l.y2)}" stroke="#000" stroke-width="${l.thick ? 0.7 : 0.25}"/>`).join("") +
      fr.texts.map((t) => `<text x="${t.x}" y="${y(t.y)}" font-size="${t.h}" font-style="italic">${X(t.s)}</text>`).join("") + "</svg>";
  }

  const api = { col, ref, serial, isoAdd, xlsx, sheetXml, unitEconomics, contentPlan, equipment, frame, frameDxf, frameSvg };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.StoreEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
