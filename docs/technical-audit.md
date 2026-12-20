# Auditoria técnica — nutrithiagoribeiro

Branch: `fix/technical-audit`. Validação local em 19/12/2026.

> Este relatório descreve o primeiro ciclo da auditoria. A continuidade, as correções adicionais e o backlog atual estão em [DEVLOG.md](DEVLOG.md) e na seção 11 do [handoff](THIAGO-RIBEIRO-PROJECT-HANDOFF.md). Os resultados históricos abaixo foram preservados.

## 1. Investigação da hidratação React #418

Hidratação é a etapa em que o React conecta comportamento ao HTML já gerado no build. O HTML inicial e a primeira renderização do cliente precisam concordar. O erro #418 informa uma diferença entre essas duas versões.

A comparação foi feita com Chromium/Chrome, servindo a pasta `out/` por HTTP, sem extensões e com a requisição do GTM interceptada para não enviar analytics durante os testes:

| Experimento | Resultado |
| --- | --- |
| Código original, Next.js 16.2.6 | #418 reproduzido |
| CTAs corrigidos, ainda em Next.js 16.2.6 | #418 continuou |
| Código original em cópia temporária, atualizando apenas Next.js para 16.5.3 | Sem #418, mesmo com os CTAs antigos |
| Implementação final, Next.js 16.5.3 | Sem erros no console, em 390 px e 1440 px |

A atualização do Next.js resolveu o caso reproduzido. Isso isola a versão do framework como fator determinante nesta comparação; não foi identificado o commit interno responsável. Os botões dentro de links eram um problema de semântica e acessibilidade, mas não explicavam sozinhos o erro observado. Não foi usado `suppressHydrationWarning` nem desativada a renderização inicial.

Arquivos: `package.json`, `package-lock.json`. `eslint-config-next` acompanha a versão do Next.js. `next.config.ts` define a raiz do Turbopack no projeto, evitando a detecção de um lockfile externo na pasta pessoal.

## 2–3. ButtonLink e CTAs

Arquivos: `src/components/ui/button-link.tsx`, `button-styles.ts`, `button.tsx`, `src/components/sections/hero/hero-cta.tsx`, `src/components/sections/contact/whatsapp-card.tsx`, `src/components/shared/floatingwhatsapp.tsx`.

- `Button` continua representando uma ação. `ButtonLink` representa navegação e renderiza um único `<a>`.
- `buttonStyles` concentra as classes e variantes. Ambos recebem a mesma aparência sem duplicar regras visuais.
- `AnchorHTMLAttributes` reaproveita a tipagem dos atributos nativos do link; `href` é obrigatório. `ButtonVariant` limita as variantes válidas.
- `children` recebe o conteúdo do componente; `...props` encaminha atributos como `aria-label`. O callback `onClick` preserva o callback recebido e registra analytics quando o clique não foi cancelado por ele.
- Links para nova aba recebem `noopener noreferrer`. O botão flutuante usa um elemento visual sem interação aninhada e registra o clique no link inteiro.
- `Button` respeita `disabled` e mantém o botão desabilitado durante `isLoading`; `aria-busy` comunica esse estado.

## 4. Ciclo de vida do Lenis

Arquivo: `src/components/provider/lenis-provider.tsx`.

`useEffect` cria os recursos após a montagem. Sua função de retorno é o cleanup: cancela o frame pendente, destrói a instância e remove o listener. Isso evita loops antigos após desmontagens ou remontagens de desenvolvimento.

`requestAnimationFrame` agenda o próximo quadro; seu identificador é guardado para `cancelAnimationFrame`. `matchMedia` consulta a preferência `prefers-reduced-motion` e acompanha mudanças em tempo real. Com movimento reduzido, a rolagem nativa é mantida. `anchors: true` habilita a navegação por âncoras do Lenis.

## 5. Open Graph

Arquivos: `src/app/layout.tsx`, `src/components/seo/person-schema.tsx`.

`/og-image.jpg` não existia. Open Graph, Twitter e Person agora apontam para `/image/image2.webp`, foto já existente de Thiago. As dimensões declaradas no Open Graph são as dimensões reais, 1254 × 1254. Foi verificada a resposta HTTP do arquivo na exportação.

## 6. Acessibilidade

Arquivos: `src/components/sections/faq/faq-item.tsx`, `src/components/layout/navbar/mobile-menu.tsx`, `src/components/layout/navbar/index.tsx`, `src/components/sections/testimonials/index.tsx`, `src/app/globals.css`, `src/app/layout.tsx`.

- FAQ: título semântico, `aria-expanded`, `aria-controls`, painel identificado e ocultado com `hidden`. `useId` cria identificadores únicos compatíveis com a renderização inicial. O botão nativo já oferece Enter e Espaço.
- Menu: continua uma navegação expansível, com estado anunciado e rótulo dinâmico. Escape fecha e devolve foco ao acionador; sair com Tab, clicar fora ou alcançar o breakpoint desktop fecha o menu. Não é um diálogo modal, portanto não prende o foco.
- `useRef` guarda referências aos elementos sem provocar novas renderizações. `useState` guarda o estado aberto/fechado; o efeito remove seus listeners ao fechar.
- Navbar: `aria-current="location"` identifica a seção ativa.
- Carrossel: região identificada, controles com nomes acessíveis e anúncio `aria-live="polite"` do depoimento e posição. O carrossel continua manual, sem avanço automático.
- Foco visível global, preferência por movimento reduzido e título para o iframe de fallback do GTM.

## 7. JSON-LD

Arquivos: `src/components/seo/person-schema.tsx`, `service-schema.tsx`, `website-schema.tsx`.

`Service` descreve a consultoria e aceita `serviceType` e `provider`. Os objetos compartilham referências estáveis por `@id`; o perfil do Instagram é o mesmo do rodapé. `JSON.stringify(...).replace(/</g, "\\u003c")` impede que um caractere `<` encerre o script caso o conteúdo passe a vir de uma fonte externa.

Os três scripts foram parseados no navegador. Isso confirma a sintaxe JSON; não substitui a validação de vocabulário em https://validator.schema.org/ nem garante resultados enriquecidos no Google. Não foram inventados endereço, registro profissional, avaliações ou credenciais.

## 8. Imagens e animações

Arquivos: `src/components/sections/hero/hero-image.tsx`, `src/components/shared/fade-in.tsx`, `src/components/sections/results/result-card.tsx`, `src/components/sections/testimonials/testimonial-card.tsx`, `src/app/globals.css`.

A foto principal usa sua proporção real e `preload`. Ela deixa de esperar uma animação com um segundo de atraso: `immediate` mantém sua renderização visível desde o início. As demais animações continuam com opacidade e transformação, executadas uma vez ao entrar na tela. A preferência de movimento reduzido torna o conteúdo visível sem deslocamento.

Foram declarados `sizes` nos resultados e ajustadas as dimensões dos avatares ao tamanho exibido. Os arquivos já eram WebP; não houve recompressão nem alteração nas fotografias. Como `images.unoptimized` é necessário na configuração atual de exportação estática, `sizes` sozinho não gera variantes nem reduz bytes transferidos. Uma futura redução adicional de downloads exige gerar variantes no build ou adotar um serviço de imagens.

## 9. GTM e eventos

Arquivos: `src/lib/analytics.ts`, `src/components/ui/button-link.tsx`, `src/components/layout/navbar/index.tsx`, `mobile-menu.tsx`, `src/components/shared/floatingwhatsapp.tsx`, `src/components/sections/hero/hero-cta.tsx`, `src/components/sections/contact/whatsapp-card.tsx`.

O container `GTM-T2DXNKR3` respondeu HTTP 200. Seu JavaScript público contém os três nomes de eventos existentes. Os testes de navegador interceptam a rede do GTM, verificam a inicialização e observam os eventos locais sem enviar eventos de teste à produção.

| Evento | Origem (`source`) |
| --- | --- |
| `click_consultoria` | `hero`, `contact`, `desktop_menu`, `mobile_menu` |
| `click_resultados` | `hero` |
| `click_consultoria_floating_button` | `floating` |

O tipo `AnalyticsEvent` evita erros de digitação nos nomes. `trackEvent` ignora chamadas no servidor e cria o `dataLayer` se necessário. O nome do evento é aplicado após os dados adicionais para impedir sua substituição acidental.

A validação completa de tags, triggers, consentimento configurado no container e recebimento no GA4 exige Preview/Tag Assistant e DebugView na conta responsável. Nada foi publicado ou alterado no container.

## 10. Segurança, dependências e GitHub Actions

Arquivos: `package.json`, `package-lock.json`, `public/.htaccess`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`.

- Auditoria inicial: 32 ocorrências (16 moderadas, 13 altas, 3 críticas). Após atualizar Next.js/configuração ESLint e aplicar `npm audit fix` sem `--force`: zero ocorrências conhecidas na consulta. Esse resultado depende da base de advisories e deve ser repetido periodicamente.
- `.env*` e arquivos PEM não estão rastreados pelo Git. Isso não constitui uma auditoria histórica completa de segredos.
- `.htaccess` adiciona `nosniff`, política de referer e proteção contra incorporação em frames externos quando o Apache tem `mod_headers`. Não foi possível confirmar os headers na Hostinger sem deploy. O servidor estático dos testes não interpreta `.htaccess`.
- CI executa instalação pelo lockfile, TypeScript, ESLint, auditoria, build e regressões no Chromium. Não recebe credenciais FTP.
- Actions fixadas por SHA, checkout sem persistir credenciais, permissões de leitura e limites de tempo.
- Deploy passou a ser manual (`workflow_dispatch`), limitado à `master`, com concorrência única. FTPS protege o transporte; compatibilidade e porta precisam ser confirmadas no ambiente Hostinger quando um deploy for autorizado.
- Os workflows foram revisados localmente; não houve execução no GitHub nem conexão FTP.

## Verificação reproduzível

```bash
npm ci
npm run typecheck
npm run lint
npm audit
npm run build
npx playwright install chromium
npm run test:browser
```

Para usar o Chrome já instalado no macOS:

```bash
PLAYWRIGHT_CHANNEL=chrome npm run test:browser
```

`playwright` é dependência apenas de desenvolvimento. `scripts/technical-audit.mjs` inicia um servidor local temporário para `out/`, usa uma porta disponível e fecha servidor/navegador ao terminar. Asserções (`assert`) fazem o processo falhar quando o comportamento esperado não ocorre. Os testes cobrem hidratação, overflow horizontal, links sem botões aninhados, FAQ, menu por teclado, navegação do carrossel, eventos, existência da imagem social e parsing dos dados estruturados. Também verificam mudanças de movimento reduzido em tempo real.

Não houve merge, push ou deploy. O arquivo `out.zip` existente não é usado pelos workflows e não foi atualizado; o artefato validado é a pasta `out/` gerada pelo build.

## Resultados finais locais

| Check | Resultado |
| --- | --- |
| `npm run typecheck` | Passou |
| `npm run lint` | Passou, sem avisos |
| `npm run build` | Passou; exportou `/`, página 404, robots e sitemap |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:browser` | Passou em 390 px, 1440 px e movimento reduzido |
| `npm audit --audit-level=low` | Zero ocorrências |
| `git diff --check` | Passou |

Os testes de interação são regressões funcionais e de acessibilidade básica; não substituem avaliação completa com leitores de tela, auditoria visual em todos os dispositivos ou execução dos workflows no GitHub.

## Referências

- Erro #418: https://react.dev/errors/418
- Exportação estática: documentação local do Next.js instalado em `node_modules/next/dist/docs/`.
- Playwright: https://playwright.dev/docs/library
- FTP Deploy Action: https://github.com/SamKirkland/FTP-Deploy-Action
