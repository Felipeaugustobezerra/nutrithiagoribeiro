# Lighthouse mobile e desktop — 20/12/2026

## Resultado

Medições da exportação estática local da branch `fix/technical-audit`, antes e depois das correções desta etapa. A linha de base já continha as correções anteriores da auditoria; **não é a versão antiga em produção**.

Cada valor abaixo é a mediana de três execuções do respectivo perfil. Notas vão de 0 a 100.

| Indicador | Mobile antes | Mobile final | Desktop antes | Desktop final |
| --- | ---: | ---: | ---: | ---: |
| Desempenho | 99 | 99 | 100 | 100 |
| Acessibilidade automatizada | 100 | 100 | 100 | 100 |
| Boas práticas | 96 | 100 | 96 | 100 |
| SEO automatizado | 100 | 100 | 100 | 100 |
| FCP | 1,35 s | 1,35 s | 285 ms | 283 ms |
| LCP | 2,18 s | 1,80 s | 465 ms | 383 ms |
| TBT | 4 ms | 5,5 ms | 0 ms | 0 ms |
| CLS | 0 | 0 | 0 | 0 |
| Imagens carregadas na execução | 274,5 KiB | 123,5 KiB | 368,7 KiB | 79,3 KiB |

O LCP mediano caiu aproximadamente 17% nos dois perfis. Os bytes das imagens efetivamente carregadas caíram cerca de 55% no mobile e 78% no desktop. Isso não representa o tamanho total da pasta de imagens nem inclui recursos não solicitados durante a auditoria.

A nota de desempenho permaneceu igual porque ela combina várias métricas e já estava próxima do teto. Não seria correto afirmar que o desempenho passou de 89 para 99 com esta etapa: 89 era uma medição histórica com outra versão e outras condições.

### O que significam as métricas

- **FCP**: tempo até aparecer o primeiro conteúdo. Ficou essencialmente estável.
- **LCP**: tempo até aparecer o maior conteúdo relevante da tela; nesta medição, a foto da Hero. Os arquivos menores e a prioridade explícita foram aplicados juntos, portanto não isolamos quanto cada alteração contribuiu.
- **TBT**: tempo em que tarefas longas bloquearam a thread principal durante a carga. Os valores observados são baixos, mas a variação de 4 para 5,5 ms não é uma melhoria e não permite afirmar diferença estatística com três amostras.
- **CLS**: mudanças inesperadas de posição do layout. Continuou em zero no cenário medido.

Essas métricas são de laboratório. Não medimos INP nem dados reais de usuários. A nota automatizada 100 de acessibilidade também não substitui testes com leitores de tela, avaliação de contraste em todos os estados ou testes com pessoas.

## Método, variação e analytics

- Lighthouse **13.9.1**, Node **22.24.0**, Chrome headless **158.0.0.0**, conforme os relatórios.
- Perfil mobile padrão e preset desktop do Lighthouse, com `throttlingMethod=simulate`. O Lighthouse coleta a carga local e modela rede/CPU; os tempos apresentados não são o tempo bruto de carregar localhost.
- Mesmo servidor estático de `out/` e mesmas configurações nas comparações, sem compressão nem cabeçalhos de cache no servidor de laboratório. O cache/storage do navegador é reiniciado pelo Lighthouse em cada execução. O cache de arquivos do sistema operacional e o trabalho em segundo plano da máquina não foram controlados.
- Três execuções antes, três intermediárias e três finais por perfil: **18 relatórios**. Medições sequenciais; testes funcionais de navegador rodados após as medições, não em paralelo com elas.
- As três notas finais de desempenho foram mobile **99/99/99** e desktop **100/100/100**. A rodada intermediária mobile teve **81/99/99**, preservada integralmente. Nela, o FCP modelado foi 3,63 s, enquanto o FCP bruto observado foi 109 ms; não houve warning do Lighthouse nem causa isolada comprovada para essa dispersão. Não foi descartada como “inválida”. A rodada final corresponde a uma alteração adicional real: inclusão da variante de 384 px que ainda faltava no desktop.
- Os padrões `*googletagmanager.com/*`, `*google-analytics.com/*`, `*analytics.google.com/*`, `*doubleclick.net/*`, `*googleadservices.com/*` e `*googlesyndication.com/*` foram bloqueados pelo Chrome antes das requisições. O bootstrap do GTM aparece bloqueado, status -1 e zero bytes. **Todas as 18 execuções tiveram zero requisições externas bem-sucedidas da página** nos registros de rede.
- O envio de erros do próprio Lighthouse foi desabilitado com `--no-enable-error-reporting`. Não houve alteração no container, nos eventos nem no GTM de produção.

Os resultados excluem deliberadamente o custo de baixar/executar o GTM e suas tags. Portanto não são uma previsão exata da página em produção com analytics ativo, rede real, cache/CDN e aparelho físico.

## Problemas encontrados e correções

### Favicon ausente

`/favicon.ico` retornava 404, prejudicando boas práticas e gerando erro de console. Foi criado `src/app/icon.svg`, um monograma TR com a paleta existente. A convenção de metadados do Next.js adiciona a referência ao ícone, e o build exporta `/icon.svg`. Não há fonte externa nem serviço remoto para isso. A auditoria final não apresentou erros de console e boas práticas passou para 100.

### Foto principal sem prioridade explícita

`preload` já antecipava a descoberta da foto, mas não determinava sua prioridade em relação a outros downloads. `fetchPriority="high"` agora acompanha a imagem e seu preload. Foi mantida apenas essa foto com prioridade alta, para não criar concorrência entre todos os recursos. O diagnóstico de descoberta/prioridade de LCP passou nas execuções finais.

### Arquivos de imagem maiores que o necessário

`next/image` estava com `unoptimized: true`, portanto `sizes` sozinho não fornecia versões menores. As fotos de resultados chegavam com mais de 1200 px, mesmo quando exibidas em aproximadamente 382 px.

Agora o build usa `scripts/generate-images.mjs` com **Sharp 0.35.6** para gerar **30 arquivos WebP** em `public/image/responsive/`, sem modificar os originais:

- Hero e três fotos de resultados: larguras 160, 320, 384, 640, 960 e 1200.
- Três retratos de depoimentos: larguras 160 e 320.
- Qualidade WebP 82, altura proporcional, sem recorte e sem ampliar acima da resolução original. O script falha se uma largura solicitada exigir ampliação.

Sharp já existia como dependência transitiva do Next.js. Foi declarado diretamente como dependência de desenvolvimento porque o script passou a usá-lo explicitamente. Isso evita depender acidentalmente da árvore interna de outra biblioteca. Não foi adicionado processamento de imagem ao navegador nem à hospedagem.

`src/lib/image-variants.json` descreve as variantes; tanto o gerador quanto `src/lib/image-loader.ts` usam esse mapa. O loader é uma função que apenas devolve a URL do arquivo estático adequado. Em `next.config.ts`, substituímos `unoptimized` por `loader: "custom"`, `loaderFile`, `deviceSizes` e `imageSizes`. **O `output: "export"` continua ativo.** Não existe rota dinâmica `/_next/image` ou serviço pago de imagens.

O componente `Image` gera o `srcset`, que lista arquivos e larguras. O atributo `sizes` descreve o tamanho visual em CSS, considerando padding, colunas e gaps. O navegador combina isso com a densidade de pixels da tela para escolher um arquivo. Por exemplo, uma foto em 320 px numa tela 2× pode precisar do arquivo de 640 px.

Na primeira correção ainda faltava uma largura perto dos 382 px dos cards no desktop. Adicionar 384 px evitou que o navegador precisasse escolher 640 px. Após esse ajuste, o diagnóstico de entrega de imagens passou nas seis execuções finais, tanto mobile quanto desktop.

Os derivados são ignorados pelo Git e regenerados por `npm run build` antes do Next.js. Fontes originais e manifesto ficam versionados. O card Open Graph e o retrato no JSON-LD não foram substituídos; o JPEG OG permanece idêntico ao da etapa anterior.

## Avisos restantes e limites

- **Cache e compressão**: o relatório aponta a ausência no servidor local, que intencionalmente não simula a Hostinger. Não alteramos a hospedagem ou adicionamos cabeçalhos artificiais para melhorar a nota. É necessário medir os headers efetivos em produção para concluir algo sobre eles.
- **JavaScript/CSS não usado na carga inicial**: parte pertence ao framework, à hidratação, às interações e às demais seções. Cobertura inicial baixa não prova que o código possa ser removido. Há oportunidade futura de investigar o custo das animações e divisão do bundle, com regressão funcional e visual; não removemos funcionalidades para satisfazer esse diagnóstico.
- **JavaScript legado**: alterar a compatibilidade dos navegadores para remover código de suporte exige definir a política de browsers do produto. Ela não foi reduzida nesta etapa.
- **Segurança e produção**: os testes não avaliam a aplicação dos headers Apache, TLS da Hostinger, consentimento ou recebimento de eventos no GA4. A mudança de favicon não substitui uma auditoria de segurança.
- A referência circular de fonte já documentada permanece pendente de confirmação da tipografia aprovada.

## Reproduzir as medições

Use Node >=22.19 para o Lighthouse e uma instalação de Chrome detectável pelo launcher. `CHROME_PATH` pode apontar para um executável específico quando necessário. O Node 22 previamente instalado era 22.15; para este ciclo foi usado Node 22.24 temporário via npm, sem atualizar a instalação global.

```bash
npm ci
npm run build
npm run audit:lighthouse -- before
# aplicar alterações e refazer o build
npm run build
npm run audit:lighthouse -- after
npm run audit:lighthouse:summary
```

Alternativa sem atualizar o Node global:

```bash
npx --yes --package=node@22.24.0 -- node scripts/lighthouse-audit.mjs current
```

Cada comando de auditoria abre um servidor local temporário, gera três relatórios mobile e três desktop e fecha os recursos ao concluir. `LIGHTHOUSE_RUNS` pode variar de 1 a 5 para diagnósticos; três é o padrão. O script de resumo exige as etapas `before` e `after` completas e inclui `intermediate` se existir.

Artefatos locais, ignorados pelo Git:

```text
test-results/lighthouse/before/{mobile,desktop}-{1,2,3}.report.{json,html}
test-results/lighthouse/intermediate/{mobile,desktop}-{1,2,3}.report.{json,html}
test-results/lighthouse/after/{mobile,desktop}-{1,2,3}.report.{json,html}
```

O snapshot numérico versionável, com cada execução e as medianas, está em [lighthouse-results.json](lighthouse-results.json). Não misture versões de Lighthouse/Chrome, perfis, bloqueios ou servidores ao comparar novas medições.

## Validações complementares

TypeScript, ESLint, build, regressão nas oito larguras e auditoria npm foram executados. A regressão verifica o ícone, a prioridade da Hero, existência dos candidatos do `srcset` na exportação e formato/dimensões/proporção de todas as variantes. As funcionalidades e os eventos locais continuam cobertos sem enviar analytics de teste.

Arquivos de ferramentas: `scripts/lighthouse-audit.mjs`, `scripts/lighthouse-summary.mjs`, `scripts/lib/static-server.mjs`. O servidor HTTP já utilizado pelas regressões foi extraído para um módulo compartilhado, mantendo os mesmos cabeçalhos nas medições antes e depois.

Não houve commit, push, merge, deploy, execução remota de workflows ou mudança em contas externas.
