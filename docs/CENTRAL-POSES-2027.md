# Central — poses suplementares (01/01/2027)
- 120 WebP novos, 12 por identidade 01–10, em `arte/jornada/personagens/central-identidades/`, isolados do catálogo obrigatório e do validador legado.
- Calibração preliminar de tecido e topo da cabeça medida sobre os arquivos reais. Sem coordenadas de escudos, sem homologação de máscaras de pele/cabelo ou envelhecimento para as novas poses.
- `PersonagemCentral` usa a adaptação de tecido existente, sem alterar o componente original. Retorna imediatamente ao personagem original da MESMA identidade se a arte estiver ausente, a cor ainda estiver sendo preparada, houver personalização de pele/cabelo, envelhecimento ativo ou falha de carregamento.
- Para preservar a bola com painéis azuis, a pose de bola do modelo 01 fica registrada, mas bloqueada até a máscara específica.
- `CentralSignature` fornece somente os estados já existentes: treino, decisões pendentes, Central normal; perfil e encerramento mantêm o caminho antigo. Outros eventos tipados estão preparados no seletor, não conectados a inferências de texto.
- Não aplica escudo/número nos recortes novos: ainda depende de marcações individuais. Uniformes mudam de cor conforme a lógica existente.
- Testes locais executados no snapshot: `node --test tests/poses-central.test.mjs tests/identidades-cinematicas.test.mjs` (5 passaram). Não representa build completo, teste de browser ou homologação visual de personalização.
- PR em revisão; não mesclar/publicar antes da inspeção desktop/mobile, da revisão de escudos e personalizações e da CI.
