import json,re,sys,os,subprocess,concurrent.futures as cf
D,OUT=sys.argv[1],sys.argv[2]
raw=json.load(open(D+'/raw.json'))
HEAD={'Características','Cômodos','Proximidades','Vídeo','Pontos Fortes','Mapa de Localização','Lazer','Segurança'}
def num(s):
    if not s: return None
    m=re.search(r'[\d.]+(?:,\d+)?',s); 
    return float(m.group().replace('.','').replace(',','.')) if m else None
def title_case(s):
    small={'de','da','do','das','dos','e'}
    w=s.lower().split()
    return ' '.join(x if (x in small and i) else x[:1].upper()+x[1:] for i,x in enumerate(w))
CITY_FIX={'ImbuÍ':'Imbuí'}
out=[]
for r in raw:
    tipo,rest=r['title_h1'].split(' para ',1)
    cidade=rest.split(', ',1)[1].replace(' / BA','')
    bairro=title_case(CITY_FIX.get(r.get('Bairro',''),r.get('Bairro','')))
    bairro=bairro.replace('Stiep','STIEP').replace('Imbui','Imbuí')
    desc=r.get('desc',[])
    # trim desc at section header
    for i,x in enumerate(desc):
        if x in HEAD: desc=desc[:i];break
    obs=[x for x in desc if x.startswith('Obs.') or 'SEM ÔNUS' in x]
    desc=[x for x in desc if x not in obs and not re.match(r'^(COD|CÓD)[:.]',x,re.I)]
    # recover sections from tail when parser missed
    tail=r.get('desc',[]); comodos=r['comodos']; prox=r['prox']
    if not comodos and 'Cômodos' in tail:
        i=tail.index('Cômodos')+1; comodos=[]
        while i<len(tail) and tail[i] not in HEAD: comodos.append(tail[i]); i+=1
    if not prox and 'Proximidades' in tail:
        i=tail.index('Proximidades')+1; prox=[]
        while i<len(tail) and tail[i] not in HEAD: prox.append(tail[i]); i+=1
    g=lambda *ks: next((r[k] for k in ks if k in r),None)
    area=num(g('Área Privativa','Área Útil','Área Construída','Área Total'))
    cat='apartamento' if tipo.startswith('Apartamento') else {'Studio':'studio','Casa':'casa','Casa em Condomínio':'casa-condominio','Village':'casa-condominio','Sala Comercial':'comercial','Loja Comercial':'comercial'}[tipo]
    cond=num(r.get('Condomínio')); iptu=num(r.get('IPTU'))
    o=dict(id=r['id'],code=r.get('Código',''),slug=r['slug'],finalidade=r['finalidade'],tipo=tipo,categoria=cat,
        cidade=cidade,bairro=bairro,endereco=r.get('Endereço',''),preco=num(r.get('price')),
        quartos=g('Dormitório','Dormitórios') or 0,suites=g('Suíte','Suítes') or 0,banheiros=g('Banheiro','Banheiros') or 0,
        vagas=g('Vaga','Vagas') or 0,area=area,areaTotal=num(r.get('Área Total')),condominio=cond,iptu=iptu,
        descricao=desc,caracteristicas=r['caract'],comodos=comodos,proximidades=prox,lazer=r['lazer'],
        nImgs=len(r['images']),remote=r['images'],
        url='https://www.planetaimoveis.net/imovel/'+r['id']+'/'+r['slug'])
    out.append(o)
# images
os.makedirs(OUT+'/assets/img/imoveis',exist_ok=True)
NLOCAL=6
jobs=[]
for o in out:
    dd=f"{OUT}/assets/img/imoveis/{o['id']}"; os.makedirs(dd,exist_ok=True)
    for i,u in enumerate(o['remote'][:NLOCAL]): jobs.append((u,f'{dd}/{i+1}.webp',1400,60))
    if o['remote']: jobs.append((o['remote'][0],f'{dd}/card.webp',820,62))
def run(j):
    u,f,w,q=j
    if os.path.exists(f): return
    tmp=f+'.jpg'
    subprocess.run(['curl','-sL',u,'-o',tmp])
    subprocess.run(['convert',tmp,'-resize',f'{w}x>','-strip','-quality',str(q),f])
    os.remove(tmp)
with cf.ThreadPoolExecutor(12) as ex: list(ex.map(run,jobs))
for o in out:
    o['imgs']=[f"assets/img/imoveis/{o['id']}/{i+1}.webp" for i in range(min(NLOCAL,len(o['remote'])))]+o['remote'][NLOCAL:]
    o['card']=f"assets/img/imoveis/{o['id']}/card.webp"
    del o['remote']
json.dump(out,open(D+'/imoveis.json','w'),ensure_ascii=False,indent=1)
print(len(out))
