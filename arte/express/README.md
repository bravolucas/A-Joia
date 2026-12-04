# Biblioteca visual Express 2.0

Diretório de produção: `arte/express/`. O catálogo inicial planeja 8 atletas de linha e 3 goleiros adicionais. Os modelos só ficam selecionáveis quando as cinco poses essenciais existirem: neutro, determinacao, comemoracao, decepcao, gala.

## Arquivos

- `players/field/p001/neutro.webp` (até p008)
- `players/goalkeeper/gk001/neutro.webp` (até gk003)
- Variantes opcionais: `comemoracao-02.webp`, `gala-02.webp`.
- Poses adicionais: treino, gol, gratidao, capitania, recuperacao, apresentacao, despedida.
- `cards/`, `scenes/`, `trophies/`, `overlays/`: ativos específicos do Express, somente quando não houver um recurso compartilhado equivalente.

## Direção artística

Atletas fictícios, sem copiar rostos de pessoas reais. Um rosto consistente por identidade; mudança de pose não significa troca de personagem. Retratos recortados com fundo transparente, corpo inteiro ou cintura para cima, sem marca comercial. Uniforme neutro azul, iluminação editorial consistente, enquadramento seguro dentro da moldura. Goleiros com luvas. Gala sempre em terno. 

Preferir WebP com alfa, alvo de 720×768 e até 160 KB por retrato; testar o recorte e conferir os arquivos antes da inclusão. Não usar URLs temporárias como ativos finais. Para uniformes dinâmicos, criar máscaras e coordenadas por pose antes de habilitar a adaptação.

## Estado real

O modelo Original A JOIA usa as poses compartilhadas já existentes em `arte/jornada/personagens/`. Os onze modelos novos são especificações de produção, ainda não são imagens prontas. Não duplicar a biblioteca compartilhada nem apresentar placeholders como retratos finais. 
