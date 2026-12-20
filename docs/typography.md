# Tipografia serifada aprovada — 20/12/2026

## Decisão do responsável

Felipe confirmou: **“Manter a aparência serifada atual”**. A pendência de aprovação da família visual está resolvida. Não houve migração para uma fonte sem serifa nem escolha de uma fonte web externa.

## Problema e correção

Em `src/app/globals.css`, o tema declarava `--font-sans: var(--font-sans)`. Essa propriedade tentava obter seu valor de si própria: uma referência circular. Como a declaração de fonte não podia ser resolvida, a aparência dependia do padrão do navegador.

A inspeção anterior mostrou `Times` no Chromium/macOS e `-webkit-standard` no WebKit. Para preservar a aparência observada e tornar a intenção explícita, foi adotado:

```css
:root {
  --brand-font-serif: Times, "Times New Roman", serif;
}

@theme inline {
  --font-serif: var(--brand-font-serif);
  --font-heading: var(--brand-font-serif);
}

@layer base {
  html {
    @apply font-serif;
  }
}
```

Esse trecho mostra apenas as declarações relevantes; as demais cores e regras do tema continuam no arquivo.

- **Variável CSS**: guarda a família em um único lugar (`--brand-font-serif`).
- **Fallback**: o navegador tenta Times, depois Times New Roman e, por fim, sua família serifada disponível. Não há download de arquivo de fonte.
- **`@theme inline`**: integra as variáveis às utilities do Tailwind 4. `font-serif` e `font-heading` apontam para o valor da marca, sem uma cadeia circular.
- **Herança**: definir a família no `html` permite que o texto da página a herde. Tamanhos, pesos e espaçamentos existentes foram mantidos.
- **Nomes coerentes**: `font-sans` deixa de ser usado para representar uma fonte serifada. Foi removida também a substituição de `font-mono` por uma variável Geist inexistente; sans/mono voltam aos padrões válidos do Tailwind, sem uso novo na landing page.

Nenhuma biblioteca, Google Font ou requisição de rede foi adicionada. As fotografias, o JPEG Open Graph e a interface fora dessa declaração de tipografia não foram alterados nesta etapa.

## Validação visual

Comparação feita no mesmo macOS, usando movimento reduzido para manter a captura estável e GTM interceptado. Foram avaliadas as larguras 390 e 1440 px em Chromium e WebKit.

| Motor | Largura | Pixels diferentes no viewport | Geometria dos elementos medidos |
| --- | ---: | ---: | --- |
| Chromium | 390 | 0 | Igual |
| Chromium | 1440 | 0 | Igual |
| WebKit | 390 | 0 | Igual |
| WebKit | 1440 | 0 | Igual |

As medidas incluíram html/body, H1, marca e descrição da Hero. A altura total da página também permaneceu igual em cada motor. O `font-family` computado agora é uma lista explícita com Times/Times New Roman/serif, em vez de um padrão implícito.

Os dados estão em [typography-results.json](typography-results.json). As capturas locais ficam em `test-results/typography/{before,after}/`, ignoradas pelo Git. A comparação por pixels cobre o viewport capturado, não cada pixel de todas as seções. Não foi afirmada equivalência visual absoluta entre sistemas operacionais: a disponibilidade das fontes locais pode variar.

## Testes e próximos passos

TypeScript, ESLint, build e regressões nas oito larguras em Chromium e WebKit foram executados após a correção. A exportação continua estática. As auditorias Lighthouse/axe anteriores não foram repetidas neste ciclo; seus relatórios permanecem identificados como resultados das respectivas etapas.

A integração de aplicativos nativos expirou ao tentar descobrir aplicativos e ao solicitar diretamente `com.apple.Safari` (timeout de 20 segundos). Não obtivemos uma janela controlável. Por isso, Safari instalado e VoiceOver **não foram testados**, e nenhuma configuração de acessibilidade do computador foi alterada. O WebKit automatizado continua como evidência complementar, sem substituir Safari real ou dispositivos físicos.

Próximas tarefas: Safari/VoiceOver quando houver acesso funcional aos aplicativos, aparelhos físicos e validações externas de GTM/GA4 e hospedagem. Nenhum commit, push, merge ou deploy.
