"""Read only explicitly authorised local exports. No account lookup or network."""
import argparse, datetime as dt, json, os, re
from pathlib import Path
from zoneinfo import ZoneInfo
from contract import parse, rows_for, require, ROOT

def authored(obj,source):
    if source=='codex':
        p=obj.get('payload') or {}
        if obj.get('type')=='event_msg' and p.get('type')=='user_message':
            return p.get('message')
    elif obj.get('type')=='user' and not obj.get('isSidechain') and not obj.get('isMeta'):
        m=obj.get('message',{})
        if m.get('role')!='user':return
        c=m.get('content')
        if isinstance(c,str):return c
        if isinstance(c,list) and len(c)==1 and c[0].get('type')=='text':return c[0].get('text')

def collect(paths,source,year,zone,until):
    z=ZoneInfo(zone); bound=parse(until)
    require(bound.tzinfo,'截止时间需有时区')
    files=set()
    for p in paths:
        require(p.exists() and not p.is_symlink(),'请指定已授权的 JSONL 文件或目录')
        for f in ([p] if p.is_file() else p.rglob('*.jsonl')):
            if f.is_file() and f.suffix=='.jsonl' and not f.is_symlink() and not f.name.startswith('.'):
                files.add(f.resolve())
    rows=[]; warnings=0; seen=set();threads={}
    for f in sorted(files):
        with f.open(encoding='utf8') as stream:
            sid=str(f)
            for line in stream:
                try:
                    o=json.loads(line)
                    if source=='codex' and o.get('type')=='session_meta':
                        sid=o.get('payload',{}).get('id') or sid
                    text=authored(o,source)
                    if not isinstance(text,str) or not text.strip():continue
                    if re.search(r'^\s*(?:<|# AGENTS\.md|# Files mentioned|## My request for Codex:)|<environment_context>|<codex_delegation>',text):continue
                    t=parse(o['timestamp'])
                    if t.tzinfo is None:raise ValueError()
                    if t>=bound or t.astimezone(z).year!=year:continue
                    session=(o.get('sessionId') or sid) if source=='claude' else sid
                    key=(session,t,text)
                    if key in seen:continue
                    seen.add(key)
                    thread=threads.setdefault(session,'t'+str(len(threads)+1))
                    rows.append(dict(id='m'+str(len(rows)+1),thread=thread,time=t.isoformat(),role='user',origin='authored',text=text,body=text))
                except (KeyError,TypeError,ValueError,AttributeError):warnings+=1
    d=dict(version='1.0',source=source,year=year,timezone=zone,coverage='partial' if rows else 'unavailable',until=bound.isoformat(),messages=rows)
    rows_for(d)
    return d,warnings

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('paths',type=Path,nargs='+')
    p.add_argument('--source',required=True,choices=['codex','claude'])
    p.add_argument('--year',type=int,required=True)
    p.add_argument('--timezone',required=True)
    p.add_argument('--until',default=dt.datetime.now(dt.timezone.utc).isoformat())
    p.add_argument('--out',type=Path,required=True)
    a=p.parse_args()
    require(not a.out.resolve().is_relative_to(ROOT),'请将私有输入放在技能目录外')
    d,skip=collect(a.paths,a.source,a.year,a.timezone,a.until)
    with os.fdopen(os.open(a.out,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600),'w',encoding='utf8') as f:
        json.dump(d,f,ensure_ascii=False)
    print('用户消息',len(d['messages']),'格式异常行',skip,'覆盖范围',d['coverage'])

