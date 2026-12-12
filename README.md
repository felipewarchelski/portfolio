# Portfólio — Felipe Warchelski

Site estático (HTML, CSS e JS puro). Não tem build e não depende de nenhuma plataforma paga.

```
index.html               → a casca do site (quase nunca precisa mexer)
assets/style.css         → o visual
assets/app.js            → a lógica (monta as páginas a partir do conteúdo)
content/site.json        → seus dados: bio, serviços, processo, contato (em português)
content/projetos.json    → TODOS os projetos (em português)
content/i18n/en.json     → traduções em inglês (só os textos)
content/i18n/es.json     → traduções em espanhol
media/<projeto>/         → imagens (WebP) e loops (MP4) de cada projeto
tools/preparar_imagens.py → converte suas fotos para WebP
```

## Idiomas

O site abre sozinho no idioma do navegador do visitante: português, espanhol ou inglês. Para qualquer outro idioma, abre em inglês. No canto do topo tem o seletor discreto `PT / EN / ES`, e a escolha fica salva.

Os textos em português ficam em `site.json` e `projetos.json`. As traduções ficam em `content/i18n/`, com a mesma estrutura, mas só com os textos. O que não estiver traduzido aparece em português.

## Imagens

Rode o script na pasta com as fotos originais (JPG, PNG ou HEIC):

```
python3 tools/preparar_imagens.py ~/Fotos/projeto-x media/projeto-x
```

Para cada foto, ele gera três versões em WebP:
- **800 px:** usada nas grades.
- **1600 px:** usada em telas grandes e retina.
- **2560 px:** carrega só quando alguém abre a foto em tela cheia.

Ele também cria uma prévia minúscula, que fica atrás da foto e só aparece se a internet estiver muito lenta. No fim, o script imprime o trecho de JSON pronto para colar no projeto, já com a proporção certa de cada imagem.

O navegador só baixa as imagens que estão chegando perto da tela, e sempre no tamanho certo para o espaço que ocupam.

## Vídeos

- **Loops** (card da home e topo do projeto): MP4 curto (5 a 10 s), sem áudio, 1280 px, de preferência abaixo de 4 MB, mais um `poster` (o primeiro frame em WebP). O poster aparece na hora e o vídeo dá play sozinho, em loop, quando chega perto da tela. Quando sai da tela, ele pausa.
- **Vídeo completo:** link do YouTube (não listado), Vimeo ou Bunny no campo `video`. O Cloudflare Pages aceita no máximo 25 MB por arquivo, então vídeos longos não devem ficar no site.

## Como adicionar um projeto

Copie o projeto "noite-na-oficina" em `content/projetos.json`. Ele usa todos os blocos. Só **slug** e **titulo** são obrigatórios; o que não existir simplesmente não aparece.

Campos do projeto: `slug`, `titulo`, `cliente`, `categoria`, `data`, `local`, `funcoes`, `cor`, `loop`, `poster`, `capa`, `video`, `video_formato` (`vertical` se for 9:16), `duracao`, `resumo`, `blocos`.

Uma imagem pode ser só um caminho (`"media/x.jpg"`) ou o objeto que o script gera (`{src, w, h, lqip, formato}`), com `legenda` opcional.

### Blocos

| tipo | campos | o que faz |
|---|---|---|
| `texto` | `titulo` (opcional), `texto` | Parágrafos. Pule uma linha (`\n\n`) para um novo parágrafo |
| `historia` | `titulo`, `texto`, `cenas`: `{tempo, titulo, texto, frames}` | A história contada cena a cena. Cada cena pode ter **quantos frames quiser** |
| `mural` | `titulo`, `texto`, `imagens` | Mural de bastidores, com quantas fotos quiser |
| `galeria` | `imagens` | Grade simples de imagens |
| `imagem` | `src`, `legenda`, `largura` (`cheia` ou `media`) | Uma imagem grande |
| `video` | `url`, `legenda` | Outro vídeo (making of, versão vertical…) |
| `destaque` | `texto` | Uma frase grande |
| `processo` | `etapas`: `{titulo, texto}` | Etapas numeradas |
| `numeros` | `itens`: `{valor, rotulo}` | Resultados |
| `creditos` | `itens`: `{funcao, nome}` | Ficha técnica |

As grades (`historia`, `mural` e `galeria`) montam linhas com a mesma altura e ocupam toda a largura. Funciona com 1, 3 ou 9 imagens, verticais e horizontais misturadas, e se reorganiza no celular. Qualquer imagem abre em tela cheia, em alta qualidade, com setas para passar.

## Ver no seu computador

Abrir o `index.html` com dois cliques não funciona. Na pasta do site, rode `npx serve .` e abra o endereço que aparecer. Outra opção é a extensão "Live Server" do VS Code.

## Colocar no ar (grátis)

1. Crie uma conta em dash.cloudflare.com.
2. Vá em **Workers & Pages → Create → Pages → Upload assets** e arraste esta pasta.
3. Para atualizar, faça um novo upload. Se preferir, conecte um repositório do GitHub para publicar sozinho.
4. **Domínio:** registre o `.com.br` no registro.br e aponte em **Custom domains**.

## Página de YouTube e redes (link privado)

O site tem uma segunda versão, com outros projetos, que só abre pelo link com `#social` no fim:

```
seusite.com.br/#social
```

- O conteúdo fica em `content/social/` (`site.json`, `projetos.json` e `i18n/`), no mesmo formato do portfólio principal.
- Nada no portfólio aponta para ela, e ela não aponta de volta para o portfólio: o menu, o logo e os links dela levam só para as páginas `#social`, `#social-sobre`, `#social-contato` e os projetos dela.
- Mecanismos de busca não indexam endereços com `#`, então essa página não aparece no Google.
