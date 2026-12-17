# Integração dos personagens — Express V2

Esta branch contém as regras de retrato formal e os novos fundos. O pacote binário ainda não está neste repositório.

## Instalação pendente

Pacote produzido separadamente: A_JOIA_integracao_unificada_v2.zip.
SHA-256: fea8c028d5d4c1096d7f689528adec067836b4f65e3fc86a4c6ce96bc2761c23

Em um checkout limpo desta branch, extrair o ZIP fora da raiz do jogo. Com Python 3, Pillow e Node 22:

    python /caminho/pacote/instalar.py /caminho/A-Joia --verificar
    python /caminho/pacote/instalar.py /caminho/A-Joia
    cd /caminho/A-Joia
    npm run validar:personagens
    node --test tests/express-cartas.test.mjs tests/express-visual-integracao.test.mjs
    npm test
    npm run build

O instalador exige o modelo 01 existente, preserva o original e recusa destinos existentes. Conferir git diff e git status antes de commitar. As 252 imagens e nove módulos de calibração devem estar presentes antes de considerar a biblioteca integrada.

## Critérios de aceitação

- Todas as poses dos modelos 01–10 disponíveis; identidade original continua acessível.
- Em saves anteriores, modelo, overall, conquistas e visual salvo preservados; cartas de gala não exibem uniforme esportivo.
- Troca de fundo não altera retrato, edição nem metadados.
- Sem recoloração de acessórios, bolas, medalhas, rosto ou pranchetas; revisar cabelo loiro/ruivo, mangas, calções e escudos.
- Testar seletor, cartas, Hall da Fama e eventos em desktop e mobile, inclusive com saves antigos.
- Validar build e CI na revisão que efetivamente contém as imagens; nenhum merge automático.

Pré-validação e instalação em checkout simulado passaram com 252 WebP reais. Isso não comprova o build nem a renderização do jogo. A transferência de arquivos do ambiente local ao GitHub continua bloqueada; o pacote deve ser instalado em um checkout com acesso ao repositório.
