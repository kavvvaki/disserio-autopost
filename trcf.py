# Перевод манги моделью на обычном процессоре: сцена целиком, с русским и английским, со словарём. LANG=код MODEL=имя
import json,os,re,time,urllib.request,urllib.error
J=json.load(open('/tmp/tr.json')); l=os.environ['LG']; T0=time.time(); LIM=float(os.environ.get('MIN','320'))*60; hand=J['hand'][l]; out={}; bad=[]
NM=dict(ar='Arabic (Modern Standard)',bg='Bulgarian',bn='Bengali',cs='Czech',da='Danish',de='German',el='Greek',es='Spanish (neutral Latin American)',fa='Persian',fi='Finnish',fil='Filipino (Tagalog)',fr='French',he='Hebrew',hi='Hindi',hr='Croatian',hu='Hungarian',id='Indonesian',it='Italian',ko='Korean',ms='Malay',nl='Dutch',no='Norwegian Bokmål',pl='Polish',pt='Brazilian Portuguese',ro='Romanian',sk='Slovak',sv='Swedish',th='Thai',tr='Turkish',uk='Ukrainian',vi='Vietnamese',zh='Simplified Chinese')
NM['zh-tw']='Traditional Chinese (Taiwan)'; N=NM[l]
CAST='''Jin: male, 23, narrator of Borrowed Death, joker, speaks casually. Reika: female, his boss, dry and cold. Tome: female, old, the granny who raised him. Procent: male, a talking piggy bank, grumpy. Mikado (Sion Mikado): male, polite, frightening. Himeko: female, stole faces. Gendo, Morita, Kuroda, Tetsu: men who owe. Yuri, Hana, Kiku, Akari: female. Haru Amano: male doctor. Sou: male, 23, narrator of The Thousandth Me, dry humour. Barabas: male demon. Miravel: female. Pim: boy. Gai, Natsume, Temma, Saburo, Iwao: male. Akane: female. Ren: male, 20, garbage man, says little. Goro: male, old. Kasumi: male mayor, very polite. Yuzuki: female. Kotaro, Heiji, Akatsuki, Haruto, Ryo, Ozaki: male. Shirogiri, Natsuki: female.'''
SYS=f'''You are an award-winning manga localizer translating into {N}. Write what a native author would write: short, natural, spoken, alive. Never word for word.
Rules:
- Dialogue between friends, family and enemies is informal. Use polite forms only for polite speakers.
- Keep each line about as short as the source: it must fit a speech balloon. Keep jokes funny. Keep "…" and "!" where the source has them.
- In "Borrowed Death" people take loans from death and leave a part of themselves AS COLLATERAL. "You pledged your TIME!" means "You left your TIME as a pledge / pawned your TIME", never "promised", "swore" or "sacrificed". "To close a debt" means to settle it for good. The seal is a stamp. A collector collects debts. "Eternals" are debtors who cannot die.
- Names: use the usual spelling in {N}; the same spelling every time. Do not translate names.
- Words in CAPITALS stay emphatic (capitals if the script has them).
- No notes, no explanations, no brackets, no English left over.
Characters: {CAST}'''
if os.environ.get('CF'): SYS=f'''You are a native {N} editor of a large anime and manga website. Translate interface texts and list titles from English into natural {N}, the way real anime fans and search users in that language write.
- Keep every placeholder like {{n}} {{x}} {{g}} exactly. Keep it about as short as the source.
- Use the words anime sites in {N} really use (anime, manga, isekai, opening…). No notes, no English left over.
- For names of characters give the official or most common spelling in {N}.'''
USE=[0,0]
def ask(msgs,n,temp=.25):
    if os.environ.get('CF'):
        b=json.dumps({'model':'@cf/google/gemma-4-26b-a4b-it','messages':[*msgs[:-1],{'role':'user','content':msgs[-1]['content']+'\nAnswer with JSON only.'}],'temperature':temp,'max_tokens':2600,'chat_template_kwargs':{'enable_thinking':False}}).encode()
        for k in range(5):
            try: r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CF_ACCOUNT_ID']}/ai/v1/chat/completions",b,{'content-type':'application/json','authorization':'Bearer '+os.environ['CF']}),timeout=200)); break
            except urllib.error.HTTPError as e:
                m=e.read().decode()[:300]; print('ответ',e.code,m,flush=True)
                if 'neurons' in m or 'daily' in m or e.code in(401,403): print('ДНЕВНОЙ ПРЕДЕЛ'); raise SystemExit(3)
                time.sleep(6*(k+1))
        else: raise RuntimeError('нет ответа')
        u=r.get('usage') or {}; USE[0]+=u.get('prompt_tokens',0); USE[1]+=u.get('completion_tokens',0); t=r['choices'][0]['message']['content']; m=re.search(r'\{.*\}',t,re.S); a=json.loads(m[0])['t']; assert len(a)==n,(len(a),n); return a,{}
    s={'type':'object','properties':{'t':{'type':'array','items':{'type':'string'},'minItems':n,'maxItems':n}},'required':['t']}
    b=json.dumps({'messages':msgs,'temperature':temp,'top_p':.95,'max_tokens':3500,'cache_prompt':True,'chat_template_kwargs':{'enable_thinking':False},'response_format':{'type':'json_schema','json_schema':{'name':'t','schema':s,'strict':True}}}).encode()
    r=json.load(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8080/v1/chat/completions',b,{'content-type':'application/json'}),timeout=1800)); return json.loads(r['choices'][0]['message']['content'])['t'],r.get('timings',{})
SCR=dict(ar=r'[\u0600-\u06ff]',fa=r'[\u0600-\u06ff]',bg=r'[\u0400-\u04ff]',uk=r'[\u0400-\u04ff]',bn=r'[\u0980-\u09ff]',el=r'[\u0370-\u03ff]',he=r'[\u0590-\u05ff]',hi=r'[\u0900-\u097f]',ko=r'[\uac00-\ud7af]',th=r'[\u0e00-\u0e7f]',zh=r'[\u4e00-\u9fff]'); SCR['zh-tw']=SCR['zh']
def ok(x,t):
    e=x['en']; t=t.strip()
    if not t or len(t)>max(30,len(e)*2.1): return 'длина'
    if sorted(re.findall(r'\{\w+\}',e))!=sorted(re.findall(r'\{\w+\}',t)): return 'метка'
    if l in SCR and re.search('[a-z]{3}',e) and not re.search(SCR[l],t): return 'алфавит'
    if l in SCR and re.search(r'[A-Za-z]{4,}',re.sub(r'IKIKOMA|WhatsApp|Google|YouTube|Kaspi|Premium|email|Sanzu|Telegram|\{\w+\}','',t)): return 'латиница'
    if l not in('uk','bg') and re.search(r'[\u0400-\u04ff]',t): return 'кириллица'
    if l not in SCR and re.search(r'[\u3040-\u30ff\u4e00-\u9fff]',t): return 'иероглиф'
    if t==e and len(e)>14 and ' ' in e: return 'английский'
KNOW={'zh':'Jin=阿金; Tome=阿留; Granny Tome=阿留婆婆; Reika=丽华; Himeko=姬子; Mikado=御门; Sion Mikado=御门紫音; Procent=百分百; Gendo=源藏; Kuroda=黑田; Morita=森田; Yuri=百合; Haru Amano=天野春; Tetsu Onizuka=鬼冢铁; Akari=灯; Sou=苍; Gai=凯; Ren=阿莲; Yuzuki=柚月; Goro=五郎; Kasumi=霞; Shizume=镇目市; Sanzu Loans=三途贷款',
'zh-tw':'Jin=阿金; Tome=阿留; Granny Tome=阿留婆婆; Reika=麗華; Himeko=姬子; Mikado=御門; Sion Mikado=御門紫音; Procent=百分百; Gendo=源藏; Kuroda=黑田; Morita=森田; Yuri=百合; Haru Amano=天野春; Tetsu Onizuka=鬼塚鐵; Akari=燈; Sou=蒼; Gai=凱; Ren=阿蓮; Yuzuki=柚月; Goro=五郎; Kasumi=霞; Shizume=鎮目市; Sanzu Loans=三途貸款',
'ko':'Jin=진; Tome=토메; Granny Tome=토메 할머니; Reika=레이카; Himeko=히메코; Mikado=미카도; Sion=시온; Procent=프로센트; Gendo=겐도; Kuroda=쿠로다; Morita=모리타; Yuri=유리; Haru Amano=아마노 하루; Tetsu Onizuka=오니즈카 테츠; Akari=아카리; Sou=소우; Gai=가이; Ren=렌; Yuzuki=유즈키; Goro=고로; Kasumi=카스미; Shizume=시즈메; Sanzu Loans=산즈 론',
'uk':'Jin=Дзін; Tome=Томе; Reika=Рейка; Himeko=Хімеко; Mikado=Мікадо; Sion=Сіон; Procent=Процент; Gendo=Ґендо; Kuroda=Курода; Morita=Моріта; Yuri=Юрі; Haru Amano=Хару Амано; Tetsu Onizuka=Тецу Онідзука; Akari=Акарі; Sou=Со; Gai=Гай; Ren=Рен; Yuzuki=Юдзукі; Goro=Ґоро; Kasumi=Касумі; Shizume=Шідзуме; Sanzu Loans=«Сандзу»',
'bg':'Jin=Джин; Tome=Томе; Reika=Рейка; Himeko=Химеко; Mikado=Микадо; Sion=Сион; Procent=Процент; Gendo=Гендо; Kuroda=Курода; Morita=Морита; Yuri=Юри; Haru Amano=Хару Амано; Tetsu Onizuka=Тецу Онидзука; Akari=Акари; Sou=Со; Gai=Гай; Ren=Рен; Yuzuki=Юдзуки; Goro=Горо; Kasumi=Касуми; Shizume=Шидзуме; Sanzu Loans=„Сандзу“'}
EXTRA='Jin Tome Reika Himeko Mikado Sion Procent Gendo Kuroda Morita Yuri Hana Kiku Akari Haru Tetsu Ogata Sou Barabas Miravel Pim Gai Natsume Temma Saburo Akane Iwao Ren Goro Kasumi Yuzuki Shizume Sanzu Kotaro Heiji Akatsuki Shirogiri Gozu Natsuki Haruto Ryo Ozaki'.split()
if l in KNOW or os.environ.get('CF'): GL=KNOW.get(l,'')
elif l in SCR:
    Q=EXTRA; t,_=ask([{'role':'system','content':f'You transliterate Japanese character names into {N} the way published manga in {N} does.'},{'role':'user','content':'Transliterate each name, one short word each, same order: '+', '.join(Q)+'. Return JSON {"t": [...]}'}],len(Q),.1); GL='; '.join(f'{a}={b}' for a,b in zip(Q,t))
else: GL='write every Japanese name exactly as in EN (Jin, Tome, Reika, Himeko, Yuzuki…), add case endings only if the grammar of the language needs them'
print('ИМЕНА',GL,flush=True); SYS+='' if os.environ.get('CF') else f'\n- Name glossary, always use it: {GL}'
names=[]
def group(g):
    X=[x for x in g['lines']]; C=14
    for i in range(0,len(X),C):
        P=X[i:i+C]; need=[x for x in P if x['en'] not in hand and x['en'] not in out]
        if not need: continue
        ctx=[f"[{x['w']}] EN: {x['en']} → {hand.get(x['en']) or out.get(x['en'])}" for x in X[max(0,i-5):i+C] if x['en'] in hand or x['en'] in out][-9:]
        u=f"Series: {g['t']}. {g['about']}\nScene {g['id']}.\n"+(f"Already translated in this scene, keep names and tone consistent:\n"+'\n'.join(ctx)+'\n' if ctx else '')+(f"Names already used: {'; '.join(names[-30:])}\n" if names else '')+f"\nTranslate these {len(need)} lines in order into {N}. RU is the author's original, EN is the approved English.\n"+'\n'.join(f"{k+1}. [{x['w']}] EN: {x['en']} | RU: {x['ru']}" for k,x in enumerate(need))+f"\nReturn JSON {{\"t\": [...]}} with exactly {len(need)} strings in {N}."
        left=need; 
        t,tm=ask([{'role':'system','content':SYS},{'role':'user','content':u}],len(need))
        print(g['id'],i,len(need),round(time.time()-T0),'с',{k:round(tm.get(k,0),1) for k in('prompt_per_second','predicted_per_second')},flush=True)
        for x,y in zip(need,t):
            y=y.strip(); w=ok(x,y)
            if w:
                try: y2=ask([{'role':'system','content':SYS},{'role':'user','content':f"Series: {g['t']}. Translate one line into {N}. Only the translation, short.\n[{x['w']}] EN: {x['en']} | RU: {x['ru']}\nReturn JSON {{\"t\": [\"...\"]}}"}],1,.5)[0][0].strip()
                except Exception: y2=''
                if ok(x,y2): bad.append([x['en'],y,w]); continue
                y=y2
            out[x['en']]=y
        json.dump({'lang':l,'out':out,'bad':bad},open(os.environ.get('OUT','/tmp/o.json'),'w'),ensure_ascii=False,indent=0)
for g in J['G']:
    if time.time()-T0>LIM: print('время вышло на',g['id']); break
    try: group(g)
    except Exception as e: print('ошибка',g['id'],repr(e)[:200],flush=True)
print('токены',USE,'нейронов',round(USE[0]*.0091+USE[1]*.0273)); print('готово',len(out),'не прошло',len(bad),round((time.time()-T0)/60),'мин'); [print(b) for b in bad[:20]]
