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


## Resultado da tentativa de publicação

- Correções enviadas no commit `19550be272af6e19a51f5ed7661058ff619d3a24`.
- [PR #1](https://github.com/Felipeaugustobezerra/nutrithiagoribeiro/pull/1) integrado após os dois checks de CI aprovados: [push](https://github.com/Felipeaugustobezerra/nutrithiagoribeiro/actions/runs/50666445515) e [pull request](https://github.com/Felipeaugustobezerra/nutrithiagoribeiro/actions/runs/50666482021).
- Master integrada: `2dd43f8a8b3aa963e5dbe80c75888e7c4aac3db4`. Referência anterior preservada na tag `pre-technical-audit-c91680b`.
- [Deploy manual](https://github.com/Felipeaugustobezerra/nutrithiagoribeiro/actions/runs/50666826208): duas tentativas. A primeira expirou na conexão (`Timeout (control socket)`). A segunda chegou à validação TLS e falhou com `ERR_TLS_CERT_ALTNAME_INVALID`: o IP configurado não corresponde aos nomes do certificado.
- TypeScript, ESLint, auditoria de dependências, build, regressões Chromium/WebKit, acessibilidade e verificação do export passaram no workflow. A transferência não foi concluída; não declarar esta versão publicada.
- Homepage pública conferida após a falha: HTTP 200, `Last-Modified: Mon, 27 Jul 2026 21:03:18 GMT`, sem o novo atalho “Pular para o conteúdo”. A versão anterior permanece visível. A consulta HTTP não executou JavaScript nem analytics.

### Próximo passo para desbloquear

Obter no hPanel o hostname FTPS oficial que corresponda ao certificado e configurar `FTP_SERVER` no GitHub Actions com esse hostname, sem prefixo de protocolo. Não adivinhar um servidor nem desabilitar a validação do certificado. Não é necessário compartilhar senha ou usuário pelo chat. Após corrigir o destino, repetir o deploy autorizado e executar a verificação pública de OG, variantes de imagens e navegação mobile/desktop com GTM interceptado.

A documentação deste resultado foi atualizada localmente; nenhuma nova publicação foi acionada após o diagnóstico definitivo. Permanecem pendentes Safari/VoiceOver nativos, aparelhos físicos e GTM Preview/GA4 DebugView.


### Verificação do endereço fornecido pelo hPanel

A captura fornecida pelo usuário informa `ftp://nutrithiagoribeiro.com`, porta 21. O domínio resolve para o mesmo IP exibido na captura e o servidor responde ao FTP. Entretanto, a negociação FTPS com validação padrão falha por incompatibilidade de hostname. O certificado público apresentado possui SANs `*.hstgr.io` e `hstgr.io`, emitido pela Let's Encrypt. Não foram enviados usuário ou senha nesses testes.

A consulta de DNS reverso não identificou o hostname do servidor. Portanto, não foi alterado `FTP_SERVER` para o domínio público, pois reproduziria o erro. Próximo passo: obter no hPanel ou com o suporte da Hostinger o hostname FTPS específico terminado em `.hstgr.io`, confirmar que resolve ao mesmo servidor e validar o certificado antes de atualizar o secret. Não publicar os demais dados da captura na documentação.


### Exceção de transporte autorizada pelo usuário

Após receber a explicação de que FTP simples transmite credenciais sem criptografia, Felipe solicitou explicitamente tentar FTP pelo GitHub Actions. O workflow recebeu o input booleano `allow_plain_ftp`, padrão `false`: FTPS estrito continua sendo o padrão; somente uma execução manual com esse input ativado usa FTP. Isso limita a exceção à execução autorizada, sem tornar FTP simples o padrão de futuras publicações.

Mantidos secrets existentes, destino, exclusão de `.htaccess`, validações antes da transferência e ausência de limpeza geral. Nenhum valor de credencial foi consultado ou registrado. A criptografia HTTPS do site público é independente do transporte de deploy. O resultado desta tentativa será acrescentado após o workflow e a verificação pública.
