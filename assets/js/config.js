/* ÚNICO LUGAR para mudar preços, links de compra e o endereço do formulário.
   Vale para o site principal e para as páginas do livro, dos ebooks e do Jogo dos Hábitos.
   - preco: aparece em todos os lugares onde o produto mostra o preço.
   - link: destino de todos os botões de compra daquele produto.
     Enquanto o checkout não existir, deixe "#": o botão aparece, mas não leva a lugar nenhum.
   - formEndpoint: endereço do Apps Script (passo 3 do README), terminando em /exec. */
window.SITE_CONFIG = {
  formEndpoint: "",

  produtos: {
    "educando-alem-do-diagnostico": { preco: "R$ 79,90", link: "#" },
    "menos-tela-mais-familia":      { preco: "R$ 29,90", link: "#" },
    "guia-de-estilos-parentais":    { preco: "R$ 29,90", link: "#" },
    "controle-e-autocontrole":      { preco: "R$ 29,90", link: "#" },
    "habitos-e-virtudes":           { preco: "R$ 29,90", link: "#" },
    "casal-em-sintonia":            { preco: "R$ 29,90", link: "#" },
    "o-primeiro-celular":           { preco: "R$ 29,90", link: "#" },
    "combo-ebooks":                 { preco: "R$ 99,90", link: "#" },
    "jogo-dos-habitos-amazon":      { preco: "", link: "https://amzn.to/3TUBsKi" },
    "jogo-dos-habitos-mercado-livre": { preco: "R$ 55,00", link: "#" },
    "jogo-dos-habitos-literare":    { preco: "R$ 86,90", link: "https://loja.literarebooks.com.br/infanto-juvenil/jogo-dos-habitos" }
  }
};
