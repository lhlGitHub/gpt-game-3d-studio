"""Portable, bounded puzzle planner. No external service calls."""
import collections, json, base64, hashlib, re
from pathlib import Path
from assets5 import collect
ROOT=Path(__file__).resolve().parents[1]
A=ROOT/'assets'
DIRS={'ArrowRight':(1,0),'ArrowUp':(0,-1),'ArrowLeft':(-1,0),'ArrowDown':(0,1)}
def solve(rows,reverse=False):
    tiles={(x,y):v for y,line in enumerate(rows) for x,v in enumerate(line) if v not in '. '}
    start=next(p for p,q in tiles.items() if q=='S')
    count=sum(q=='*' for q in tiles.values())
    state=(*start,False,())
    q=collections.deque([(state,[])])
    seen={state}
    while q and len(seen)<100000:
        (x,y,opened,bag),history=q.popleft()
        for key in list(DIRS)[::-1 if reverse else 1]:
            dx,dy=DIRS[key]
            xx,yy=x+dx,y+dy
            v=tiles.get((xx,yy))
            if not v or (v=='=' and not opened) or (v=='L' and len(bag)!=count):continue
            got=tuple(sorted(set(bag)|{yy*100+xx})) if v=='*' else bag
            pos=(xx,yy,opened^(v=='!'),got)
            if pos in seen:continue
            seen.add(pos)
            path=history+[dict(key=key,x=xx,z=yy,open=pos[2],got=list(got),tile=v)]
            if v=='L':return path
            q.append((pos,path))
    return None

def plan(brief,repair=True):
    if not isinstance(brief.get('title'),str) or not brief['title'].strip():raise ValueError('title required')
    if not isinstance(brief.get('subtitle',''),str):raise ValueError('subtitle must be text')
    brief.setdefault('subtitle','')
    brief.setdefault('ending','完成')
    brief.setdefault('seed',1)
    if brief.get('filmHeight',1080) not in (720,1080):raise ValueError('filmHeight must be 720 or 1080')
    if brief.get('genre','sky')!='sky':
        from genres import plan_scenario
        return plan_scenario(brief)
    levels=brief['levels']
    if not 1<=len(levels)<=9:raise ValueError('1 to 9 chapters')
    routes=[];repairs=[]
    for i,lev in enumerate(levels):
        rows=lev['rows'];text=''.join(rows)
        if (len(rows)>8 or len(rows)<3 or not 3<=len(rows[0])<=9 or len(set(map(len,rows)))!=1 or
            set(text)-set(' .SL_!=*') or text.count('S')!=1 or text.count('L')!=1 or not 1<=text.count('*')<=8 or
            lev['biome'] not in [0,1,2] or not lev['hint'] or not lev['name']):raise ValueError('invalid level '+str(i))
        path=solve(rows)
        if not path and repair:
            candidates=[]
            for y,line in enumerate(rows):
                for x,c in enumerate(line):
                    if c not in '. ':continue
                    new=rows[:];new[y]=line[:x]+'_'+line[x+1:]
                    possible=solve(new)
                    if possible and ('=' not in text or any(p['tile']=='=' for p in possible)):
                        candidates.append((len(possible),x,y,new,possible))
            if candidates:
                _,x,y,rows,path=max(candidates)
                lev['rows']=rows
                repairs.append(dict(stage=i,x=x,z=y,action='add one paving tile to unblock level'))
        if not path:raise ValueError('unreachable chapter '+str(i)+'; revise rows or switch logic')
        lev['par']=len(path)
        # Exercise a non-optimal branch, including a real wasted turn, on the second pass.
        alt=solve(rows,True)
        start=next((x,y) for y,line in enumerate(rows) for x,tile in enumerate(line) if tile=='S')
        for k,(dx,dy) in DIRS.items():
            xx,yy=start[0]+dx,start[1]+dy
            if 0<=xx<len(rows[0]) and 0<=yy<len(rows) and rows[yy][xx]=='_':
                back=next(m for m,v in DIRS.items() if v==(-dx,-dy))
                alt=[dict(key=k,x=xx,z=yy,open=False,got=[],tile='_'),dict(key=back,x=start[0],z=start[1],open=False,got=[],tile='S')]+alt
                break
        different=[(p['x'],p['z']) for p in path if p['tile']=='*'] != [(p['x'],p['z']) for p in alt if p['tile']=='*']
        routes.append(dict(path=path,alternative=alt,par=len(path),differentPickupOrder=different))
    return dict(routes=routes,repairs=repairs)

def game_html(brief,project,models,media):
    if brief.get('genre','sky')!='sky':
        from genres import scenario_html
        return scenario_html(brief,project,models,media,A)
    data={k:brief[k] for k in ('title','subtitle','levels','ending','seed','exposure','dpr','shadow','filmHeight') if k in brief}
    data['id']=hashlib.sha256(json.dumps(data,sort_keys=True).encode()).hexdigest()[:14]
    data['embedded']={role:base64.b64encode(p.read_bytes()).decode() for role,p in models}
    if media.exists():data['music']='data:audio/mpeg;base64,'+base64.b64encode(media.read_bytes()).decode()
    def source(name):
        p=project/'src'/name
        return (p if p.exists() else A/'sky'/name).read_text()
    actors=source('actors.js').replace('export function','function')
    combined=source('world.js').replace('export function','function')+'\nconst {courier,beacon,letter}=(()=>{\n'+actors+'\nreturn {courier,beacon,letter}})()'
    vendor=(A/'three-kit.js').read_text()+'\n/*\n'+(A/'THREE-LICENSE.txt').read_text()+'\n*/\n'
    template=source('shell.html')
    parts={'KIT':vendor,'DATA':json.dumps(data,ensure_ascii=False).replace('<','\\u003c'),'MODELS':combined,'PLAY':source('play.js')}
    for k in parts:
        if template.count('/*'+k+'*/')!=1: raise ValueError('missing or duplicate template marker '+k)
    return re.sub(r'/\*(KIT|DATA|MODELS|PLAY)\*/',lambda m:parts[m[1]].replace('</script','<\\/script'),template)

def starter(idea,chapters=3):
    """Deterministic local variation. Semantic authorship belongs to the calling GPT."""
    import random
    if not 1<=chapters<=9:raise ValueError('1 to 9 chapters')
    data=json.loads((A/'sky'/'sample.json').read_text())
    data['idea']=idea
    data['seed']=int(hashlib.sha256(idea.encode()).hexdigest()[:8],16)
    rng=random.Random(data['seed'])
    named=re.search('《([^》]{1,14})》',idea)
    if named:data['title']=named[1];data['subtitle']=''
    result=[]
    for i in range(chapters):
        base=data['levels'][i%3]
        rows=base['rows']
        pool=[(x,y) for y,r in enumerate(rows) for x,t in enumerate(r) if t in '*_']
        best=None
        for attempt in range(16):
            cells=rng.sample(pool,min(2+i,6,len(pool)))
            fresh=[''.join(('*' if (x,y) in cells else '_') if c in '*_' else c
                           for x,c in enumerate(row)) for y,row in enumerate(rows)]
            path=solve(fresh)
            if path and (best is None or len(path)>best[0]):best=(len(path),fresh)
        if not best:raise ValueError('No valid layout')
        loc=['雨后花园','夕照渡口','蓝夜回廊','种子图书馆','旧日船坞','织星台','北境花房','珊瑚塔','极光港'][i]
        result.append(dict(base,name=loc,caption=loc,rows=best[1],hint=base['hint'] if i%3 else '收集发光的信件，抵达红顶信塔。',
                           message='信号从下一座岛传来。还有 '+str(chapters-i-1)+' 站。'))
    data['levels']=result
    data['seconds']=max(30,12*chapters,(sum(len(solve(l['rows']))*8+30 for l in result)+71)//24)
    return data

def lens(genre,i,j,final,last):
    """Start/end yaw, pitch, zoom, subject weight and look-at height for one shot."""
    if genre!='sky':
        return {
            'slalom':[(.02,.16,.75,.66,1.04,1.15,.18,.28),(-.22,-.06,.53,.7,1.45,1.25,.78,.42),(.18,.03,.68,.49,1.2,1.56,.74,.36)],
            'duel':[(.41,.2,.53,.42,1.02,1.28,0,1.12),(-.25,.05,.31,.4,1.61,1.49,.18,1.28),(.06,.32,.45,.28,1.25,1.65,.23,1.25)],
            'garden':[(.62,.35,.72,.56,1,1.15,0,1.05),(-.21,.06,.52,.76,1.52,1.41,.6,1.06),(.16,.5,.68,.46,1.33,1.54,.45,1.21)]
        }[genre][j]
    if i==0 and j==0:return (.28,.7,.205,.48,4.75,2.1,1,.95)
    if last:return (.71,.83,.47,.29,2.16,3.98,1,1.2)
    if final:return (.59,.22,.46,.32,1.56,2.57,.96,1.3) if i%2 else (.67,.26,.56,.39,1.32,2.15,.84,1.22)
    if j==0:return (.07,.45,.69,.52,1,1.26,.19,.16) if i%2 else (.55,.29,.64,.56,1.04,1.19,.12,.02)
    return (-.42,.16,.53,.46,2.17,1.79,.92,.79) if i%2 else (-.3,.07,.64,.49,1.83,1.66,.94,.76)

def shots(routes,seconds,genre='sky'):
    # Budget time by action count, reserve handles before the first move and after delivery.
    total=round(seconds*24)
    floor=[len(r['path'])*8+30 for r in routes]
    floor[-1]+=48
    if total<sum(floor): raise ValueError(f'Extend film to at least {(sum(floor)+23)//24} seconds')
    extra=total-sum(floor);result=[];offset=0
    for i,r in enumerate(routes):
        path=r['path'];steps=len(path)
        n=floor[i]+int(extra*(i+1)/len(routes))-int(extra*i/len(routes))
        safe=n-30-(48 if i==len(routes)-1 else 0)
        frames=[12+safe*j//steps for j in range(steps)]
        if i==len(routes)-1 and frames[-1]+8>n-42: raise ValueError('title overlaps delivery')
        events=[(frames[j],p['tile']) for j,p in enumerate(path) if p['tile'] in '*!L']
        marks=[0,n]
        for ratio in (.25,.68):
            anchor=min(events,key=lambda e:abs(e[0]-n*ratio))[0]
            cut=anchor-4
            if min(abs(cut-m) for m in marks)>=min(42,n*.2):marks.append(cut)
        marks.sort()
        for j,(f,e) in enumerate(zip(marks,marks[1:])):
            kind=['reveal','tracking','approach'][min(j,2)]
            yaw,end_yaw,el,end_el,zoom,end_zoom,follow,height=lens(genre,i,j,e==n,e==n and i==len(routes)-1)
            result.append(dict(first=offset+f,end=offset+e,stage=i,name=kind,angle=yaw,drift=end_yaw-yaw,el=el,
                endEl=end_el,follow=follow,height=height,zoom=zoom,endZoom=end_zoom,final=e==n,keys={m-f:p['key'] for m,p in zip(frames,path) if f<=m<e},
                triggers=[dict(frame=offset+m,contact=offset+m+6,tile=v) for m,v in events if f<=m<e]))
        offset+=n
    return result
