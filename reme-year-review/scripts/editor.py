"""v1.1: editorial judgements are supplied by the reviewer. No raw ledger in the view model."""
import re,json,sys
from contract import verify,require,QS,local
from check import read

def plan(d,r,report,edits):
    verify(d,r,report)
    answers=report['answers']; groups={}; proposals=[]; used=set(); skipped=[]
    rows={m['id']:m for m in d['messages']}
    for ix,e in enumerate(edits['choices']):
        k=e['qid']; i=e['item']
        require(k in QS and k.startswith('10.') and type(i)==int and 0<=i<len(answers[k]['items']),'没有对应的档案材料')
        require(answers[k]['status']=='review','仅处理核对过来源的候选')
        item=answers[k]['items'][i]
        require(len(item['quotes'])==1,'档案每个瞬间单独核对')
        q=item['quotes'][0]; raw=q['text']; ref=q['ref']
        require(e['sourceText']==raw and e['sourceTime']==q['time'] and e['ref']==ref,'材料已换，请重新审阅')
        if e['fit']=='skip' or e.get('safe') is not True or e.get('contextOK') is not True:
            skipped.append([k,i]);continue
        require(e['fit'] in ('direct','angle','moment'),'未知口吻')
        require(e['event'].strip() and e['basis'].strip() and e['comment'].strip(),'缺少事件、依据或点评')
        require(all(type(e[x]) is bool for x in ('standalone','specific','spark','exportOK')),'分享判断缺项')
        # No invented direct speech or unsupported claims of frequency in copy.
        require(not re.search(r'[「」“”"]|你总是|你每次|你从不|你一定|你果然是|一年里最|你曾说|你说过',e['comment']),'请改成小黑自己的当下感想')
        if re.search(r'https?://|/Users/|\d{7,}|[\w.-]+@|密码|身份证|手机号|住址',raw+e['comment']):
            skipped.append([k,i]);continue
        if ref in used or e['event'] in used or raw in used or len(groups.get(k,[]))>=2:continue
        used.update([ref,e['event'],raw])
        row=dict(event=e['event'],quote=raw,day=local(d,rows[ref]).date().isoformat(),comment=e['comment'],fit=e['fit'],
                 exportable=e['exportOK'],title=e['title'],label=e['label'])
        group=groups.setdefault(k,[])
        require(not group or all(row[t]==group[0][t] for t in ('title','label')),'同卡标题不一致')
        group.append(row)
        # Rank, never discard a good private memory for a low sharing score.
        if e['exportOK'] and e['standalone']:
            score=2*e['specific']+2*e['spark']+int(len(raw)<=26)
            proposals.append((-score,ix,k,len(group)-1))
    pick=[];seen=set()
    for neg,_,k,i in sorted(proposals):
        if k not in seen and len(pick)<3:
            pick.append(dict(qid=k,index=i));seen.add(k)
    return dict(groups=groups,sharePreview=pick,skipped=skipped)
if __name__=='__main__':
    if len(sys.argv)!=5:sys.exit('editor.py messages.json rules.json report.json decisions.json')
    print(json.dumps(plan(*(read(p) for p in sys.argv[1:])),ensure_ascii=False,indent=2))

