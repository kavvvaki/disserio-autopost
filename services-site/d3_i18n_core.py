"""Тексты страницы заказа 3D-моделей. Порядок строк одинаков во всех языках (KEYS). Переводы — черновик: казахский, урду, бенгальский, фарси и хинди желательно вычитать носителем."""
KEYS = ["title","desc","h1","lead","cta_quote","cta_models",
"s_cat","c_phone","c_pc","c_house","c_robot","c_small","c_vehicle","c_furn","c_char","c_jewel","c_industrial","c_game","c_arch",
"s_style","st_real","st_low","st_clay","st_wire","sample_note",
"s_fmt","f1","f2","f3","f4","f5","f6",
"s_time","col_pkg","col_incl","col_time","col_price","price_val","time_note","u_d","u_w","from","i1","i2","i3","i4","i5","i6",
"s_10d","lead_10d","l1","l2","l3","l4","l5","l6","l7","l8","note_10d",
"s_dir","d1","d2","d3",
"s_proc","p1","p2","p3","p4",
"s_order","fl_name","fl_contact","fl_what","fl_when","b_wa","b_tg","b_mail","fl_note",
"s_faq","q1","a1","q2","a2","q3","a3",
"back","legal"]
N = len(KEYS)
L = {}
L["en"] = [
"Custom 3D Models to Order — Blender, GLB, FBX | Disserio 3D",
"Order 3D models: phones, computers, houses, robots, products and more. Realistic and stylized, delivered as .blend, .glb, .fbx, .obj with PBR textures.",
"3D models made to order",
"Realistic and stylized models for products, interiors, games, AR/VR and engineering. Tell us what you need — we send a free estimate.",
"Get a free quote","See what we model",
"What we model","Phones & gadgets","Computers & electronics","Houses & interiors","Robots & mechanisms","Small items & products","Vehicles & drones","Furniture","Characters","Jewelry & watches","Industrial parts","Game assets","Architecture visualization",
"Realistic and stylized","Realistic (PBR)","Stylized low-poly","Clay render","Wireframe / topology","Sample renders of original generic models made by us — not copies of real brands.",
"What you receive","editable source scene","web and AR viewers","game engines and animation","universal exchange","PBR textures up to 4K","previews, real-world dimensions, polygon count",
"Packages and turnaround","Package","Includes","Typical time","Price","Quoted individually, free estimate after your brief","Indicative; exact dates are agreed in the quote.","d","wk","from",
"static model, textures, previews","animation, turntable, product video","interactive configurator (colors, parts)","AR/VR-ready scene, optimized for headset or phone","parametric model, drawings, tolerances","digital twin: data, parts list, physics, live links",
"10D digital models","We describe a model by levels of depth: from plain geometry to a digital twin. Pick the level you need.",
"1D–3D Geometry: lines, surfaces, volume","4D Time: animation and motion","5D Interaction: configurator, clicks","6D Physics: simulation, collisions","7D Space: AR/VR/WebXR","8D Parametric: sizes change the model","9D Information: parts list, metadata","10D Digital twin: model linked to data",
"10D is our own product classification, not an industry standard.",
"Three directions","Ready-made models catalog (in preparation).","Custom 3D studio: your model from brief to files.","Digital Twin Lab: models with data, physics and AR.",
"How it works","Brief: send references, sizes, purpose.","Quote: price and dates, free.","Draft: preview renders, your comments.","Delivery: full file set and revisions.",
"Order a model","Name","Contact (WhatsApp / Telegram / email)","What to model, size, style, references","Deadline","Send via WhatsApp","Send via Telegram","Send by email","Your messenger opens with the text prepared. Nothing is stored on this site.",
"Questions","Who owns the model?","You receive the rights to the delivered model as agreed in the order.","Can you model a real brand’s product?","Only if you own the rights or it is for personal or study use; otherwise we make a generic design.","Do you make revisions?","Yes: corrections to the agreed brief are included, large changes are quoted.",
"← Back to Disserio","Prices and dates are indicative until confirmed in a written quote."]
assert len(L["en"]) == N, len(L["en"])
