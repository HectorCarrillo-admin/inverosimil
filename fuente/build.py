"""Convierte las tablas .txt en docs/data/vocab.js y revisa que estén bien formadas."""
import re, json, pathlib
R=pathlib.Path(__file__).parent
G=[];errs=[];ids=set()
for f in ['verbos','sustantivos','sustantivos2','funciones']:
    for n,l in enumerate((R/f'{f}.txt').read_text(encoding='utf8').splitlines(),1):
        if not l.strip(): continue
        if l[0]=='#':
            i,t,s=l[2:].split('|'); G.append(dict(id=i,t=t,s=s,w=[])); continue
        p=l.split('|')
        if len(p)!=4: errs.append((f,n,l)); continue
        en,pr,es,a=p
        if a.startswith('Unión') and '*' not in a: a=a.rstrip('.')+' = *'+es.split(' (')[0].split(',')[0]+'*.'
        if a and (not re.search(r'\*[^*]+\*',a) or not re.search(r'_[^_]+_',a) or a.count('_')%2 or a.count('*')%2): errs.append((f,n,a))
        if ' ' not in en and len(re.findall('[aeiouáéíóú]',re.sub(r'\([a-z]+\)','a',pr).replace('_','')))>1 and not re.search('[áéíóú]',pr) and '(ao)' not in pr and '(ae)' not in pr and '(eo)' not in pr and not re.search('(ai|ei|ou|au|oi|iu|io|ie|ua)',pr): errs.append((f,n,'tilde?',en,pr))
        k=G[-1]['id']+'-'+re.sub('[^a-z]+','-',en.lower()).strip('-')
        if k in ids: errs.append((f,n,'dup',k))
        ids.add(k); G[-1]['w'].append([k,en,pr,es,a])
print(len(G),'tablas',sum(len(g['w']) for g in G),'palabras;',sum(1 for g in G for w in g['w'] if not w[4]),'muy parecidas')
for e in errs: print('ERR',e)
(R.parent/'docs/data/vocab.js').write_text('// Generado por fuente/build.py. No editar a mano.\nexport const TABLAS='+json.dumps(G,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
