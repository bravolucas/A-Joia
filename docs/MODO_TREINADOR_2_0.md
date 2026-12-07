# Modo Treinador 2.0 — fase 1
- História: o modo independente e a transição após aposentadoria no História continuam usando o fluxo detalhado existente, com modalidade e origem explícitas no save.
- Express anual: ingresso apenas após aposentadoria como atleta, no mesmo slot e perfil; carreira técnica registrada em `tecnicoExpress`, sem modificar temporadas, totais, recordes, cartas ou idade final de atleta.
- O Express reaproveita o processamento anual de clubes, copas, vagas e divisões. O atleta aposentado não participa da simulação nem recebe prêmios. Propostas iniciais, escolha de preparação, resumo e continuidade anual são uma fundação, não o mercado profissional definitivo.
- O motor Express anterior não mantém elencos completos persistentes. Não inventar histórico ausente nem migrar automaticamente o Express legado. Competições e estatísticas mantêm os limites anteriores do catálogo; resumo de V/E/D explicitamente referente à liga.
- Próximas fases: paridade visual e celebrações, mercado de vagas reais, decisões contextuais e IA, motor de força e equilíbrio, elencos/newgens, seleções, acervo técnico e histórico mundial.
- Não publicar em main sem regressão de História, Express, treinador independente, migração, salvamento e mobile.

## Rodada 2 — continuidade visual e acervo
O treinador reutiliza o palco de conquistas, troféus, propostas e resumo integrado do Express, com retrato de terno em vez de uniforme de atleta. Reputação antes/depois registrada por temporada. Histórico e títulos separados nas abas; carta Hall do jogador permanece disponível. Acervo arquiva a trajetória técnica sem misturar os totais de atleta. Ainda não inclui cartas próprias de treinador, mercado baseado em vagas nem simulação de seleções pelo técnico.

## Rodada 3 — núcleo esportivo experimental
Motor de Poisson compartilhado em `src/simulacao/motorPartidaTecnico.js`: placar e probabilidades coerentes, mando simétrico, ataque/defesa, estilo altera ritmo, forma reversível. No Express técnico, ligas e copas de clubes usam o núcleo novo, sem modificar carreira de atleta. Forma transitória por sequência de jogos da liga compacta; não é calendário físico real. História: novas carreiras abertas pela UI usam o núcleo nas ligas (incluindo rivais); copas e saves em andamento permanecem no motor anterior até integração/validação. Sem calibração empírica externa ainda. Não altera dados cadastrais de força. Próximo: calendário/coerência tática nas copas História, revisão dos bônus artificiais e mercado profissional.

## Rodada 4 — copas e preparação
Copas de clubes do calendário História v2 usam as taxas do motor compartilhado, com chances de tela derivadas das mesmas taxas e sem modificar os regulamentos. A preparação usa moral, estilo e ajuste temporário limitado, não contratações fictícias ou bônus hereditários de elenco. O modo legado permanece inalterado. Ainda faltam seleção, playoff Série B, copas não-calendário legadas, loja e revisão de gestão/mercado real; perfil de copa é uma fotografia da preparação no início da campanha, não atualização em tempo real. Calibração estatística externa pendente.
