# F11 — Desfechos de negociação

Candidato independente da main 8be415ae; não reinicia CI #338. História V2 registra desfechos de negociações concluídas por clube e edição, salário efetivo e cláusula. Candidatura aceita é interesse, não contratação. Recusa impede reaparecimento da mesma proposta no recálculo da janela, sem bloquear outras vagas abertas ou nova edição; não muda chance, mérito, salário, RNG ou regras do Express. Históricos antigos não são reconstruídos sem evidência; até 200 desfechos anteriores, sem truncar janela corrente. Painel exibe negociações e contagem de contratos confirmados após candidaturas. Testes de recusa, assinatura, recarga, escopo e vaga real, além de condições personalizadas, vigência, renovação, metas financeiras, formação e bônus. Requer homologação e futura conciliação de tecnico.js com F2/F7. 
## Inventário do núcleo atual

O módulo negociacoesF11.js exporta funções para duração de 1 a 5 temporadas, contrapropostas, mesa de negociação, vigência, renovação, rescisão, entrevistas, comparação de candidatos, metas esportivas e financeiras, formação de jovens, parecer da diretoria e bônus. A presença dessas funções não comprova integração completa à interface.

## Critérios de encerramento

- Validar o fluxo jogável de candidatura, negociação, assinatura e renovação.
- Verificar persistência e recarga, inclusive saves anteriores sem campos F11.
- Verificar isolamento do Express e conciliar alterações concorrentes em tecnico.js.
- Confirmar CI geral e específico antes de aprovar publicação.

