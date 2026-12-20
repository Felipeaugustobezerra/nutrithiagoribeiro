# Teclado, acessibilidade e WebKit — 20/12/2026

## Resultado e escopo

Na branch `fix/technical-audit`, a exportação estática passou na regressão funcional em **Chromium 158.0.8127.37 e Playwright WebKit 27.2**, nas oito larguras de 320 a 1920 px. Também passaram 30 análises por estados com axe-core e oito roteiros de teclado, em 320/390/768/1440 px, nos dois motores.

As 30 análises não detectaram violações nas regras WCAG 2 A/AA, 2.1 A/AA e 2.2 AA executadas. Cada análise ainda possui a categoria de contraste inconclusiva por causa de gradientes/fotografias; ela foi preservada, não excluída ou convertida em aprovação. A análise complementar de 14 amostras desktop passou após as correções.

Isso **não é uma certificação WCAG**. Não foi feita uma sessão com VoiceOver/NVDA, não foi usado Safari distribuído pela Apple, nem um aparelho físico. São regressões automatizadas com teclado, revisão semântica dos arquivos/árvores ARIA e inspeção de capturas. Os dados estão em [accessibility-results.json](accessibility-results.json).

## O que foi corrigido

### Pular a navegação e conduzir o foco

`src/components/shared/skip-link.tsx` oferece “Pular para o conteúdo” como primeiro link focável. Ele só aparece ao receber foco; sua posição fixa não muda o layout. O alvo é `main#main-content` em `src/app/page.tsx`.

`src/lib/utils/focus-section.ts` concentra o foco programático, chamado por eventos no navegador. Essa é uma situação em que usar o DOM diretamente é apropriado: o React descreve a interface, mas o navegador mantém o foco ativo. Não há acesso a `document` durante a renderização no servidor.

`tabIndex={-1}` permite que o código direcione o foco ao main ou às seções, sem criar novas paradas na sequência de Tab. `preventScroll: true` evita que o foco faça uma segunda rolagem, concorrendo com a navegação suave do Lenis. As âncoras continuam presentes e funcionam nativamente sem JavaScript.

As seções about/results/method/faq/contact receberam `aria-labelledby` apontando para seus H2. `SectionHeader` passou a aceitar `titleId` opcional. Depoimentos já tinha nome acessível próprio. Isso dá contexto ao destino do foco e organiza as regiões na árvore acessível.

### Menu e diferença de comportamento no WebKit

Arquivos: `src/components/layout/navbar/mobile-menu.tsx` e `index.tsx`.

- Área do acionador aumentada para 44×44 px, mantendo o ícone e a identidade. É uma escolha de ergonomia do projeto; não foi apresentada como prova de que a área anterior violava toda regra WCAG AA.
- Painel permanece no DOM com `hidden` quando fechado, mantendo o destino de `aria-controls` existente e os links ocultos fora da navegação por teclado.
- Abrir o menu foca o acionador; Escape fecha e devolve foco. Selecionar uma seção move o foco para o destino. O menu é uma navegação expansível, não um diálogo modal: não foi adicionada armadilha de foco nem `aria-modal`.
- Foi reproduzida uma falha de clique no CTA em WebKit: o navegador pode limpar o foco no pointer-down e disparar `blur` com `relatedTarget=null`. O fechamento imediato escondia o link antes do `click`, impedindo o handler e seu evento local de analytics. Esse caso não fecha mais o painel no `blur`. Saída para outro elemento focável, clique externo, Escape, seleção de link e breakpoint continuam fechando o menu.

Um experimento mínimo botão → link → botão mostrou que **Tab pula links no WebKit/macOS local**, enquanto Option+Tab os inclui. A automação usa Option+Tab nesse ambiente e Tab no Chromium. Isso é diferente da falha de clique descrita acima: não trocamos a semântica dos links nem capturamos globalmente Tab para contornar uma preferência da plataforma.

### Seção atual anunciada corretamente

`src/hooks/use-active-section.ts` começa com `null`, em vez de assumir “Sobre” quando o usuário ainda está na Hero. Um `Set` mantém os IDs que estão intersectando a faixa observada entre callbacks do `IntersectionObserver`; a seleção é limpa quando nenhum está nessa faixa. A ordem do documento resolve casos com mais de um ID visível.

O observer continua sendo desconectado no cleanup do `useEffect`. A alteração corrige tanto o destaque visual quanto o `aria-current`, inclusive ao voltar ao início.

### Nome do botão flutuante

O texto visível “Fale com Thiago” não estava contido no nome acessível “WhatsApp”. O axe detectou `label-content-name-mismatch` após rolagem em tablet/desktop. Agora o `aria-label` é **“Fale com Thiago pelo WhatsApp”**, compatível com o texto visível e mais útil para comando por voz. Nenhum nome de evento GTM foi alterado.

### Contraste sobre gradientes e fotos

A medição complementar usou os pixels do fundo renderizado em 1440×900, retirando temporariamente a cor dos textos apenas na página de teste. A geometria foi preservada e a pintura aguardou dois frames, importante para não medir um frame antigo no WebKit. Após a captura, os estilos foram restaurados.

O script calcula a razão de luminância entre a cor integral do texto e o pior pixel do seu retângulo, excluindo 2 px das bordas. Isso é uma amostragem conservadora, não uma verificação de todos os glifos, posições de scroll e estados do site.

| Amostra | Chromium antes → depois | WebKit antes → depois | Referência usada |
| --- | --- | --- | --- |
| Descrição da Hero | 4,31 → 7,65:1 | 4,26 → 7,56:1 | 4,5:1 para texto normal |
| Link FAQ do cabeçalho sobre trecho claro da foto | 3,50 → 5,95:1 | 2,96 → 5,51:1 | 4,5:1 para texto normal |

Correções: descrição da Hero passou de zinc-400 para zinc-300; fundo do cabeçalho, de preto 60% para 80%. Os demais alvos amostrados — H1, CTA Resultados e três nomes sobre as fotos de resultados — permaneceram acima das referências de 3:1 para texto grande ou 4,5:1 para texto normal. A fonte e as fotos originais não foram alteradas.

O axe continua marcando gradientes/fotos como inconclusivos porque essa ferramenta não conhece a conclusão do roteiro de pixels. Não foi usado `disableRules` para esconder esse resultado. Marca/badge e todas as combinações possíveis de fundos e estados ainda merecem revisão humana.

## O que os testes verificam

- Primeiro Tab chega ao atalho; Enter leva ao main e o próximo Tab alcança o CTA principal, pulando a navbar.
- Sequência de teclado pelo conteúdo: CTAs, controles do carrossel, todos os botões FAQ, contato, Instagram e WhatsApp flutuante.
- Foco com contorno visível de pelo menos 2 px e alvo dentro do viewport, abaixo do cabeçalho. A geometria admite 1 px de arredondamento: navegadores podem posicionar uma borda em 900,25 num viewport de 900 px. São aguardados dois frames após Tab; não foi alterado o layout para satisfazer um valor arredondado de teste.
- Menu: Enter, Tab/Option+Tab para o primeiro link, Escape, foco restaurado e foco na seção selecionada.
- FAQ: Espaço abre, Enter fecha e estados ARIA correspondem ao painel.
- Carrossel: Enter avança, mantém foco no botão e atualiza o conteúdo de `aria-live`. A árvore ARIA não comprova como a fala será anunciada por um leitor de tela real.
- Estados do axe: carga inicial, menu aberto quando disponível, FAQ aberto e depoimento seguinte.
- Regressão geral nos dois motores: hidratação, overflow, CTAs, eventos locais, imagens, OG, JSON-LD, movimento reduzido e Hero sem JavaScript.

GTM foi interceptado nos testes. Os cliques externos da regressão são cancelados para não abrir conversas nem enviar mensagens. Os eventos só são observados no `dataLayer` local.

## Reproduzir

Use Node 22 para as ferramentas de auditoria; a integração axe declara Node >=22.12. O Lighthouse do projeto exige >=22.19. O Node 22.24 já usado no ciclo anterior atende ambos.

```bash
npm ci
npx playwright install chromium webkit
npm run build
npm run typecheck
npm run lint
npm run test:browser
npm run test:webkit
npm run audit:accessibility -- current
npm run audit:contrast -- current
```

No macOS, para usar o Chrome instalado, prefixe os comandos com `PLAYWRIGHT_CHANNEL=chrome`. Isso não é repassado ao WebKit. Sem alterar o Node global, a auditoria pode ser executada com:

```bash
npx --yes --package=node@22.24.0 -- node scripts/accessibility-audit.mjs current
```

Os scripts `accessibility-audit.mjs` e `contrast-review.mjs` salvam relatórios em `test-results/accessibility/<rótulo>/` e `test-results/contrast/<rótulo>/`, ignorados pelo Git. Há JSON, árvores ARIA e capturas para revisão. A execução inicial de acessibilidade foi parcial: Chromium completou, mas o primeiro roteiro de WebKit foi interrompido pela suposição incorreta de Tab para links; ela não é apresentada como uma matriz inicial completa.

`@axe-core/playwright` 4.14.1 é uma dependência de desenvolvimento. O axe-core já existia transitivamente no Lighthouse; a integração permite executar os estados da página em cada motor. O pacote não é enviado ao visitante. O CI foi configurado para instalar ambos os motores e executar a regressão WebKit e a auditoria por estados; não foi executado remotamente.

## Pendências humanas e de plataforma

O WebKit do Playwright deriva do motor com patches de automação e pode anteceder o Safari distribuído. Ainda é necessário verificar:

1. Safari instalado em macOS e Safari em iPhone físico, incluindo preferência de navegação por Tab, foco, zoom nativo e orientação.
2. VoiceOver/NVDA: ordem de leitura, regiões/títulos, nomes dos links, estado expandido do FAQ/menu, destino do foco e anúncio do carrossel, sem repetições inesperadas.
3. Contraste e foco em todos os estados, incluindo hover, zoom, personalização de cores e diferentes posições de scroll sobre imagens.
4. A fonte serifada foi confirmada e explicitada em 20/12/2026; ver [typography.md](typography.md). Permanecem a conformidade de conteúdo profissional/privacidade e as validações externas já registradas no handoff.

Não foram alteradas configurações de acessibilidade do computador. O Lighthouse não foi repetido nesta etapa; os números do relatório anterior continuam identificados como históricos daquele ciclo. Não houve commit, push, merge, deploy ou publicação de workflows.
