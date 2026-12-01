# Taças e imagens de competições

Esta pasta reúne imagens de taças e prêmios em WebP. Quando o nome do título
conquistado corresponde a um arquivo, a vitrine do treinador e os componentes
compartilhados exibem essa imagem. O nome do arquivo usa o formato slug, por
exemplo `copa-do-brasil.webp` ou `champions-league.webp`.

As imagens disponíveis incluem Libertadores, Champions League, Champions Asiática,
CONCACAF Champions, copas nacionais e ligas listadas nos arquivos desta pasta. Os
nomes alternativos usados pelo jogo são resolvidos em `arte.js`.

## Cobertura do acervo

O catálogo do museu inclui os 27 estaduais cadastrados, Europa League e Conference League, além das competições anteriormente disponíveis. A cobertura é auditada por `tests/visual-acervo.test.mjs`: acervo local, ilustração externa atribuída ou fallback original explicitamente documentado. Não confundir a presença de uma arte com uma fotografia oficial ou licença verificada.

## Créditos e uso

Parte das imagens foi adaptada do repositório [Football-Career](https://github.com/AugustoCesarSalgado/Football-Career),
que declara licença MIT; a atribuição está em `CREDITOS.md`. Outras taças foram
fornecidas pelo autor do A JOIA. Os nomes e marcas das competições pertencem às
respectivas entidades; as imagens servem para identificar os torneios e não
indicam afiliação ou endosso.

Veja `CREDITOS.md` para a origem de cada grupo de arquivos.

## Estaduais

Oito estaduais possuem **imagem local** específica: Paulista, Carioca, Mineiro, Gaúcho, Paranaense, Catarinense, Goiano e Alagoano. Outros quatro — **Baiano, Cearense, Pernambucano e Amazonense** — usam, quando há conexão, **ilustrações de troféus publicadas por Guigoma (Gmttos) no Wikimedia Commons** sob licenças Creative Commons, sem modificações. A CDN não está embutida no app e pode ficar indisponível; nesse caso, `TacaCompeticao` mantém a silhueta original do A JOIA. Essas ilustrações **não são fotos oficiais** das federações. Créditos individuais, links e licenças estão em `estaduais-fontes.json`.

**15 estaduais com lacuna de fonte específica registrada:** Acreano, Amapaense, Brasiliense, Capixaba, Maranhense, Mato-Grossense, Sul-Mato-Grossense, Paraibano, Piauiense, Potiguar, Rondoniense, Roraimense, Tocantinense, Sergipano e Paraense. Usam fallback original enquanto não houver recurso específico adequado. A correção do catálogo não cria novas imagens. A presença e natureza de cada arquivo ainda precisam de validação visual no navegador. O componente identifica a origem usada via `data-origem-taca` e tenta o recurso Commons atribuído, se houver, após falha local.


## Intercontinental clássica e torneio FIFA

O acervo mantém duas artes diferentes: `copa-intercontinental.svg` representa
de forma original a competição histórica de 1960 a 2004; `copa-intercontinental-fifa.png`
identifica a Copa Intercontinental FIFA, retomada em 2024. A separação visual
acompanha os históricos e rankings independentes do jogo.


## Conference League

`conference-league.svg` é uma **ilustração vetorial original local**
da taça metálica espiralada da Conference League, não uma fotografia nem
reprodução licenciada oficial. Foi criada para evitar o fallback genérico
em ambas as carreiras, inclusive offline. Os nomes antigos UEFA Europa
Conference League e Liga Conferência são resolvidos em
`src/comum/arteCompeticoes.js`. Referência visual:
[UEFA — descrição da taça](https://www.uefa.com/uefaconferenceleague/news/0269-125a11b2e4f9-8459a7575502-1000--uefa-europa-conference-league-trophy-unveiled/).
