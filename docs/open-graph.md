# Card Open Graph 1200×630

## Resultado e decisões

O arquivo público é `public/og-image.jpg`: JPEG de **1200×630**, aproximadamente **96,2 KiB**, com qualidade de exportação 92. Ele é usado nas prévias de compartilhamento Open Graph e Twitter/X. A imagem pode ser inspecionada diretamente em [og-image.jpg](../public/og-image.jpg).

A composição reutiliza exclusivamente conteúdo já presente no projeto:

- Foto `public/image/image2.webp`, exibida inteira em uma área quadrada de 448×448. O arquivo original não foi alterado; não houve geração de rosto, retoque, corte ou deformação.
- Marca textual `THIAGORIBEIRO`, destaque `#72F5C8`, fundo `#050505`, grade sutil, brilho verde e cantos de 40 px, como na Hero.
- Badge “Alta Performance”, título “Transforme seu físico em alta performance.”, descrição “Nutricionista e Coach Bodybuilder” e domínio existente.
- Tipografia serifada observada nas capturas atuais. O card fixa a família `Times New Roman, Times, serif`; não corrige nem altera a tipografia global da landing page. A aparência serifada foi posteriormente confirmada pelo responsável; a declaração explícita da fonte na página está documentada em [typography.md](typography.md).

O título tem maior destaque que os textos auxiliares para continuar legível quando a prévia é reduzida. A margem externa é de 52 px. A aparência final em cada aplicativo depende do formato e das regras de recorte/cache da própria plataforma.

JPEG foi escolhido por se tratar de uma composição com fotografia, oferecendo bom tamanho de transferência. A qualidade 92 mantém os textos nítidos sem exigir um arquivo PNG maior. O limite de regressão adotado é **250 KiB**: se uma edição futura ultrapassar esse orçamento, o teste falha para sinalizar que o peso precisa ser revisto.

## Como funciona

O template `scripts/assets/og-card.html` define a composição em HTML/CSS. O script `scripts/generate-og.mjs` faz o seguinte:

1. `readFile` lê o template e a foto do disco. `new URL(..., import.meta.url)` resolve caminhos relativos ao script, inclusive em diretórios com espaços.
2. A foto vira uma **data URL**: seu conteúdo é incorporado ao HTML em base64. Assim o navegador não precisa buscar uma URL remota ou depender de um servidor de desenvolvimento.
3. O Playwright, dependência de desenvolvimento já existente, abre um navegador com viewport fixo de 1200×630 e um pixel de imagem por pixel CSS. Não foi adicionada biblioteca.
4. `setContent` carrega o HTML; `image.decode()` e `document.fonts.ready` aguardam imagem e fontes antes da captura. Requisições HTTP/HTTPS são bloqueadas nesse processo.
5. Uma asserção verifica se texto e foto cabem nos limites. `page.screenshot` exporta a composição como JPEG para `public/og-image.jpg`.
6. O bloco `finally` fecha o navegador mesmo se a geração falhar.

Não há hooks React nessa geração: ela é uma tarefa local de manutenção, não uma interação da página. Também não há API Route, backend nem processamento de imagem na Hostinger. O build apenas copia o JPEG de `public/` para `out/`. O navegador do visitante recebe um arquivo pronto.

O JPEG é o artefato a versionar junto com o template e o script. Ele **não é regenerado automaticamente** a cada build: isso evita exigir um navegador no build e evita diferenças de fontes entre sistemas operacionais. Uma regeneração em outro sistema pode usar uma fonte serifada de fallback diferente; revise visualmente o resultado antes de substituí-lo. A aparência serifada já foi confirmada pelo responsável. Este JPEG não foi regenerado na correção de tipografia da página.

## Referências de SEO

`src/app/layout.tsx` aponta Open Graph e Twitter para `/og-image.jpg`. Open Graph declara também `image/jpeg`, largura 1200, altura 630 e texto alternativo. `metadataBase` resolve o caminho para `https://nutrithiagoribeiro.com/og-image.jpg` no HTML exportado.

O campo `Person.image` do JSON-LD mantém `/image/image2.webp`: ele identifica o retrato de Thiago. O card de marketing serve à prévia da página, portanto não precisa substituir a fotografia da entidade `Person`.

## Como regenerar

Com as dependências instaladas:

```bash
npx playwright install chromium
npm run generate:og
```

No macOS, usando o Chrome já instalado:

```bash
PLAYWRIGHT_CHANNEL=chrome npm run generate:og
```

Depois de alterar o template ou a foto e regenerar o JPEG, inspecione a imagem e rode:

```bash
npm run typecheck
npm run lint
npm run build
PLAYWRIGHT_CHANNEL=chrome npm run test:browser
```

O último comando pode ser `npm run test:browser` quando o Chromium do Playwright estiver instalado. A exportação precisa ser refeita após alterar o JPEG, porque os testes servem `out/`, não `public/`.

## Verificações e limites

As regressões conferem URL absoluta e correspondência entre Open Graph/Twitter, metadados de tamanho e formato, resposta HTTP 200 na exportação, MIME `image/jpeg`, arquivo abaixo de 250 KiB e **dimensões reais decodificadas pelo navegador**. Conferir os pixels impede que apenas os metadados declarem 1200×630 enquanto o arquivo real tem outro tamanho.

Os dois workflows verificam a existência de `out/og-image.jpg`, além da página e da foto original. O servidor de teste fornece o MIME JPEG; a resposta real da Hostinger ainda deverá ser validada após um deploy autorizado. Não houve consulta/publicação da nova imagem no site de produção.

Após publicação autorizada, verificar a URL e solicitar nova leitura da prévia nas ferramentas das plataformas quando necessário. Aplicativos podem manter a imagem anterior em cache. A validação local não confirma a atualização desses caches.
