"""Build a fresh, private RE:ME fact base. No platform discovery or retrieval."""
import argparse
import json
from pathlib import Path
from check import read
from contract import ROOT, baseline, require, verify

def prepare_run(messages, rules, destination):
    data, config = read(messages), read(rules)
    report = baseline(data, config)
    counts = verify(data, config, report)
    layout = read(ROOT/'assets/layout.json')
    require(layout == dict(stage='A', page='D', share='C'), '版式配置和定版不一致')
    dest = Path(destination).resolve()
    require(not dest.is_relative_to(ROOT), '输出请放到 Skill 包之外的本次私有目录')
    dest.mkdir(mode=0o700, parents=True, exist_ok=False)
    for name, obj in [('report',report),('layout',layout)]:
        path=dest/(name+'.json')
        with path.open('x', encoding='utf-8') as out:
            path.chmod(0o600)
            json.dump(obj,out,ensure_ascii=False,indent=2)
            out.write('\n')
    return dict(questions=sum(counts.values()),status=counts,layout=layout)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for key in ('messages','rules','destination'):
        parser.add_argument(key)
    args=parser.parse_args()
    try:
        print(json.dumps(prepare_run(**vars(args)),ensure_ascii=False))
    except FileExistsError:
        parser.error('输出目录已存在，请为这次生成使用新目录。')
    except (ValueError,KeyError,OSError,OverflowError) as e:
        parser.error(str(e))
