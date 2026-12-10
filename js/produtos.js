

(function () {

    const listaProdutos = document.getElementById("lista-produtos");
    const barraFiltros = document.getElementById("filtros-categoria");

    if (!listaProdutos) {
        return;
    }

    const parametros = new URLSearchParams(window.location.search);

    let categoriaAtiva = parametros.get("categoria") || "todas";

    function rotuloCategoria(rotulo, slug) {
        return typeof formatarRotuloCategoria === "function"
            ? formatarRotuloCategoria(rotulo, slug)
            : rotulo;
    }

    function mostrarCarregando() {

        listaProdutos.innerHTML = Array.from({ length: 6 })
            .map(() => '<div class="produto-card-esqueleto"></div>')
            .join("");

    }

    function mostrarMensagem(titulo, texto) {

        listaProdutos.innerHTML = `
            <div class="catalogo-mensagem">
                <h3>${escaparHtml(titulo)}</h3>
                <p>${escaparHtml(texto)}</p>
            </div>
        `;

    }

    function criarCardProduto(produto) {

        const card = document.createElement("a");

        card.className = "produto-card";
        card.href = produto.slug
            ? `/produtos/${encodeURIComponent(produto.slug)}`
            : `/produto?id=${encodeURIComponent(produto.id)}`;

        const capa = produto.imagens[0];

        const capaLeve = (produto.imagens_leves || [])[0];

        const variantes = capaLeve
            ? ` srcset="${escaparHtml(capaLeve.srcset)}" sizes="(max-width: 700px) 50vw, 300px"`
            : "";

        const imagem = capa
            ? `<img src="/${escaparHtml(capa)}"${variantes} alt="${escaparHtml(produto.modelo)}" loading="lazy">`
            : '<img src="/images/produto-sem-foto.svg" alt="Foto em breve" loading="lazy">';

        const resumo = produto.descricao_curta
            ? `<p class="produto-card-resumo">${escaparHtml(produto.descricao_curta)}</p>`
            : "";

        card.innerHTML = `
            <div class="produto-card-imagem">
                ${imagem}
            </div>

            <span class="produto-card-categoria">
                ${escaparHtml(rotuloCategoria(produto.categoria_rotulo, produto.categoria))}
            </span>

            <h3>${escaparHtml(produto.marca)}</h3>

            <p class="produto-card-modelo">${escaparHtml(produto.modelo)}</p>

            ${resumo}

            <span class="produto-card-link" aria-hidden="true">Ver detalhes</span>
        `;

        return card;

    }

    function desenharFiltros(categorias) {

        if (!barraFiltros) {
            return;
        }

        const comProdutos = categorias.filter(categoria => categoria.ativos > 0);

        if (comProdutos.length <= 1) {

            barraFiltros.hidden = true;

            return;

        }

        barraFiltros.hidden = false;

        const abas = [{ slug: "todas", rotulo: "Todas" }, ...comProdutos];

        barraFiltros.innerHTML = abas.map(aba => `
            <button
                type="button"
                class="filtro-categoria ${aba.slug === categoriaAtiva ? "ativo" : ""}"
                data-categoria="${escaparHtml(aba.slug)}"
                aria-pressed="${aba.slug === categoriaAtiva}"
            >
                ${escaparHtml(aba.slug === "todas" ? aba.rotulo : rotuloCategoria(aba.rotulo, aba.slug))}
            </button>
        `).join("");

        barraFiltros.querySelectorAll(".filtro-categoria").forEach(botao => {

            botao.addEventListener("click", () => {

                categoriaAtiva = botao.dataset.categoria;

                const url = new URL(window.location.href);

                if (categoriaAtiva === "todas") {
                    url.searchParams.delete("categoria");
                } else {
                    url.searchParams.set("categoria", categoriaAtiva);
                }

                window.history.replaceState({}, "", url);

                desenharFiltros(categorias);

                carregarProdutos();

            });

        });

    }

    async function carregarProdutos() {

        mostrarCarregando();

        const consulta = categoriaAtiva && categoriaAtiva !== "todas"
            ? `?categoria=${encodeURIComponent(categoriaAtiva)}`
            : "";

        try {

            const dados = await buscarJson(`/api/produtos${consulta}`);

            if (dados.produtos.length === 0) {

                mostrarMensagem(
                    "Nenhum produto nesta categoria",
                    "Em breve teremos novidades por aqui. Fale com a gente para consultar disponibilidade."
                );

                return;

            }

            listaProdutos.innerHTML = "";

            for (const produto of dados.produtos) {
                listaProdutos.appendChild(criarCardProduto(produto));
            }

        } catch (erro) {

            mostrarMensagem("Não foi possível carregar os produtos", erro.message);

        }

    }

    async function iniciar() {

        mostrarCarregando();

        try {

            const dados = await buscarJson("/api/categorias");

            const existe = dados.categorias.some(
                categoria => categoria.slug === categoriaAtiva
            );

            if (categoriaAtiva !== "todas" && !existe) {
                categoriaAtiva = "todas";
            }

            desenharFiltros(dados.categorias);

        } catch {

            if (barraFiltros) {
                barraFiltros.hidden = true;
            }

        }

        await carregarProdutos();

    }

    iniciar();

})();
