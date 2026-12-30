# python3 slides.py posts.json  ->  out/<id>_1.jpg, out/<id>_2.jpg, sheet.png
import sys,json,base64,os
from playwright.sync_api import sync_playwright
F="font-family:Inter,'Noto Color Emoji';-webkit-font-smoothing:antialiased;"
def img(f): return 'data:image/jpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()
def bar(t,c='#fff',bat=64): return f'''<div style="position:absolute;top:0;left:0;right:0;height:130px;color:{c};{F}"><div style="position:absolute;left:92px;top:50px;font-size:46px;font-weight:600">{t}</div>
<svg style="position:absolute;right:80px;top:56px" width="220" height="42" fill="{c}"><rect x="0" y="26" width="9" height="14" rx="2"/><rect x="14" y="19" width="9" height="21" rx="2"/><rect x="28" y="11" width="9" height="29" rx="2"/><rect x="42" y="3" width="9" height="37" rx="2" opacity=".35"/><text x="64" y="37" font-size="38" font-weight="600">5G</text><rect x="131" y="5" width="70" height="33" rx="10" fill="none" stroke="{c}" stroke-width="3" opacity=".5"/><rect x="136" y="10" width="{60*bat/100}" height="23" rx="6"/><rect x="204" y="15" width="5" height="13" rx="2" opacity=".5"/></svg></div>'''
def home(c='#fff'): return f'<div style="position:absolute;bottom:18px;left:360px;width:360px;height:13px;border-radius:9px;background:{c}"></div>'
def ava(n,s,foto=None,gruppe=False):
    if gruppe: return f'<svg style="flex:none" width="{s}" height="{s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#6b7780"/><g fill="#aab4ba"><circle cx="27" cy="43" r="9"/><path d="M10 69a17 15 0 0 1 34 0z"/><circle cx="73" cy="43" r="9"/><path d="M56 69a17 15 0 0 1 34 0z"/></g><g fill="#dfe4e7" stroke="#6b7780" stroke-width="3"><circle cx="50" cy="39" r="13"/><path d="M26 74a24 21 0 0 1 48 0z"/></g></svg>'
    if foto: return f'<div style="flex:none;width:{s}px;height:{s}px;border-radius:50%;background:url({img(foto)}) center/cover"></div>'
    return f'<svg style="flex:none" width="{s}" height="{s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#6b7780"/><circle cx="50" cy="40" r="17" fill="#cfd6da"/><path d="M17 86a33 28 0 0 1 66 0A50 50 0 0 1 17 86z" fill="#cfd6da"/></svg>'
def body(bg,x): return f'<body style="margin:0;width:1080px;height:1920px;position:relative;overflow:hidden;background:{bg};{F}">{x}</body>'
ICON='<svg style="flex:none" width="112" height="112" viewBox="0 0 100 100"><rect width="100" height="100" rx="23" fill="#34c759"/><path d="M50 24c-17 0-30 11-30 25 0 8 4 15 11 19-1 5-3 8-6 11 7 0 12-3 16-7 3 1 6 1 9 1 17 0 30-11 30-24S67 24 50 24z" fill="#fff"/></svg>'
def lock(p):
    bg=p.get('bg','linear-gradient(165deg,#1a2a4f,#40345f 50%,#8c4f5b)')
    if p.get('bgfoto'): bg=f"linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.35)),url({img(p['bgfoto'])}) center/cover"
    n=''.join(f'''<div style="background:rgba(235,235,245,.24);backdrop-filter:blur(40px);border-radius:58px;padding:34px 38px;display:flex;gap:30px;align-items:center;margin-bottom:18px">{ICON}<div style="flex:1;color:#fff"><div style="display:flex;justify-content:space-between;font-size:42px;font-weight:600">{m['von']}<span style="font-weight:400;font-size:36px;opacity:.65">{m.get('t','jetzt')}</span></div><div style="font-size:45px;line-height:1.25;margin-top:4px">{m['text']}</div></div></div>''' for m in p['msgs'])
    return body(bg,f'''{bar(p.get('netz',''))}<div style="position:absolute;top:210px;width:100%;text-align:center;color:#fff"><div style="font-size:52px;font-weight:600;opacity:.92">{p['datum']}</div><div style="font-size:258px;font-weight:600;line-height:1.04;letter-spacing:-8px">{p['uhr']}</div></div><div style="position:absolute;top:690px;left:34px;right:34px">{n}</div>{home()}''')
def chat(p):
    d=p.get('dark',True)
    c=dict(bg='#0b141a',hd='#1f2c34',me='#005c4b',yo='#202c33',tx='#e9edef',su='#8696a0',ln='#1a262d',inp='#2a3942') if d else dict(bg='#efeae2',hd='#f6f5f3',me='#d9fdd3',yo='#fff',tx='#111b21',su='#667781',ln='#e2dcd1',inp='#fff')
    c.update(p.get('farben',{}))
    pat=''.join(f'<g transform="translate({(i*137)%1080},{(i*211)%1920}) rotate({i*47%360})" stroke="{c["ln"]}" stroke-width="4" fill="none">{["<circle r=22 />","<path d=\"M-20 0h40M0-20v40\"/>","<path d=\"M-22 12q22-40 44 0z\"/>","<rect x=-18 y=-14 width=36 height=28 rx=7 />"][i%4]}</g>' for i in range(110))
    r='';prev=None
    for m in p['msgs']:
        w=m['von']
        if w=='mid':
            r+=f'<div style="align-self:center;background:{c["yo"]};color:{c["su"]};border-radius:18px;padding:12px 28px;font-size:33px;margin:16px 0">{m["text"]}</div>';prev=None;continue
        me=w=='ich';dele=m.get('geloescht');first=prev!=w;prev=w
        tick=''
        if me: tick=f'<svg width="42" height="26" viewBox="0 0 42 26" style="margin-left:8px;vertical-align:-3px" fill="none" stroke="{"#53bdeb" if m.get("gelesen",True) else c["su"]}" stroke-width="3.6"><path d="M2 14l8 8L26 4M17 20l2 2L36 4"/></svg>'
        txt=f'<span style="font-style:italic;font-size:44px;color:{c["su"]}"><svg width="42" height="42" viewBox="0 0 24 24" style="vertical-align:-6px;margin-right:12px" fill="none" stroke="{c["su"]}" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><path d="M5.3 5.3l13.4 13.4"/></svg>Diese Nachricht wurde gelöscht</span>' if dele else m['text']
        if m.get('opt'): txt=umfrage(m,c,d)
        if m.get('sprache'): txt=sprache(m,c,p)
        if m.get('anruf'): txt=anruf(m,c,d,me)
        grp=p.get('gruppe') and not me
        nm=f'<div style="font-size:38px;font-weight:600;color:{p["gruppe"][w]};margin-bottom:4px">{w}</div>' if grp and first else ''
        av=f'<div style="position:absolute;left:-96px;top:0;width:76px;height:76px;border-radius:50%;background:{p["gruppe"][w]};color:#fff;font-size:36px;font-weight:600;line-height:76px;text-align:center">{w.split()[-1][0]}</div>' if grp and first else ''
        tail='' if not first else (f'<svg style="position:absolute;{"right:-15px" if me else "left:-15px"};top:0" width="24" height="30" fill="{c["me"] if me else c["yo"]}"><path d="{"M0 0h20q6 2 2 8L0 30z" if me else "M24 0H4q-6 2-2 8l22 22z"}"/></svg>')
        rad='26px'
        r+=f'<div style="position:relative;align-self:{"flex-end" if me else "flex-start"};max-width:850px;background:{c["me"] if me else c["yo"]};color:{c["tx"]};border-radius:{rad};{("border-top-right-radius:0" if me else "border-top-left-radius:0") if first else ""};padding:18px 26px 16px;font-size:48px;line-height:1.28;margin-top:{22 if first else 6}px;{'margin-left:94px;' if grp else ''}box-shadow:0 2px 2px rgba(0,0,0,.13)">{tail}{av}{nm}{txt}<span style="float:right;margin:{"-122px 0 0 0" if m.get("opt") else "-34px 0 0 0" if m.get("sprache") or m.get("anruf") else "18px 0 0 26px"};font-size:31px;color:{c["su"]};white-space:nowrap">{m.get("t","")}{tick}</span></div>'
    acc='#e9edef' if d else '#111b21'
    ic=f'<svg width="190" height="64" viewBox="0 0 190 64" fill="none" stroke="{acc}" stroke-width="5" stroke-linejoin="round"><rect x="4" y="14" width="52" height="36" rx="9"/><path d="M56 27l20-11v32L56 37z"/><path d="M126 12l12-3 9 17-8 7c4 8 9 13 17 17l7-8 17 9-3 12c-26 4-56-26-51-51z"/></svg>'
    return body(c['bg'],f'''<svg style="position:absolute;inset:0" width="1080" height="1920">{pat}</svg><div style="position:absolute;top:0;left:0;right:0;height:266px;background:{c["hd"]}"></div>{bar(p['uhr'],acc,p.get('akku',64))}
<div style="position:absolute;top:138px;left:26px;right:40px;height:112px;display:flex;align-items:center;gap:24px;color:{acc}"><svg width="36" height="60" fill="none" stroke="{acc}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M28 8L8 30l20 22"/></svg>{ava(p['name'],98,p.get('foto'),p.get('gruppe'))}<div style="flex:1"><div style="font-size:46px;font-weight:600">{p['name']}</div><div style="font-size:33px;color:{c["su"]}">{p.get('status','online')}</div></div>{ic}</div>
<div style="position:absolute;top:290px;left:34px;right:34px;display:flex;flex-direction:column">{r}</div>
<div style="position:absolute;bottom:0;left:0;right:0;height:176px;background:{c["hd"]}"><div style="position:absolute;left:112px;right:220px;top:24px;height:84px;border-radius:44px;background:{c["inp"]};color:{c["su"]};font-size:42px;line-height:84px;padding-left:34px">Nachricht</div><div style="position:absolute;left:36px;top:18px;font-size:76px;font-weight:300;color:{acc}">+</div><svg style="position:absolute;right:40px;top:32px" width="160" height="68" fill="none" stroke="{acc}" stroke-width="5"><rect x="4" y="16" width="62" height="44" rx="11"/><circle cx="35" cy="38" r="12"/><rect x="112" y="6" width="22" height="36" rx="11"/><path d="M102 32q0 21 21 21t21-21M123 53v11"/></svg></div>{home(acc)}''')
FARB=['#e26ab6','#53a6fd','#d88deb','#25a884','#e2a23b','#7f66ff']
def umfrage(m,c,d):
    g='#21c063' if d else '#1daa61';tr='rgba(255,255,255,.14)' if d else 'rgba(0,0,0,.09)';o=''
    mx=max(x['n'] for x in m['opt']) or 1
    for x in m['opt']:
        av=''.join(f'<div style="width:38px;height:38px;border-radius:50%;margin-left:-10px;border:3px solid {c["yo"]};background:{f}"></div>' for f in x.get('wer',[]))
        o+=f'<div style="display:flex;gap:20px;margin-top:30px"><div style="flex:none;width:42px;height:42px;border-radius:50%;border:4px solid {c["su"]};margin-top:6px"></div><div style="flex:1"><div style="display:flex;align-items:center;font-size:44px"><span style="flex:1">{x["text"]}</span>{av}<span style="font-size:38px;margin-left:14px">{x["n"]}</span></div><div style="height:14px;border-radius:8px;background:{tr};margin-top:14px"><div style="height:14px;border-radius:8px;width:{100*x["n"]/mx}%;background:{g}"></div></div></div></div>'
    return f'<div style="width:720px"><div style="font-weight:600;font-size:49px;line-height:1.25">{m["text"]}</div><div style="font-size:33px;color:{c["su"]};margin-top:12px">Wähle eine Option aus.</div>{o}<div style="border-top:2px solid {tr};margin:78px -26px 0;padding-top:20px;text-align:center;color:{g};font-size:42px;font-weight:500">Stimmen anzeigen</div></div>'
def notiz(p):
    Y='#ffd60a';b='#1c1c1e'
    def kreis(l,r,w,x): return f'<div style="position:absolute;top:146px;{"left:"+str(l) if l is not None else "right:"+str(r)}px;width:{w}px;height:112px;border-radius:56px;background:{b};border:2px solid #2f2f32;box-sizing:border-box;display:flex;align-items:center;justify-content:space-around">{x}</div>'
    S=lambda w,h,v,q:f'<svg width="{w}" height="{h}" viewBox="0 0 {v}" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">{q}</svg>'
    z=''
    for a in p.get('punkte',[]):
        k=f'<svg width="62" height="62" viewBox="0 0 24 24" style="flex:none;margin-top:3px"><circle cx="12" cy="12" r="10.5" fill="{Y}"/><path d="M7.6 12.4l3 3 5.8-6.6" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' if a.get('ok') else '<svg width="62" height="62" viewBox="0 0 24 24" style="flex:none;margin-top:3px"><circle cx="12" cy="12" r="10.3" fill="none" stroke="#5b5b60" stroke-width="1.3"/></svg>'
        z+=f'<div style="display:flex;gap:28px;margin-top:27px;font-size:52px;line-height:1.3;color:#fff">{k}<span>{a["text"]}</span></div>'
    for a in p.get('text',[]): z+=f'<div style="font-size:56px;line-height:1.36;color:#fff;margin-top:{a.get("ab",0)}px">{a["t"]}</div>'
    return body('#000',f'''{bar(p['uhr'],'#fff',p.get('akku',64))}{kreis(44,None,112,S(56,56,'24 24','<path d="M14.5 5l-7 7 7 7"/>'))}{kreis(None,44,226,S(56,56,'24 24','<path d="M12 15V3.5M8 7l4-3.8L16 7M8 10.5H6v10h12v-10h-2"/>')+S(56,56,'24 24','<circle cx="5" cy="12" r="1" fill="#fff"/><circle cx="12" cy="12" r="1" fill="#fff"/><circle cx="19" cy="12" r="1" fill="#fff"/>'))}{kreis(None,290,112,S(56,56,'24 24','<path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3"/>'))}
<div style="position:absolute;top:296px;width:100%;text-align:center;color:#8e8e93;font-size:35px">{p['datum']}</div><div style="position:absolute;left:58px;right:70px;top:372px"><div style="color:#fff;font-size:78px;font-weight:700;letter-spacing:-1.5px;line-height:1.15;margin-bottom:44px">{p['titel']}</div>{z}<div style="color:#fff;font-size:52px;line-height:1.34;margin-top:62px">{p.get('schluss','')}{'<span style="display:inline-block;width:5px;height:60px;background:'+Y+';vertical-align:-12px;margin-left:6px"></span>' if p.get('cursor') else ''}</div></div>{home()}''')
def sprache(m,c,p):
    import random
    q=random.Random(m['sprache']);w=''.join(f'<rect x="{i*11}" y="{35-h/2}" width="6" height="{h}" rx="3"/>' for i,h in enumerate([max(7,min(62,q.gauss(30,17)*(0.35 if i%13>10 else 1))) for i in range(44)]))
    return f'''<div style="display:flex;align-items:center;gap:26px;width:760px;padding-top:6px"><div style="position:relative;flex:none">{ava('',108)}<svg style="position:absolute;right:-10px;bottom:-4px" width="42" height="50" viewBox="0 0 24 28" fill="#25d366" stroke="{c["yo"]}" stroke-width="1.6"><rect x="8" y="2" width="8" height="14" rx="4"/><path d="M4.5 12q0 7.5 7.5 7.5t7.5-7.5h-2.2q0 5.3-5.3 5.3T6.700 12zM10.700 19h2.600v5h-2.600z"/></svg></div><svg style="flex:none" width="52" height="60" viewBox="0 0 24 28" fill="{c["su"]}"><path d="M4 3.500q0-2 1.800-1L21 12.600q1.500 1.100 0 2.200L5.800 25.200Q4 26 4 24z"/></svg><div><svg width="484" height="70" fill="{c["su"]}" style="overflow:visible;display:block">{w}<circle cx="2" cy="35" r="13" fill="#25d366"/></svg></div></div><div style="font-size:31px;color:{c["su"]};margin:-6px 0 0 212px;height:38px">{m["sprache"]}</div>'''
def anruf(m,c,d,me):
    # WhatsApp-Anruf im Chatverlauf: anruf = Dauer
    k=('rgba(255,255,255,.13)' if d else 'rgba(0,0,0,.08)')
    h='<path d="M5.5 4l4-1 2.8 5.6-2.600 2.200c1.300 2.700 3 4.400 5.700 5.700l2.200-2.600L23 16.700l-1 4c-8.700 1.300-17.800-8-16.500-16.700z"/>'
    pfeil='M17 9l6-6M18 3h5v5' if me else 'M23 3l-6 6M22 9h-5V4'
    return f'<div style="display:flex;align-items:center;gap:26px;width:560px;padding:4px 0 2px"><div style="flex:none;width:98px;height:98px;border-radius:50%;background:{k};display:flex;align-items:center;justify-content:center"><svg width="56" height="56" viewBox="1 0 25 25" fill="none" stroke="{c["tx"]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">{h}<path d="{pfeil}"/></svg></div><div><div style="font-weight:500">Sprachanruf</div><div style="font-size:40px;color:{c["su"]};margin-top:2px">{m["anruf"]}</div></div></div>'
def strichliste(p):
    # Kariertes Blatt mit handgemalter Strichliste
    import random
    q=random.Random(4);ff=base64.b64encode(open('img/font/caveat-latin-700-normal.woff2','rb').read()).decode()
    j=lambda v,a=5:v+q.uniform(-a,a);z='';y=p.get('y',560)
    for r in p['zeilen']:
        f=r.get('farbe','#2446a8');z+=f'<text x="{j(96,4):.0f}" y="{y}" font-size="82" fill="{f}" transform="rotate({q.uniform(-.8,.5):.2f} 96 {y})">{r["text"]}</text>';x=112;t=y+38
        for i in range(r['n']):
            if i%5==4: z+=f'<path d="M{j(x-134):.0f} {j(t+78):.0f}Q{j(x-70):.0f} {j(t+44):.0f} {j(x-6):.0f} {j(t+14):.0f}" stroke="{f}"/>';x+=34
            else: z+=f'<path d="M{j(x+4,4):.0f} {j(t,6):.0f}Q{j(x-3,3):.0f} {t+46} {j(x-3,4):.0f} {j(t+94,6):.0f}" stroke="{f}"/>';x+=31
        if r.get('kreis'): z+=f'<path d="M150 {t-26}C40 {t-36} 34 {t+124} 118 {t+122}C206 {t+120} 206 {t-20} 104 {t-30}" stroke="{f}" stroke-width="6"/>'
        y+=p.get('ab',236)
    t=''.join(f'<text x="92" y="{250+i*104}" font-size="104">{a}</text>' for i,a in enumerate(p['titel']))
    u=250+(len(p['titel'])-1)*104+30
    return body('#e9e6dd',f'''<style>@font-face{{font-family:Hand;src:url(data:font/woff2;base64,{ff})}}</style><div style="position:absolute;inset:-160px;transform:rotate(.9deg);background:linear-gradient(rgba(96,130,190,.32) 3px,transparent 3px) 0 0/54px 54px,linear-gradient(90deg,rgba(96,130,190,.32) 3px,transparent 3px) 0 0/54px 54px,#f8f6f0"></div><svg style="position:absolute;inset:0;mix-blend-mode:multiply" width="1080" height="1920"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .32 .5 0 0 0 -.13"/></filter><rect width="1080" height="1920" filter="url(#n)" opacity=".5"/></svg>
<div style="position:absolute;inset:0;background:radial-gradient(circle at 70% 18%,rgba(255,250,235,.55),transparent 55%),linear-gradient(215deg,transparent 45%,rgba(70,60,45,.30) 100%)"></div>
<svg style="position:absolute;inset:0;font-family:Hand;transform:rotate(-1.1deg)" width="1080" height="1920" fill="none" stroke-width="8" stroke-linecap="round"><g fill="#23262e">{t}</g><path d="M92 {u}Q400 {u-12} 760 {u+4}" stroke="#23262e" stroke-width="7"/>{z}</svg>''')
def papier(p):
    # Kariertes Blatt mit handgemaltem Balkenvergleich
    ff=base64.b64encode(open('img/font/caveat-latin-700-normal.woff2','rb').read()).decode()
    def strich(x,y,w,h,f,n):
        import random
        q=random.Random(n);o=''
        k=int((h+w)/17)
        pts=[]
        for i in range(k):
            t=i*17
            a=(x+max(0,t-h),y+h-min(t,h));b=(x+min(t,w),y+h-max(0,t-w))
            for u in ((a,b) if i%2 else (b,a)): pts.append((u[0]+q.uniform(-7,7),u[1]+q.uniform(-7,7)))
        o='M'+' L'.join(f'{a:.0f} {b:.0f}' for a,b in pts)
        r=lambda v:v+q.uniform(-5,5)
        rd=f'M{r(x)} {r(y+h)} Q{x-6} {y+h/2} {r(x)} {r(y)} Q{x+w/2} {y-7} {r(x+w)} {r(y)} Q{x+w+6} {y+h/2} {r(x+w)} {r(y+h)}'
        return f'<path d="{o}" stroke="{f}" stroke-width="15" fill="none" opacity=".8" stroke-linejoin="round" stroke-linecap="round"/><path d="{rd}" stroke="#23262e" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    a,b=p['balken']
    return body('#e9e6dd',f'''<style>@font-face{{font-family:Hand;src:url(data:font/woff2;base64,{ff})}}</style><div style="position:absolute;inset:-160px;transform:rotate(-1.6deg);background:linear-gradient(rgba(96,130,190,.34) 3px,transparent 3px) 0 0/54px 54px,linear-gradient(90deg,rgba(96,130,190,.34) 3px,transparent 3px) 0 0/54px 54px,#f7f5ee"></div>
<div style="position:absolute;inset:0;background:radial-gradient(circle at 28% 22%,rgba(255,250,235,.5),transparent 55%),linear-gradient(128deg,transparent 45%,rgba(70,60,45,.26) 100%)"></div>
<svg style="position:absolute;inset:0;transform-origin:0 45%;transform:translateX(-14px) scale(.88) rotate(-1.2deg);font-family:Hand" width="1080" height="1920">{strich(150,300,300,1000,a['farbe'],3)}{strich(610,1300-b['h'],300,b['h'],b['farbe'],8)}<path d="M84 1304Q500 1296 1000 1307" stroke="#23262e" stroke-width="8" fill="none" stroke-linecap="round"/>
<g fill="#23262e" font-size="76" text-anchor="middle"><text x="272" y="1392">{a['t1']}</text><text x="272" y="1470">{a['t2']}</text><text x="796" y="1392">{b['t1']}</text><text x="796" y="1470">{b['t2']}</text></g>
<g fill="#c4283a" font-size="80" text-anchor="middle" transform="rotate(-4 750 900)"><text x="750" y="{b['ny']}">{b['n1']}</text><text x="750" y="{b['ny']+80}">{b['n2']}</text></g><path d="M752 {b['ny']+112}Q790 {b['ny']+170} 764 {1300-b['h']-34}M738 {1300-b['h']-66}L763 {1300-b['h']-30}L796 {1300-b['h']-60}" stroke="#c4283a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>''')
def gross(p):
    # Stark herangezoomter Chat-Ausschnitt: wenige Nachrichten, riesige Schrift, kein Kopfbereich
    d=p.get('dark',False)
    c=dict(bg='#0b141a',me='#005c4b',yo='#202c33',tx='#e9edef',su='#8696a0',ln='#1a262d') if d else dict(bg='#efeae2',me='#d9fdd3',yo='#fff',tx='#111b21',su='#667781',ln='#e2dcd1')
    c.update(p.get('farben',{}))
    pat=''.join(f'<g transform="translate({(i%4)*300+60+(i//4%2)*140+i*37%60},{(i//4)*215+70+i*53%80}) rotate({i*47%360}) scale(2)" stroke="{c["ln"]}" stroke-width="4" fill="none">{["<circle r=22 />","<path d=\"M-20 0h40M0-20v40\"/>","<path d=\"M-22 12q22-40 44 0z\"/>","<rect x=-18 y=-14 width=36 height=28 rx=7 />"][i%4]}</g>' for i in range(36))
    r='';prev=None
    for m in p['msgs']:
        me=m['von']=='ich';first=prev!=m['von'];prev=m['von'];f=c['me'] if me else c['yo']
        tick=f'<svg width="70" height="43" viewBox="0 0 42 26" style="margin-left:14px;vertical-align:-5px" fill="none" stroke="#53bdeb" stroke-width="3.6"><path d="M2 14l8 8L26 4M17 20l2 2L36 4"/></svg>' if me else ''
        tail='' if not first else f'<svg style="position:absolute;{"right:-27px" if me else "left:-27px"};top:0" width="44" height="55" viewBox="0 0 24 30" fill="{f}"><path d="{"M0 0h20q6 2 2 8L0 30z" if me else "M24 0H4q-6 2-2 8l22 22z"}"/></svg>'
        ecke='' if not first else 'border-top-right-radius:0' if me else 'border-top-left-radius:0'
        r+=f'<div style="position:relative;align-self:{"flex-end" if me else "flex-start"};max-width:{p.get("breite",890)}px;box-sizing:border-box;background:{f};color:{c["tx"]};border-radius:46px;{ecke};padding:32px 46px 28px;font-size:{p.get("schrift",92)}px;line-height:1.24;margin-top:{54 if first else 14}px;box-shadow:0 4px 4px rgba(0,0,0,.13)">{tail}{m["text"]}<span style="float:right;margin:38px -8px 0 24px;font-size:50px;color:{c["su"]};white-space:nowrap">{m["t"]}{tick}</span></div>'
    return body(c['bg'],f'<svg style="position:absolute;inset:0" width="1080" height="1920">{pat}</svg><div style="position:absolute;top:{p.get("oben",250)}px;left:52px;right:52px;display:flex;flex-direction:column">{r}</div>')
def produkt(p):
    h=p['kopf'];u=img(p['bild']);v=p.get('stil','voll')
    t=f'''<div style="position:absolute;left:60px;right:60px;top:240px;text-align:center"><div style="display:inline-block;background:#111;color:#fff;font-size:32px;border-radius:14px;padding:8px 22px;margin-bottom:26px">Werbung</div><br><span style="background:#fff;color:#111;font-size:66px;font-weight:800;line-height:1.42;padding:8px 24px;border-radius:18px;-webkit-box-decoration-break:clone;box-decoration-break:clone">{h}</span></div>'''
    if v=='karte': return body(p.get('farbe','#2b2430'),f'<div style="position:absolute;left:90px;top:690px;width:900px;height:900px;border-radius:44px;transform:rotate({p.get("dreh",-2)}deg);background:url({u}) center/{p.get("zoom",108)}%;box-shadow:0 40px 90px rgba(0,0,0,.4)"></div>{t}')
    return body('#eee',f'<div style="position:absolute;inset:0;background:url({u}) center/cover;filter:blur(50px);transform:scale(1.2)"></div><div style="position:absolute;left:0;top:640px;width:1080px;height:1080px;background:url({u}) center/cover;-webkit-mask-image:linear-gradient(transparent,#000 9%,#000 91%,transparent)"></div>{t}')
if __name__=='__main__':
    P=json.load(open(sys.argv[1]));os.makedirs('out',exist_ok=True)
    with sync_playwright() as pw:
        g=pw.chromium.launch().new_page(viewport={'width':1080,'height':1920})
        for p in P:
            for k,x in((1,{'lock':lock,'chat':chat,'notiz':notiz,'papier':papier,'strichliste':strichliste,'gross':gross}[p['hook']['typ']](p['hook'])),(2,produkt(p['produkt']))):
                g.set_content(x);g.wait_for_timeout(200);g.screenshot(path=f"out/{p['id']}_{k}.jpg",type='jpeg',quality=93)
    from PIL import Image
    s=Image.new('RGB',(len(P)*550+10,1950),'#777')
    for j,p in enumerate(P):
        for k in(1,2): s.paste(Image.open(f"out/{p['id']}_{k}.jpg").resize((540,960)),(10+j*550,10+(k-1)*970))
    s.save('sheet.png')
