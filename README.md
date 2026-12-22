# Site Maurizio Casalaspro

Site com a identidade Âmbar: página principal (livro físico, ebooks com combo, Jogo dos Hábitos, terapia online, palestras, depoimentos, perguntas frequentes e um formulário de contato que grava cada pedido numa planilha do Google e avisa você por e-mail) e uma página de venda para cada um dos 6 ebooks, todas ligadas entre si.

O que ainda falta preencher está listado em `PENDENCIAS.md`.

É um site estático (HTML, CSS e JavaScript, sem instalação), feito para o GitHub Pages.

## O que tem aqui

```
index.html                  página principal
educando-alem-do-diagnostico/  página do livro físico
jogo-dos-habitos/           página do Jogo dos Hábitos (com os vídeos na pasta video/)
ebooks/<nome>/index.html    página de cada ebook (6 páginas)
ebooks/<nome>/img/          capa, páginas do PDF, ilustrações e imagem de compartilhamento
assets/js/config.js         PREÇOS e LINKS DE COMPRA de tudo + endereço do formulário
assets/css/style.css        visual da página principal
assets/css/ebook.css        visual das páginas do livro e dos ebooks (uma paleta por produto)
assets/css/jogo.css         visual da página do Jogo dos Hábitos
assets/css/nav.css          menu do site nas páginas de produto
assets/css/fonts.css        fontes, servidas pelo próprio site (pasta assets/fonts)
assets/js/main.js           página principal: preços, carrossel e formulário
assets/js/ebook.js          páginas de produto: preços, galeria, acordeões e animações
assets/js/nav.js            menu do site (botão "Menu" no celular e lista de ebooks)
assets/js/videos.js         vídeos do jogo (o primeiro toca sem som quando aparece na tela)
assets/img/                 capa do livro, foto, depoimentos e imagens do Instagram
apps-script/Codigo.gs       código que grava na planilha e manda o e-mail
terapia/                    formulário de interesse em terapia (aparece no site)
roda-da-vida/               Roda da Vida, só para quem recebe o link
pensamentos-automaticos/    questionário de pensamentos automáticos, só para quem recebe o link
assets/js/formulario.js     envio e rascunho desses três formulários (visual em assets/css/formulario.css)
assets/js/roda.js, atq.js   perguntas, cálculo e gráfico; o cálculo se repete em Formularios.gs
apps-script/Formularios.gs  grava os três na planilha do livro, uma aba para cada (instalação no topo do arquivo)
publicar-no-github.bat      envia o site para o GitHub (Windows)
robots.txt, sitemap.xml     para o Google
PENDENCIAS.md               o que falta preencher
```

As páginas de produto são:

| Ebook | Endereço |
| --- | --- |
| Menos tela, mais família | `ebooks/menos-tela-mais-familia/` |
| Controle e Autocontrole | `ebooks/controle-e-autocontrole/` |
| O Primeiro Celular | `ebooks/o-primeiro-celular/` |
| Guia de Estilos Parentais | `ebooks/guia-de-estilos-parentais/` |
| Como ensinar hábitos e virtudes para crianças | `ebooks/habitos-e-virtudes/` |
| Casal em Sintonia | `ebooks/casal-em-sintonia/` |
| Educando Além do Diagnóstico (livro) | `educando-alem-do-diagnostico/` |
| Jogo dos Hábitos | `jogo-dos-habitos/` |

Todas têm o mesmo menu no topo (Livro, Ebooks, Jogo dos Hábitos, Terapia e Depoimentos).

## 1. Antes de publicar: o que trocar

| O quê | Onde |
| --- | --- |
| **Sua foto** (já colocada) | Para trocar: `assets/img/maurizio-recorte.webp` é a da abertura (fundo transparente), `assets/img/maurizio-retrato.webp` a redonda das páginas dos ebooks e `assets/img/maurizio.jpg` a usada pelo Google |
| **Preços e links de compra** | Só em `assets/js/config.js`. Cada produto tem `preco` e `link`; troque o `"#"` pelo link do checkout. O preço e o link mudam juntos na página principal, na página do ebook e na estante "Outros guias" das demais páginas. Enquanto o link for `"#"`, o botão não faz nada |
| **Link da Amazon do jogo** | Está `https://amzn.to/3TUBsKi` em `config.js`. Confirme se é o certo |
| **Imagens do Instagram** | Substitua `assets/img/instagram/post-1.jpg` a `post-6.jpg` por prints dos seus posts (4:5) |
| **Novo depoimento** | Em `index.html`, copie um bloco `<figure class="depoimento">` inteiro e troque texto, nome e foto |

## 2. Ver o site no computador

Dê dois cliques em `index.html`. O site abre no navegador e os links levam às páginas dos ebooks. O formulário só envia depois do passo 3.

## 3. Ligar o formulário à planilha do Google

1. Crie uma planilha nova em https://sheets.new e dê um nome, por exemplo "Contatos do site".
2. No menu da planilha, abra **Extensões > Apps Script**.
3. Apague o que estiver no editor, cole todo o conteúdo de `apps-script/Codigo.gs` e clique em **Salvar** (ícone de disquete).
4. Na barra de cima, escolha a função **configurar** e clique em **Executar**. O Google pede autorização:
   - clique em **Revisar permissões** e escolha a sua conta;
   - se aparecer "O Google não verificou este app", clique em **Avançado** e depois em **Acessar (nome do projeto)**. O aviso aparece porque o script é seu e não passou pela verificação do Google;
   - clique em **Permitir**.
   
   A planilha ganha a aba "Contatos" com o cabeçalho.
5. Clique em **Implantar > Nova implantação**. Na engrenagem, escolha **App da Web** e preencha:
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa
6. Clique em **Implantar** e copie o **URL do app da Web** (termina em `/exec`).
7. Abra `assets/js/config.js` e cole o endereço entre as aspas de `formEndpoint`.
8. Teste: abra o endereço `/exec` no navegador (deve aparecer "Formulário do site ativo.") e depois envie um contato de teste pelo site. A linha aparece na planilha e o e-mail chega em seguida.

**Bom saber**

- O e-mail de aviso vai para a conta Google dona da planilha. Para usar outro endereço, preencha `EMAIL_AVISO` no começo do código.
- O e-mail traz um botão **Responder no WhatsApp** com o número da pessoa.
- Proteções incluídas: campo invisível contra robôs, tempo mínimo de preenchimento, bloqueio de envio repetido do mesmo telefone por 10 minutos e proteção contra fórmulas na planilha. A autorização de uso dos dados fica registrada em cada linha.
- Se mudar o código depois, publique uma nova versão em **Implantar > Gerenciar implantações > lápis > Versão: Nova versão**. O endereço continua o mesmo.
- **Opcional (LGPD):** para apagar sozinho os contatos com mais de 24 meses, crie um acionador em **Acionadores** (ícone de relógio) para a função `apagarContatosAntigos`, baseado no tempo, mensal.

## 4. Publicar no GitHub (Windows)

Você precisa de:

- uma conta no GitHub (https://github.com);
- o Git instalado (https://git-scm.com/download/win), com as opções padrão;
- opcional: o GitHub CLI (https://cli.github.com) já logado com `gh auth login`. Com ele, o `.bat` cria o repositório sozinho.

Depois:

1. Se não tiver o GitHub CLI, crie um repositório **vazio** em https://github.com/new (sem marcar "Add a README file") e copie o endereço que termina em `.git`.
2. Dê dois cliques em `publicar-no-github.bat`. Ele pergunta seu nome e e-mail (só na primeira vez) e o endereço do repositório, e envia os arquivos. Na primeira vez pode abrir uma janela para entrar na sua conta do GitHub.

Para enviar alterações depois, é só rodar o `.bat` de novo.

## 5. Ligar o GitHub Pages

Se você usou o GitHub CLI, o `.bat` tenta ligar sozinho. Senão:

1. No repositório, abra **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e clique em **Save**.
3. Em 1 ou 2 minutos o site aparece em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## 6. Usar o domínio mauriziocasalaspro.com.br

1. Na pasta do site, crie um arquivo chamado `CNAME` (sem extensão) com uma única linha: `www.mauriziocasalaspro.com.br`. Rode o `.bat`.
2. Em **Settings > Pages > Custom domain**, escreva o mesmo domínio e salve.
3. No painel onde o domínio foi registrado, aponte o DNS para o GitHub, como explica o guia oficial: https://docs.github.com/pt/pages/configuring-a-custom-domain-for-your-github-pages-site
4. Depois que o domínio funcionar, marque **Enforce HTTPS**.

Atenção: ao mudar o DNS, o site atual sai do ar e este passa a aparecer no lugar dele.

O site já informa ao Google o endereço `https://www.mauriziocasalaspro.com.br/` (em `index.html`, `robots.txt` e `sitemap.xml`). Se for usar outro endereço, troque nesses três arquivos.
