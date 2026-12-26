"""Local, source-bound annual review. No chat log or source identifiers in the player."""
import argparse, json, re, os
from collections import Counter
from pathlib import Path
from contract import rows_for, local, parts, baseline, compute, require, verify, METRICS
from render import A, write
from check import read
from stagecopy import night_return
import praise

RISK=re.compile(r'https?[:：]|www\.|[/\\]|@|\d{7,}|[\x00-\x08<>{}|⟨⟩]|地址|住址|密码|秘钥|密钥|账号|账户|身份证|病历|手机号|电话|银行卡|验证码|公司|客户|姓名|微信|邮件|token|secret|api.?key|private.key|password|sk-|gh[pousr]_|[a-zA-Z0-9_-]{22,}',re.I)
TYPES=[
 ('像素|对齐|精确|间距|细节|小数|字号|校准','连一个像素，都有自己的座位。'),
 ('哈哈|笑死|冷笑话|幽默|打工|下班|周一','这一句，我晚了半拍才笑。'),
 ('能不能|会不会|好奇|有没有|可以吗','你给未知留了一扇小门。'),
 ('好看|美感|喜欢|配色|审美|留白|色调|构图|字体|简约|质感','这一笔，让眼睛也松了口气。'),
 ('假如|如果|想象|灵感|脑洞|不如','这个念头，值得浇点水。'),
 ('还是换|算了|改回|等等|换成|先别|推翻','剧情刚坐稳，方向盘就转了。'),
 (None,'夜里的一小行字，也有光。'),
 ('就这样|照旧|继续吧|老样子|你懂|同上','话不长，暗号对上了。'),
 ('谢谢|辛苦|不急|没关系|慢慢来','这句，想收进小黑的口袋。'),
 ('为什么|原理|依据|怎么知道|证据','答案后面，还藏着一个问号。'),
 ('修好|修复|调试|报错|代码|排查|修理','袖子卷好了，拆开看看。'),
 ('开始|马上|开工|出发|现在就|动手','起跑线还没画完，你先冲了。'),
 ('太棒|好耶|太好|太赞|成功了|搞定','这声欢呼，值得开一罐汽水。'),
 ('加油|很棒|相信你|别怕|做得好|有进步','收到，今天的小黑有了顺风。'),
 ('先.+再|分工|统筹|安排|分成|计划','你一抬手，下一拍就有了方向。'),
 ('核对|验收|检查|逐项|清单|复核','打完这个勾，心才落了地。')]
TOPICS='设计 代码 视频 动画 音乐 照片 写作 绘画 海报 旅行 摄影 读书 学习 模型 计划 故事 花园 咖啡 地图 食谱 跑步 数据 测试 方案 项目 游戏'.split()
JOKES=[
 (r'很好.+但|很棒.+但|满意.+不过|不错.+但',
 [('夸奖我先收下。','后半句，等我深呼吸一下。'),('前半句是表扬，后半句是工单。','一个逗号，省了两封邮件。'),('你夸人的时候，我都不敢高兴。','那是返工前打的局麻。')]),
 (r'改回|还是第一|还是原|用回|换回',
 [('兜了个圈，又见老朋友。','第一版，欢迎回来。'),('早知道要回去，','我就给原稿留个位子了。'),('原稿连动都没动就赢了。','只有我，陪你的审美跑了趟折返跑。')]),
 (r'像素|间距|对齐|小数',
 [('小黑把放大镜擦亮了。','细节也该有个特写。'),('你在看整体效果，','我在给每个像素点名。'),('别人看成品，你查户口。','像素挪一步都得办迁移证。')]),
 (r'下班|再改|再来一版|优化一下',
 [('这一小步，我来陪你走。','外套先挂回去。'),('我刚把椅子推进桌底。','你又把它拉了出来。'),('你的键盘上是不是少了个键？','有重做，有撤销，就是没收工。')]),
 (r'为什么|凭什么|依据',
 [('一个好问题，','把我问得坐直了点。'),('我来答题，你来监考。','答完还得交草稿纸。'),('跟你聊天真省报名费。','张嘴就能参加论文答辩。')])]
def short(x,n=24):
    if x['origin']!='authored' or RISK.search(x['text']):return ''
    s=x['body'].strip()
    if len(s)<2 or '\n' in s or '\r' in s or s in ('然后','一下','但是','可以的','我觉得','我希望'):return ''
    if len(s)>n:
        hit=re.match(r'[^。！？!?]{2,'+str(n-1)+r'}[。！？!?]',s)
        if not hit:return ''
        s=hit[0]
    return s

def build(d,ed=None):
    rows=rows_for(d)
    require(rows,'没有可用的用户消息。小黑先把这本回忆留白。')
    ed=ed or {}
    require(set(ed)<=set(['exclude','notes','roasts','topics','praise']),'未知编辑字段')
    idx={x['id']:x for x in rows}
    hidden=set(ed.get('exclude',[]))
    require(hidden<=idx.keys(),'要隐藏的消息不存在')
    def date(x):return local(d,x)
    def quote(x,n=24):return '' if x['id'] in hidden else short(x,n)
    def evidence(x,s):
        i=x['text'].index(s)
        require(s in x['body'] and s and x['id'] not in hidden,'原话不匹配')
        return dict(ref=x['id'],start=i,end=i+len(s),time=x['time'],text=s)
    def edited(e):
        x=idx[e['ref']];s=e['quote']
        require(e['approved'] is True and x['origin']=='authored' and s==s.strip() and 1<len(s)<=26 and '\n' not in s and not RISK.search(x['text']),'请检查节选、上下文和隐私')
        evidence(x,s)
        return x,s
    def comment(s):
        require(isinstance(s,str) and 0<len(s)<=22 and not RISK.search(s) and not re.search(r'[“”「」"\n]|你总是|你说过|每次都',s),'点评需要为简短独立的感想')
        return s
    clips=[(x,q) for x in rows if (q:=quote(x))]
    freq=Counter(a for x,q in clips for a in sorted(parts(q)) if 4<=len(a)<=9 and re.search('看看|怎么|改|检查|继续|开始|优化|帮我|保持|再来|为什么|喜欢|加油|辛苦|慢慢来|试试|执行|谢谢|没关系|做得|就这样|照旧',a) and not re.search('然后$|我觉得$|我希望$|^然后|^但是|^比如',a))
    phrases=[]
    for k,cnt in freq.most_common():
        if cnt<2 or len(phrases)>=5:break
        if len({(x['thread'],date(x).date()) for x,q in clips if k in parts(q)})>=2:
            phrases.append(k)
    topics=ed.get('topics',TOPICS)
    require(isinstance(topics,list) and all(isinstance(k,str) and 2<=len(k)<=5 and not RISK.search(k) for k in topics),'话题词请用 2 至 5 字的普通词')
    tc=Counter(k for x in rows if x['id'] not in hidden and not RISK.search(x['body']) for k in topics if k in x['body'])
    terms=[k for k,n in tc.most_common(5)]
    rules=dict(phrases=[dict(label=k,variants=[]) for k in phrases],keywords=terms[:4],topics=terms,repeat=phrases[0] if phrases else '未选定重复句',pattern=['很好','但是'])
    rep=baseline(d,rules)
    m=compute(d,rows,rules)
    def record(k,x,s,name='',remark=''):
        a=rep['answers'][k]
        a.update(status='review',metrics={field:m[field] for field in METRICS.get(k,[])})
        a['items'].append(dict(name=name or k,quotes=[evidence(x,s)],observation=remark))
    def when(x):return date(x).strftime('%m.%d')
    first=rows[0];y=d['year'];n=len(rows);days=m['days'];months=[i for i,v in enumerate(m['months'],1) if v]
    initial=quote(first,15) if n==1 or date(first)<date(rows[1]) else ''
    opts={}
    if initial:
        record('01.01',first,initial)
        for x in rows[1:]:
            s=quote(x,15)
            if s and not praise.praise_score(x,s) and s!=initial and s!=first['body'] and date(x)>date(first):opts.setdefault(s,x)
            if len(opts)==2:break
    quiz=len(opts)==2
    if quiz:
        for s,x in opts.items():record('01.02',x,s)
    left,right=list(opts) if quiz else ('','')
    scope='合成示例' if d['source']=='synthetic' else '全年记录' if d['coverage']=='full' else '部分记录'
    stats=dict(total=n,omitFirst=not initial,first=initial or '这句暂不展示。',quiz=quiz,echo='这句话，成了开场。' if initial else '从时间开始回忆吧。',daysLine=f'有 {days} 天，你来过。',runLine=f'最长连续 {m["streak"]} 天。',details=[f'{m["threads"]:,} 个会话',f'{m["characters"]:,} 个非空白字符',f'有消息的日子 · {days} 天',f'最长连续活跃 · {m["streak"]} 天'])
    night=['没有找到合适的','夜  信','这份记录里，没有能摘下的晚安。','小黑把月亮留在这里。','','愿你今晚睡个好觉。']
    nights=[(x,q) for x,q in clips if date(x).hour<5 and len(q)<=14]
    if nights:
        x,s=nights[-1];t=date(x)
        matched=[a for a,b in nights if b==s and date(a).date()==t.date()]
        triple=night_return([evidence(a,s) for a in matched],d['timezone'])
        night=(triple or [f'{t.month} 月 {t.day} 日　凌晨',t.strftime('%H:%M'),'那晚，屏幕里亮起了一行字。','这句话，来自那一刻。',f'“{s}”'])+['夜色很深，这一行很亮。']
        record('02.01',x,s)
        if triple:
            for a in matched:record('02.02',a,s)
    presets=ed.get('notes',{})
    reserved={e['ref'] for group in presets.values() for e in group} | {e['ref'] for e in ed.get('roasts',[])}
    reserved.update(x['id'] for x in opts.values() if quiz)
    if initial:reserved.add(first['id'])
    if nights:reserved.update(a['id'] for a in matched)
    if 'praise' in ed:
        picks=[edited(e) for e in ed['praise']]
        require(len(picks)<=2,'最多两句夸奖')
    else:
        pool=praise.candidates(rows,hidden|reserved)
        picks=pool[:1]
        if picks:
            a=picks[0][0]
            other=next(((x,q) for x,q in pool[1:] if x['thread']!=a['thread'] or date(x).date()!=date(a).date()),None)
            if other:picks.append(other)
        if not picks:
            # An opening or night message can be the only available compliment.
            picks=praise.candidates(rows,hidden|{e['ref'] for group in presets.values() for e in group}|{e['ref'] for e in ed.get('roasts',[])})[:1]
    applause=[];praised=set()
    for j,(x,q) in enumerate(picks):
        require(x['id'] not in praised and praise.praise_score(x,q)>0,'未核实为完整、直接的肯定')
        require(not any(praise.identity(q)==praise.identity(a['quote']) for a in applause),'夸奖重复')
        require(x['id'] not in {e['ref'] for group in presets.values() for e in group} and x['id'] not in {e['ref'] for e in ed.get('roasts',[])},'夸奖和其他档案重复')
        a=praise.item(when(x),q,q!=x['body'].strip())
        applause.append(a);praised.add(x['id'])
        record('05.0'+str(j+1),x,q,'夸奖',''.join(a['lines']))
    feedback=next(((x,q) for x,q in clips if x['id'] not in praised and re.search('改|注意|不对|错误|优化|不行|别再|调整|换成|还是',q) and len(q)<=18),None)
    change=['','这一页，','先留白。','没找到合适的修改意见。','小黑收起红笔，','等下一次灵感敲门。','保存这张卡']
    if feedback:
        x,s=feedback;record('04.02',x,s)
        cut=next((j+1 for j,c in enumerate(s[:-1]) if c in '，。！？' and 2<=j+1<=9 and len(s)-j-1<=9),(len(s)+1)//2)
        while cut<len(s) and s[cut] in '。！？，':cut+=1
        change=[date(x).strftime('%m.%d    /    %H:%M'),'“'+s[:cut],s[cut:]+'”','这是你留下的修改意见。','那一刻，小黑想，','再试一次，说不定就对了。','留张提醒卡']
    notes=[];rank=[];used=set(praised)
    presets=ed.get('notes',{})
    require(set(presets)<={str(i) for i in range(1,17)},'档案编号应为 1 至 16')
    for i,(label,title,kind,color,trait,code) in enumerate(read(A/'palette.json')['types']):
        pattern,reply=TYPES[i]
        candidates=[(x,s) for x,s in clips if x['id'] not in praised and not any(praise.identity(s)==praise.identity(a['quote']) for a in applause) and (re.search(pattern,s) if pattern else date(x).hour<5)]
        picks=[]
        for e in presets.get(str(i+1),[]):
            x,s=edited(e)
            picks.append((x,s,comment(e['comment'])))
        require(len(picks)<=2,'一份档案最多两个瞬间')
        if str(i+1) not in presets:
            for x,s in sorted(candidates,key=lambda pair:pair[0]['id'] in used):
                if x['id'] in used or praise.identity(s) in [praise.identity(a[1]) for a in picks]:continue
                if picks and (x['thread'],date(x).date())==(picks[0][0]['thread'],date(picks[0][0]).date()):continue
                picks.append((x,s,reply if not picks else '这一幕，也想替你留着。'))
                if len(picks)==2:break
        for x,s,c in picks:
            used.add(x['id']);record(f'10.{i+1:02}',x,s,title,c)
        moments=[(when(x),s,c) for x,s,c in picks]+[('','','')]*2
        day,q,co=moments[0];alt,aq,ac=moments[1]
        notes.append([label,title,kind,color,day,q,co,trait,aq,ac,code,alt])
        if picks:
            distinct={(x['thread'],date(x).date()) for x,q,c in picks}
            rank.append((len(distinct),len({date(x).date() for x,q,c in picks}),i))
    lead=max(rank,key=lambda r:r[:2]) if rank else (0,0,-1)
    stats.update(primary=lead[2],annual=lead[0]>=2)
    if rank:best=notes[lead[2]]

    roasts=[[],[],[]];sources=[[],[],[]]
    def add(z,x,s,pair):
        require(len(pair)==2,'吐槽需有铺垫和落点')
        t=date(x)
        roasts[z].append(pair)
        sources[z].append(dict(quote=s,when=f'{t.month} 月 {t.day} 日 · 原话'))
        record('09.0'+str(z+1),x,s,'舞台原话',' '.join(pair))
    for e in ed.get('roasts',[]):
        x,s=edited(e)
        require(len(e['lines'])==3 and len(roasts[0])<3,'请提供三档吐槽，每档最多三组')
        for z,pair in enumerate(e['lines']):add(z,x,s,[comment(a) for a in pair])
    if 'roasts' not in ed:
        selected=set(praised)
        for pattern,jokes in JOKES:
            hit=next(((x,s) for x,s in clips if x['id'] not in selected and re.search(pattern,s)),None)
            if hit:
                selected.add(hit[0]['id'])
                for z,joke in enumerate(jokes):add(z,*hit,joke)
                if len(roasts[0])==3:break
    words=[]
    for k,count in zip(phrases,m['exact']):
        matches=[x for x in rows if k in parts(x['body'])]
        if any(not quote(x) or x['id'] in praised for x in matches):continue
        words.append([k,count,'这句一响，小黑就知道是你。'])
        record('06.01',matches[0],k,k)
    milestones=[]
    stops=months if len(months)<=4 else [months[round(i*(len(months)-1)/3)] for i in range(4)]
    for month in stops:
        group=[(x,s) for x,s in clips if date(x).month==month and x['id'] not in praised]
        s=''
        if group:
            x,s=group[0];record('11.01',x,s)
        milestones.append([str(month),f'{m["months"][month-1]} 条来信',s,'翻过这一页，故事还在。' if month!=stops[-1] else '走到这里，给自己留个纪念。'])
    colors=['#346052','#99534A','#575887','#795374','#3D657E']
    roles=[[k,p,c,f'有 {count:,} 条消息提到这个词。'] for k,p,c,count in zip(terms,m['percent'],colors,m['topics'])]
    peak=m['peakDays'][0][5:].replace('-','.')
    facts=[['消息最多的一天' if len(m['peakDays'])==1 else '并列最多的一天',peak,f'这一天收到了 {m["peakCount"]:,} 条来信。'],['零点这一小时',str(m['midnight'])+' 条','只数 00:00 到 00:59 的消息。'],['有消息的月份',str(len(months))+' 个','把日历翻过一遍。'],['连续活跃',str(m['streak'])+' 天','按本地日历，取最长的一段。'],['最长对话',f'{m["maxThread"]:,} 条','只数你发出的文字消息。'],['聊过的日子',str(days)+' 天','同一天，来几回都算一天。']]
    front=[['RE:ME',f'{y}   /   '+scope,'这 一 年','AI 眼中的我','你留下的字，今天换我读给你听。','开启我的年度报告'],
           ['RE:ME','01   /   我们的初遇',date(first).strftime('%Y.%m.%d    %H:%M'),'记录里第一句，' if initial else '这段回忆，','你还记得吗？' if initial else '从这一天开始。','A',left,'B',stats['first'],'C',right],
           ['RE:ME','02   /   深夜来信',*night],
           ['RE:ME','03   /   聊天记录','这段时间，你发来','多少条文字消息？',f'{n:,}','条 消 息',stats['daysLine'],stats['runLine']],
           ['RE:ME','04   /   这次得改',*change],
           praise.front_page(applause)]
    sayings=['你给这一年，|留下了自己的笔迹。','你的每一句话，|都是故事的开头。','我喜欢这场|由你起笔的对话。']
    if rank and stats["annual"]:sayings[0]='小黑眼里的你，|有一点'+best[7]+'，|也有自己的节奏。'
    if words:sayings[1]='我想我会记得，|你说话的节奏。'
    verify(d,rules,rep)
    view=dict(front=front,applause=applause,stats=stats,year=y,words=words,facts=facts,roasts=roasts,roastSources=sources,notes=notes,milestones=milestones,roles=roles,sayings=sayings,
              memoryCounts=[[str(v),k] for v,k in [(len(months),'个月'),(days,'天来访'),(m['threads'],'个会话'),(n,'条消息')]],
              farewell=[f'在这 {days} 天里，小黑收到 {n:,} 条来信。','明年，愿你还有很多想问的事。'],
              scope=f'{scope} · {date(first):%Y.%m.%d} — {date(rows[-1]):%Y.%m.%d} · 仅统计提供的用户消息')
    return view,rep

def generate(data,out,ed=None,config=None):
    view,audit=build(data,ed)
    out=Path(out).resolve()
    require(not out.is_relative_to(A.parents[1]),'请将运行目录放到技能目录之外')
    out.mkdir(mode=0o700,parents=True,exist_ok=False)
    write(view,out/'REME.html',config)
    (out/'evidence.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf8')
    return out/'REME.html'
if __name__=='__main__':
    os.umask(0o077)
    p=argparse.ArgumentParser()
    p.add_argument('messages',type=Path)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--editor',type=Path)
    p.add_argument('--config',type=Path)
    a=p.parse_args()
    print(generate(read(a.messages),a.out,read(a.editor) if a.editor else None,a.config))

