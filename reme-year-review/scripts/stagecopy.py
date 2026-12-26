"""Select reviewed material by comic payoff. Never publish proof excerpts via this module."""
from datetime import datetime
from zoneinfo import ZoneInfo

def night_return(quotes, timezone):
    """Only for the three-message motif. Do not invent missing times or merge different nights."""
    if len(quotes)!=3 or len({x['ref'] for x in quotes})!=3 or len({x['text'] for x in quotes})!=1:
        return None
    times=[datetime.fromisoformat(x['time'].replace('Z','+00:00')) for x in quotes]
    if any(t.tzinfo is None for t in times):return None
    times=sorted(t.astimezone(ZoneInfo(timezone)) for t in times)
    if len({t.date() for t in times})!=1 or times[-1].hour>=5:return None
    first,second,third=[t.strftime('%H:%M') for t in times]
    if len({first,second,third})!=3:return None
    s=quotes[0]['text']
    if not s.strip():return None
    noun='这三个字' if len(s)==3 else '这句话'
    return [f'{times[0].month} 月 {times[0].day} 日　凌晨',third,
        f'那晚，你第三次发来{noun}。',f'前两次是 {first} 和 {second}。',f'“{s}”']

def headlines(pool, approved, used=()):
    """Flags and scores come from editorial review, not automatic semantic inference."""
    keep=[]
    for c in pool:
        if c['proof'] not in approved or not c['proof'] or c['source'] not in ('history','live'):continue
        if not all(c.get(k) is True for k in ('safe','standalone','targets_behavior','punchline')):continue
        if any(type(c[k]) is not int or not 0<=c[k]<=3 for k in ('bite','twist','specificity')):raise ValueError('评分须在 0–3')
        if min(c['bite'],c['twist'])<2 or not c['specificity']:continue
        if not all(c[k].strip() for k in ('setup','payoff','event')):continue
        score=c['bite']*4+c['twist']*3+c['specificity']
        keep.append((score,c))
    seen=set(used);out=[]
    for score,c in sorted(keep,key=lambda x:-x[0]):
        if c['event'] in seen or c['payoff'] in seen:continue
        out.append(dict(lines=[c['setup'],c['payoff']],label=('现场加演' if c['source']=='live' else '年度吐槽'),score=score))
        seen.update([c['event'],c['payoff']])
        if len(out)==3:break
    return out

