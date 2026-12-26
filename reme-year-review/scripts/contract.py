"""RE:ME v1. JSON Schema subset, local checks and question registry. Standard library only."""
from pathlib import Path
from praise import identity, praise_score
import re,json,collections as C,datetime as dt
from zoneinfo import ZoneInfo
ROOT=Path(__file__).resolve().parents[1]
BANK=json.loads((ROOT/'references/questions.zh-CN.json').read_text())
QS={q['id']:q for p in BANK['pages'] for q in p['questions']}
EMPTY=[s['id'] for s in BANK['states'] if s['id']!='verified']
def obj(**props):return dict(type='object',properties=props,required=list(props),additionalProperties=False)
def arr(item,limit=None):return {'type':'array','items':item,**({'maxItems':limit} if limit is not None else {})}
def choice(*values):return dict(type='string',enum=list(values))
def string(n=200):return dict(type='string',minLength=1,maxLength=n)
N=dict(type='integer',minimum=0)
stamp=dict(type='string',pattern=r'^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$')
meta=dict(version=choice('1.0'),source=string(),year=dict(type='integer',minimum=1,maximum=9999),timezone=string(),coverage=choice('partial','full','unavailable'),until=stamp)
message=obj(id=string(),thread=string(),time=stamp,role=choice('user'),origin=choice('authored','legacy'),text=string(2000000),body=string(2000000))
INPUT=obj(**meta,messages=arr(message))
# Metric rules are trusted inputs to the checker, not supplied by an answer.
RULES=obj(phrases=arr(obj(label=string(),variants=arr(string())),5),keywords=arr(string(),4),topics=arr(string(),5),repeat=string(),pattern=arr(string(),2))
METRICS={'00.01':['first','last','months'],'03.01':['messages'],'03.02':['threads','characters'],'03.03':['days'],
 '06.02':['exact','grouped'],'07.01':['peakDays','peakCount'],'07.02':['midnight'],'07.03':['peakHours','hourCount'],
 '07.04':['streak','ranges'],'07.05':['maxThread'],'07.06':['repeatCount'],'09.02':['patternCount'],
 '11.03':['keywords'],'12.02':['topics','denominator','percent']}
AUTO={'00.01','03.01','03.02','03.03','07.01','07.02','07.03','07.04','07.05'}
# Values for named lists use positions in the versioned rules file.
def value(k):
    if k in ('first','last'):return stamp
    if k in ('ranges','peakDays'):return arr(string())
    if k in ('peakHours','months','exact','grouped','keywords','topics','percent'):return arr(N)
    return N
excerpt=obj(ref=string(),start=N,end=N,time=stamp,text=string(4000))
def answer(k):
    count=2 if k.startswith('10.') else 3 if k.startswith('09.') else 4 if k=='11.01' else 5 if k.startswith('06.') else 16
    item=obj(name=string(),quotes=arr(excerpt),observation=dict(type='string',maxLength=2000))
    status=choice(*EMPTY,'review',*(['verified'] if k in AUTO else []))
    fields={m:value(m) for m in METRICS.get(k,[])}
    metrics={'anyOf':[obj(),obj(**fields)]} if fields else obj()
    return obj(status=status,metrics=metrics,items=arr(item,count),share=choice('blocked'))
REPORT=obj(scope=obj(**meta),rules=RULES,answers=obj(**{k:answer(k) for k in QS}))
def require(ok,msg):
    if not ok:raise ValueError(msg)
def check(s,v,path='$'):
    if 'anyOf' in s:
        for sub in s['anyOf']:
            try:check(sub,v,path);return
            except ValueError:pass
        raise ValueError(path+' 指标项不完整或类型有误')
    t=s['type']
    require(type(v) is {'string':str,'object':dict,'integer':int,'array':list}[t],path+' 类型错误')
    if t=='object':
        require(set(v)==set(s['required']),path+' 缺字段或存在未定义字段')
        for k,x in v.items():check(s['properties'][k],x,path+'.'+k)
    elif t=='array':
        require(len(v)<=s.get('maxItems',len(v)),path+' 数量超限')
        for i,x in enumerate(v):check(s['items'],x,path+'['+str(i)+']')
    elif t=='string':
        require(s.get('minLength',0)<=len(v)<=s.get('maxLength',len(v)),path+' 长度错误')
        if 'pattern' in s:require(re.fullmatch(s['pattern'],v),path+' 时间格式错误')
        if 'enum' in s:require(v in s['enum'],path+' 枚举错误')
    else:require(s.get('minimum',v)<=v<=s.get('maximum',v),path+' 数值越界')
def parse(t):return dt.datetime.fromisoformat(t.replace('Z','+00:00'))
def scope(d):return {k:d[k] for k in meta}
def rows_for(d):
    check(INPUT,d)
    z=ZoneInfo(d['timezone']);limit=parse(d['until']);seen=set()
    require((d['coverage']=='unavailable')==(len(d['messages'])==0),'空来源应明确标记 unavailable')
    out=[]
    for x in d['messages']:
        t=parse(x['time'])
        require(t.astimezone(z).year==d['year'] and t<limit,'超出授权年份或截止时间')
        require(x['id'] not in seen,'重复消息标识')
        require(x['body'].strip() and x['text'].strip(),'空消息')
        if x['origin']=='authored':require(x['body']==x['text'],'自写正文与原文不符')
        seen.add(x['id']);out.append(x)
    return sorted(out,key=lambda x:parse(x['time']))
def local(d,x):return parse(x['time']).astimezone(ZoneInfo(d['timezone']))
def parts(t):return set(re.split(r'[，。！？；：、,.!?;:\s]+',t))-{''}
def prepare(r):
    check(RULES,r)
    forms=set()
    for p in r['phrases']:
        terms=[p['label']]+p['variants']
        for a in terms:
            require(a not in forms and a not in ('然后','一下','我觉得','我希望','但是','可以的') and len(a)>1,'口癖、残句或跨组重复')
            forms.add(a)
    for k in ['keywords','topics']:require(len(r[k])==len(set(r[k])),'重复主题')
    require(len(r['pattern'])==2,'句式应有两个片段')
def compute(d,rows,r):
    prepare(r)
    if not rows:return {}
    times=[local(d,x) for x in rows]
    days=C.Counter(t.date() for t in times);hours=C.Counter(t.hour for t in times)
    months=C.Counter(t.month for t in times)
    texts=[x['body'] for x in rows]
    best=0;ranges=[]
    for day in sorted(days):
        if day-dt.timedelta(days=1) not in days:start=day
        n=(day-start).days+1
        if n>best:best=n;ranges=[]
        if n==best:ranges.append(str(start)+'/'+str(day))
    def peaks(c):return sorted(i for i in c if c[i]==max(c.values()))
    def counts(keys):return [sum(k in t for t in texts) for k in keys]
    a,b=r['pattern']
    topics=counts(r['topics']);den=sum(topics)
    pct=[]
    if den:
        pct=[100*v//den for v in topics]
        for i in sorted(range(len(pct)),key=lambda i:-(topics[i]*100%den))[:100-sum(pct)]:pct[i]+=1
    clauses=[parts(t) for t in texts]
    exact=[];grouped=[]
    for p in r['phrases']:
        forms=set([p['label']]+p['variants'])
        exact.append(sum(p['label'] in c for c in clauses))
        grouped.append(sum(bool(forms & c) for c in clauses))
    return dict(first=rows[0]['time'],last=rows[-1]['time'],months=[months[i] for i in range(1,13)],messages=len(rows),
        threads=len({x['thread'] for x in rows}),characters=sum(len(''.join(t.split())) for t in texts),days=len(days),
        exact=exact,grouped=grouped,peakDays=list(map(str,peaks(days))),peakCount=max(days.values()),
        midnight=hours[0],peakHours=peaks(hours),hourCount=max(hours.values()),streak=best,ranges=ranges,
        maxThread=max(C.Counter(x['thread'] for x in rows).values()),repeatCount=sum(t.strip()==r['repeat'] for t in texts),
        patternCount=sum(a in t and b in t.split(a,1)[1] for t in texts),keywords=counts(r['keywords']),
        topics=topics,denominator=den,percent=pct)
def baseline(d,r):
    # Produces no fictional quotes. Unchecked slots stay uncertain.
    rows=rows_for(d)
    m=compute(d,rows,r)
    rep=dict(scope=scope(d),rules=json.loads(json.dumps(r)),answers={})
    for k in QS:
        ans=dict(status='uncertain' if rows else 'unavailable',items=[],metrics={},share='blocked')
        if rows and k in AUTO and (k!='07.03' or m['days']>=2):
            ans.update(status='verified',metrics={name:m[name] for name in METRICS[k]})
        rep['answers'][k]=ans
    verify(d,r,rep)
    return rep
def verify(d,r,report):
    rows=rows_for(d);prepare(r);check(REPORT,report)
    require(scope(d)==report['scope'] and report['rules']==r,'范围或词表被替换')
    index={x['id']:x for x in rows}
    m=compute(d,rows,r)
    for k,a in report['answers'].items():
        st=a['status'];items=a['items'];v=a['metrics']
        if not rows:require(st=='unavailable','无记录不能作答')
        if st in EMPTY:
            require(not items and not v,k+' 空态夹带内容')
            continue
        require(v=={f:m[f] for f in METRICS.get(k,[])},k+' 数值、日期或计数范围不符')
        require(items or v,k+' 缺少证据')
        if st=='verified':
            require(k in AUTO and v and not items,k+' 解释性内容不能自动通过')
        if k=='07.03':require(m['days']>=2,'一天不足以归纳常来时段')
        if k=='07.06':require(m['repeatCount']>=2,'整句没有重复')
        if k=='06.02':require(m['exact'] and min(m['exact'])>=2,'代表句没有重复')
        if k=='12.02':require(m['denominator']>0,'无主题依据')
        seen=set()
        for item in items:
            require(item['quotes'],k+' 缺少来源')
            for q in item['quotes']:
                x=index.get(q['ref'])
                require(x is not None and x['time']==q['time'],k+' 引文时间或定位错误')
                i,j=q['start'],q['end']
                require(i<j<=len(x['text']) and x['text'][i:j]==q['text'] and q['text'] in x['body'],k+' 原话不一致')
                require((x['id'],i,j) not in seen,k+' 复用同一证据')
                seen.add((x['id'],i,j))
                if k=='01.01':require(x==rows[0] and (len(rows)==1 or parse(rows[0]['time'])<parse(rows[1]['time'])),'首条不明')
                if k.startswith('02.') or k=='10.07':require(local(d,x).hour<5,'时间不是深夜')
                if k.startswith('06.'):
                    require(any(q['text'] in [p['label']]+p['variants'] and item['name']==p['label'] for p in r['phrases']) and q['text'] in parts(x['body']),k+' 非完整分句')
        if k=='01.02':
            require(report['answers']['01.01']['status']=='review','缺首句时不出题')
            require(len(seen)==len({q['text'] for it in items for q in it['quotes']})==2 and all(parse(q['time'])>parse(rows[0]['time']) and q['text']!=rows[0]['body'] for it in items for q in it['quotes']),'干扰项不合格')
        if k.startswith('06.') and items:
            for item in items:
                label=item['name']
                expected={x['id'] for x in rows if any(label==p['label'] and parts(x['body']) & set([label]+p['variants']) for p in r['phrases'])}
                require(len(expected)>=2,k+' 无重复依据')
                if k=='06.02':require(expected=={q['ref'] for q in item['quotes']},'同义组索引与实际消息不符')
        if k in ('05.01','05.02'):
            require(len(items)==len(seen)==1,'每一封表扬信只选一条原话')
            q=items[0]['quotes'][0]
            require(praise_score(index[q['ref']],q['text'])>0,'夸奖须由本人直接表达，保留完整语境')
            if k=='05.02':
                first=report['answers']['05.01']
                require(first['status']=='review' and first['items'],'缺少第一封表扬信')
                prev=first['items'][0]['quotes'][0]
                require(q['ref']!=prev['ref'] and identity(q['text'])!=identity(prev['text']),'夸奖重复')
            for qid,slot in report['answers'].items():
                if qid.startswith(('10.','09.','04.')):
                    require(all(other['ref']!=q['ref'] for it in slot['items'] for other in it['quotes']),'夸奖与档案或舞台复用')
        if k=='02.02':
            require(len({ref for ref,i,j in seen})>=2 and len({local(d,index[ref]).date() for ref,i,j in seen})==1,'非同夜重访')
    return C.Counter(a['status'] for a in report['answers'].values())
if __name__=='__main__':
    for name,fmt in [('messages',INPUT),('rules',RULES),('report',REPORT)]:
        (ROOT/'references'/(name+'.schema.json')).write_text(json.dumps({'$schema':'https://json-schema.org/draft/2020-12/schema',**fmt},ensure_ascii=False,indent=1)+'\n')

