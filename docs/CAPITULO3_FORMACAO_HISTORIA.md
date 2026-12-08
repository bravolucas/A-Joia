# Capítulo 3 — Formação e desenvolvimento História V2
Base: 6b648d4 (Capítulo 2). PR empilhado, sem modificar main ou as branches anteriores.

## Auditoria inicial
- Mundo inicial: base real com nome/posição/OVR e potencial sorteado; elencos procedurais para clubes sem base. Não há atributos individuais medidos na fonte.
- Evolução profissional V2: gap de potencial, idade/pico, uso, profissionalismo, estrutura e treino; usa minutos observados quando disponíveis, mas fechamento História ainda não fornece participação completa e pode usar jogos sintéticos. Não usar como evidência real.
- Academia: turma anual 3/5, máximo 12 candidatos, promoções por carência, identidade única e nomes regionais. A geração de potencial já contém cauda rara, mas bônus de força pode inflar a frequência final; medir distribuição efetiva.
- Express compartilha partes de lib.js: não alterar sua evolução nem RNG. Não duplicar jogadores, contratos ou estatísticas.

## Bloco 3.1–3.3 — base de perfil
15 atributos em escala 1–99, pesos por 10 posições, projeção determinística pela identidade. Média ponderada arredondada conserva exatamente o OVR; potencial ausente permanece desconhecido, e teto interno nunca inferior ao OVR. Personalidade simulada (profissionalismo, determinação, adaptabilidade), aproveita profissionalismo salvo. Sem inferir traço de pessoa real. Perfil derivado, sem custo de persistência. Painel da academia História exibe atributos e faixa de potencial; sem revelar teto numérico ou traços ocultos. Ainda não altera evolução ou partidas. 5.940 cenários de teste e validação de identidade/ausência de dados.

## Próximos blocos
1. Integrar perfis ao elenco profissional; observação e incerteza no scouting, sem revelar teto.
2. Evolução anual e por função com participação efetiva, treino e lesões, preservar declínio por posição.
3. Academia: distribuição de talentos por estrutura, recrutamento, promoção voluntária e investimento com caixa.
4. Curvas por idade, longevidade, transição de ex-jogadores para funções técnicas.
5. Baterias de 30–45 anos, comparação de distribuição por liga/idade/posição, saves antigos, visual desktop/mobile, Express inalterado.
Os critérios e parâmetros são escolhas de game design iniciais, não reprodução da fórmula proprietária do FM. CI pendente.

## Bloco 3.4–3.5 — evolução individual profissional
CI 282c65f dedicada aprovada. Perfil individual também disponível no elenco profissional. Evolução História V2 ativada exclusivamente pelo fechamento anual do treinador, com curva por posição, idade, potencial, profissionalismo, determinação, uso, estrutura e preparador; limite de ganho anual e declínio mais suave de goleiros. Arredondamento pseudoaleatório estável por identidade/ano/semente, sem consumo do RNG principal. Minutos apenas de fichas coerentes de jogos efetivos; ausências de fichas recebem referência neutra de 50%, não números sintéticos. Reforço intermediário recebe referência neutra até calcular denominador pós-chegada. Treinador Express e chamadas antigas não recebem opção nova. Não há evolução independente dos 15 atributos, treino individual detalhado, impacto direto de lesões além dos minutos, nem evolução de agentes livres nesta etapa. Parâmetros provisórios, exigem calibração de longo prazo. Nova CI pendente.

## Bloco 3.6–3.9 — academia e formação
Revisão d2a4ac0: CI dedicada aprovada. Novas turmas História V2 sorteiam faixas em função da estrutura sem somar bônus de força ao potencial: excepcional 92–99 com probabilidade de 0,3–1,0% por jovem, destaque 82–91 3–7,5%, sempre há atletas comuns. Parâmetros de jogo provisórios, não dados reais. Promoção voluntária na pré-temporada, mesma identidade, sem taxa, contrato 3 anos e margem salarial/30 profissionais; atualiza cadastro e histórico. Projeto de infraestrutura +5 até 95, custo progressivo em € mil, débito imediato no orçamento e caixa, conclusão no ano seguinte, uma obra por edição, sem alteração retroativa da turma. Atualiza geração futura e evolução via estrutura. Preserva modelo legado/Express por flag. Ainda não inclui promoção durante temporada, investimentos da IA ou recrutamento juvenil internacional ampliado. Nova CI pendente.

## Bloco 3.8 — investimentos autônomos e diversidade de origem
Revisão 1a1d0fc: CI dedicada e Capítulo 1 aprovados. IA investe após mercado, nunca no clube controlado, só com superávit, ausência de crédito emergencial, dívida <=25% da receita, folha dentro do teto, reserva de seis folhas ou 12% da receita e limite por caixa/resultado. Chance por identidade institucional; custo igual à gestão humana, uma obra por edição, conclusão na temporada posterior à contratação. Débito uma vez no caixa e registro separado no balanço, sem reaplicar a despesa operacional. Nacionalidades de novas turmas História variam com alcance da estrutura, preferência local/regional, possibilidade mundial; não representa transferências de menores nem proporções reais. Nacionalidade visível na academia. Testes de reserva, idempotência, exclusão usuário, conclusão e distribuição; CI pendente. Não implementa redes de observadores ou transferência juvenil real. Express permanece na regra anterior.
