# Capítulo 6 — Central e desempenho
## Bloco 6.1
Central de decisões com prioridade para partida manual, resultados pendentes, janela intermediária e próximo compromisso. Reutiliza o calendário, a política de mercado e o departamento médico. Ações usam as rotas existentes; não alteram o estado nem simulam partidas. Alertas médicos apenas com elenco e data disponíveis; não inferem disponibilidade sem evidência.
Somente treinador História V2, área geral, sem alterações no percurso anual. Layout flexível, sem largura fixa, e testes puros de prioridade, navegação declarada e isolamento. Build e regressões programados no workflow. A inspeção visual e teste específico de navegação ainda não foram realizados.
Próximos blocos: medição real de carregamento e memória, otimização de bundle e histórico, fallback de ativos, migrações e matriz de saves; homologação em navegador e aparelho móvel; publicação após integração.

## Bloco 6.2 — recuperação segura
Tela de diagnóstico na falha de abertura, sem apagar ou sobrescrever saves. Exporta cópias legíveis locais e do IndexedDB, inclusive órfãos sem marcador, com origem explícita. Impede hidratação cruzada entre slots e referências a universos inválidos. Evita regravação redundante de marcador já confirmado; falhas de preparação restauram cache confirmado. Testes Chromium de corrupção, isolamento, exportação e confirmação. Não repara arquivo histórico danificado, não reativa automaticamente órfãos, não implementa importação. A camada compartilhada de armazenamento exige regressão do Express.
