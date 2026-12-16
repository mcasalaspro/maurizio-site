# Pendências do site

Tudo o que falta para o site ir ao ar, num lugar só. Marque `[x]` conforme for resolvendo.

## 1. Vendas (o mais importante)

Preços e links ficam todos em `assets/js/config.js`. Trocou ali, muda em todas as páginas.

- [ ] **Link do checkout de cada produto.** Hoje todos estão `"#"`, e os botões "Comprar" não fazem nada.

  | Produto (chave em `config.js`) | Onde aparece |
  | --- | --- |
  | `educando-alem-do-diagnostico` | página principal (seção Livro) + página do livro |
  | `menos-tela-mais-familia` | página principal + página do ebook + estante das outras páginas |
  | `controle-e-autocontrole` | idem |
  | `o-primeiro-celular` | idem |
  | `guia-de-estilos-parentais` | idem |
  | `habitos-e-virtudes` | idem |
  | `casal-em-sintonia` | idem |
  | `combo-ebooks` | página principal + faixa "Combo" no fim de cada página de ebook |
  | `jogo-dos-habitos-mercado-livre` | página principal (seção Jogo) + página do jogo; link do seu anúncio |

- [ ] **Preços finais.** Os atuais são exemplos: livro R$ 79,90, cada ebook R$ 29,90, combo R$ 99,90.
- [ ] **Preço do combo, agora com 6 ebooks.** Separados, os 6 somam R$ 179,40 (essa soma é calculada sozinha a partir dos preços). Decidir se o combo continua R$ 99,90.
- [ ] **Link da Amazon do Jogo dos Hábitos.** Está `https://amzn.to/3TUBsKi`; confirmar se é o certo.
- [ ] **Preços do jogo.** A página do jogo mostra R$ 55,00 no Mercado Livre (seu anúncio) e R$ 86,90 na Editora Literare, os preços vistos em dezembro de 2026, e o link da Literare é `loja.literarebooks.com.br/infanto-juvenil/jogo-dos-habitos`. Confirmar os três em `config.js`; se não quiser mostrar preço, deixe `preco: ""`.
- [ ] **Plataforma de checkout.** As perguntas "Como eu recebo o ebook?" dizem que o arquivo chega depois do pagamento confirmado. Conferir se a plataforma escolhida funciona assim. Se ela oferecer garantia ou reembolso, dá para acrescentar uma frase na oferta.
- [ ] **Preço no Google (opcional).** Quando os preços forem definitivos, dá para incluir `offers` (preço e link) nos dados estruturados de cada página, para o Google mostrar o preço na busca.

## 2. Conteúdo das páginas

- [ ] **Dados do livro físico.** A página do livro não traz número de páginas, editora, ano, formato nem ISBN, porque não estão no material. Com esses dados, entram na oferta e no Google.
- [ ] **Depoimentos do livro.** A página do livro também tem o espaço "Quem já leu" com `[depoimento real aqui]`.
- [ ] **Depoimentos do jogo (opcional).** A página do jogo não tem seção de depoimentos. Se houver avaliações reais (por exemplo, do Mercado Livre), dá para incluir.
- [ ] **Site antigo do jogo.** O `jogodoshabitos.com.br` continua no ar. Decidir se ele passa a levar para a página nova (`/jogo-dos-habitos/`).

- [x] **Sua foto.** Já está na abertura do site e na seção "Quem escreve" das páginas dos ebooks.
- [ ] **Depoimentos dos ebooks.** As 6 páginas têm a seção "Quem já leu" com o texto `[depoimento real aqui]`. Use só depoimentos reais, com autorização. Enquanto não houver, posso esconder a seção.
- [ ] **Prints do Instagram.** Troque `assets/img/instagram/post-1.jpg` a `post-6.jpg`.
- [ ] **"Como funciona" da terapia** (página principal). O passo 2 diz que você entra em contato pelo WhatsApp. Ajustar quando o fluxo de qualificação estiver definido.

## 3. Formulário, domínio e publicação

- [ ] **Endereço do formulário.** Fazer o passo 3 do README e colar o endereço `/exec` em `formEndpoint`, no `config.js`.
- [ ] **Domínio.** Criar o arquivo `CNAME` e apontar o DNS (passo 6 do README). Até lá, o canonical, o sitemap e as imagens de compartilhamento apontam para `https://www.mauriziocasalaspro.com.br/`.

## 4. Ajustes dentro dos PDFs

Encontrei estes marcadores e avisos nos PDFs dos ebooks. Os links agora podem apontar para as páginas novas:

| Página | Endereço |
| --- | --- |
| Menos tela, mais família | `https://www.mauriziocasalaspro.com.br/ebooks/menos-tela-mais-familia/` |
| Controle e Autocontrole | `https://www.mauriziocasalaspro.com.br/ebooks/controle-e-autocontrole/` |
| O Primeiro Celular | `https://www.mauriziocasalaspro.com.br/ebooks/o-primeiro-celular/` |
| Guia de Estilos Parentais | `https://www.mauriziocasalaspro.com.br/ebooks/guia-de-estilos-parentais/` |
| Como ensinar hábitos e virtudes | `https://www.mauriziocasalaspro.com.br/ebooks/habitos-e-virtudes/` |
| Casal em Sintonia | `https://www.mauriziocasalaspro.com.br/ebooks/casal-em-sintonia/` |
| Livro físico | `https://www.mauriziocasalaspro.com.br/#livro` |
| Terapia | `https://www.mauriziocasalaspro.com.br/#terapia` |

- [ ] **Menos tela, mais família** (114 páginas)
  - p. 4: `[contato: preencher]`
  - p. 37 e 65: `[link]` do ebook de estilos parentais
  - p. 40: `[link]` do livro Educando Além do Diagnóstico
  - p. 86: nota de rodapé com `[fonte: preencher]`
  - p. 100: `CONHEÇA O LIVRO → [LINK]`
  - p. 112: referência do livro com `[editora, ano]`
- [ ] **Guia de Estilos Parentais** (117 páginas)
  - p. 85, 97 e 98: Controle e Autocontrole, Hábitos e virtudes e Casal em sintonia aparecem como "em breve"; os três já saíram
  - p. 86: `Conheça o jogo: [link]`
  - p. 108: `[link]` e "Em breve: Casal em…" (página "Seu próximo passo")
  - p. 115: `[editora, ano]`
- [ ] **Controle e Autocontrole** (100 páginas)
  - p. 92: `[link]` e "Em breve: Casal em sintonia e Como ensinar hábitos e virtudes…"; ambos já saíram, e falta citar O Primeiro Celular
  - p. 99: `[editora, ano]`
- [ ] **Como ensinar hábitos e virtudes para crianças** (121 páginas)
  - p. 29 e 106: `[link do Virtuosário]`
  - p. 106: `[link]`
  - p. 119: `[editora, ano]` do Educando Além do Diagnóstico e do Virtuosário
- [ ] **Casal em Sintonia** (126 páginas)
  - p. 115: `[link]` e `[contato do autor]`
  - p. 125: `[editora, ano]`
- [ ] **O Primeiro Celular** (98 páginas)
  - p. 87: `[link]` e `[contato do autor]`
  - p. 97: `[editora, ano]`
- [ ] **Contato do autor nos PDFs.** Como o telefone saiu do site, a sugestão é usar o endereço da página principal ou o Instagram @mcasalaspro.
- [ ] **Editora e ano do Educando Além do Diagnóstico**, que aparece nas referências dos 6 ebooks.

## 5. Ao trocar um PDF

Se mudar o número de páginas ou trocar páginas que aparecem no site:

- o número de páginas está escrito nos textos de cada página de ebook ("117 páginas em PDF") e nos dados estruturados (`numberOfPages`);
- as imagens da galeria ficam em `ebooks/<nome>/img/paginas/`. Se uma página mudar muito, me mande o PDF novo e eu refaço as imagens.
