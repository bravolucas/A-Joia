# F7 — Comissão pessoal do treinador

Extensão de #336. Lista persistente por carreira (até 14 contatos), somente de profissionais nominais efetivamente contratados pela equipe atual. Não é contrato pessoal nem vínculo de emprego. Mantém referências de origem e edição; mudanças de clube não transferem contratos nem liberam profissionais vinculados. Convite apenas se candidato canônico ainda disponível e identidade/cargo correspondem; confirma novo contrato por cotação vigente, janela, saldo e teto. Sem renovação automática, rescisão, aliciamento ou decisão simulada de aceite do profissional além das regras contratuais já existentes. Contato expirado permanece registrado mas indisponível até reaparecer no mercado. Fortalece exclusividade também por atletaId. Dois testes de vínculo, novo contrato, escopo, recarga e retirada; teste usa mudança de clube construída em fixture, não comprova fluxo real de temporada. Exige homologação integrada/browser antes de publicação. Não altera Express.

## F11.5 — a comissão acompanha o treinador (30/12/2026)
- Quem está na lista e fechou a temporada na equipe do treinador não é contratado pela IA na janela seguinte. A espera vale por uma janela; sem proposta, na próxima virada volta a ser disputado.
- Contatos da lista não saem do mercado após quatro anos; seguem até os 70. O cadastro continua limitado a 64.
- "Trazer sua comissão" contrata de uma vez quem cabe no caixa e no teto, um por cargo, na ordem da lista. Mostra o total antes e o motivo de quem fica de fora. Os contratos continuam de uma temporada, pagos pelo clube.
- Contratações por convite passam a contar no histórico de atividades.
- Teste em temporada real, com proposta aceita em outro clube: `tests/treinador-comissao-acompanha-f11.test.mjs`.
