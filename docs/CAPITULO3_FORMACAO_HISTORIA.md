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
