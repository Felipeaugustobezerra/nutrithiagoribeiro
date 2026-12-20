# nutrithiagoribeiro

Landing page de Thiago Ribeiro com Next.js 16, React, TypeScript, Tailwind CSS 4, Framer Motion, Lenis e Google Tag Manager. A hospedagem na Hostinger recebe a exportação estática da pasta `out/`.

## Desenvolvimento

```bash
npm ci
npm run dev
```

Abra http://localhost:3000. Componentes e conteúdo ficam em `src/components/` e `src/app/`.

## Validação

```bash
npm run typecheck
npm run lint
npm audit
npm run build
npx playwright install chromium
npm run test:browser
```

O teste de navegador serve a exportação temporariamente e valida a hidratação, interações, acessibilidade básica e eventos locais de analytics. Para usar o Chrome instalado no macOS, execute `PLAYWRIGHT_CHANNEL=chrome npm run test:browser` após o build.

Para inspecionar a exportação manualmente:

```bash
python3 -m http.server 4173 --directory out
```

Abra http://localhost:4173. `next start` exige um servidor Next.js e não é o fluxo de publicação deste projeto.

## GitHub Actions e publicação

`Validate` executa os checks em pull requests e pushes configurados. `Deploy Hostinger` exige acionamento manual e só aceita a branch `master`; utiliza os secrets FTP existentes e FTPS. Não publique sem autorização do responsável pelo projeto.

A pasta `out/` é o artefato do build. O arquivo legado `out.zip` não é atualizado automaticamente.

O histórico está na [auditoria técnica](docs/technical-audit.md). O estado atual e as próximas tarefas estão no [handoff](docs/THIAGO-RIBEIRO-PROJECT-HANDOFF.md#11-estado-real-local-após-continuidade-no-codex--19122026) e no [diário de desenvolvimento](docs/DEVLOG.md).

## Card de compartilhamento

O Open Graph e o Twitter usam o JPEG estático `public/og-image.jpg` (1200×630). Para regenerá-lo a partir do template e da foto existente, execute `npm run generate:og` ou `PLAYWRIGHT_CHANNEL=chrome npm run generate:og` no macOS com Chrome instalado. Depois, refaça o build e os testes. Veja as decisões e instruções em [docs/open-graph.md](docs/open-graph.md).

## Lighthouse com analytics bloqueado

Com Node >=22.19 e Chrome instalado, execute `npm run build` e `npm run audit:lighthouse -- current`. O comando mede mobile e desktop três vezes cada e salva HTML/JSON em `test-results/lighthouse/current/`. Sem atualizar o Node global, use `npx --yes --package=node@22.24.0 -- node scripts/lighthouse-audit.mjs current`. Resultados, metodologia e limitações: [docs/lighthouse.md](docs/lighthouse.md).

O build agora gera variantes WebP estáticas automaticamente (`npm run generate:images`). Os originais ficam preservados; o navegador escolhe o tamanho pelo `srcset`. Não é necessário um servidor de imagens na Hostinger.

## Acessibilidade e WebKit

Com Node 22 e os motores instalados (`npx playwright install chromium webkit`), execute `npm run test:webkit`, `npm run audit:accessibility` e `npm run audit:contrast` após o build. A regressão Chromium continua em `npm run test:browser`. Método, diferenças de Tab no macOS, resultados e limitações: [docs/accessibility-webkit.md](docs/accessibility-webkit.md). WebKit automatizado não substitui Safari real nem leitor de tela.

## Tipografia aprovada

A aparência serifada atual foi confirmada. A família Times/Times New Roman/serif está explícita em `globals.css`, sem referências circulares ou download de fontes. Decisão e comparação visual: [docs/typography.md](docs/typography.md).
