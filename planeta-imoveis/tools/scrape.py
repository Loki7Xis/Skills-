import re,html,json,sys,subprocess,os,concurrent.futures as cf
D=sys.argv[1]
home=open(D+'/mobile.html','rb').read().decode('latin-1')
links=sorted(set(re.findall(r'href="(/imovel/\d+/[^"]+)"',home)))
os.makedirs(D+'/det',exist_ok=True)
def get(l):
    id=l.split('/')[2]; f=f'{D}/det/{id}.html'
    if not os.path.exists(f):
        subprocess.run(['curl','-sL','-A','Mozilla/5.0','https://www.planetaimoveis.net'+l,'-o',f])
    return l,f
with cf.ThreadPoolExecutor(8) as ex: res=list(ex.map(get,links))
EMO=re.compile('[\U0001F000-\U0001FFFF☀-➿⬀-⯿️‍㈀-㋿←-⇿⌀-⏿■-◿]')
out=[]
for l,f in res:
    s=open(f,'rb').read().decode('latin-1')
    h1=re.search(r'<h1 class="info__title">(.*?)</h1>',s)
    if not h1: continue
    imgs=[]
    for u in re.findall(r'class="item-lista" src="([^"]+)"',s):
        if u not in imgs: imgs.append(u)
    t=re.sub(r'<script.*?</script>|<style.*?</style>','',s,flags=re.S)
    t=html.unescape(re.sub(r'<[^>]+>','\n',t))
    L=[x.strip() for x in t.split('\n') if x.strip()]
    try: a=L.index('Compartilhar:'); b=L.index('Central de Negócios')
    except ValueError: continue
    B=L[a+1:b]
    d={'id':l.split('/')[2],'slug':l.split('/')[3],'title_h1':html.unescape(h1.group(1)),'images':imgs}
    d['finalidade']='locacao' if '-locacao-' in l else 'venda'
    # price
    for x in B:
        if x.startswith('R$'): d['price']=x; break
    def after(lbl):
        if lbl in B: i=B.index(lbl); return B[i+1]
    for k in ['Código:','Endereço:','Bairro:','Área Total:','Área Construída:','Área Terreno:','Área Privativa:','Área Útil:','IPTU','Condomínio','Valor por m²:']:
        v=after(k)
        if v: d[k.strip(':')]=v
    for k in ['Dormitórios','Dormitório','Suítes','Suíte','Banheiros','Banheiro','Vagas','Vaga','Salas','Sala']:
        if k in B:
            i=B.index(k)
            if i>0 and B[i-1].isdigit(): d[k.rstrip('s') if k.endswith('s') and k not in('Banheiros',) else k]=int(B[i-1])
    if 'Descrição do Imóvel' in B:
        i=B.index('Descrição do Imóvel'); j=B.index('Características') if 'Características' in B else len(B)
        for stop in ['Características','Vídeo','Pontos Fortes','Mapa de Localização']:
            if stop in B[i:]: j=min(j,B.index(stop,i))
        d['desc']=[EMO.sub('',x).strip(' -–•') for x in B[i+1:j]]
        d['desc']=[x for x in d['desc'] if x]
        rest=B[j:]
        def section(name,nxt):
            if name not in rest: return []
            i=rest.index(name)+1; o=[]
            while i<len(rest) and rest[i] not in nxt: o.append(rest[i]); i+=1
            return o
        stops={'Características','Cômodos','Proximidades','Vídeo','Pontos Fortes','Mapa de Localização','Lazer','Segurança','Condomínio'}
        d['caract']=section('Características',stops)
        d['comodos']=section('Cômodos',stops)
        d['prox']=section('Proximidades',stops)
        d['lazer']=section('Lazer',stops)
        d['seg']=section('Segurança',stops)
        if 'Mapa de Localização' in rest: d['mapa']=rest[rest.index('Mapa de Localização')+1]
    out.append(d)
json.dump(out,open(D+'/raw.json','w'),ensure_ascii=False,indent=1)
print(len(links),len(out))
