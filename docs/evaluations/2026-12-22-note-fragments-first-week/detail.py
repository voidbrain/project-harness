# Reads before.json and after.json of replay.py: rates per landed PR, and the sections where record conflicts sit.
import json,subprocess,os,re,collections,sys
gd=subprocess.check_output(['git','-C',sys.argv[1],'rev-parse','--path-format=absolute','--git-common-dir'],text=True).strip()
env={**os.environ,'GIT_OBJECT_DIRECTORY':os.path.abspath('obj'),'GIT_ALTERNATE_OBJECT_DIRECTORIES':gd+'/objects'}
g=lambda *a:subprocess.run(['git','--git-dir',gd,'--attr-source=4b825dc642cb6eb9a060e54bf8d69288fbee4904',*a],capture_output=True,text=True,env=env,errors='replace').stdout
for w in ['before','after']:
    R=json.load(open(w+'.json'))
    prs=sum(r['kind']=='train-member' for r in R)+sum(r['kind']=='landing' and '/train/' not in r['subject'] for r in R)
    C=[r for r in R if r['files']]
    isrec=lambda f:f.startswith('docs/work/') or f=='docs/STYLE-GUIDE.md' or f.startswith('docs/archive/')
    only=[r for r in C if all(isrec(f) for f in r['files'])]
    sec=collections.Counter();notes=0;notesonly=0;files=collections.Counter()
    for r in C:
        md=[f for f in r['files'] if re.match(r'docs/work/records/.*\.md$',f)]
        if not md: continue
        ps=g('rev-list','--parents','-n1',r['h']).split()[1:]
        tree=g('merge-tree','--write-tree','--no-messages',*ps).split('\n')[0]
        heads=set()
        for f in md:
            files[f.split('/')[-1]]+=1;head='top'
            t=g('show',tree+':'+f)
            if '<<<<<<<' not in t: heads.add('deleted/renamed')
            for l in t.split('\n'):
                if l.startswith('## '): head=l[3:]
                if l.startswith('<<<<<<<'): heads.add(head)
        sec.update(heads); 
        if 'Notes' in heads: notes+=1
        if heads=={'Notes'} and len(md)==len(r['files']): notesonly+=1
    days=collections.Counter(r['date'][5:10] for r in C)
    print(w,'landed PRs',prs,'| conflicted merges',len(C),'= %.2f per PR'%(len(C)/prs),'| only shared records/style/log:',len(only),'%.2f'%(len(only)/prs),'| with Notes conflict',notes,'%.2f'%(notes/prs),'| nothing but Notes',notesonly)
    print('  sections',dict(sec),'\n  top files',files.most_common(6),'\n  per day',dict(sorted(days.items())))
    cc=collections.Counter()
    for r in C:
        for k,p in [('record md',r'docs/work/records/.*md$'),('step json',r'docs/work/tasks/'),('style',r'docs/STYLE-GUIDE.md$'),('log',r'docs/archive/')]:
            if any(re.match(p,f) for f in r['files']): cc[k]+=1
        if any(not f.startswith('docs/') and not f.endswith('.md') for f in r['files']): cc['code']+=1
    print('  per 100 PRs',{k:round(100*v/prs,1) for k,v in cc.items()},dict(cc))
