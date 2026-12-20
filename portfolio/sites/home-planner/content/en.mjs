const tplPage = (key, title, h1, desc, body, faq = []) => ({ slug: `templates/${key}`, type: 'template', template: key, title, h1, description: desc, body, faq });

export default {
  nav: { home: 'Planner', templates: 'Room templates', guides: 'Size guides', about: 'About', contact: 'Contact' },
  ui: { breadcrumbsHome: 'Home Planner', related: 'Keep planning', openTemplate: 'Open in planner', lang: 'Language', footerNote: 'A free tool by Disserio. No account, no tracking cookies. Plans stay in your browser.', updated: 'Updated', notFound: 'Page not found', notFoundText: 'This page does not exist. The planner is still here:', backHome: 'Open the planner' },
  pages: [
    {
      slug: '', type: 'home', title: 'Free Room Planner — Check If Furniture Fits (No Sign-Up)',
      h1: 'Room planner that tells you if it actually fits',
      description: 'Plan a room in 2D with real furniture sizes. See walkways, bed and wardrobe clearances, and door swings checked live. Free, no sign-up, works offline.',
      intro: 'Enter your room size, drop in furniture at real dimensions and move it around. The planner checks walkways, door swings and the space you need to open a wardrobe or get into bed — while you drag.',
      badges: ['Free, no account', 'Real furniture sizes', 'Live clearance check', 'PNG · SVG · PDF export', 'cm and ft/in'],
      body: `
<h2>How to plan a room in three minutes</h2>
<ol>
<li><b>Set the room.</b> Open the <em>Room</em> tab, type the width and length (for example <code>3.6m</code>, <code>360</code> or <code>11'10"</code>). Add doors and windows on the right walls.</li>
<li><b>Add the big pieces first.</b> Bed, sofa, wardrobe, desk or dining table decide the layout. Pick them in <em>Furniture</em>; each one lands in the middle of the room.</li>
<li><b>Drag until the panel is green.</b> Hatched areas show the space each piece needs in front of it. Amber means something is in the way; red means two things overlap or a piece is outside the walls.</li>
<li><b>Save or share.</b> Plans save in your browser automatically. Use <em>Export</em> for a picture or PDF, or copy a link that opens the same plan on another device.</li>
</ol>
<h2>What the clearance check looks at</h2>
<p>Most planners show whether furniture fits inside the walls. That is the easy part. A layout fails when you can't open the wardrobe, squeeze past the bed or open the door fully. The planner checks:</p>
<ul>
<li><b>Access zones.</b> About 60 cm (24″) beside a bed, 90 cm (36″) in front of hinged wardrobe doors and drawers, 75 cm (30″) behind dining chairs, 90 cm in front of a desk for the chair.</li>
<li><b>A walkway from the door.</b> It traces a path 60 cm wide (or 90 cm for comfort) from every door and flags furniture you can't reach.</li>
<li><b>Door swings and windows.</b> A door that hits the bed, or a tall wardrobe across a window, gets flagged.</li>
</ul>
<p>The numbers come from common interior design guidance; see <a href="/en/methodology/">how the checks work</a> and the <a href="/en/guides/furniture-clearances/">clearance guide</a>. You can change any furniture size if yours differs.</p>
<h2>Tips that save a second trip to the store</h2>
<ul>
<li>Measure wall to wall at floor level, and note radiators, sockets and window sills. Add a <em>Radiator</em> or <em>Custom box</em> for anything fixed.</li>
<li>Use the product's real footprint, not the catalog name. A "double" bed frame is often 10–20 cm larger than the mattress.</li>
<li>Check the route in, too: a sofa that fits the room may not turn through the hallway.</li>
</ul>`,
      faq: [
        ['Is the room planner free?', 'Yes. There is no account, trial or paid export. The planner runs in your browser and the plans are stored on your device.'],
        ['Can I use feet and inches?', 'Yes. Switch units in the Room tab. You can type 11\'10", 142in or 3.6m in any size field; the planner converts it.'],
        ['Does it work on a phone?', 'Yes. Drag furniture with one finger, pinch to zoom and use the panels below the plan. For long sessions a larger screen is more comfortable.'],
        ['Where are my plans saved?', 'In this browser (local storage). Clearing site data removes them, so export a plan file or share link for anything important.'],
        ['Is this a floor plan for construction?', 'No. It is a furniture layout aid. Wall thickness, sockets, heating and building rules are not checked. Use a professional for building work.'],
      ],
    },
    tplPage('bedroom', 'Bedroom Layout Planner — Bed Clearance & Wardrobe Space', 'Bedroom layout planner', 'Plan a bedroom with a real bed size, nightstands and wardrobe. See if there is room to walk around the bed and open the wardrobe doors.', `
<p>A bedroom usually works or fails on two numbers: the space beside the bed and the space in front of the wardrobe. Plan for about 60 cm (24″) on each side of a double bed and 90 cm (36″) in front of hinged wardrobe doors. A sliding wardrobe needs less, about 60 cm.</p>
<h2>Bedroom checklist</h2>
<ul><li>Put the bed on the wall opposite or beside the door, not in the door swing.</li><li>A single bed can go against a wall; a double shared by two people needs access from both sides.</li><li>Leave the foot of the bed clear if people walk past it to reach a window or wardrobe.</li><li>Tall wardrobes should not cover windows or radiators.</li></ul>
<p>Need bed dimensions? See <a href="/en/guides/bed-sizes/">bed sizes for the US, UK and EU</a>.</p>`,
      [['How much space do you need around a bed?', 'Around 60 cm (24″) on the sides you use and 60–90 cm at the foot if it is a walkway. Less than 45 cm makes making the bed awkward.'], ['What size bed fits a 3 × 3 m room?', 'A 160×200 cm bed fits with 70 cm on each side, leaving one wall for a wardrobe if the door is not on it.']]),
    tplPage('living-room', 'Living Room Layout Planner — Sofa, TV & Walkway Spacing', 'Living room layout planner', 'Arrange a sofa, coffee table, armchair and TV stand at real sizes. Check walkways and the gap between sofa and coffee table.', `
<p>Living rooms get crowded around the coffee table. Keep 40–45 cm (16–18″) between the sofa and the table so you can reach a cup and still move your legs, and keep main walkways at about 90 cm (36″).</p>
<h2>Living room checklist</h2>
<ul><li>Start with the sofa and the TV wall; everything else fits around them.</li><li>Don't route the path from the door between the sofa and the TV if you can avoid it.</li><li>A rug should be large enough that at least the front feet of the sofa and chairs sit on it.</li></ul>
<p>Sofa dimensions: <a href="/en/guides/sofa-sizes/">sofa size guide</a>.</p>`,
      [['How far should a sofa be from the TV?', 'A common rule of thumb is 1.5–2.5 times the screen diagonal. Comfort and screen resolution matter more than an exact number.']]),
    tplPage('studio', 'Studio Apartment Layout Planner — Fit Bed, Sofa, Desk & Table', 'Studio apartment layout planner', 'Fit a bed, sofa, desk and dining table into one room. The planner shows where the walkways get too narrow.', `
<p>In a studio every piece competes for the same floor. Zone the room: sleep away from the door, a living area in the middle, a work or dining spot near the window. Then check that one clear path connects the door to each zone.</p>
<ul><li>A sofa bed or daybed can replace two pieces, but check the open size — many need 200 cm or more in depth.</li><li>Round tables need less clearance at the corners than rectangular ones.</li><li>Use the "Show walkable area" button to see exactly where you can walk.</li></ul>`),
    tplPage('home-office', 'Home Office Layout Planner — Desk & Chair Clearance', 'Home office layout planner', 'Plan a desk, chair, shelving and filing at real sizes. Check chair clearance and walkways in a small office or spare room.', `
<p>A desk needs about 90 cm (36″) behind it for the chair to roll back and for you to stand up. If someone walks behind you, add more. Place the desk so the window is to the side, which cuts screen glare.</p>
<ul><li>Shelving 30 cm deep needs about 60 cm in front of it to reach comfortably.</li><li>Keep cables in mind: the desk usually ends up near a socket.</li></ul>`),
    tplPage('kids-room', 'Kids Room Layout Planner — Bed, Desk & Play Space', 'Kids room layout planner', 'Plan a child\'s room with a bed, desk, wardrobe and toy storage. Keep open floor for play and check walkways.', `
<p>Children need open floor more than adults do. Put the bed and wardrobe along walls, keep the middle clear and check that the wardrobe doors open without hitting the bed.</p>
<ul><li>A bunk bed saves floor but needs headroom — check the ceiling height separately.</li><li>For a crib, leave access along at least one long side.</li></ul>`),
    tplPage('dining-room', 'Dining Room Layout Planner — Table & Chair Clearance', 'Dining room layout planner', 'See if a dining table for 4, 6 or 8 fits. The planner checks the space behind chairs so people can sit down and pass.', `
<p>The number to remember is 75–90 cm (30–36″) from the table edge to the wall or next piece of furniture. At 75 cm a person can pull out a chair and sit; at about 90 cm someone can also walk behind them.</p>
<p>Table sizes and how many people they seat: <a href="/en/guides/dining-table-sizes/">dining table size guide</a>.</p>`),
    {
      slug: 'guides/furniture-clearances', type: 'guide', title: 'Furniture Clearance Guide: Walkways, Bed, Sofa & Dining Spacing',
      h1: 'Furniture clearances: how much space to leave', description: 'Recommended spacing around beds, sofas, dining tables, desks and wardrobes in cm and inches, with the minimums that still work.',
      body: `
<p>These are working numbers that interior designers commonly use. "Comfortable" is what to aim for; "minimum" is what still works in a small room. The planner uses the comfortable values for its warnings, and you can switch the walkway check between 60 and 90 cm.</p>
<table><thead><tr><th>Where</th><th>Comfortable</th><th>Minimum</th></tr></thead><tbody>
<tr><td>Main walkway through a room</td><td>90 cm / 36″</td><td>60–75 cm / 24–30″</td></tr>
<tr><td>Beside a bed (sides you use)</td><td>60–75 cm / 24–30″</td><td>45 cm / 18″</td></tr>
<tr><td>Foot of the bed, if it is a path</td><td>90 cm / 36″</td><td>60 cm / 24″</td></tr>
<tr><td>In front of hinged wardrobe doors or drawers</td><td>90 cm / 36″</td><td>75 cm / 30″</td></tr>
<tr><td>Sofa to coffee table</td><td>40–45 cm / 16–18″</td><td>35 cm / 14″</td></tr>
<tr><td>Behind dining chairs (to a wall)</td><td>90 cm / 36″</td><td>75 cm / 30″</td></tr>
<tr><td>Kitchen island to counter</td><td>105–120 cm / 42–48″</td><td>90 cm / 36″</td></tr>
<tr><td>Behind a desk (chair space)</td><td>90 cm / 36″</td><td>75 cm / 30″</td></tr>
<tr><td>In front of a toilet</td><td>60 cm / 24″</td><td>53 cm / 21″</td></tr>
</tbody></table>
<h2>Why walkways matter more than square metres</h2>
<p>Two rooms with the same area can feel completely different. A room feels cramped when you have to turn sideways to pass, not when furniture covers a certain share of the floor. That is why the planner traces an actual path from the door instead of counting free floor.</p>
<h2>When you can go below the minimum</h2>
<ul><li>A side of the bed nobody uses can touch the wall.</li><li>A walkway that only you use, for a few steps, can drop to about 60 cm.</li><li>Sliding doors and open shelving need less room in front than hinged doors and drawers.</li></ul>
<p class="note">These are guidelines for comfort, not building regulations. Accessibility standards for wheelchair users need much more space — usually a 150 cm turning circle.</p>`,
      faq: [['What is the minimum walkway width in a room?', 'About 60 cm (24″) still works for short paths; 90 cm (36″) is comfortable for a main route.'], ['How much space should be between a sofa and a coffee table?', 'About 40–45 cm (16–18″).']],
    },
    {
      slug: 'guides/bed-sizes', type: 'guide', title: 'Bed Sizes Chart: US, UK & EU Mattress Dimensions (cm & inches)',
      h1: 'Bed sizes in the US, UK and EU', description: 'Mattress dimensions for twin, full, queen, king, UK double and EU 140–180 beds in cm and inches, plus the room size each one needs.',
      body: `
<p>Mattress names mean different things in different countries. The sizes below are mattress sizes; a bed frame adds about 5–20 cm in each direction, so measure the frame you plan to buy.</p>
<h2>United States</h2>
<table><thead><tr><th>Name</th><th>Inches</th><th>cm</th></tr></thead><tbody>
<tr><td>Twin</td><td>38 × 75</td><td>97 × 191</td></tr><tr><td>Twin XL</td><td>38 × 80</td><td>97 × 203</td></tr><tr><td>Full / double</td><td>54 × 75</td><td>137 × 191</td></tr><tr><td>Queen</td><td>60 × 80</td><td>152 × 203</td></tr><tr><td>King</td><td>76 × 80</td><td>193 × 203</td></tr><tr><td>California king</td><td>72 × 84</td><td>183 × 213</td></tr></tbody></table>
<h2>United Kingdom</h2>
<table><thead><tr><th>Name</th><th>cm</th></tr></thead><tbody>
<tr><td>Single</td><td>90 × 190</td></tr><tr><td>Small double</td><td>120 × 190</td></tr><tr><td>Double</td><td>135 × 190</td></tr><tr><td>King</td><td>150 × 200</td></tr><tr><td>Super king</td><td>180 × 200</td></tr></tbody></table>
<h2>Europe (most countries)</h2>
<table><thead><tr><th>Name</th><th>cm</th></tr></thead><tbody>
<tr><td>Single</td><td>90 × 200</td></tr><tr><td>Double</td><td>140 × 200</td></tr><tr><td>Double / queen</td><td>160 × 200</td></tr><tr><td>King</td><td>180 × 200</td></tr></tbody></table>
<h2>What room size each bed needs</h2>
<p>Add the clearances: about 60 cm on each used side and 60–90 cm at the foot. A 160 × 200 cm bed with both sides free needs a wall at least 280 cm wide and about 260–290 cm of depth. Try it in the <a href="/en/templates/bedroom/">bedroom planner</a> with your own room.</p>`,
      faq: [['Is a UK king the same as a US king?', 'No. A UK king is 150 × 200 cm, close to a US queen. A US king is 193 × 203 cm, close to a UK super king.']],
    },
    {
      slug: 'guides/sofa-sizes', type: 'guide', title: 'Sofa Sizes Guide: 2-Seat, 3-Seat & Corner Sofa Dimensions',
      h1: 'Sofa sizes: what to measure before you buy', description: 'Typical width and depth of 2-seat, 3-seat, corner sofas and sofa beds, plus the spacing they need in a living room.',
      body: `
<table><thead><tr><th>Type</th><th>Width</th><th>Depth</th></tr></thead><tbody>
<tr><td>Loveseat / 2-seat</td><td>140–180 cm (55–71″)</td><td>80–95 cm</td></tr><tr><td>3-seat</td><td>190–230 cm (75–90″)</td><td>85–100 cm</td></tr><tr><td>Corner / L-shape</td><td>230–300 cm each side</td><td>150–200 cm on the chaise</td></tr><tr><td>Sofa bed (closed)</td><td>180–220 cm</td><td>90–105 cm</td></tr><tr><td>Sofa bed (open)</td><td>180–220 cm</td><td>190–220 cm</td></tr></tbody></table>
<h2>Measure the way in</h2>
<p>Check the narrowest door and any turn in the hallway. The sofa's depth and its diagonal (back top to front bottom) decide whether it gets through, not the width.</p>
<h2>Spacing</h2>
<p>Leave 40–45 cm to the coffee table and about 90 cm for any path past the sofa. For a sofa bed, plan the open size: it is the one that has to fit at night. The planner's sofa-bed item includes the space it needs when open.</p>`,
    },
    {
      slug: 'guides/dining-table-sizes', type: 'guide', title: 'Dining Table Size Guide: Seats, Dimensions & Room Size',
      h1: 'Dining table sizes and how many people they seat', description: 'How big a dining table you need for 2, 4, 6 or 8 people, and the room size that leaves space to pull out chairs.',
      body: `
<p>Allow about 60 cm (24″) of table edge per person, plus 75–90 cm behind each chair.</p>
<table><thead><tr><th>Seats</th><th>Rectangular</th><th>Round</th><th>Room needed (rect.)</th></tr></thead><tbody>
<tr><td>2</td><td>70 × 70 cm</td><td>Ø 70–80 cm</td><td>about 220 × 220 cm</td></tr><tr><td>4</td><td>120 × 80 cm</td><td>Ø 90–110 cm</td><td>about 270 × 230 cm</td></tr><tr><td>6</td><td>160–180 × 90 cm</td><td>Ø 120–130 cm</td><td>about 330 × 240 cm</td></tr><tr><td>8</td><td>200–240 × 100 cm</td><td>Ø 150 cm</td><td>about 390 × 250 cm</td></tr></tbody></table>
<p>Room sizes assume 75 cm on every side. If one side of the table is a walkway, use 90 cm there. Try your room in the <a href="/en/templates/dining-room/">dining room planner</a>.</p>`,
    },
    { slug: 'about', type: 'page', title: 'About Home Planner', h1: 'About Home Planner', description: 'Why we built a free room planner that checks clearances, and who is behind it.', body: `
<p>Home Planner is a free tool for one job: checking that furniture fits a room and that you can still live in it. We built it after one too many wardrobes that fit the wall but couldn't open.</p>
<p>It runs in your browser. There is no account, and your plans stay on your device unless you choose to share a link. We keep the tool free with unobtrusive advertising outside the planner area.</p>
<p>Home Planner is part of the Disserio family of small, focused web tools. Questions or ideas? <a href="/en/contact/">Write to us</a>.</p>` },
    { slug: 'methodology', type: 'page', title: 'How the Clearance Checks Work — Home Planner', h1: 'How the checks work', description: 'The rules Home Planner uses for walkways, access zones, door swings and windows, and their limits.', body: `
<h2>Access zones</h2><p>Each furniture type has the space it needs on the sides you use, for example 60 cm beside a bed or 90 cm in front of hinged wardrobe doors. If another piece or a wall cuts into that space, you get a warning. Low pieces (coffee tables, poufs, nightstands) and chairs are allowed inside other pieces' zones because that is where they belong.</p>
<h2>Walkway</h2><p>The room is split into a 10 cm grid. Starting at each door, the planner spreads out through every cell where a person of the chosen width (60 or 90 cm) fits between furniture and walls. If none of a piece's access zones touches that area, it is marked unreachable.</p>
<h2>Doors and windows</h2><p>An inward-opening door sweeps a quarter circle the width of the door. Furniture inside that arc is flagged. Tall furniture (wardrobes, bookcases, fridges) placed against a window is flagged as a tip.</p>
<h2>Limits</h2><ul><li>Rooms are rectangles in this version. For an L-shaped room, plan each part or add a custom box for the missing corner.</li><li>Furniture rotates in 90° steps.</li><li>The rules are comfort guidelines, not building or accessibility regulations.</li></ul>
<p>Sources: common interior design guidance from designers and furniture retailers, summarised in our <a href="/en/guides/furniture-clearances/">clearance guide</a>.</p>` },
    { slug: 'privacy', type: 'page', title: 'Privacy Policy — Home Planner', h1: 'Privacy policy', description: 'What data Home Planner stores and what it does not.', body: `
<p><b>Short version:</b> your room plans are stored in your own browser. We do not ask for an account and do not use tracking cookies.</p>
<h2>What stays on your device</h2><p>Plans, unit preference and recent settings are saved in your browser's local storage. Clearing site data deletes them. A share link contains the plan itself, compressed into the address; anyone with the link can open it.</p>
<h2>What our servers see</h2><p>Like any website, our hosting provider (Cloudflare) processes technical data such as IP address and browser type to deliver pages and stop abuse. We use privacy-friendly, cookie-free statistics to count visits and see which features are used.</p>
<h2>Contact form</h2><p>If you write to us, we keep your message and e-mail address to reply, and delete them within 12 months unless the conversation is ongoing.</p>
<h2>Advertising</h2><p>If we show ads, we will show a consent choice where the law requires it before any advertising cookies are set, and update this page.</p>
<h2>Your rights</h2><p>You can ask us to see, correct or delete the data we hold about you via the <a href="/en/contact/">contact form</a>.</p>` },
    { slug: 'terms', type: 'page', title: 'Terms of Use — Home Planner', h1: 'Terms of use', description: 'Terms for using the free Home Planner tool.', body: `
<p>Home Planner is provided free of charge, as is. It is a planning aid: always check real measurements, product dimensions and building rules before buying furniture or starting work. We are not liable for decisions made on the basis of a plan.</p>
<p>You own the plans you create. Do not use the service to break the law or to overload it with automated requests. We may change or discontinue features.</p>` },
    { slug: 'contact', type: 'contact', title: 'Contact — Home Planner', h1: 'Contact us', description: 'Report a problem, suggest furniture or ask a question about Home Planner.', body: `<p>Found a bug, missing a piece of furniture, or want a feature? Tell us. We read every message.</p>`,
      form: { name: 'Your name', email: 'E-mail for the reply', topic: 'Topic', topics: ['Bug report', 'Missing furniture', 'Feature idea', 'Partnership', 'Other'], message: 'Message', send: 'Send', ok: 'Thanks! Your message has been sent.', err: 'Sending failed. Please try again later.' } },
  ],
};
