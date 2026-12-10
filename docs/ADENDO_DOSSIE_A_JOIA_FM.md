# A JOIA — adendo ao dossiê: mercado livre e aprofundamento FM
Data: 10/12/2026. Referência: Dossiê A JOIA v1 (main aece458). Este adendo complementa F1–F10 e propõe F11–F16; não declara as fases concluídas. Escopo: Treinador História v2, direto e pós-carreira de atleta; outros modos protegidos. Não reproduzir identidade visual, ativos ou algoritmos proprietários do FM.

## F0.1 — integridade do mercado (prioridade de manutenção)
### A. Correção financeira — código na branch, CI e publicação pendentes
- Um orçamento inicial persistido para o mundo novo, usando a régua econômica existente, e caixa/teto conhecidos para clubes já simulados. Zero não pode ser substituído por estimativa. Dados ausentes em saves antigos exigem conciliação.
- Ofertas formais, contrapropostas e venda direta/intermediária passam por caixa disponível, folha, comissão ativa e vagas. Reservas derivadas das ofertas pendentes da janela do treinador. Recusa, expiração/retirada ou venda liberam a respectiva reserva. Revalidar imediatamente antes da operação; ofertas antigas inviáveis são retiradas.
- A compra não deve causar dispensa automática de terceiros; no fluxo direto História, clube lotado fica inelegível até abrir vaga legitimamente.
- Pendente: estender reserva canônica a todos os negócios IA, múltiplas janelas e obrigações parceladas, expiração explícita, auditoria de saldos e apresentação de motivo de retirada. Testar de fato em saves novos e existentes.

### A.1. Folha salarial e margem de atuação (relato: dez clubes consecutivos acima do limite)
- Diagnóstico: teto calculado por 66–76% das receitas recorrentes / 12 antes das movimentações, enquanto salários usam curva OVR e piso de liga. Gestão inicial pode nascer de elenco provisório. A folha definitiva inclui contratações, base, empréstimos e comissão. Não presumir que todo excesso seja crise real.
- Separar meta sustentável (receita recorrente) do teto operacional concedido no início da janela/temporada. Calcular a folha real dos contratos vigentes, com rateio de empréstimos e comissão vigente; excluir comissão vencida e atleta aposentado. Preservar a contabilidade histórica e a dívida.
- Fórmula operacional História v2, para calibrar: max(meta, folhaBase + margem). Margem de contingência = min(15% da folha-base, 30% do caixa / 12), arredondada para baixo; zero quando dívida supera caixa. A margem é autorização salarial, não novo dinheiro; não aumentar automaticamente ao contratar/vender/alternar treinador. Não garante que uma crise real permita reforços.
- Migrar tetos antigos uma única vez, pelo cadastro de atletas efetivos, não pela troca de clube. Recalcular na virada anual depois do mercado e da academia; atualizar somente a folha atual a cada negociação. Manter mesma régua para IA e treinador; não reiniciar caixa, salários, contratos, nem histórico ao assumir outra equipe.
- Operações sem aumento de folha podem ser admissíveis acima do teto; contratos oferecidos ainda precisam de interesse, caixa para luvas e termos válidos. O fluxo atual de renovação oferece aumento fixo de 10%; ampliar a negociação de manutenção/redução salarial na F8. Apresentar meta, teto, folha jogadores/comissão, margem e eventual excesso separadamente na interface (pendente). 
- Testes adicionados: dez clubes sintéticos herdados, ausência de caixa, recarga, troca, folha acima do limite por movimentação, comissão vencida e isolamento do Express. Ainda pendentes CI da nova revisão, simulação real de múltiplas temporadas e validação da proporção de clubes com margem positiva; medir por liga, força e dívida. O limite operacional não resolve sozinho a sustentabilidade econômica: revisar curva salarial/receitas e reservar obrigações futuras na F9.
- Arquivos: tetoSalarialHistoria.js, financasOfertasHistoria.js, financasClubesV2.js, mercadoTecnico.js, elencoUnificado.js, lib.js.
 
### B. Liberdade esportiva

**Quarto bloco de implementação — IA e reposição emergencial:** no calendário externo criado a partir de cadastro completo, a IA usa profissionais naturais/secundários e improvisados antes de chamar jovens reais da própria academia. Quando a formação preferida apresenta carência, testa as demais formações suportadas e escolhe por preenchimento e qualidade efetiva. Preserva até três substituições automáticas aptas, memórias de carga, lesões e disciplina. Equipe com 7–10 disputa com desvantagem; 0–6 gera resultado administrativo sem minutos, gols ou estatísticas individuais, com marcador persistido na súmula compactada. Em janela anual, antes dos reforços posicionais, clubes IA com menos de 11 profissionais priorizam agentes livres reais elegíveis de qualquer posição, sujeitos ao teto e caixa conhecido, sem taxa ou geração de atletas. Essa exceção pode exceder a quota ordinária de três contratações apenas até reunir 11 profissionais. Não interfere no clube controlado. Novos testes: prioridade de improvisação, utilização de jovens, W.O. após compactação, proteção salarial e recrutamento sem dinheiro fictício. A integração está parcial: faltam calendário da liga local, confrontos contra o clube controlado, rotas de copa que não usam esse motor externo, revisão de desempate administrativo, atualização/migração das projeções antigas, reavaliação de desempenho e retirada das promoções automáticas artificiais por carência. Reposições de empréstimo emergencial ainda pendentes; não retirar vetos de venda até os fluxos pertinentes estarem consistentes. Nenhuma publicação foi efetuada.


**Decisão de produto — prioridade obrigatória (10/12/2026):** W.O. é último recurso, nunca consequência da mera falta de uma posição. Ordem: profissionais naturais/secundários → improvisar TODOS os profissionais disponíveis necessários → jovens elegíveis da própria academia em convocação temporária → improvisar jovens restantes, se necessário → disputar com 7–10 atletas, quando não for possível completar 11 → W.O. apenas quando, esgotados todos os atletas elegíveis, for impossível atingir o mínimo de sete. Antes da partida, a IA também deve tentar reposição legítima (mercado, empréstimo, livres quando permitidos e financiáveis), sem fabricar atletas ou dinheiro. Não promover jovens automaticamente apenas para preencher posições. A regra substitui a ordem anterior que chamava jovens antes de improvisar profissionais. A implementação no treinador controlado foi atualizada e recebeu testes; a integração completa da IA e a remoção dos vetos de mercado continuam pendentes. O limite de sete segue a política esportiva adotada no motor, não exige que o elenco esteja literalmente zerado.


**Terceiro bloco de implementação:** W.O. inicial e substituições emergenciais nas partidas do clube controlado. O cadastro confirmado requer mundo com elencos completos e vínculo demonstrável com o clube; legado parcial não comprova ausência de jogadores. Zero a seis elegíveis: encerramento antes do apito inicial, placar administrativo 0–3 conforme política fictícia existente, sem gols individuais, cartões, minutos ou partidas fictícias. Sete a dez: partida disputada com desvantagem numérica (fatores de ataque e defesa do modelo de expulsão; parâmetros a calibrar). Interface e súmula distinguem W.O. de interrupção durante o jogo. A prévia da liga e copa identifica derrota certa por W.O. comprovado; sessão manual aceita elenco confirmado incompleto. Trocas manuais podem utilizar reserva fora da posição com OVR efetivo reduzido; lesões tentam reserva apto e depois improviso, respeitando limite de trocas/janelas. Não alterar contratos ou OVR natural. Testes para 0–6, 7–10, legado, troca e estatísticas adicionados. Ainda falta replicar elenco reduzido/W.O. no motor das equipes IA, reposição de elenco, liberar vetos posicionais de mercado e homologar o fluxo de temporada completo. Regulamento de cada competição e eventuais sanções adicionais não estão universalmente implementados; nenhum ponto extra é deduzido por padrão. Revisão anterior da base temporária: nove workflows específicos aprovados, validação geral cancelada pela atualização da branch; novos testes ainda sem confirmação.


**Segundo bloco de implementação:** convocação pontual de candidatos reais da academia (16–20 anos) após esgotar os profissionais, inclusive improvisados. Jovem apto preenche lacuna restante; outros jovens podem improvisar se faltarem pessoas. Excluir IDs já profissionais, atletas de outro clube, suspensos, lesionados, emprestados e inelegíveis. Não alterar salário, vínculo, contrato ou cadastro profissional. Identificar a convocação na prévia e na folha histórica. Estatísticas profissionais comprovadas ficam no candidato e o acompanham na promoção; caso saia da academia, preservar arquivo esparso pelo ID. Não gerar números para jovens que não atuaram. Testes de seleção, elegibilidade, integração, títulos e preservação do histórico adicionados. A consulta de fichas dos jovens que saíram da academia ainda precisa ser integrada ao índice global; o arquivo já conserva os registros. Falta validar CI e regras de elegibilidade específicas por competição. A escalação com menos de sete atletas, IA e remoção dos vetos de vendas continuam pendentes. Duas validações do bloco anterior falharam na mesma expectativa de teste obsoleta (goleiro suspenso obrigatoriamente deixa vaga vazia); a expectativa passou a exigir improviso, OVR reduzido, dez IDs distintos e exclusão do suspenso.


**Implementação parcial na branch:** a escalação provável e a folha histórica do Treinador História v2 preenchem vagas sem aptidão com atletas disponíveis ainda não usados, preservando o OVR natural e aplicando ao OVR em campo uma perda de 10% para funções próximas, 18% para outras do mesmo setor, 30% entre setores, 45% para goleiro na linha e 60% para atleta de linha no gol. Aptidão comprovada tem prioridade; faltando jogadores, vagas continuam vazias. UI identifica improvisação. Testes de regressão adicionados. Parâmetros provisórios, sujeitos a calibração. Ainda faltam convocação temporária da base, substituições emergenciais compatíveis, simulação da IA, penalização quantitativa de equipes incompletas, W.O. pré-jogo e retirada dos vetos de mercado em conjunto, sem alterar o tratamento de elencos legados incompletos.
 — dependente do motor de escalação de emergência
- Mínimos posicionais passam de veto para alerta e sinal de prioridade (venda, empréstimo, rescisão e negociação com IA). Não remover guardas isoladamente antes de testar escalações incompletas. A IA pode recusar por política esportiva, preço ou interesse, mas não por um limite universal artificial.
- Escalação usa atletas naturais, posições secundárias, formação alternativa, profissionais improvisados, jovens elegíveis da academia com o mesmo ID (convocação temporária, sem promoção definitiva), jovens improvisados e reposição por agentes livres/mercado quando permitido. Não criar atletas retroativos ou preencher com força fictícia em elenco completo.
- OVR natural imutável por uma partida; OVR efetivo dependente de familiaridade, pé, atributos, função e posição. Perda temporária, com aprendizado gradual, não redução permanente automática. Coeficientes de design a calibrar.
- 7–10 elegíveis: partida com menos atletas, se regulamento permitir; abaixo de 7: partida não pode iniciar/continuar, aplicar resultado administrativo segundo competição. Não atribuir gols a atletas em W.O.; dedução adicional só se prevista. Liga, copa, prorrogação, pênaltis e IA devem manter consistência.
- Retirar bloqueios de fadiga/cartões/lesões apenas quando memória médica, condição e disciplina estiverem corretamente conciliadas entre calendários. Inscrição não equivale a contrato. Remover limite universal de 30 apenas após regras por competição e migração.
- Testes: vender último LE/ATA em ambas as janelas, sem comprador legítimo não inventar oferta; goleiro improvisado; 7/6 elegíveis; convocar jovem/retornar mantendo ID; suspenso não escala; caixa não negativo; 30/45 temporadas; desktop/mobile e saves antigos.
- Arquivos: mercadoTecnico.js, elencoUnificado.js, financasOfertasHistoria.js, planejamentoElencosIA.js, escalacaoPosicionalTecnico.js, escalacaoApta.js, forcaEquipe.js, baseFormacaoV2.js, inscricoesMercadoHistoria.js, motores e regulamentos.

## F1–F10 — complementos com base em fontes oficiais
### F1. Ficha e atributos
Preservar OVR 40–99, perfil técnico 1–20, habilidade/potencial observados em faixas. Adicionar pé, altura, versatilidade e adequação com/sem bola; comparação de atletas por função e histórico de evolução. Corrigir CA/PA: a transformação atual não chega a 200 em OVR 99; definir função monotônica e precisão interna, testar extremos. Incluir lealdade/adaptabilidade se consumidas por outras fases. Não inventar medidas de atletas reais: dado desconhecido ou projeção explicitamente marcada.

### F2. Desenvolvimento e base
A IA deve usar jovens no banco e em minutos de baixo risco quando a partida permite, sem favoritismo arbitrário. Perfis de evolução precoce/tardia, metas de empréstimo por nível e minutos, plano de sucessão. Aprendizado de posição e progresso fracionário; ciclo de declínio independente de folga ao potencial. Base temporária de F0.1 evolui com minutos reais. Peneira, relatórios de emprestados e trajetória ex-atleta→staff.
Fonte: FM24 Smarter Transfers e Individual Player Targets [1,4].

### F3/F4. Partida e tática
Criar motor por eventos, com decisões de passe/risco, recuperação, transições, movimentos sem bola e duelos. Cada lance produz dados auditáveis; xG e execução distintos. Mesmo princípio competitivo na IA; detalhe de apresentação pode variar. Campo 2D inicialmente, replays do evento registrado, não nova simulação.
Formações e funções separadas com/sem bola, instruções individuais e adversário; mudanças reativas (ex.: bloquear corredor, atacar espaço deixado pelo lateral). Rotina de bola parada por papéis, cobrador e alternativa; treinador especialista opcional. A eficácia tática depende de compreensão, capacidade do elenco, preparação do adversário e adesão dos jogadores. Complexidade excessiva tem custo em equipes pouco preparadas, sem bônus artificial por escolher uma tática.
Fontes: FM26 Tactical Evolution, FM27 Tactical Effectiveness, FM27 Tactical Tweaks e Set Pieces [5–8].

### F5. Treinamento e medicina
Combinar plano semanal, preparação do próximo compromisso (com bola, sem bola, bola parada), treino individual, descanso e retorno gradual. Presets copiáveis, carga projetada e feedback semanal. Preparação influencia execução, não garante vitória. Testar congestionamento de calendário, delegação e evolução mensal.
Fontes: manual de treino e FM27 Training [6,9].

### F6. Vestiário, metas e comunicação
Promessas mensuráveis com prazo: minutos, gols, assistências, nota de treino, aprendizagem de posição, desenvolvimento no empréstimo. Metas negociáveis e proporcionais a oportunidade, lesão e papel. Cumprimento exige honra à promessa (renovação, promoção de status). Feedback explica causa da moral, relação com agente, liderança e grupos. Não duplicar eventos nem penalizar jogador por impossibilidade alheia.
Fonte: FM24 Individual Player Targets e manual de elenco [4,10].

### F7. Comissão, análise e observação
Missões contínuas de recrutamento por função, atributos mínimos, idade, região, tipo de negócio, custo e prioridade. Relatórios graduais com conhecimento e erro explícito, lista de recomendados e quase compatíveis; comissão pode delegar. Diretor esportivo, analista de adversário e treinador de bolas paradas. Equipe pessoal acompanha treinador quando contratualmente viável. Relatórios de partida, mercado e treino integrados.
Fontes: Recruitment Revamp, Staff, Set Pieces [3,8,11].

### F8. Mercado: central de necessidades e oportunidades
Adicionar ao sistema existente um planejador de elenco para temporada atual + duas próximas; lista de prioridades, evolução etária, contratos próximos ao fim, jogadores da base e alvos hipotéticos (sem efeito real no elenco/moral).
Clubes publicam necessidades (posição/função com e sem bola, faixa etária, orçamento, tipo de contrato, salário máximo); outros clubes oferecem atletas compatíveis. Interesse não é proposta. Proposta formal reserva caixa e salário, expira e respeita o mercado. Oferecer ao mercado por valor pedido, intermediários com comissão e expectativas do atleta, vários compradores, negociações livres, propostas ao longo de toda a janela, alertas agrupados por atleta e Dia D. IA contrata por necessidade, forma, reputação, potencial, liderança, minutagem, custo e encaixe tático. Empréstimos para desenvolvimento, não só despejo de excedentes. Custos futuros persistem no clube mesmo após saída do treinador; débito/crédito e histórico atômicos.
Fontes: [1–3,12,13].

### F9. Diretoria e economia
Projeção financeira por 12 meses e compromissos futuros; receitas, folha, dívida, venda, parcelas, cláusula de revenda, orçamento e equilíbrio financeiro. Orçamento negativo pode provocar pressão e venda pela diretoria mediante regras explícitas; não é licença para ofertas sem cobertura. Perfis institucionais, instalações, objetivos, confiança por área, políticas de idade e sucessão, efeitos de promoção/rebaixamento. Regulamentos de custo de elenco por competição, sem punição inventada.
Fontes: FM24 Finance e manual de finanças [1,14].

### F10. Portal e fluxo
Começar o esqueleto desde F0.1, não somente ao fim. Portal com mensagens agrupadas (todas as ofertas de um atleta), ações no próprio item, contexto de orçamento, atalhos, busca global, favoritos, tabelas configuráveis e layouts responsivos. Ritmos de avanço simplificado/equilibrado/completo/customizado. Apenas decisões mandatórias interrompem; permitir delegação e resumo das decisões automáticas. Preservar Express como modo distinto.
Fontes: FM27 Navigation e World [13,15].

## Expansões propostas F11–F16
- F11 Carreira do treinador: licenças, competências, histórico profissional, reputação por região, candidaturas/entrevistas, desemprego, contrato/multa, comissão pessoal. OVR técnico apenas interno se necessário; currículo e mérito contextual visíveis.
- F12 Seleções: grupo elegível, lista preliminar e convocação final por regulamento, observação, suplentes, preparação de jogos, histórico. Vínculo duplo somente se autorizado como nova decisão de design. Fonte FM26 International Management [16].
- F13 Mundo vivo: clubes, ligas, federações, treinadores, mercado, rivalidades e economia evoluem por resultados reais do save. Notícias por fases da temporada, centro de competições e ranking dinâmico. Não gerar estatística inexistente. Fonte FM27 World [13].
- F14 Análise: mapas de passes e calor, xG/xA, zonas de recuperação, PPDA, duelos, estatística por 90; só produzir métricas que eventos do motor suportam. Comparar táticas e tendências. Fontes FM27 Match e World [7,13].
- F15 História: seleção ideal por década, rankings com metodologia explícita, dinastias, recordes, confrontos de técnicos, museus de clubes. Preservar conquistas existentes e dados documentados.
- F16 Homologação: testes de invariantes, calibração estatística por liga, tempo/heap/save após 4/10/30/45 temporadas, dispositivos móveis reais, regressões Express/História jogador/Completo, backups e CI. Sem merge antes de validação; distinguir implementado/testado/CI/publicado/conferido.

## Referências oficiais (não revelam os algoritmos proprietários)
[1] https://www.footballmanager.com/features/smarter-transfers-squad-building-and-finance
[2] https://www.footballmanager.com/fm26/features/powered-transferroom-fm26s-recruitment-revamp
[3] https://www.footballmanager.com/features/recruitment-revamp
[4] https://www.footballmanager.com/features/individual-player-targets-and-interaction-logic
[5] https://www.footballmanager.com/fm26/features/possession-out-possession-fm26s-new-tactical-evolution
[6] https://www.footballmanager.com/fm27/features/fm27-training-and-tactical-effectiveness
[7] https://www.footballmanager.com/fm27/features/fm27-tactical-tweaks-and-match-engine-upgrades
[8] https://www.footballmanager.com/features/set-pieces-refresh-and-coaches-debut
[9] https://community.sports-interactive.com/sigames-manual/football-manager-2024/training-r4961/
[10] https://community.sports-interactive.com/sigames-manual/football-manager-2024/your-squad-team-report-and-dynamics-r4957/
[11] https://community.sports-interactive.com/sigames-manual/football-manager-2024/staff-r4959/
[12] https://www.footballmanager.com/features/introducing-intermediaries-and-offloading-players
[13] https://www.footballmanager.com/fm27/features/deeper-more-immersive-world
[14] https://community.sports-interactive.com/sigames-manual/football-manager-2024/finances-r4964/
[15] https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation
[16] https://www.footballmanager.com/fm26/features/chase-fifa-world-cup-2026tm-glory-international-management-arrives-fm26
Regra 3: https://www.theifab.com/laws/latest/the-players/
Os artigos FM27 são descrições oficiais de funcionalidades, alguns publicados durante desenvolvimento; não inferir implementação interna ou números exatos. Todos os coeficientes A JOIA são hipóteses a calibrar.
