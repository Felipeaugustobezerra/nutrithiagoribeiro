---
title: "Thiago Ribeiro — Contexto técnico e transferência para Codex"
date: 2026-12-19
tags:
  - nextjs
  - landing-page
  - fasbtech
  - codex
  - auditoria
---

# Thiago Ribeiro — Contexto técnico e transferência para Codex

> Documento de continuidade, não uma transcrição integral. Consolida decisões, histórico de implementação, evidências da auditoria e próximas tarefas. O código atual da branch em que o agente estiver trabalhando prevalece sobre este resumo.

## 1. Objetivo e requisitos

- Cliente: Thiago Ribeiro, nutricionista e coach bodybuilding voltado a atletas e alta performance.
- Landing page institucional/comercial com foco em credibilidade, apresentação do método, resultados e conversão para conversa no WhatsApp.
- Site em produção: https://nutrithiagoribeiro.com/
- Repositório: https://github.com/Felipeaugustobezerra/nutrithiagoribeiro
- Desenvolvedor: Felipe Augusto, desenvolvedor júnior. Responder em português do Brasil, explicar termos, bibliotecas e decisões como mentor técnico.
- Identidade atual: fundo escuro, destaque verde menta #72F5C8, tipografia forte, cantos arredondados. Preservar layout e textos aprovados.
- Preferências: CTAs lado a lado no mobile, foto do Thiago também no mobile, menu mobile centralizado, navegação suave, seção ativa na navbar, botão WhatsApp flutuante. Não adicionar barra de progresso. Não reintroduzir formulário de e-mail sem solicitação.

## 2. Stack e arquitetura

Versões observadas no package.json consultado em dezembro de 2026 (confirmar lockfile e branch antes de trabalhar):
- Next.js 16.2.6, React/React DOM 19.2.4, TypeScript 5, Tailwind CSS 4.
- framer-motion ^12.40.0: animações e transições; Lenis ^1.3.23: rolagem suave; lucide-react: ícones.
- clsx e tailwind-merge: composição e resolução de classes CSS via utilitário cn.
- React Compiler habilitado; Base UI Dialog presente no histórico do projeto; verificar uso real antes de remover dependências.
- GTM por next/script e iframe noscript; GA4 e eventos personalizados através de dataLayer.
- App Router: layout e página podem gerar HTML estático no build; componentes client hidratam no navegador para estado e interação.

Configuração essencial de next.config.ts:
```ts
import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactCompiler: true,
  output: "export",
  images: { unoptimized: true },
};
export default nextConfig;
```

Não adicionar backend próprio, PM2, SSR dinâmico, API Routes ou funcionalidades dependentes de Node em produção sem rediscutir arquitetura. A Hostinger serve HTML, CSS, JS e recursos estáticos do diretório out/. Imagens devem ser previamente dimensionadas/otimizadas; não há otimização dinâmica padrão de next/image com essa configuração.

## 3. Mapa estrutural (parcial, caminhos verificados ou conhecidos)

```text
src/
  app/
    layout.tsx          # Metadata, GTM, LenisProvider, schemas
    page.tsx            # Composição da landing page
    globals.css
    robots.ts
    sitemap.ts
  components/
    layout/
      navbar/           # Navegação, itens, menu mobile
      footer/
    provider/
      lenis-provider.tsx
    sections/
      hero/
        index.tsx
        hero-badge.tsx
        hero-title.tsx
        hero-description.tsx
        hero-cta.tsx
        hero-stats.tsx
        hero-image.tsx
      about/
      results/
      method/
      testimonials/
      faq/
      contact/
        index.tsx
        whatsapp-card.tsx
    seo/
      person-schema.tsx
      service-schema.tsx
      website-schema.tsx
    shared/
      container.tsx
      section-header.tsx
      fade-in.tsx
      floatingwhatsapp.tsx
    ui/
      button.tsx
      # button-link.tsx: proposta de manutenção, confirmar se já aplicado
  hooks/
    use-active-section.ts
  lib/
    analytics.ts
    utils/
      cn.ts
      whatsapp.ts
public/
  image/
.github/workflows/deploy.yml
next.config.ts
package.json
```

Seções na Home: Hero → About → Results → Method → Testimonials → FAQ → Contact, com Navbar, Footer e FloatingWhatsApp. IDs de navegação: about, results, method, testimonials, faq, contact.

## 4. Histórico de decisões

- Base modular de Next.js/TS/Tailwind, componentes reutilizáveis (Container, SectionHeader, Button, FadeIn), dados de conteúdo separados dos componentes quando existente.
- Button tem variantes primary/secondary e prop isLoading. Não usar variantes do shadcn/Base UI que não existam na interface sem adaptar.
- Contato alterado de formulário para WhatsApp. Utilitário createWhatsAppLink usa encodeURIComponent na mensagem. Manter número oficial já presente no código e confirmar com cliente se mudar.
- Navbar fixa, useActiveSection com IntersectionObserver, menu mobile com useState; Lenis para scroll suave. FloatingWhatsApp surge após rolagem.
- SEO: metadataBase, canonical, title, description, robots, Open Graph, Twitter, schemas Person/ProfessionalService/WebSite, sitemap e robots estáticos.
- next/image: caminhos de arquivos public devem iniciar com /, nunca ../../public. Principais imagens convertidas para WebP.
- Histórico de deploy: primeiro erro ENOTFOUND por endereço FTP incorreto; IP/host sem prefixo de protocolo resolveu. Outro problema era branch e diretório. FTP timeout já ocorreu de forma intermitente.
- GTM container GTM-T2DXNKR3; uma inspeção histórica de window.google_tag_manager mostrou bootstrap e gtmDom/gtmLoad. Isso não prova conversão recebida pelo GA4.
- Função atual consultada: trackEvent(event: string, data?: Record<string, unknown>), guarda typeof window e inicializa window.dataLayer se necessário; push({event, ...data}). Não usar assinatura antiga de três strings.
- Eventos atuais verificados na Hero: click_consultoria e click_resultados. Preservá-los para não quebrar triggers existentes até revisar GTM; centralizar/padronizar parâmetros apenas com migração planejada.
- Sem alterações diretas no GitHub durante auditoria. Tentativa de criar branch retornou 403 por integração sem acesso de escrita. Felipe informou posteriormente que instalou o ChatGPT Codex Connector; permissões de escrita ainda não foram retestadas.

## 5. Deploy e operação

Workflow deploy.yml observado: trigger push na master; checkout@v4, setup-node@v4 Node 22/cache npm, npm ci, npm run build, teste out/index.html, SamKirkland/FTP-Deploy-Action@v4.3.5. Destino FTP: /domains/nutrithiagoribeiro.com/public_html/. Secrets de nomes FTP_SERVER, FTP_USERNAME, FTP_PASSWORD, FTP_PORT (nunca expor valores).

Atenção: merge/push em master pode publicar automaticamente. Não executar merge, push ou deploy sem autorização explícita. Trabalhar em branch fix/technical-audit ou outra dedicada. Não alterar configuração remota ou apagar diretórios. Validar o destino e preservar arquivos de hospedagem.

## 6. Auditoria de produção — 19/12/2026

Inspeção via navegador desktop (1363×936), console e DOM, leitura de arquivos do GitHub. Resultados:
- HTTPS e homepage carregaram. Navbar desktop apresentou 6 links; FAQ e depoimentos navegáveis; seção FAQ ativa. Floating WhatsApp apareceu após scroll. Links WhatsApp consistentes (destino inspecionado, mensagem não enviada).
- FAQ abre respostas; abrir outra fechou a anterior no teste. Carrossel avançou Juliano → Bruno e voltou.
- robots.txt carregou com User-Agent: *, Allow: / e Sitemap correto. sitemap.xml carregou com homepage e lastmod 2026-07-27T21:02:56.510Z.
- Open Graph /og-image.jpg retornou HTTP 404 confirmado; metadata ainda indica esse arquivo.
- Console do site: Uncaught Error: Minified React error #418, args[]=text, chunk /_next/static/chunks/0m_p1bxtorv5i.js. Indica incompatibilidade de hidratação; causa raiz NÃO confirmada. Também houve erro de extensão Chrome, separar do erro do site.
- Três links contendo buttons: dois CTAs Hero, um Contact. HTML interativo inválido; corrigir embora não seja causa de #418 comprovada.
- Seis JSON-LD no DOM (cada Person, ProfessionalService, WebSite duplicado). Layout do repo chama cada componente uma vez; investigar relação com hidratação, não assumir duplicação no fonte. sameAs inclui placeholder https://instagram.com/SEU_INSTAGRAM; footer aponta https://www.instagram.com/thiagom.ribeiro/.
- Dois botões do carrossel sem nome acessível; FAQ sem aria-expanded/aria-controls; menu mobile sem indicação semântica de estado no DOM inspecionado.
- Hero tem duas instâncias da mesma imagem /image/image2.webp para responsividade; natural 1254×1254, atributos 700×900. Verificar proporção e se é necessário renderizar duas instâncias.
- Results: imagens naturais 1275×1234, 1254×1254, 1535×1025; render desktop aprox. 382×400 com object-fit fill. Preservar proporção em fotografias de resultados. Testimonial1.webp carregou após navegação.
- FadeIn tem initial opacity 0/y40, whileInView, duration 0.8; HeroImage delay 1s e HeroCTA delay 0.6s. Conteúdo acima da dobra inicialmente invisível; potencial impacto no LCP, não causalidade comprovada.
- LenisProvider cria requestAnimationFrame recursivo e no cleanup chama apenas lenis.destroy(); investigar cancelAnimationFrame explícito e preferência de reduced motion. Não trocar biblioteca sem motivo.
- Canonical, título, idioma pt-BR, descrição, H1, robots e sitemap presentes. Página com uma rota principal; fragmentos não devem virar entradas no sitemap. lastModified new Date() no build pode ser inexato.
- Não encontrado link visível de privacidade/CRN. Confirmar com cliente e profissional responsável; conformidade ética/jurídica não foi auditada.

Limites: sem emulação mobile completa, sem captura integral de Network/headers HTTP, sem Tag Assistant/DebugView ou hPanel, sem Lighthouse novo, sem auditoria atual das dependências. Nenhuma vulnerabilidade de servidor foi comprovada. Não inventar métricas nem afirmar que itens pendentes foram aprovados.

Lighthouse histórico (17/06/2026): desempenho 89, acessibilidade 89, boas práticas 92, SEO 100; FCP 0,9s, LCP 3,8s, TBT 20ms, CLS 0, Speed Index 2,8s. Medir novamente, separar laboratório de experiência real.

## 7. Backlog de manutenção

| ID | Prioridade | Atividade | Estado |
|---|---|---|---|
| AUD-01 | P1 | Reproduzir e corrigir hidratação React #418 | Causa pendente |
| AUD-02 | P1 | Criar OG 1200×630 usando ativos autorizados e verificar HTTP 200 | Pendente |
| AUD-03 | P2 | Remover a/button aninhados com ButtonLink reutilizável | Patch preparado, não aplicado ao remoto |
| AUD-04 | P2 | Investigar JSON-LD duplicado no DOM; uma entidade de cada tipo | Pendente |
| AUD-05 | P2 | Corrigir sameAs e revisar Person/Service/WebSite e @id | Pendente |
| AUD-06 | P2 | aria-label nos botões do carrossel | Pendente |
| AUD-07 | P2 | FAQ aria-expanded/aria-controls e painéis identificados | Pendente |
| AUD-08 | P2 | Menu mobile estado semântico, foco, teclado, fechamento | Pendente |
| AUD-09 | P2 | Proporção e tamanho das imagens | Pendente |
| AUD-10 | P2 | Conteúdo crítico visível sem atraso, reduced motion | Pendente |
| AUD-11 | P3 | Sitemap lastmod verdadeiro ou omitido | Pendente |
| MAINT-01 | P2 | Corrigir cleanup do RAF de Lenis | Pendente |
| TEST-01 | — | Viewports 320/360/390/430/768/1024/1440/1920 | Pendente |
| TEST-02 | — | Console, Network, Lighthouse desktop/mobile, teclado e contraste | Pendente |
| TEST-03 | — | GTM Preview, GA4 DebugView, eventos sem duplicação | Pendente |
| SEC-01 | — | npm audit, cabeçalhos, TLS e consentimento/privacidade | Pendente |
| CI-01 | — | Typecheck, lint, verificação do out, cache e deploy seguro | Pendente |

P1 = alto, P2 = médio, P3 = baixo. Nenhum P0 foi comprovado.

## 8. Patch já preparado

Arquivo histórico `thiago-cta-audit.patch`, preparado anteriormente no ChatGPT. O link privado da biblioteca foi omitido da documentação pública; a implementação atual está no código-fonte e não exige reaplicar esse patch.

Inclui 3 arquivos (54 inserções, 26 remoções):
- cria src/components/ui/button-link.tsx com AnchorHTMLAttributes<HTMLAnchorElement>, variantes primary/secondary, cn, foco visível, props de link;
- altera hero-cta.tsx para usar ButtonLink e createWhatsAppLink, grid de 2 colunas e eventos originais;
- altera contact/whatsapp-card.tsx para usar ButtonLink.

git apply --check e aplicação foram validados numa cópia parcial dos arquivos. Não houve build completo, commit remoto, alteração de produção ou confirmação de correção de hidratação. Verifique se a branch local já contém a correção antes de aplicar. Caso patch não esteja disponível, implemente a mesma alteração diretamente preservando o código atual.

## 9. Método de trabalho para Codex

1. Leia este documento, AGENTS.md existente (se houver), README, package.json, lockfile e arquivos reais. Verifique git status. Não sobrescreva mudanças locais.
2. Confira branch, crie branch de manutenção se necessário e autorizada. Reproduza a falha em desenvolvimento e na saída estática; teste sem extensões. Faça mudanças pequenas e verificáveis.
3. Corrija CTAs primeiro, sem renomear eventos. Use um link sem button dentro; mantenha Button para ações. Teste document.querySelectorAll("a button, button a").length === 0.
4. Execute npm ci se necessário, npx tsc --noEmit, npm run lint e npm run build; confira out/index.html, sitemap.xml, robots.txt e OG quando adicionada. Não use npm audit fix --force automaticamente. Se alguma verificação falhar, reporte resultado real.
5. Rodar npm run dev para desenvolvimento; servir out/ por servidor estático local para validar produção (não depender de next start no export).
6. Testar visual, teclado e navegação. Repetir hidratação na saída estática; não mascarar com suppressHydrationWarning. Corrigir Lenis cleanup e demais backlog em sequência.
7. Para segurança, avaliar cabeçalhos na hospedagem (não depender de headers() Next em static export); validar CSP com GTM antes de aplicar, não publicar configuração potencialmente bloqueadora sem teste.
8. Registrar por etapa: arquivos alterados, explicação didática, teste/evidência, riscos restantes, pendências. Não adicionar dependência sem justificar finalidade e alternativa. Não remover funcionalidade/alterar design sem autorização.
9. Não enviar mensagens a clientes, não enviar dados pessoais/saúde ao analytics e não registrar segredos no repositório, logs ou documentos. Não executar push/merge/deploy sem aprovação.
10. Atualizar este documento ou um CHANGELOG/DEVLOG ao concluir cada fase para futuras conversas.

## 10. Prompt inicial para nova conversa

Leia THIAGO-RIBEIRO-PROJECT-HANDOFF.md e o AGENTS.md do projeto. Faça uma inspeção do repositório local e identifique o estado real das correções. Retome pela etapa AUD-03/AUD-01: corrigir os CTAs e reproduzir/investigar a hidratação React. Preserve as alterações existentes, o visual e os eventos GTM. Execute os testes pertinentes, explique cada decisão em português do Brasil como mentor de um júnior e documente o resultado. Não faça push, merge ou deploy sem autorização.

## 11. Estado real local após continuidade no Codex — 19/12/2026

Esta seção atualiza o backlog das seções 6–8, que permanecem como registro da auditoria de produção. **Correção local não significa correção publicada.** Não houve commit, push, merge ou deploy nesta continuidade.

O documento está dentro do vault Obsidian “Projetos Profissionais”, no próprio checkout `Landpage-Thiago Ribeiro/thiago-ribeiro-landing/docs/`. Não existe uma cópia separada do vault a ser sincronizada. O `AGENTS.md` da raiz do checkout foi lido integralmente.

A branch é `fix/technical-audit`; mudanças locais anteriores foram mantidas. Next.js e `eslint-config-next` estão em **16.5.3**, React/React DOM em **19.2.4**. Há testes de navegador com Playwright como dependência de desenvolvimento. O histórico e as explicações completas estão em [technical-audit.md](technical-audit.md) e [DEVLOG.md](DEVLOG.md).

| ID | Estado local atualizado | Evidência / trabalho restante |
| --- | --- | --- |
| AUD-01 | Corrigido no caso reproduzido | Comparação isolada anterior: original com Next 16.2.6 apresenta #418; original apenas com Next 16.5.3 deixa de apresentar. Não foi isolado o commit interno do framework. Regressão na exportação estática; sem mascarar warnings. |
| AUD-02 | Implementado e validado localmente | Card `public/og-image.jpg` de 1200×630 com foto e identidade existentes. Open Graph/Twitter atualizados; dimensões reais, formato, peso e HTTP testados na exportação. Conferir produção e caches após publicação autorizada. Ver `open-graph.md` e etapa 4 do DEVLOG. |
| AUD-03 | Implementado localmente | `ButtonLink` reutiliza estilos do `Button`; Hero/Contact sem botões dentro de links. CTAs continuam lado a lado, inclusive em 320 px. Eventos originais preservados. |
| AUD-04 | Validado localmente | Três scripts JSON-LD: exatamente um `Person`, um `Service` e um `WebSite`, cada qual com `@id` único. Duplicação histórica não reapareceu no cenário de teste corrigido; não foi comprovada uma causa separada para a duplicação em produção. |
| AUD-05 | Implementado localmente | Perfil real do Instagram, entidades relacionadas por `@id`, tipo `Service`. Sintaxe validada; validador externo de vocabulário e resultados de busca não foram executados. |
| AUD-06 | Implementado localmente | Botões nomeados; carrossel manual com região e anúncio de posição/conteúdo. |
| AUD-07 | Implementado localmente | FAQ com títulos, `useId`, `aria-expanded`, `aria-controls`, painéis persistentes identificados e `hidden`. |
| AUD-08 | Implementado e ampliado | Menu expansível com teclado/Escape/foco/fechamento. Teste revelou overflow da navbar em 768 px; navegação completa agora começa em 1280 px e o menu atende tablets. |
| AUD-09 | Correções de proporção implementadas | Hero com uma única foto no DOM, reposicionada por CSS Grid. Dimensões reais. Fotos de resultados com `object-contain`: sem deformação e sem recorte, mantendo a altura dos cards. Arquivos originais não foram alterados. |
| AUD-10 | Implementado nesta continuidade | Badge, título, descrição e CTA visíveis no HTML inicial, verificados também sem JavaScript; foto sem atraso. Movimento reduzido mantido. Não foi medido novo LCP para afirmar ganho numérico. |
| AUD-11 | Implementado nesta continuidade | `lastModified` omitido; não há fonte confiável para a data real do conteúdo. Sitemap mantém só a homepage, sem fragmentos. |
| MAINT-01 | Implementado localmente | Cancelamento explícito do RAF, `destroy`, remoção de listener e preferência de movimento reduzido atualizada em tempo real. |
| TEST-01 | Matriz local implementada | 320/360/390/430/768/1024/1440/1920 px, Chromium via Chrome instalado. Não inclui Safari/WebKit ou dispositivos físicos. |
| TEST-02 | Lighthouse e regressão local concluídos; avaliação humana/produção pendente | Lighthouse 13.9.1: três execuções por perfil antes/final e rodada intermediária preservada. Mobile 99 e desktop 100 em desempenho mediano; demais categorias 100 no final. Analytics bloqueado e zero requisições externas bem-sucedidas. Ainda faltam leitores de tela, contraste completo e rede/headers em produção. Ver `lighthouse.md`. |
| TEST-03 | Parcial | Eventos locais da Hero, Contact, flutuante e menus verificados. GTM interceptado durante regressão para não enviar analytics de teste. Preview/DebugView na conta ainda pendentes. |
| SEC-01 | Parcial | Auditoria npm e headers declarados em `.htaccess` revistos na etapa anterior. Headers efetivos, TLS, consentimento e informações profissionais/privacidade dependem de validação externa e do responsável. |
| CI-01 | Configurado, execução remota pendente | CI separado do deploy, checks locais e Actions fixadas por SHA. Deploy manual e restrito à `master`, por FTPS. Workflows não executados no GitHub; compatibilidade FTP/porta e headers da Hostinger ainda não confirmados. |

### Validação nesta continuidade

A primeira passagem da matriz ampliada detectou overflow do cabeçalho em 768 px. Após corrigir o breakpoint, TypeScript, ESLint, build e os testes nas oito larguras passaram. Foram adicionadas verificações de CTAs sem cortes/sobreposição, foto única da Hero, imagem de resultados sem deformação, entidades JSON-LD distintas, conteúdo crítico sem JavaScript e integridade de sitemap/robots. O resultado final do ciclo está registrado no DEVLOG.

Para reproduzir:

```bash
npm ci
npm run typecheck
npm run lint
npm run build
npx playwright install chromium
npm run test:browser
npm audit
```

No macOS, pode-se usar o Chrome já instalado e gerar evidências visuais locais:

```bash
PLAYWRIGHT_CHANNEL=chrome AUDIT_SCREENSHOTS=1 npm run test:browser
```

As capturas ficam em `test-results/technical-audit/`, ignorado pelo Git. São evidências de laboratório, sem dados pessoais acrescentados e com o GTM interceptado. `out.zip` é legado; o artefato validado continua sendo `out/`.

### Próximas tarefas, em ordem

1. AUD-02 concluído localmente: card 1200×630 em `public/og-image.jpg`. Conferir HTTP/MIME e caches de prévias após publicação autorizada. O próximo trabalho local é a medição Lighthouse do item seguinte.
2. Lighthouse mobile/desktop concluído localmente em 20/12/2026, com analytics bloqueado. Próximo trabalho: avaliação humana de acessibilidade e Safari/WebKit; medir produção separadamente, sem confundir laboratório com dados reais.
3. Completar avaliação de contraste e navegação com leitores de tela; testar Safari/WebKit e aparelhos físicos.
4. Fonte confirmada e corrigida em 20/12/2026: manter aparência serifada. A referência circular foi removida e a família Times/Times New Roman/serif tornou-se explícita. Ver seção 15 e `typography.md`.
5. Validar GTM Preview/GA4 DebugView e os aspectos externos de SEO, Hostinger/FTPS, headers/TLS e consentimento. Não publicar nem modificar contas remotas sem autorização.

O próximo agente deve ler esta seção e o DEVLOG antes de retomar. Não reaplicar o patch histórico dos CTAs e não desfazer mudanças locais para reproduzir o código antigo no checkout de trabalho.

## 12. Card Open Graph — 19/12/2026

A etapa AUD-02 agora tem um JPEG estático 1200×630, aproximadamente 96,2 KiB, composto com a foto original, textos e identidade existentes. Não foi adicionada dependência nem alterada a fotografia original. Template HTML/CSS e geração por Playwright ficam em `scripts/assets/og-card.html` e `scripts/generate-og.mjs`; comando `npm run generate:og`. O build não depende de gerar imagens nem de um backend.

`layout.tsx` aponta Open Graph e Twitter para `/og-image.jpg`; `Person.image` mantém o retrato original. Testes agora verificam metadados, MIME, peso e dimensões reais do JPEG servido por `out/`. Documentação detalhada em [open-graph.md](open-graph.md) e resultados finais na etapa 4 do [DEVLOG](DEVLOG.md). As seções anteriores permanecem como histórico. Não houve push, merge ou deploy.

## 13. Lighthouse e imagens responsivas — 20/12/2026

Medição e correções concluídas localmente na mesma branch. Estado atual de imagens: **`unoptimized: true` foi substituído por um loader estático customizado**, com variantes WebP geradas por Sharp antes de cada build. O snippet da seção 2 é histórico; não o reaplique. `output: "export"` permanece ativo e não foi criado backend.

Arquivos relevantes: `src/lib/image-variants.json`, `src/lib/image-loader.ts`, `scripts/generate-images.mjs`, `next.config.ts`, `hero-image.tsx`, `result-card.tsx`. Original e card OG foram preservados. `fetchPriority="high"` acompanha o preload da Hero; `src/app/icon.svg` elimina o favicon 404.

Lighthouse 13.9.1 com Node 22.24.0 temporário e Chrome headless 158. Três execuções por perfil/etapa: antes, intermediária e final, 18 relatórios no total. Desempenho mediano final mobile 99, desktop 100; acessibilidade automatizada, boas práticas e SEO 100 em ambos. LCP mobile 2,18→1,80 s e desktop 465→383 ms. A rodada intermediária mobile inclui a nota 81 e foi preservada; a rodada final foi 99/99/99. Os resultados são de localhost com rede/CPU simuladas e analytics bloqueado, sem medir o custo do GTM em produção.

Relatórios HTML/JSON locais em `test-results/lighthouse/`; snapshot com todas as execuções em [lighthouse-results.json](lighthouse-results.json). Método, explicações e comandos em [lighthouse.md](lighthouse.md). Variantes geradas e relatórios brutos são ignorados pelo Git.

`npm run build` gera 30 variantes, mantendo proporção e sem ampliar as fontes. `npm run audit:lighthouse -- current` exige Node >=22.19 e Chrome; opção sem alterar o Node global: `npx --yes --package=node@22.24.0 -- node scripts/lighthouse-audit.mjs current`. O Lighthouse é dependência apenas de desenvolvimento; Sharp já existia transitivamente e agora está declarado diretamente para o script.

Permanecem diagnósticos de cache/compressão do servidor de laboratório e cobertura inicial de JS/CSS. Eles não comprovam problemas de infraestrutura em produção nem autorizam remover funcionalidades. Próximas tarefas: leitores de tela/contraste, Safari/dispositivos físicos, fonte aprovada e validações externas de GTM/GA4 e Hostinger. Nenhum commit, push, merge ou deploy.

## 14. Acessibilidade e WebKit — 20/12/2026

Etapa local concluída com escopo documentado em [accessibility-webkit.md](accessibility-webkit.md) e dados em [accessibility-results.json](accessibility-results.json). Regressão funcional em Chromium e Playwright WebKit 27.2 nas oito larguras passou. Trinta análises axe por estados e oito roteiros de teclado passaram, mantendo verificações de contraste inconclusivas por gradientes/fotos no relatório. A amostragem complementar desktop de 14 casos passou após ajustes pontuais de cor/opacidade. Não é uma certificação WCAG.

Implementados: atalho “Pular para o conteúdo”, foco programático em main/seções, identificação das regiões por títulos, alvo do menu 44×44, destino persistente de `aria-controls`, correção do fechamento por blur antes do clique no WebKit, `aria-current` sem falsa seção ativa na Hero e nome acessível do WhatsApp contendo o texto visível. Nenhum evento GTM foi renomeado; os testes não enviam analytics à produção.

O roteiro de WebKit/macOS usa Option+Tab para incluir links, confirmado com teste mínimo; não foi feita captura global da tecla na aplicação. O pacote `@axe-core/playwright` 4.14.1 é apenas de desenvolvimento. CI configurado com ambos os motores e auditoria por estados, ainda sem execução remota.

Ainda faltam Safari distribuído pela Apple, Safari/iPhone físico, VoiceOver/NVDA e revisão humana de todos os contrastes/estados e zoom nativo. O WebKit automatizado e a árvore ARIA não comprovam a fala de leitores de tela. O Lighthouse não foi repetido após esta etapa. Fonte aprovada, GTM Preview/DebugView e validações da Hostinger continuam pendentes. Sem commit, push, merge ou deploy.

## 15. Fonte serifada confirmada e tentativa de Safari nativo — 20/12/2026

Felipe confirmou “Manter a aparência serifada atual”. Essa decisão resolve a pendência de fonte das seções anteriores. `globals.css` agora define `--brand-font-serif: Times, "Times New Roman", serif`, com aliases válidos para `font-serif` e `font-heading`; o html usa `font-serif`. Removidas a referência circular de `--font-sans` e a referência ausente de Geist no override de monospace. Não há fonte remota, dependência nova ou mudança de tamanhos/pesos.

Comparação antes/depois em Chromium e WebKit, 390/1440 px: zero pixels diferentes nos quatro viewports capturados; geometria medida e altura total iguais por motor. Snapshot em [typography-results.json](typography-results.json); explicações em [typography.md](typography.md). Regressões, TypeScript, ESLint e build registrados na etapa 7 do DEVLOG.

A integração de aplicativos nativos expirou na descoberta e ao solicitar `com.apple.Safari`. Não houve acesso a uma janela do Safari; Safari e VoiceOver continuam sem teste. Não presumir que o bloqueio seja uma permissão específica: a ferramenta apenas retornou timeout. Nenhuma configuração do computador foi alterada. Próximas pendências: Safari/VoiceOver com integração funcional, aparelhos físicos e validações externas GTM/GA4/Hostinger. Sem commit, push, merge ou deploy.

## 16. Autorização de publicação — 20/12/2026

Felipe autorizou publicar a versão desta auditoria para visualizar as alterações. A autorização permite o push da branch validada, integração na master e deploy desta versão. Não é autorização para publicar automaticamente futuras alterações.

Preparação e sequência registradas em [publication.md](publication.md). O `.htaccess` da Hostinger será preservado por exclusão explícita no FTP; a configuração local de headers não deve ser apresentada como aplicada em produção. Transporte FTPS com validação estrita do certificado. O link privado histórico da biblioteca ChatGPT foi omitido deste handoff antes do envio ao repositório público.

Versão anterior identificada: `c91680b7592ff2474b3a7d748e8a806f4bb2caaf`, último workflow de deploy bem-sucedido `30305148688`. O resultado efetivo da publicação será registrado no DEVLOG após os checks e o deploy, sem antecipar sucesso.


### Resultado efetivo da integração e tentativa de deploy

PR #1 integrada após CI aprovado; master em `2dd43f8a8b3aa963e5dbe80c75888e7c4aac3db4`. O deploy `50666826208` passou nos testes, mas não concluiu a transferência: timeout na primeira tentativa e certificado FTPS incompatível com o IP configurado na segunda (`ERR_TLS_CERT_ALTNAME_INVALID`). Produção continua na versão anterior. Não desabilitar TLS estrito; obter o hostname oficial da Hostinger e atualizar `FTP_SERVER` antes de tentar novamente. Evidências, links e próximos passos em [publication.md](publication.md).


Felipe autorizou explicitamente uma tentativa por FTP simples no GitHub Actions, após esclarecimento sobre a exposição das credenciais no transporte. Input manual `allow_plain_ftp` permite a exceção por execução; padrão continua FTPS estrito. Ver sequência e resultados em [publication.md](publication.md).
