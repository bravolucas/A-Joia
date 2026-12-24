# H8 — empresário e mercado, primeira entrega
Base: candidato H6 #345, commit b6815487. Não publicar.
- Mercado já contém pesquisa por país/liga/clube, sondagens, retornos, análise de concorrência e orçamento. Reutilizar catálogo e diagnóstico existentes; não introduzir mercado paralelo.
- Comparação de até 3 destinos escolhidos pelo usuário, em preview (?historia2=preview): clube/força, diferença de OVR, concorrência, custo, verba e procedência da informação (save ou estimativa), estado da sondagem. Não é promessa de contrato nem projeção de escalação.
- ModoRapido: sondar, receber retorno e consultar proposta executam sobre o estado atual da fila de gravação, retornando confirmação; guardas contra etapa inválida e alteração de carreira. Pausa o avanço automático. MercadoEmpresario aguarda confirmação e impede clique concorrente durante a operação. Não reportar sucesso quando a gravação falha. Esta correção não está limitada ao preview na branch candidata; precisa regressão do fluxo legado.
- Três testes unitários de comparação e confirmação; navegador, falha real de storage e integração das propostas pendentes de validação.
- Próximos pacotes: abertura de janelas dentro da temporada e pré-contratos, comparação de propostas formais (salário/papel/prazo/luvas/cláusulas), negociação real e registro de transferência por identidade, sem duplicar o motor. Depende do H6 para calendário, H5 para papel e H1 para persistência.

## Janela de meio de temporada — mesa de negociação (24/12/2026)
- Entregue no #412: janela em julho (Brasil e demais) e janeiro (Europa), propostas formais com valor, salário, duração, luvas e papel prometido; troca imediata ou acordo para o fechamento; pré-contrato no último ano; estatísticas por trecho.
- Esta rodada: **cláusulas** (multa rescisória visível em cada proposta e negociável: cai 35%), **concorrência** (pedir que o clube cubra a melhor proposta rival: iguala o salário +2% e herda as luvas) e **perfil do empresário** na chance de cada pedido (iniciante −10, midiático +5, agressivo +10, cauteloso 0; cobrir −10; limites 15–85%). A chance aparece no botão.
- Continua valendo um pedido por proposta; se o clube recusa, retira a oferta. Salário, papel e multa acertados vão para o contrato, inclusive em acordo e pré-contrato.
- Testes: `tests/historia2-janela-h8.test.mjs` (regras, perfis, mesa de negociação com multa/cobrir/papel e cláusula no contrato).
