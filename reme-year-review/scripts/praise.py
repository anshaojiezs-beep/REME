"""Select explicit praise of the assistant or its work. Never join fragments."""
import re

BLOCK = re.compile(
    r'这也叫|怎么可能|哪有|过奖|不太|不够|不好|不喜欢|不满意|不算|不觉得|不怎么|不是真的|不想|并非|谈不上|称不上|说不上|未必|没有|没觉得|没那么|不敢|别说|别以为|差点|勉强|一般般|不咋|敷衍|搞砸|翻车|反话|讽刺|呵呵|可真|真是个天才|无语|阴阳|才怪|笑死|就这|糟糕|真差|'
    r'但[是]?|不过|然而|可是|虽然|可惜|只是|还要|还得|还需|问题|瑕疵|缺点|要改|需要改|反而|[?？]|如果|假如|要是|希望|请你|请帮|帮我|模仿|举个例|比如|例如|假设|夸我|写一句|替我|转述|提到|夸奖我|怎么|为什么|能不能|是不是|'
    r'别人|老板|同事|朋友|客户|老师|他说|她说|我说|大家|用户|原话|引用|[他她]的|[他她]做|[他她]画|[他她]写|我自己|我做的|我画的|我写的|我拍的|[“”「」『』"‘’]|[🙃😒😅🤡]|'
    r'[\r\n<>|{}@/\\]|\d{7,}|密码|住址|身份证|病历|手机号|电话|银行卡|验证码|公司|姓名|微信|邮件|token|secret|api.?key|private.key|password|sk-|gh[pousr]_',re.I)
APPROVAL = re.compile(r'很棒|太棒|好棒|真棒|特别棒|非常棒|很赞|太赞|真赞|很厉害|真厉害|太厉害|做得好(?=$|[啊呀哦哇呢了，。！!,\s])|做得真好|做得漂亮|做得很漂亮|做得不错|做得非常好|做得很好|做的很好|太好看|很漂亮|很满意|非常满意|特别满意|超乎我的想象|超出.{0,3}预期|很惊艳|很喜欢|特别喜欢|太喜欢|非常喜欢|真好看|很出色|值得鼓励|好极了|太好了|很不错|很到位|很流畅|很自然|太美了|很丝滑|有进步|正是我想要|就是我想要|质感.{0,6}好多了')
TARGET = re.compile(r'你做|你写|你画|你改|你剪|你设计|你搭|你帮|你真|你太|你很|你也太|小黑|这版|这一版|这次|这回|这个效果|这个版本|成品|效果|排版|配色|插画|动画|设计|音效|转场|画面|这张|这份|这段|这句|这首|这篇|这幅|这条|这组|生成的|做得|值得鼓励')
def praise_score(row, text):
    raw=row['body'].strip()
    if (row['origin']!='authored' or text!=text.strip() or not 2<=len(text)<=26 or text not in raw
        or BLOCK.search(raw) or not APPROVAL.search(text) or not TARGET.search(text)):
        return 0
    if re.search(r'不(?!错|仅)|没(?!问题)|太差|挺差|很差|真差|[太很]烂|支持一下|[还再]改|重新做|再优化|[写发回]给|让我说|说得好像|谢谢你帮我夸',raw):
        return 0
    # Require a whole thought, including any qualifier that precedes it.
    i=raw.find(text)
    if i and raw[i-1] not in '。！!；;':return 0
    if i+len(text)<len(raw) and text[-1] not in '。！!；;' and raw[i+len(text)] not in '。！!；;，,、 ':return 0
    return 1+int(len(text)>=8)+int(bool(re.search('排版|画面|配色|插画|角色|音效|动画|设计|旁白|代码|故事|地图',text)))+2*int('你' in text)+int('动画' in text)
def candidates(rows, excluded):
    seen=set();pool=[]
    for x in rows:
        if x['id'] in excluded or x['origin']!='authored':continue
        s=x['body'].strip()
        if len(s)>26:
            m=re.match(r'.{2,25}[。！!；;]',s)
            if not m:continue
            s=m[0]
        score=praise_score(x,s)
        key=identity(s)
        if score and key not in seen:
            pool.append((score,x,s))
            seen.add(key)
    return [(x,s) for score,x,s in sorted(pool,key=lambda el:-el[0])]
def identity(text):
    return re.sub(r'[\W_]+','',text).casefold()
def item(day,q,excerpt=False):
    if re.search('画面|声音|音效|音乐|旁白',q):
        lines=['我把这句夸奖又读了一遍，','我听见了掌声。'] if '匹配' in q else ['这句话比配乐还好听。','小黑决定单曲循环。']
    elif '动画' in q:
        lines=['这一句，我想了想，','决定给它加个循环播放。']
    elif re.search('插画|配色|画|颜色|设计|排版',q):
        lines=['这句夸奖，我偷偷裱了起来。','就挂在小黑的工位上。']
    else:
        lines=['你可能已经忘了这句话。','我偷偷把它存成了奖状。']
    return dict(day=day,quote=q,excerpt=excerpt,lines=lines)
def front_page(items):
    if items:
        return ['RE:ME','05   /   被你夸奖的那一天','这 一 年','我也被你夸过。','',*items[0]['lines'],'再看一句夸奖' if len(items)>1 else '再看一次']
    return ['RE:ME','05   /   小黑的表扬信','这 一 年','表扬信呢？','','能一起聊聊，就挺好的。','小黑继续努力。','接着往下看']

