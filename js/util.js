

function escaparHtml(valor) {

    if (valor === null || valor === undefined) {
        return "";
    }

    return String(valor)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

function textoEmParagrafos(texto) {

    return String(texto || "")
        .split(/\n{2,}/)
        .map(bloco => bloco.trim())
        .filter(bloco => bloco !== "")
        .map(bloco => `<p>${escaparHtml(bloco).replace(/\n/g, "<br>")}</p>`)
        .join("");

}

async function buscarJson(caminho) {

    let resposta;

    try {
        resposta = await fetch(caminho, { credentials: "same-origin" });
    } catch {
        return buscarJsonEstatico(caminho, "Não conseguimos falar com o servidor. Tente novamente em instantes.");
    }

    const dados = await resposta.json().catch(() => null);

    if (!resposta.ok || dados === null) {
        return buscarJsonEstatico(caminho, (dados && dados.erro) || `Erro ${resposta.status}.`);
    }

    return dados;

}

/*
 * Modo estático: quando a API (/api/...) não está disponível, por exemplo
 * ao abrir o projeto com "npx serve" ou numa hospedagem só de arquivos,
 * o catálogo usa os arquivos da pasta /data. Em produção a API responde
 * normalmente e este trecho nunca é usado.
 */
async function buscarJsonEstatico(caminho, mensagemErro) {

    const url = new URL(caminho, window.location.origin);

    if (!url.pathname.startsWith("/api/")) {
        throw new Error(mensagemErro);
    }

    const carregar = async arquivo => {
        const resposta = await fetch(`/data/${arquivo}`);
        if (!resposta.ok) {
            throw new Error(mensagemErro);
        }
        return resposta.json();
    };

    if (url.pathname === "/api/categorias") {
        return carregar("categorias.json");
    }

    if (url.pathname === "/api/produtos") {
        const dados = await carregar("produtos.json");
        const categoria = url.searchParams.get("categoria");
        const produtos = dados.produtos.filter(
            produto => produto.ativo && (!categoria || produto.categoria === categoria)
        );
        return { total: produtos.length, produtos };
    }

    if (url.pathname.startsWith("/api/produtos/")) {
        const chave = decodeURIComponent(url.pathname.split("/").pop()).replace(/\.html$/, "");
        const dados = await carregar("produtos.json");
        const produto = dados.produtos.find(
            item => item.slug === chave || String(item.id) === chave
        );
        if (!produto) {
            throw new Error("Produto não encontrado.");
        }
        return { produto };
    }

    throw new Error(mensagemErro);

}

function formatarRotuloCategoria(rotulo, slug) {

    const SIGLAS = ["dvr", "nvr", "xvr", "cftv", "ip", "poe", "hd", "ups", "led", "rfid", "gps", "tv", "usb", "hdmi"];

    let texto = String(rotulo == null ? "" : rotulo).trim();

    if (!texto) {
        texto = String(slug || "").replace(/-/g, " ").trim();
    }

    texto = texto
        .split(/(\s+)/)
        .map(parte => {
            const minuscula = parte.toLowerCase();
            if (SIGLAS.includes(minuscula)) {
                return minuscula.toUpperCase();
            }
            if (minuscula.endsWith("s") && SIGLAS.includes(minuscula.slice(0, -1))) {
                return minuscula.slice(0, -1).toUpperCase() + "s";
            }
            return parte;
        })
        .join("");

    return texto.charAt(0).toUpperCase() + texto.slice(1);

}
