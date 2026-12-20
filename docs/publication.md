# Publicação da auditoria técnica — 20/12/2026

## Autorização e escopo

Felipe autorizou publicar o site para avaliar as alterações e continuar o desenvolvimento depois. Esta autorização cobre o envio da versão validada, sua integração na master e o acionamento do deploy desta publicação. Novas publicações após esta entrega continuam dependentes de autorização.

Destino: `https://nutrithiagoribeiro.com/`, Hostinger, exportação estática de `out/`.

Versão anterior: `c91680b7592ff2474b3a7d748e8a806f4bb2caaf`, correspondente ao último deploy bem-sucedido identificado no GitHub Actions (run `30305148688`). Essa referência é o ponto de comparação e recuperação do código anterior; um rollback de produção deve reconstruir/publicar uma versão identificada, não copiar o `out.zip` legado.

## Sequência

1. Registrar todas as correções em um commit na branch `fix/technical-audit`.
2. Enviar a branch e executar CI em ambiente limpo no GitHub.
3. Integrar a versão somente após os checks e acionar manualmente o workflow `Deploy Hostinger` na master.
4. Conferir a resposta HTTP, a imagem OG, os arquivos responsivos e o comportamento da página em produção, bloqueando analytics na verificação automatizada.
5. Registrar URLs de execução, commit publicado e pendências de validação no DEVLOG.

## Proteções da publicação

- Secrets já existentes: `FTP_SERVER`, `FTP_PORT`, `FTP_USERNAME`, `FTP_PASSWORD`. Valores não foram expostos, copiados para arquivos ou alterados.
- FTPS com `security: strict`, para validar o certificado do servidor. Não substituir por conexão sem validação se houver falha; resolver o hostname/certificado correto.
- O `.htaccess` existente na Hostinger é excluído da sincronização, evitando substituir regras de hospedagem por uma configuração ainda não inspecionada. O arquivo local continua como proposta de headers para validação posterior. Portanto não se deve afirmar que seus três headers foram aplicados por este deploy.
- Exclusões padrão do action preservadas, com `.htaccess` e `.DS_Store` adicionais. Não foi habilitado `dangerous-clean-slate` nem limpeza geral do diretório remoto.
- Apenas `out/` vai para a Hostinger: código-fonte, documentos e relatórios não fazem parte do artefato hospedado.
- Como o repositório é público, o link privado histórico da biblioteca ChatGPT foi removido do handoff antes do envio. As evidências técnicas e o histórico foram preservados.

## Estado antes da publicação

TypeScript, ESLint e build local passaram. As regressões funcionais Chromium/WebKit, acessibilidade e comparações visuais das etapas anteriores estão documentadas. A publicação ainda depende da validação remota e da confirmação de sucesso do workflow; este documento não declara sucesso antecipadamente.

A homepage atualmente em produção respondeu HTTP 200 e informou `last-modified` de 27/07/2026. A captura anterior, usada apenas para comparação local, está em `test-results/deployment-before/`, ignorada pelo Git.
