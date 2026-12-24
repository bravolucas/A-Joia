// Fotografia da abertura de 2027, nunca uma regra de progressão de temporadas fictícias.
// CBF: acessos da Série B (playoffs), composição da Série B e expansão da Série C.
// https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro-serie-b/a/fortaleza-e-vila-nova-garantem-acesso-a-serie-a-de-2027
// https://ge.globo.com/pe/futebol/brasileirao-serie-b/noticia/2026/12/02/serie-b-de-2027-tem-todos-os-seus-20-clubes-participantes-definidos-veja-lista.ghtml
// https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/campeonato-brasileiro-serie-c/titulo-do-maringa-encerra-ultima-serie-c-com-20-clubes
export const DIVISOES_BRASIL_2027=Object.freeze({
 brasileirao:Object.freeze(['Athletico-PR','Atlético-MG','Bahia','Bragantino','Corinthians','Coritiba','Cruzeiro','Flamengo','Fluminense','Fortaleza','Grêmio','Juventude','Mirassol','Novorizontino','Palmeiras','Santos','São Paulo','Vasco da Gama','Vila Nova','Vitória']),
 serieB:Object.freeze(['Athletic Club','Atlético-GO','Botafogo','Botafogo-SP','Ceará','Chapecoense','CRB','Criciúma','Cuiabá','Ferroviária','Goiás','Inter de Limeira','Internacional','Maringá','Náutico','Operário-PR','Remo','Santa Cruz','São Bernardo','Sport Recife']),
 serieC:Object.freeze(['ABC','América-MG','Amazonas FC','Anápolis','ASA','Avaí','Barra-SC','Botafogo-PB','Brusque','Caxias','Figueirense','Floresta','Gama','Goiatuba','Guarani','Ituano','Londrina','Maranhão','Nacional-AM','Paysandu','Ponte Preta','Uberlândia','Volta Redonda','Ypiranga-RS']),
 // Apenas rebaixados confirmados; Série D do jogo é uma reserva, não a competição oficial completa.
 serieD:Object.freeze(['Confiança','Itabaiana'])
});
// https://ge.globo.com/ba/futebol/libertadores/noticia/2026/12/16/libertadores-2027-veja-classificados-potes-do-sorteio-e-datas-da-competicao.ghtml
// https://ge.globo.com/sp/vale-do-paraiba-regiao/futebol/copa-sul-americana/noticia/2026/12/17/copa-sul-americana-2027-veja-classificados-e-quando-os-brasileiros-estreiam.ghtml
export const VAGAS_BRASIL_2027=Object.freeze({
 libertadores:Object.freeze({principal:Object.freeze(['Bahia','Cruzeiro','Flamengo','Fluminense','Grêmio','Palmeiras']),pre:Object.freeze(['Athletico-PR','Santos'])}),
 sulamericana:Object.freeze({principal:Object.freeze(['Atlético-MG','Bragantino','Corinthians','Coritiba','São Paulo','Vasco da Gama'])})
});
const ligasBrasil=new Set(Object.keys(DIVISOES_BRASIL_2027));
export function divisoesIniciaisPorAno(ano,clubes){
 if(ano!==2027)return {};
 const nomes=new Set(clubes.filter(c=>ligasBrasil.has(c.liga)).map(c=>c.nome));
 // Catálogos reduzidos (testes/variantes) não recebem clubes inexistentes.
 return Object.fromEntries(Object.entries(DIVISOES_BRASIL_2027).flatMap(([liga,lista])=>lista.filter(n=>nomes.has(n)).map(n=>[n,liga])));
}
export function vagasBrasileirasIniciais2027(vagas,clubes){
 const brasileiros=new Set(clubes.filter(c=>ligasBrasil.has(c.liga)).map(c=>c.nome));
 const resultado=Object.fromEntries(Object.entries(vagas).filter(([nome])=>!brasileiros.has(nome)));
 for(const [competicao,entradas] of Object.entries(VAGAS_BRASIL_2027))
  for(const [entrada,lista] of Object.entries(entradas))
   for(const nome of lista)if(brasileiros.has(nome))resultado[nome]={competicao,entrada,ano:2027,motivo:'Classificação real para 2027'};
 return resultado;
}
