"""Check an existing report against authorized normalized messages and an independent rules file."""
from contract import *
import sys
def read(p):
    def pairs(xs):
        require(len(dict(xs))==len(xs),'JSON 中有重名字段')
        return dict(xs)
    return json.loads(Path(p).read_text(encoding='utf-8'),object_pairs_hook=pairs)
if __name__=='__main__':
    if len(sys.argv)!=4:sys.exit('python3 check.py messages.json rules.json report.json')
    try:
        counts=verify(*(read(p) for p in sys.argv[1:]))
        print('校验完成。仅 verified 可用于事实展示，review 不得展示。')
        print(json.dumps(counts,ensure_ascii=False))
    except (KeyError,ValueError,OSError,OverflowError) as error:
        sys.exit('拒绝输出。'+str(error))

