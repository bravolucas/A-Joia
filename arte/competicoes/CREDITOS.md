# Créditos das taças

Parte das imagens de taças desta pasta foi adaptada do repositório público
**Football-Career** (https://github.com/AugustoCesarSalgado/Football-Career, pasta
`public/trophies`). O repositório declara a licença MIT e atribui os direitos de
autor a "Career Sim contributors". A atribuição é mantida aqui junto aos arquivos
derivados.

Foram recortadas (sem a margem transparente), reduzidas e convertidas para WebP, com o
nome no formato que o jogo usa (ex.: `copa-do-brasil.webp`, `bola-de-ouro.webp`).

As imagens são usadas para identificar as competições no jogo. Os troféus, nomes e
marcas também podem estar sujeitos a direitos das respectivas entidades organizadoras;
o A JOIA não é afiliado, patrocinado nem endossado por elas. Competição sem arquivo
correspondente usa uma silhueta original do jogo. Para remover uma imagem, basta
apagar o arquivo.

## Taças enviadas pelo autor do jogo

Fotos fornecidas pelo autor do A JOIA. O fundo foi removido com
[rembg](https://github.com/danielgatis/rembg) (MIT) quando a foto tinha cenário, e a
imagem foi recortada e convertida para WebP: `laliga-2`, `liga-portugal-2`,
`champions-asiatica`, `concacaf` (e a cópia `concacaf-champions`, nome usado no Modo
Carreira), `copa-ouro`, `copa-africana-de-nacoes`, `copa-das-nacoes-da-ofc`.

Do Football-Career também vieram as taças das ligas novas: `eredivisie`, `knvb-beker`,
`super-lig`, `liga-profesional`, `copa-argentina` e `supercopa-argentina`.

## Reexportação em resolução maior

44 imagens raster foram reexportadas dos originais do mesmo repositório `Football-Career`, commit `96b05075cb437197e8c8fdeb03a282a24340cc31`, preservando a transparência, removendo margens e limitando o maior lado a 900 px, sem ampliar originais menores. Esse grupo inclui as novas imagens de Community Shield, Supercopa de España, Supercoppa Italiana, Supercopa da Alemanha, Trophée des Champions, Copa Sul-Americana e Europa League. O mapa por arquivo está em `acervo.json`; o processo pode ser reproduzido com `scripts/atualizar-acervo.mjs`.

As sete ilustrações SVG novas (King's Cup, Copa da Turquia, Supercopa da Turquia, Supercopa Saudita, Supertaça, Campeones Cup e Johan Cruijff Schaal) são desenhos originais do A-Joia gerados por `tacas.js`, e não fotos nem réplicas oficiais. Não foi usada a imagem de outra competição como substituta.

O alias `concacaf` aponta para `concacaf-champions`, evitando armazenar duas cópias idênticas.

## Recriações de materiais e iluminação

Brasileirão, Copa do Brasil e Libertadores receberam novas renderizações produzidas com a ferramenta de edição de imagens, usando as ilustrações anteriores como referência estrutural. São recriações visuais para o jogo, não fotografias oficiais. As referências foram preservadas em `arte/originais/referencias/`, e as matrizes de produção em `arte/originais/tacas/`. A reexportação respeita essas matrizes; os PNGs gerados também permanecem em `/workspace/generated_images`.

- `copa-intercontinental-fifa.png`: imagem criada com Adobe Firefly e Photoshop para representar a taça da Copa Intercontinental FIFA; referência documental em `acervo.json`.
- `copa-intercontinental.svg`: ilustração vetorial original criada para A JOIA (2026), com simbologia própria para a competição clássica de 1960–2004. Não é fotografia nem reprodução da taça oficial.

## Estaduais — pesquisa de 08/11/2026

Oito imagens específicas foram obtidas de [TheSMF-Group/assets](https://github.com/TheSMF-Group/assets), commit `da3e8b2a8264b6d30fa2222da2c643aa250103b3`, pasta `trophys`: Paulista, Carioca, Mineiro, Gaúcho, Paranaense, Catarinense, Goiano e Alagoano. Foram apenas reduzidas e convertidas para WebP, preservando a transparência e a composição. Não foram geradas por IA neste trabalho. O acervo não comprova autoria fotográfica, licença individual ou aprovação das federações; não são apresentadas como fotografias oficiais. A correspondência e as pendências estão em `estaduais-fontes.json`.

O arquivo Amazonense foi descartado por identificar um título de turno. Sergipano, Baiano, Cearense, Pernambucano, Paraense e Amazonense continuam pendentes de fonte adequada; não recebem a taça de outro estadual.

## Prêmios individuais do Express

`the-best.webp` veio do repositório Football-Career (MIT), sem a margem transparente. Os demais
prêmios usam fotografias reais de troféus hospedadas no Wikimedia Commons, carregadas de lá e
recortadas na exibição: autores, licenças e páginas em `premios-fontes.json`. As fotos ilustram
os prêmios do jogo; não significam que o prêmio do jogo seja o troféu fotografado.

## Expansão sul-americana 2027 — Express

Dez novas imagens específicas de taças reais, provenientes do Wikimedia Commons,
foram incluídas como arquivos WebP locais. São representações documentadas de modelos
de troféus, incluindo desenhos e imagens recortadas; não são todas fotografias oficiais,
nem certificação da taça da temporada de 2027. Autoria, licença individual, página
de origem, descrição, alterações e SHA-256: [conmebol-2027-fontes.json](conmebol-2027-fontes.json).
As licenças CC BY-SA permanecem aplicáveis às imagens adaptadas. Seis renderizações adicionais foram preparadas para avaliação: Copa de Primera, Copa de la Liga Peruana, Liga FUTVE, Copa Venezuela, División Profesional e Copa Bolivia; a imagem peruana parte de referência fornecida pelo autor do jogo. São renderizações de modelos documentados, não fotografias oficiais. A edição de 2027, os direitos de imagem e as marcas precisam de confirmação antes da publicação. Para as duas taças bolivianas, foram localizadas e comparadas fotos da apresentação/entrega de 2026, e as versões provisórias foram corrigidas antes da inclusão. Não usamos a taça de outra competição.

As marcas de patrocinadores foram retiradas das imagens da Copa Bolivia, da Copa de la Liga Peruana e da Liga de Primera (esta última é uma adaptação CC BY-SA 4.0).
