"""Pack the offline player. Never embed the input, IDs, analysis or filesystem paths."""
import html, json, re
from pathlib import Path
from contract import ROOT, require

A=ROOT/'assets'/'report'
ORDER='glyphs draw art personas journey voice stars pages cards audio grid bridge opening season motion app'.split()
def read(p):
    return json.loads(Path(p).read_text(encoding='utf8'))
def js(o):
    return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
def settings(path=None):
    c=read(path or A.parent/'config.json')
    require(set(c)=={'repository','author','license'} and all(isinstance(x,str) for x in c.values()),'配置字段不正确')
    require(not c['repository'] or re.fullmatch(r'https://github\.com/[A-Za-z0-9][A-Za-z0-9-]{0,38}/[\w-][A-Za-z0-9_.-]{0,99}/?',c['repository'],re.ASCII),'请填写 GitHub 项目网址，或留空')
    require(len(c['author'])<=12 and not re.search(r'[<>|\r\n]',c['author']),'署名最多 12 个字符')
    return {k:c[k] for k in ('repository','author')}
def write(v,out,config=None):
    palette=read(A/'palette.json')
    front=v['front']
    labels=sum(front,[])
    assert len(labels)==50
    def fill(m):
        i=int(m[2]); text=labels[i]; tag=m[1]
        if i!=29:
            width=224 if i in (12,14,16) else 345
            units=sum(.63 if c.isascii() else 1 for c in text)
            tag=re.sub(r'font-size="([\d.]+)"',lambda f:f'font-size="{min(float(f[1]),width/max(1,units)):.2f}"' if float(f[1])*units>width else f[0],tag)
        return tag+html.escape(text)+'</text>'
    base=re.sub(r'(<text [^>]+>)@@(\d+)@@</text>',fill,(A/'opening.svg').read_text())
    require('font-size="73"' in base and not re.search(r'@@\d+@@',base),'模板文字槽缺失')
    keys='front stats applause year words facts roasts notes milestones roles sayings roastSources farewell memoryCounts'.split()
    defs=['const {'+','.join(keys)+'}='+js({k:v[k] for k in keys}),
          'const {bg,tracks,names}='+js({k:palette[k] for k in ('bg','tracks','names')}),
          'const config='+js(settings(config)), 'const layout='+js(read(A.parent/'layout.json')),
          "const signature='AI 眼中的我   /   年度回忆'",
          'const clips='+(A/'audio.json').read_text(),
          'const st={praise:0,featured:true,choice:-1,guess:stats.total<100?10:800,shown:false,word:0,last:-1,level:-1,joke:0,archive:stats.primary,month:0,role:0,quote:0,share:0,privacy:true,hideText:true,returnTo:0,alt:new Set(),flip:new Set()}']
    code='\n;\n'.join(defs+[(A/(n+'.js')).read_text() for n in ORDER])
    parts={'</head>':(A/'fonts.html').read_text()+'</head>','FIRSTS':base,'SOURCE':code,'@@scope@@':html.escape(v['scope'])}
    page=re.sub(r'</head>|FIRSTS|SOURCE|@@scope@@',lambda m:parts[m[0]],(A/'shell.html').read_text())
    Path(out).write_text(page,encoding='utf8')

