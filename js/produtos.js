async function carregarProdutos() {

    const categoria = "cameras";

    const resposta = await fetch(`data/produtos/${categoria}.json`);
    const produtos = await resposta.json();

    const listaProdutos = document.getElementById("lista-produtos");

    produtos
    .filter(produto => produto.ativo)
    .forEach(produto => {

        const card = criarCardProduto(produto);

        listaProdutos.appendChild(card);

    });

}

function criarCardProduto(produto) {

    const card = document.createElement("div");

    card.className = "produto-card";

    card.addEventListener("click", function () {
    window.location.href = `produto.html?id=${produto.id}`;
});

    card.innerHTML = `
        <img
            src="${produto.imagens[0]}"
            alt="${produto.modelo}"
        >

        <h3>${produto.marca}</h3>

        <p>${produto.modelo}</p>
    `;

    return card;
}

carregarProdutos();