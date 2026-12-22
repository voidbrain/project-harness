# Dated notes added under "## Notes" of a record that already existed (pure additions only), against note fragments.
import subprocess,re,sys,collections
repo,since,until=sys.argv[1:4]
g=lambda *a:subprocess.run(['git','-C',repo,*a],capture_output=True,text=True,errors='replace').stdout
o=g('log','--no-merges','--since='+since,'--until='+until,'--format=@@%H %cI','--unified=0','-p','--no-renames','origin/main','--','docs/work/notes','docs/work/records/*.md')
cand=[];frag=[];h=f=None;new=pure=False;ln=0
for l in o.split('\n'):
    m=re.match(r'@@([0-9a-f]{40}) (\S+)',l)
    if m: h,d=m[1],m[2][:10];continue
    if l.startswith('diff --git'): f=l.split(' b/')[-1];new=False;continue
    if l.startswith('new file'):
        new=True
        if f.startswith('docs/work/notes/'): frag.append((h,d,f))
        continue
    m=re.match(r'@@ -\d+(?:,(\d+))? \+(\d+)',l)
    if m: pure=m[1]=='0';ln=int(m[2]);continue
    if l.startswith('+') and not l.startswith('+++'):
        if not new and pure and f.startswith('docs/work/records/') and re.match(r'\+(- )?(\*\*)?20\d\d-\d\d-\d\d',l): cand.append((h,d,f,ln))
        ln+=1
inl=[]
for h,d,f,ln in cand:
    t=g('show',h+':'+f).split('\n')
    head=next((x for x in reversed(t[:ln]) if x.startswith('## ')),'')
    if head.strip()=='## Notes': inl.append((h,d,f))
fr={x[2].split('/')[3] for x in frag}
print(since[:10],'fragments',len(frag),'in',len({x[0] for x in frag}),'commits | inline notes',len(inl),'in',len({x[0] for x in inl}),'commits,',len({x[2] for x in inl}),'records | share of notes as fragments %.0f%%'%(100*len(frag)/max(1,len(frag)+len(inl))))
c=collections.Counter(x[1] for x in inl);k=collections.Counter(x[1] for x in frag)
print('  '+'; '.join(f'{d[5:]}: {k[d]}/{c[d]}' for d in sorted(set(c)|set(k))))
