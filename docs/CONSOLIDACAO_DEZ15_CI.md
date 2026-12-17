# Consolidação F6/F8/F9 — 15/12/2026

Base publicada e43c3c5d. Incorpora integralmente os 14 arquivos de #313 (1f6edf1d) e os cinco de #315 (e41294a0), ambos 6/6 workflows verdes e 14/14 jobs da validação geral. Nenhum arquivo compartilhado entre candidatos. Não inclui #314, #317, #318 ou #321.

Bloqueio identificado nas execuções 49571218925 e 49566811970: npm ETARGET — No matching version found for @babel/helpers@^7.29.20. A instalação sem lock permite variação transitiva. Correção candidata: override explícito de @babel/core e @babel/helpers para 7.29.19, versões anteriores registradas em lockfiles públicos. Confirmar instalação e build antes de merge. Não é lockfile completo: reprodutibilidade integral requer gerar e validar lockfile e migrar workflows para npm ci. Nenhuma garantia de resolução até CI.

Revalidar conjunto consolidado, interface F6/F9, mercado, navegador e carreiras massivas sem desativar testes. Após merge reconciliar #294/#295/#313/#315 e rebasear candidatos restantes.
