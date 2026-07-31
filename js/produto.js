const parametros = new URLSearchParams(window.location.search);

const idProduto = parametros.get("id");

console.log("ID do produto:", idProduto);

fetch("data/produtos/cameras.json")
    .then(resposta => resposta.json())
    .then(produtos => {

        const produto = produtos.find(p => p.id == idProduto);

        const detalhes = document.getElementById("detalhes-produto");

        detalhes.innerHTML = `
            <div class="produto-topo">

                <div class="produto-galeria">

                    <div class="produto-imagem">
                        <img
                            id="imagem-principal"
                            src="${produto.imagens[0]}"
                            alt="${produto.modelo}"
                        >
                    </div>

                    <div class="produto-miniaturas">

                        ${produto.imagens.map((imagem, indice) => `
                            <img
                                src="${imagem}"
                                alt="Imagem ${indice + 1} do produto ${produto.modelo}"
                                class="miniatura"
                            >
                        `).join("")}

                    </div>

                </div>

                <div class="produto-informacoes">

                    <p class="produto-marca">
                        ${produto.marca}
                    </p>

                    <h1>
                        ${produto.modelo}
                    </h1>

                    <p class="produto-descricao-curta">
                        ${produto.descricao_curta}
                    </p>

                    <button class="btn-orcamento">
                        Adicionar ao orçamento
                    </button>

                </div>

            </div>

            <div class="produto-detalhes">

                <h2>Descrição</h2>

                <p>
                    ${produto.descricao}
                </p>

            </div>
        `;

        const imagemPrincipal = document.getElementById("imagem-principal");

        const miniaturas = document.querySelectorAll(".miniatura");

        miniaturas.forEach(miniatura => {

            miniatura.addEventListener("click", function () {

                imagemPrincipal.src = miniatura.src;

            });

        });

        console.log(produto);

    })
    .catch(erro => {

        console.error("Erro ao carregar o produto:", erro);

    });