

(function () {

    const detalhes = document.getElementById("detalhes-produto");

    if (!detalhes) {
        return;
    }

    const SITE = "https://magnusmonitoramento.com.br";

    function obterIdentificador() {

        const caminho = window.location.pathname.replace(/\/+$/, "") || "/";
        const partes = caminho.split("/").filter(Boolean);

        if (partes[0] === "produtos" && partes[1]) {
            return { tipo: "slug", valor: decodeURIComponent(partes[1]) };
        }

        const parametros = new URLSearchParams(window.location.search);
        const id = parametros.get("id");

        if (id) {
            return { tipo: "id", valor: id };
        }

        return null;

    }

    function mostrarMensagem(titulo, texto) {

        detalhes.innerHTML = `
            <div class="produto-mensagem">
                <h1>${escaparHtml(titulo)}</h1>
                <p>${escaparHtml(texto)}</p>
                <a href="/produtos" class="button button-primary">
                    Ver todos os produtos
                </a>
            </div>
        `;

    }

    const TAMANHOS_PRINCIPAL = "(max-width: 900px) 92vw, 560px";

    function versaoLeve(produto, indice) {

        const leves = produto.imagens_leves || [];

        return leves[indice] || null;

    }

    function montarGaleria(produto) {

        if (produto.imagens.length === 0) {

            return `
                <div class="produto-galeria">
                    <div class="produto-imagem">
                        <img src="/images/produto-sem-foto.svg" alt="Foto em breve">
                    </div>
                </div>
            `;

        }

        const miniaturas = produto.imagens.length > 1
            ? `
                <div class="produto-miniaturas">
                    ${produto.imagens.map((imagem, indice) => {
                        const leve = versaoLeve(produto, indice);
                        return `
                        <img
                            src="/${escaparHtml(leve ? leve.pequena : imagem)}"
                            data-original="/${escaparHtml(imagem)}"
                            ${leve ? `data-srcset="${escaparHtml(leve.srcset)}"` : ""}
                            alt="Imagem ${indice + 1} de ${escaparHtml(produto.modelo)}"
                            class="miniatura ${indice === 0 ? "ativa" : ""}"
                            data-indice="${indice}"
                            loading="lazy"
                        >
                    `;
                    }).join("")}
                </div>
            `
            : "";

        const capaLeve = versaoLeve(produto, 0);

        return `
            <div class="produto-galeria">

                <div class="produto-imagem">
                    <img
                        id="imagem-principal"
                        src="/${escaparHtml(produto.imagens[0])}"
                        ${capaLeve ? `srcset="${escaparHtml(capaLeve.srcset)}" sizes="${TAMANHOS_PRINCIPAL}"` : ""}
                        alt="${escaparHtml(produto.modelo)}"
                    >
                </div>

                ${miniaturas}

            </div>
        `;

    }

    const WHATSAPP = "5567981217091";

    function urlCanonica(produto) {

        if (produto.slug) {
            return `${SITE}/produtos/${produto.slug}`;
        }

        return `${SITE}/produto?id=${encodeURIComponent(produto.id)}`;

    }

    function linkDeOrcamento(produto) {

        const texto =
            `Olá! Vim pelo site e tenho interesse neste produto:\n\n`
            + `${produto.marca} ${produto.modelo}\n`
            + `${urlCanonica(produto)}`;

        return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

    }

    function atualizarSeoProduto(produto) {

        const titulo = `${produto.marca} ${produto.modelo} em Dourados (MS) | Magnus`;
        const descricaoMeta = produto.descricao_curta
            || `${produto.marca} ${produto.modelo} — segurança eletrônica em Dourados e região (MS).`;

        document.title = titulo;

        let metaDesc = document.querySelector('meta[name="description"]');

        if (!metaDesc) {
            metaDesc = document.createElement("meta");
            metaDesc.setAttribute("name", "description");
            document.head.appendChild(metaDesc);
        }

        metaDesc.setAttribute("content", descricaoMeta);

        const ogTitulo = document.querySelector('meta[property="og:title"]');
        const ogDesc = document.querySelector('meta[property="og:description"]');
        const ogUrl = document.querySelector('meta[property="og:url"]');
        const ogImage = document.querySelector('meta[property="og:image"]');
        const canonico = document.querySelector('link[rel="canonical"]');

        const urlProduto = urlCanonica(produto);
        const imagem = produto.imagens && produto.imagens[0]
            ? `${SITE}/${produto.imagens[0]}`
            : `${SITE}/images/hero/monitoramento-hero.jpg`;

        if (ogTitulo) {
            ogTitulo.setAttribute("content", titulo);
        }

        if (ogDesc) {
            ogDesc.setAttribute("content", descricaoMeta);
        }

        if (ogUrl) {
            ogUrl.setAttribute("content", urlProduto);
        }

        if (ogImage) {
            ogImage.setAttribute("content", imagem);
        }

        if (canonico) {
            canonico.setAttribute("href", urlProduto);
        }

        let scriptSchema = document.getElementById("schema-produto");

        if (!scriptSchema) {
            scriptSchema = document.createElement("script");
            scriptSchema.type = "application/ld+json";
            scriptSchema.id = "schema-produto";
            document.head.appendChild(scriptSchema);
        }

        scriptSchema.textContent = JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            "name": `${produto.marca} ${produto.modelo}`,
            "description": descricaoMeta,
            "brand": {
                "@type": "Brand",
                "name": produto.marca
            },
            "category": rotuloCategoria(produto),

            "image": (produto.imagens || []).length
                ? produto.imagens.map(caminho => `${SITE}/${caminho}`)
                : undefined,
            "url": urlProduto,
            "offers": {
                "@type": "Offer",
                "availability": "https://schema.org/InStock",
                "url": urlProduto,
                "seller": {
                    "@type": "Organization",
                    "name": "Magnus Monitoramento"
                }
            }
        });

        if (produto.slug) {

            const desejada = `/produtos/${produto.slug}`;

            if (window.location.pathname.replace(/\/+$/, "") !== desejada) {
                window.history.replaceState({}, "", desejada);
            }

        }

    }

    function descricaoEmBlocos(texto, escapar) {

        const ROTULO = "[A-ZÀ-Ý][^:.\\n]{1,45}:\\s";

        const normalizado = String(texto || "")
            .replace(/\r\n?/g, "\n")
            .replace(new RegExp("([A-Za-zß-ÿÀ-Ý0-9)\\]%])\\.(?=" + ROTULO + ")", "g"), "$1.\n")
            .replace(new RegExp("\\.[ \\t]+(?=" + ROTULO + ")", "g"), ".\n")
            .replace(/([A-Za-zß-ÿÀ-Ý0-9)\]%])\.(?=[A-ZÀ-Ý](?:[a-zß-ÿ]|\s))/g, "$1. ");

        const linhaRotulo = /^([A-ZÀ-Ý][^:.\n]{1,45}):\s+(.+)$/;
        const blocos = [];
        let itens = [];
        let linhas = [];

        const fecharLista = () => {
            if (itens.length) blocos.push('<ul class="produto-ficha">' + itens.join("") + "</ul>");
            itens = [];
        };
        const fecharParagrafo = () => {
            if (linhas.length) blocos.push("<p>" + linhas.join("<br>") + "</p>");
            linhas = [];
        };

        normalizado.split("\n").forEach(bruta => {
            const linha = bruta.trim();
            if (!linha) { fecharParagrafo(); fecharLista(); return; }
            const m = linha.match(linhaRotulo);
            if (m) {
                fecharParagrafo();
                itens.push("<li><strong>" + escapar(m[1]) + ":</strong> " + escapar(m[2]) + "</li>");
            } else {
                fecharLista();
                linhas.push(escapar(linha));
            }
        });
        fecharParagrafo();
        fecharLista();

        return blocos.join("");

    }

    const SERVICO_POR_CATEGORIA = {
        "cameras": ["cftv", "Câmeras e CFTV"],
        "dvrs": ["cftv", "Câmeras e CFTV"],
        "speed-dome": ["cftv", "Câmeras e CFTV"],
        "alarmes": ["alarme", "Alarme"],
        "sensores": ["alarme", "Alarme"],
        "cercas": ["cerca-eletrica", "Cerca elétrica"],
        "motores": ["motor-portao", "Motor de portão"],
        "controle-de-acesso": ["controle-acesso", "Controle de acesso"]
    };

    function rotuloCategoria(produto) {
        return typeof formatarRotuloCategoria === "function"
            ? formatarRotuloCategoria(produto.categoria_rotulo, produto.categoria)
            : produto.categoria_rotulo;
    }

    function linkServicoRelacionado(categoria) {
        const par = SERVICO_POR_CATEGORIA[categoria];
        return par
            ? { href: "/servicos#" + par[0], texto: "ver o serviço de " + par[1] }
            : { href: "/servicos", texto: "ver os serviços da Magnus" };
    }

    function desenharProduto(produto) {

        atualizarSeoProduto(produto);

        const descricao = descricaoEmBlocos(produto.descricao, escaparHtml);
        const servico = linkServicoRelacionado(produto.categoria);

        const jaRenderizado = detalhes.dataset.renderizado === produto.slug;

        if (!jaRenderizado) detalhes.innerHTML = `
            <nav class="produto-caminho" aria-label="Você está em">
                <a href="/produtos">Produtos</a>
                <span>/</span>
                <a href="/produtos?categoria=${encodeURIComponent(produto.categoria)}">
                    ${escaparHtml(rotuloCategoria(produto))}
                </a>
            </nav>

            <div class="produto-topo">

                ${montarGaleria(produto)}

                <div class="produto-informacoes">

                    <p class="produto-marca">${escaparHtml(produto.marca)}</p>

                    <h1>${escaparHtml(produto.modelo)}</h1>

                    <p class="produto-descricao-curta">
                        ${escaparHtml(produto.descricao_curta)}
                    </p>

                    <a
                        href="${escaparHtml(linkDeOrcamento(produto))}"
                        class="btn-orcamento"
                        target="_blank"
                        rel="noopener"
                    >
                        Solicitar orçamento no WhatsApp
                    </a>

                    <p class="produto-servico-link">
                        Instalação e manutenção em Dourados e região:
                        <a href="${servico.href}">${escaparHtml(servico.texto)}</a>
                    </p>

                </div>

            </div>

            ${descricao ? `
                <div class="produto-detalhes-texto">
                    <h2>Descrição</h2>
                    ${descricao}
                </div>
            ` : ""}
        `;

        const imagemPrincipal = document.getElementById("imagem-principal");

        const miniaturas = detalhes.querySelectorAll(".miniatura");

        miniaturas.forEach(miniatura => {

            miniatura.addEventListener("click", () => {

                if (miniatura.dataset.srcset) {
                    imagemPrincipal.srcset = miniatura.dataset.srcset;
                    imagemPrincipal.sizes = TAMANHOS_PRINCIPAL;
                } else {
                    imagemPrincipal.removeAttribute("srcset");
                    imagemPrincipal.removeAttribute("sizes");
                }

                imagemPrincipal.src = miniatura.dataset.original || miniatura.src;
                imagemPrincipal.alt = miniatura.alt;

                miniaturas.forEach(item => item.classList.remove("ativa"));

                miniatura.classList.add("ativa");

            });

        });

    }

    async function carregar() {

        const identificador = obterIdentificador();

        if (!identificador) {

            mostrarMensagem(
                "Produto não informado",
                "O endereço da página está incompleto."
            );

            return;

        }

        try {

            const dados = await buscarJson(
                `/api/produtos/${encodeURIComponent(identificador.valor)}`
            );

            desenharProduto(dados.produto);

        } catch (erro) {

            mostrarMensagem("Produto não encontrado", erro.message);

        }

    }

    carregar();

})();
