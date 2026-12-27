-- Between two formats only the content is carried: anchors, empty spans and wrappers of books would become rubbish in the text.
local names = {}
local function base(s) return (s:gsub('%%20', ' '):match('([^/\\]+)$')) or s end
local function read(t) local ok, d = pcall(pandoc.read, t, 'html'); return ok and d.blocks or nil end
local function Meta(m)
  if m['dx-images'] then for _, v in ipairs(m['dx-images']) do names[pandoc.utils.stringify(v)] = true end end
  local t = m['dx-title']; m['dx-title'] = nil; m['dx-images'] = nil
  if t and not m.title and (FORMAT:match('^epub') or FORMAT == 'fb2') then m.title = t end
  if t and FORMAT:match('^html') then m.pagetitle = m.title and pandoc.utils.stringify(m.title) or t end
  return m
end
-- A picture that is not here would stop the whole file: its caption stays instead.
local inside = { docx = 1, odt = 1, epub3 = 1, epub = 1, pptx = 1, fb2 = 1, rtf = 1 }
local function Image(i) local b = base(i.src); if names[b] then i.src = b; return i end
  if inside[FORMAT] and not i.src:match('^data:') and not pandoc.mediabag.lookup(i.src) then return i.caption end; return i end
local function RawInline(r) if r.format ~= 'html' or FORMAT:match('^html') or FORMAT:match('^epub') then return nil end
  if r.text:match('^<br') then return pandoc.LineBreak() end
  if r.text:match('^<img') then local b = read(r.text); if b then return pandoc.utils.blocks_to_inlines(b) end end
  return {} end
local function RawBlock(r) if r.format ~= 'html' or FORMAT:match('^html') then return nil end; return read(r.text) or {} end
local function Span(s) if s.classes:includes('mark') or s.classes:includes('underline') or s.classes:includes('smallcaps') then return nil end; return s.content end
local function Div(d) if d.classes:includes('notes') or d.classes:includes('columns') or d.classes:includes('column') then return nil end; return d.content end
local function Header(h) if #h.content > 0 then local all = true; for _, x in ipairs(h.content) do if x.t ~= 'Strong' and x.t ~= 'Space' then all = false end end
  if all then local o = pandoc.Inlines({}); for _, x in ipairs(h.content) do if x.t == 'Strong' then o:extend(x.content) else o:insert(x) end end; h.content = o end end
  if FORMAT:match('^html') or FORMAT:match('^epub') then return h end; h.attr = pandoc.Attr(); return h end
-- Word cuts one link into many: the pieces with one address are put together.
local function Inlines(l)
  local o = pandoc.Inlines({})
  for _, x in ipairs(l) do local p = o[#o]
    if p and x.t == 'Link' and p.t == 'Link' and p.target == x.target then p.content:extend(x.content)
    elseif p and x.t == p.t and (x.t == 'Strong' or x.t == 'Emph' or x.t == 'Underline') then p.content:extend(x.content)
    else o:insert(x) end end
  return o
end
local function Table(t) if FORMAT ~= 'docx' and FORMAT ~= 'odt' then return nil end
  for _, r in ipairs(t.head.rows) do for _, c in ipairs(r.cells) do for _, b in ipairs(c.contents) do if b.t == 'Plain' or b.t == 'Para' then if not (#b.content == 1 and b.content[1].t == 'Strong') then b.content = { pandoc.Strong(b.content) } end end end end end; return t end
return { { Meta = Meta }, { Image = Image, RawInline = RawInline, RawBlock = RawBlock }, { Span = Span, Div = Div, Header = Header, Table = Table }, { Inlines = Inlines } }
