# Diário de desenvolvimento — Thiago Ribeiro

## 19/12/2026 — Etapa 1: reconciliação do handoff

### Leitura e estado encontrado

Lidos integralmente `AGENTS.md` e `docs/THIAGO-RIBEIRO-PROJECT-HANDOFF.md`. O vault Obsidian “Projetos Profissionais” aponta para a mesma pasta que contém este checkout; o handoff encontrado em `thiago-ribeiro-landing/docs/` é o documento utilizado. Não há outra cópia para sincronizar.

A branch permanece `fix/technical-audit`. As alterações da primeira auditoria ainda são locais, sem commit/push; foram preservadas. O histórico de produção do handoff não descreve o estado atual desta branch.

### Evidências

- `ButtonLink`, estilos compartilhados, CTAs, cleanup do Lenis, acessibilidade básica e JSON-LD já foram implementados na etapa anterior.
- Next.js/ESLint estão em 16.5.3; a comparação isolada anterior da hidratação está documentada em `technical-audit.md`.
- A imagem social deixou de apontar para um 404, mas ainda é uma foto quadrada. O card 1200×630 continua pendente.
- A Hero ainda renderiza duas fotos no DOM, escondendo uma por breakpoint. Título, descrição e CTA continuam começando com opacidade zero.
- Os resultados usam `object-fill`, que deforma as fotografias.
- O sitemap declara a data do build como `lastModified`, sem evidência de mudança no conteúdo.

### Testes e descoberta

A matriz de testes foi ampliada para 320/360/390/430/768/1024/1440/1920 px. O primeiro ensaio na exportação anterior passou em 320–430 px, mas falhou em 768 px: a navbar tenta exibir links e CTA de desktop sem espaço. O teste de largura do cabeçalho detectou um problema que o teste de overflow da página não detectava.

### Decisões e próxima tarefa

Corrigir a navbar de tablet, testar os limites dos CTAs e concluir AUD-09/AUD-10/AUD-11. Preservar os textos, cores, foto no mobile, CTAs lado a lado e eventos GTM. O backlog reconciliado fica no próprio handoff; os resultados históricos não serão apagados.

## 19/12/2026 — Etapa 2: imagens, conteúdo inicial e sitemap

### Alterações e decisões

- `src/components/sections/hero/index.tsx`: uma única `HeroImage` no DOM. O CSS Grid posiciona a mesma foto abaixo dos CTAs no mobile e à direita no desktop. `row-span-2` permite que a foto ocupe as duas linhas da coluna direita, enquanto o texto e as estatísticas permanecem à esquerda. Isso elimina a duplicação sem depender de `window.innerWidth` e sem criar renderizações diferentes entre servidor e cliente.
- `hero-badge.tsx`, `hero-title.tsx`, `hero-description.tsx`, `hero-cta.tsx`: conteúdo principal usa o `immediate` já disponível no `FadeIn`. Ele chega visível no HTML inicial; a animação das estatísticas e as demais preferências existentes foram mantidas. Não foi adicionada biblioteca.
- `hero-cta.tsx`: espaçamento entre CTAs e padding/tipografia menores em telas estreitas, mantendo os dois links lado a lado e seus eventos.
- `src/components/sections/results/result-card.tsx`: `object-contain` substitui `object-fill`. `fill` deformava as proporções; `cover` preservaria a proporção, mas cortaria partes das fotografias. `contain` mantém a fotografia inteira dentro do card de 400 px, podendo deixar faixas livres.
- `src/app/sitemap.ts`: removido `lastModified: new Date()`. A data de executar o build não comprova alteração no conteúdo. O campo é opcional; será reintroduzido quando houver uma fonte confiável para a data.
- `src/components/layout/navbar/index.tsx` e `mobile-menu.tsx`: a navegação expansível é usada abaixo de 1280 px. O layout horizontal completo não cabia em 768 px. O listener `matchMedia` foi ajustado junto com as classes CSS para que comportamento e apresentação usem o mesmo breakpoint.

### Validação do primeiro ciclo

TypeScript, ESLint e build passaram. A matriz original ampliada passou em todas as oito larguras, incluindo 768 px e 1024 px, sem erros de console/hidratação. Os asserts estão sendo reforçados para verificar cortes internos nos CTAs/título, imagem única, conteúdo sem JavaScript e integridade de sitemap/robots.

### Próximas tarefas

Concluir os testes reforçados e a inspeção visual; atualizar os estados do handoff e diferenciar validações locais das ainda dependentes de produção. O card social 1200×630 continua pendente; o 404 já foi resolvido pela etapa anterior.

## 19/12/2026 — Etapa 3: regressão, evidências e fechamento do ciclo

### Arquivos atualizados

- `scripts/technical-audit.mjs`: matriz de oito larguras, overflow do cabeçalho, geometria e conteúdo dos CTAs, uma única foto da Hero, proporção de resultados, tipos/IDs distintos de JSON-LD, conteúdo crítico sem JavaScript, sitemap e robots. Os cliques dos menus também são verificados por origem, sem duplicação; o cenário de 1024 px testa fechar o menu ao redimensionar para desktop.
- `.gitignore`: evidências de navegador em `test-results/` ficam fora do versionamento.
- `README.md`, `docs/technical-audit.md` e seção 11 do `docs/THIAGO-RIBEIRO-PROJECT-HANDOFF.md`: apontam para o histórico, o estado atual, os resultados e as próximas tarefas. Não foram removidas as evidências antigas de produção.

### Resultado final

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck` | Passou |
| `npm run lint` | Passou, sem avisos |
| `npm run build` | Passou; exportação estática de `/`, 404, robots e sitemap |
| `PLAYWRIGHT_CHANNEL=chrome AUDIT_SCREENSHOTS=1 npm run test:browser` | Passou nas oito larguras; sem erros de console/hidratação |
| Hero com JavaScript desativado | Título, descrição e CTA visíveis; uma foto no DOM |
| Preferência de movimento reduzido | Ativação/desativação ao vivo passou |
| Eventos locais | Hero, Contact, flutuante, menus e resultados passaram, sem envio ao GTM/GA4 |
| Sitemap/robots | Uma URL, sem fragmentos e sem `lastmod` inventado; referência correta de sitemap |
| `npm audit --audit-level=low` | Zero ocorrências conhecidas na consulta |
| `git diff --check` | Sem erros de whitespace |

Capturas foram geradas para as oito larguras em `test-results/technical-audit/`. A inspeção visual manual das capturas de 320, 768 e 1440 px confirmou CTAs separados, foto presente no mobile, navegação expansível em tablet e duas colunas no desktop. Isso não equivale a revisão visual de todas as seções em todos os dispositivos.

### Observação sobre tipografia

As capturas revelam tipografia serifada. O código de `globals.css` tem `--font-sans: var(--font-sans)`, uma referência circular. Ela não foi alterada nesta etapa para não substituir globalmente a aparência atual sem confirmação da fonte aprovada. A pendência foi registrada no handoff.

### Próximas tarefas e limites

Próximo trabalho local: card OG 1200×630; depois Lighthouse e auditoria completa de acessibilidade. Permanecem pendentes Safari/dispositivos físicos, Preview/DebugView, validação externa de SEO e infraestrutura. Não foram inventadas métricas de desempenho nem confirmados headers/FTPS em produção.

O `AGENTS.md` original foi preservado; sua atualização automática pelo build do Next.js não faz parte deste patch. Nenhum commit, push, merge, deploy, envio a clientes ou mudança em contas externas foi realizado.

## 19/12/2026 — Etapa 4: card Open Graph 1200×630

### Arquivos e decisões

- `public/og-image.jpg`: card 1200×630, 96,2 KiB, JPEG de qualidade 92. Composição com o retrato original, fundo escuro, verde menta, grade/brilho discretos, cantos arredondados e textos existentes. A foto aparece inteira, sem deformação, recorte ou retoque. O arquivo original foi preservado.
- `scripts/assets/og-card.html`: template editável, com margens de 52 px e hierarquia visual voltada à prévia de compartilhamento. Mantém a tipografia serifada observada atualmente, sem alterar a fonte da landing page.
- `scripts/generate-og.mjs` e `package.json`: comando `generate:og` usa o Playwright já instalado para gerar o JPEG localmente. Foto incorporada em base64, rede HTTP/HTTPS bloqueada, dimensões fixas e fechamento do navegador em `finally`. Não foi adicionada dependência, API Route ou infraestrutura. O JPEG fica pronto em `public/`; a hospedagem recebe sua cópia estática em `out/`.
- `src/app/layout.tsx`: Open Graph e Twitter apontam para `/og-image.jpg`; Open Graph declara dimensões e MIME corretos. Ambos têm texto alternativo. `Person.image` continua usando o retrato original, por representar a pessoa.
- `scripts/technical-audit.mjs`: verifica URL absoluta, correspondência Open Graph/Twitter, metadados 1200×630/image/jpeg, HTTP 200, MIME, peso abaixo de 250 KiB e dimensões reais após decodificação pelo navegador.
- `.github/workflows/ci.yml` e `deploy.yml`: verificação adicional de existência de `out/og-image.jpg`. Os workflows não foram disparados.
- `docs/open-graph.md`, handoff e README: registram os ativos utilizados, decisões, geração, testes, limitações de fontes entre sistemas e validação futura de cache.

### Resultado dos testes

| Verificação | Resultado |
| --- | --- |
| `PLAYWRIGHT_CHANNEL=chrome npm run generate:og` | Passou; layout dentro dos limites, foto carregada e JPEG gerado |
| Inspeção visual de `public/og-image.jpg` | Texto legível, foto inteira e identidade atual preservada |
| `npm run typecheck` | Passou |
| `npm run lint` | Passou, sem avisos |
| `npm run build` | Passou; card incluído na exportação estática |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:browser` | Passou nas oito larguras, sem erros de console/hidratação |
| Testes específicos de Open Graph | HTTP 200, image/jpeg, metadados e pixels 1200×630, Twitter consistente e orçamento de peso respeitado |
| `git diff --check` | Passou |

### Próximas tarefas e limites

AUD-02 está implementado e validado localmente. Após um deploy autorizado, será necessário verificar o HTTP/MIME da Hostinger e atualizar/inspecionar os caches de compartilhamento nas plataformas. Esta etapa não publicou a imagem nem confirmou prévias em aplicativos externos.

Próximo trabalho local do backlog: Lighthouse mobile/desktop com analytics de teste bloqueado e avaliação completa de acessibilidade. A fonte definitiva permanece pendente de confirmação. Sem commit, push, merge ou deploy.

## 20/12/2026 — Etapa 5: Lighthouse mobile/desktop com analytics bloqueado

### Método e evidências

Lighthouse 13.9.1, Node 22.24.0 temporário e Chrome headless 158. Foram realizadas três medições antes, três intermediárias e três finais por perfil, 18 relatórios ao todo. O mesmo servidor local sem compressão/cache serviu `out/`, usando simulação padrão de rede/CPU. Todas as execuções confirmaram bootstrap do GTM bloqueado e zero requisições externas bem-sucedidas da página. O envio de erros do Lighthouse foi desabilitado. Nenhuma tag ou evento de produção foi modificado.

A rodada intermediária mobile teve uma execução com nota 81 e duas com 99. Ela foi preservada, não excluída. O novo ajuste de 384 px motivou a rodada final, que resultou em 99/99/99 no mobile e 100/100/100 no desktop. Ver [lighthouse.md](lighthouse.md) para limites e [lighthouse-results.json](lighthouse-results.json) para cada execução, além das medianas.

### Problemas corrigidos e arquivos

- `src/app/icon.svg`: monograma com a paleta existente, eliminando o favicon 404 e o erro de console.
- `hero-image.tsx`: prioridade alta explícita, mantendo preload. `sizes` agora descreve as dimensões do layout.
- `result-card.tsx`: `sizes` considera colunas, padding e gaps. Na rodada intermediária, 382 px ainda selecionava arquivo de 640; a variante de 384 px corrigiu o desperdício restante.
- `scripts/generate-images.mjs`, `src/lib/image-variants.json`, `src/lib/image-loader.ts`, `next.config.ts`: 30 variantes WebP estáticas, geradas antes de cada build, sem ampliar, recortar ou modificar originais. Loader customizado fornece URLs do `srcset`; `output: "export"` preservado. Não há servidor de imagens em produção. O JPEG Open Graph permaneceu idêntico.
- `package.json` e lockfile: Lighthouse como dependência apenas de desenvolvimento; Sharp já existente transitivamente, agora declarado diretamente para o script. Comandos de build/geração/auditoria/resumo documentados.
- `scripts/lighthouse-audit.mjs`, `scripts/lighthouse-summary.mjs`, `scripts/lib/static-server.mjs`: medições repetíveis com bloqueio de analytics, resumo e servidor compartilhado com os testes funcionais.
- `scripts/technical-audit.mjs`: testes adicionais de ícone, prioridade, candidatos do `srcset` e formato/dimensões/proporções dos arquivos efetivamente exportados.
- `.gitignore`: derivados de imagens ficam fora do versionamento, pois são gerados no build. Relatórios brutos permanecem sob `test-results/`, já ignorado.
- README, handoff, `lighthouse.md` e snapshot JSON: decisões, comandos, resultados e pendências atualizados.

### Resultado final — medianas

| Indicador | Mobile antes → final | Desktop antes → final |
| --- | --- | --- |
| Desempenho | 99 → 99 | 100 → 100 |
| Acessibilidade automatizada | 100 → 100 | 100 → 100 |
| Boas práticas | 96 → 100 | 96 → 100 |
| SEO automatizado | 100 → 100 | 100 → 100 |
| LCP | 2,18 → 1,80 s | 465 → 383 ms |
| Imagens solicitadas durante a execução | 274,5 → 123,5 KiB | 368,7 → 79,3 KiB |
| CLS | 0 → 0 | 0 → 0 |

O LCP caiu aproximadamente 17% nos cenários medidos. A nota de desempenho permaneceu estável, já perto do teto. Não se trata de métricas reais de usuários e não inclui o custo das tags bloqueadas.

### Testes e inspeção

- TypeScript, ESLint e build: passaram.
- Regressão com Chrome nas oito larguras, movimento reduzido e Hero sem JavaScript: passou, sem erros de console/hidratação.
- Todas as 30 variantes verificadas na exportação: formato, largura, proporção e limites da fonte original corretos.
- Ícone e candidatos do `srcset`: HTTP 200 no servidor local.
- Entrega de imagens, descoberta/prioridade de LCP e erros de console: diagnósticos passaram nas seis medições finais do Lighthouse.
- `npm audit --audit-level=low`: zero ocorrências conhecidas.
- Inspeção da captura mobile 390 px: aparência mantida. A fonte global e as fotografias originais não foram alteradas.
- `git diff --check`: sem erros de whitespace.

### Próximas tarefas

Continuar a avaliação de acessibilidade com leitores de tela/contraste, Safari/WebKit e aparelhos físicos. Definir a fonte aprovada. Investigar bundle de animações se houver necessidade de ganho adicional, preservando interações. Cache/compressão sinalizados pelo servidor local não demonstram uma falha da Hostinger; medir produção separadamente. GTM Preview/DebugView e validação efetiva de headers/TLS/consentimento permanecem pendentes.

Nenhum commit, push, merge, deploy, execução remota de workflows ou mudança em contas externas. O `AGENTS.md` original foi preservado após a reescrita automática do build.

## 20/12/2026 — Etapa 6: acessibilidade por teclado e WebKit

### Diagnóstico e correções implementadas

A leitura semântica e os testes por estados encontraram oportunidades não cobertas pela carga inicial do Lighthouse:

- Criado `SkipLink` antes da navbar e alvo `main-content`. O link fica visível ao receber foco, sem deslocar o layout.
- `focusSection` centraliza foco programático com `preventScroll`, preservando a rolagem do Lenis. `tabIndex=-1` permite focar os alvos sem criar paradas extras de Tab. As seções receberam nomes derivados de seus títulos.
- Menu com alvo de toque 44×44, acionador focado ao abrir e painel persistente com `hidden`, mantendo válido o destino de `aria-controls` mesmo fechado.
- No WebKit, `onBlur` com `relatedTarget=null` podia esconder o link antes do clique no CTA. O fechamento não ocorre nesse caso; continuam ativos o fechamento por clique externo, Escape, mudança de breakpoint e saída para outro elemento focável. A intenção é preservar o clique e seu evento local.
- `useActiveSection` agora começa sem seção ativa e mantém um conjunto dos elementos intersectando a faixa observada. Não anuncia “Sobre” quando o usuário ainda está na Hero e limpa o estado ao voltar ao início.
- O botão flutuante tinha texto visível “Fale com Thiago”, mas nome acessível apenas “WhatsApp”. O axe detectou `label-content-name-mismatch` após rolagem em tablet/desktop. O novo nome inclui o texto visível: “Fale com Thiago pelo WhatsApp”.
- Amostragem conservadora do fundo renderizado identificou margens insuficientes de contraste na descrição da Hero e no cabeçalho sobre fotos claras. Descrição mudou de zinc-400 para zinc-300; cabeçalho, de preto 60% para 80%. As demais cores, fontes, fotos, textos aprovados e animações foram mantidos.

### Particularidade do teclado no macOS

Um teste mínimo com botão → link → botão confirmou que Tab no WebKit local pula o link, enquanto Option+Tab o inclui. A automação usa Option+Tab no WebKit/macOS e Tab no Chromium. Não alteramos a semântica dos links nem impomos uma captura global de teclado para contornar uma preferência da plataforma.

### Contraste complementar

O axe deixa verificações de contraste inconclusivas em gradientes e fotos. Não foram desabilitadas regras nem declarados esses casos como aprovados automaticamente. Um roteiro adicional lê os pixels do fundo, com os textos temporariamente transparentes só no navegador de teste, preservando geometria e aguardando a composição de pintura; calcula contraste conservador sobre o retângulo e restaura os estilos em seguida.

Nas amostras desktop, descrição passou de aproximadamente 4,26–4,31:1 para 7,56–7,65:1. O link FAQ no cabeçalho sobre a foto passou de 2,96–3,50:1 para 5,51–5,95:1. O roteiro cobre 14 combinações de alvo/motor, não todas as posições de rolagem nem uma certificação WCAG.

### Ferramentas e escopo

- `@axe-core/playwright` 4.14.1 adicionado apenas ao desenvolvimento para analisar estados abertos, com regras WCAG 2 A/AA, 2.1 A/AA e 2.2 AA. O axe-core já era usado pelo Lighthouse; a integração permite executar os estados além da carga inicial.
- WebKit 27.2 do Playwright instalado para testes locais. Ele é um build do motor com patches de automação, não o Safari distribuído pela Apple.
- Regressão funcional agora seleciona Chromium ou WebKit. CI foi configurado para instalar os dois e executar também a auditoria de acessibilidade, mas não houve execução no GitHub.
- GTM continua interceptado durante os testes; nenhum evento de teste foi enviado à produção.

### Validação final

Build, TypeScript, ESLint e regressões funcionais nas oito larguras passaram nos dois motores após as correções. O ciclo automatizado de 30 estados não detectou violações, mantendo os casos inconclusivos de contraste no relatório. Os oito roteiros de teclado passaram, incluindo primeiro Tab, atalho, sequência do conteúdo e foco visível/não encoberto. A geometria aguarda a pintura e admite 1 px de arredondamento subpixel; a depuração encontrou bordas em 900,25 num viewport de 900, sem necessidade de alterar o layout.

As 14 amostras conservadoras de contraste desktop passaram. `npm audit --audit-level=low` retornou zero ocorrências conhecidas. Capturas WebKit da Hero e do menu foram inspecionadas; identidade visual e foto preservadas. O snapshot versionável está em `docs/accessibility-results.json`; metodologia e pendências humanas, em `docs/accessibility-webkit.md`.

A primeira execução de TypeScript encontrou declarações duplicadas em arquivos gerados `.next/types/routes.d 6.ts` e `routes.d 7.ts`. O build regenerou o cache, e o typecheck final passou sem suprimir verificações nem modificar os tipos do código-fonte. O Lighthouse não foi repetido nesta etapa.

Não foi usado VoiceOver/NVDA nem um aparelho físico. Não foi feita validação do Safari instalado. Esses itens continuam necessários para concluir a avaliação humana de acessibilidade e compatibilidade.

## 20/12/2026 — Etapa 7: tipografia confirmada, sem alteração visual

### Decisão e alteração

Felipe respondeu “Manter a aparência serifada atual”. Em `src/app/globals.css`, substituímos a referência circular `--font-sans: var(--font-sans)` por um token explícito `--brand-font-serif: Times, "Times New Roman", serif`. Os aliases `font-serif` e `font-heading` usam esse token; o html passou a aplicar `font-serif`. A referência de monospace a uma variável Geist inexistente foi removida, mantendo o padrão válido do Tailwind.

A inspeção anterior mostrava Times no Chromium e `-webkit-standard` no WebKit. A decisão evita depender implicitamente dessas preferências do navegador. Não foram alterados tamanhos, pesos, textos ou cores, nem adicionadas fontes remotas ou dependências. O card JPEG Open Graph e as fotografias permaneceram intactos.

### Evidência visual e testes

| Verificação | Resultado |
| --- | --- |
| Comparação 390/1440 px, Chromium e WebKit | Zero pixels diferentes nos quatro viewports capturados |
| Html/body, H1, marca e descrição da Hero | Mesmas medidas e mesma altura total da página por motor |
| `npm run build` | Passou; exportação estática e variantes geradas |
| `npm run typecheck` | Passou |
| `npm run lint` | Passou |
| `PLAYWRIGHT_CHANNEL=chrome AUDIT_SCREENSHOTS=1 npm run test:browser` | Passou nas oito larguras, sem erros de console/hidratação |
| `PLAYWRIGHT_CHANNEL=chrome AUDIT_SCREENSHOTS=1 npm run test:webkit` | Passou nas oito larguras, sem erros de console/hidratação |
| `git diff --check` | Passou |

As capturas usaram movimento reduzido para manter a composição estável e GTM interceptado. Os dados versionáveis estão em `docs/typography-results.json`; explicações em `docs/typography.md`. A comparação por pixels não cobre cada pixel da página inteira nem garante renderização idêntica entre outros sistemas operacionais. Os ciclos Lighthouse e axe anteriores não foram repetidos, pois seus resultados continuam registrados como históricos daquelas etapas.

### Bloqueio concreto do teste nativo

A integração de aplicativos nativos expirou na descoberta e também ao solicitar diretamente `com.apple.Safari`, com timeout de 20 segundos na tentativa direta. Nenhuma janela controlável foi obtida. Não foi testado Safari instalado ou VoiceOver e não foram alteradas configurações de acessibilidade do computador. Não foi presumida falta de uma permissão específica: a ferramenta só informou timeout.

A pendência de aprovação da fonte está resolvida. Restam Safari/VoiceOver com acesso funcional à interface, aparelhos físicos e validações externas de GTM/GA4/Hostinger. README, handoff e guias foram atualizados. Sem commit, push, merge ou deploy.

## 20/12/2026 — Etapa 8: preparação da publicação autorizada

Felipe autorizou publicar esta versão para avaliar visualmente e continuar as alterações depois. Foi confirmado acesso administrativo ao repositório e existência dos quatro secrets FTP, sem consultar ou expor valores. A master remota continua no último commit publicado com sucesso, `c91680b7592ff2474b3a7d748e8a806f4bb2caaf`.

TypeScript, ESLint e build locais passaram novamente. O workflow foi ajustado para excluir `.htaccess` e `.DS_Store`, preservar as exclusões padrão e validar o certificado em FTPS (`security: strict`). A configuração atual da Hostinger não será sobrescrita. A conexão estrita ainda precisa ser confirmada no deploy real; não haverá fallback para transporte sem validação.

O repositório é público. Um link privado antigo da biblioteca ChatGPT foi removido da documentação antes do envio. O plano e as proteções estão em `docs/publication.md`. A publicação ainda não foi declarada bem-sucedida; resultado remoto será acrescentado após verificação.


## Continuação da etapa 8 — integração concluída, publicação bloqueada por FTPS

As alterações foram integradas pela PR #1 no commit `2dd43f8a8b3aa963e5dbe80c75888e7c4aac3db4`, após CI aprovado. O deploy manual `50666826208` passou nos checks de TypeScript, ESLint, dependências, build, Chromium/WebKit e acessibilidade, mas falhou na transferência. Primeira tentativa: timeout; segunda: `ERR_TLS_CERT_ALTNAME_INVALID`, pois o IP configurado não corresponde ao certificado FTPS. Não foi reduzida a segurança da conexão.

Produção segue respondendo HTTP 200 com a versão anterior (Last-Modified de 27/07/2026 e sem o novo skip link). Próximo passo: obter o hostname FTPS oficial da Hostinger, corrigir `FTP_SERVER`, repetir o deploy autorizado e validar o domínio com analytics bloqueado. Detalhes e links em [publication.md](publication.md). Não houve teste funcional da nova versão em produção, pois ela ainda não foi publicada.


### Continuação — endereço FTP da captura verificado

O endereço `nutrithiagoribeiro.com:21` responde, mas falha na validação FTPS: o certificado cobre `*.hstgr.io`/`hstgr.io`, não o domínio do site. DNS reverso indisponível. Testes realizados sem autenticação; nenhum secret alterado, nenhum deploy adicional. Falta o hostname FTPS específico da Hostinger. Detalhes em [publication.md](publication.md).


### Exceção de transporte autorizada pelo usuário

Após receber a explicação de que FTP simples transmite credenciais sem criptografia, Felipe solicitou explicitamente tentar FTP pelo GitHub Actions. O workflow recebeu o input booleano `allow_plain_ftp`, padrão `false`: FTPS estrito continua sendo o padrão; somente uma execução manual com esse input ativado usa FTP. Isso limita a exceção à execução autorizada, sem tornar FTP simples o padrão de futuras publicações.

Mantidos secrets existentes, destino, exclusão de `.htaccess`, validações antes da transferência e ausência de limpeza geral. Nenhum valor de credencial foi consultado ou registrado. A criptografia HTTPS do site público é independente do transporte de deploy. O resultado desta tentativa será acrescentado após o workflow e a verificação pública.
