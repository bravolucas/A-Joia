"""Gera referências agregadas a partir dos CSVs já usados no dossiê.
Uso: python scripts/referencias-disciplina-historia.py DIRETORIO_CSV SAIDA_JSON
Não ajusta o motor nem mistura a amostra 2022/23 com a validação 2023/24.
"""
import csv,hashlib,json,sys
from pathlib import Path
origem=Path(sys.argv[1]);destino=Path(sys.argv[2]);amostras=[]
for liga,nome,partidas in [('D1','Bundesliga',306),('SP1','La Liga',380)]:
 for temporada in ['2223','2324']:
  p=origem/f'{liga}-{temporada}.csv'
  rows=list(csv.DictReader(p.open(encoding='utf-8-sig')))
  assert len(rows)==partidas
  assert len({(r['HomeTeam'],r['AwayTeam']) for r in rows})==partidas
  chaves=['FTHG','FTAG','HS','AS','HST','AST','HY','AY','HR','AR']
  assert all(r.get(k,'').isdigit() for r in rows for k in chaves)
  medias={k:sum(int(r[k]) for r in rows)/partidas for k in chaves}
  amostras.append({'liga':nome,'arquivo':p.name,'temporada':temporada,'papel':'referencia' if temporada=='2223' else 'validacao_temporal','partidas':partidas,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'medias_por_jogo':medias})
relatorio={'versao':1,'fontes':['https://www.football-data.co.uk/germanym.php','https://www.football-data.co.uk/spainm.php','https://www.football-data.co.uk/notes.txt'],'partidas':sum(a['partidas'] for a in amostras),'observacao':'HY/AY são amarelos; HR/AR são vermelhos. Os agregados não permitem estimar o efeito causal da expulsão nem a sanção de uma competição. Campos de odds não são utilizados.','amostras':amostras}
destino.write_text(json.dumps(relatorio,ensure_ascii=False,indent=2)+'\n')
print(f'{relatorio["partidas"]} partidas; {destino}')
