# Replays the merges on origin/main in a window with `git merge-tree`; prints counts per kind of merge and file class.
import subprocess,sys,os,json,collections
repo,since,until,out=sys.argv[1:5]
gd=subprocess.check_output(['git','-C',repo,'rev-parse','--path-format=absolute','--git-common-dir'],text=True).strip()
env={**os.environ,'GIT_OBJECT_DIRECTORY':os.path.abspath('obj'),'GIT_ALTERNATE_OBJECT_DIRECTORIES':gd+'/objects'}
EMPTY='4b825dc642cb6eb9a060e54bf8d69288fbee4904'
def git(*a,ok=(0,)):
    r=subprocess.run(['git','--git-dir',gd,'--attr-source='+EMPTY,*a],capture_output=True,text=True,env=env)
    if r.returncode not in ok: raise SystemExit(r.stderr[:500])
    return r
fp=set(git('rev-list','--first-parent','origin/main').stdout.split())
rows=[]
for l in git('log','--merges','--since='+since,'--until='+until,'--format=%H%x09%P%x09%cI%x09%s','origin/main').stdout.splitlines():
    h,ps,d,s=l.split('\t',3); ps=ps.split()
    if len(ps)!=2: continue
    kind='landing' if h in fp else 'train-member' if '(merge train)' in s else 'main-into-branch' if ('main' in s) else 'other'
    r=git('merge-tree','--write-tree','--name-only','--no-messages',*ps,ok=(0,1))
    files=[f for f in r.stdout.split('\n')[1:] if f] if r.returncode==1 else []
    rows.append(dict(h=h,date=d,kind=kind,subject=s,files=files))
json.dump(rows,open(out,'w'))
def cls(f):
    if f.startswith('docs/work/records/') and f.endswith('.md'): return 'record md'
    if f.startswith('docs/work/records/'): return 'record json'
    if f.startswith('docs/work/tasks/'): return 'step json'
    if f.startswith('docs/work/notes/'): return 'note fragment'
    if f=='docs/STYLE-GUIDE.md': return 'STYLE-GUIDE.md'
    if f.startswith('docs/style-guide/'): return 'style entry'
    if f.startswith('docs/archive/'): return 'archive/log'
    if f=='docs/BACKLOG.md': return 'ledger'
    if f.startswith('docs/') or f.endswith('.md'): return 'other docs'
    return 'code/other'
print(since,until,'merges',len(rows))
for k in ['landing','train-member','main-into-branch','other']:
    R=[r for r in rows if r['kind']==k]; C=[r for r in R if r['files']]
    c=collections.Counter(x for r in C for x in {cls(f) for f in r['files']})
    print(k,len(R),'conflicted',len(C),dict(c))
