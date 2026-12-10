

(function () {

    const botaoMenu = document.getElementById("menu-toggle");
    const painelMenu = document.getElementById("header-painel");

    if (botaoMenu && painelMenu) {

        const fundoMenu = document.createElement("div");
        fundoMenu.className = "menu-fundo";
        fundoMenu.setAttribute("hidden", "");
        document.body.appendChild(fundoMenu);

        const fecharMenu = () => {
            document.body.classList.remove("menu-aberto");
            botaoMenu.setAttribute("aria-expanded", "false");
            botaoMenu.setAttribute("aria-label", "Abrir menu");
            fundoMenu.setAttribute("hidden", "");
        };

        const abrirMenu = () => {
            document.body.classList.add("menu-aberto");
            botaoMenu.setAttribute("aria-expanded", "true");
            botaoMenu.setAttribute("aria-label", "Fechar menu");
            fundoMenu.removeAttribute("hidden");
        };

        botaoMenu.addEventListener("click", () => {
            if (document.body.classList.contains("menu-aberto")) fecharMenu();
            else abrirMenu();
        });

        fundoMenu.addEventListener("click", fecharMenu);

        painelMenu.addEventListener("click", ev => {
            if (ev.target.closest("a")) fecharMenu();
        });

        document.addEventListener("keydown", ev => {
            if (ev.key === "Escape") fecharMenu();
        });

        const mql = window.matchMedia("(min-width: 981px)");
        const aoMudar = () => { if (mql.matches) fecharMenu(); };
        if (mql.addEventListener) mql.addEventListener("change", aoMudar);
        else mql.addListener(aoMudar);

    }

    const cabecalho = document.getElementById("site-header");

    if (cabecalho && !cabecalho.classList.contains("solido")) {

        const atualizarCabecalho = () => {

            cabecalho.classList.toggle("rolado", window.scrollY > 24);

        };

        atualizarCabecalho();

        window.addEventListener("scroll", atualizarCabecalho, { passive: true });

    }

    const paraRevelar = document.querySelectorAll(".revelar");

    if (paraRevelar.length > 0) {

        const querMenosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (querMenosMovimento || !("IntersectionObserver" in window)) {

            paraRevelar.forEach(elemento => elemento.classList.add("visivel"));

        } else {

            const observador = new IntersectionObserver((entradas) => {

                for (const entrada of entradas) {

                    if (!entrada.isIntersecting) {
                        continue;
                    }

                    entrada.target.classList.add("visivel");

                    observador.unobserve(entrada.target);

                }

            }, {
                threshold: 0.12,
                rootMargin: "0px 0px -60px 0px"
            });

            paraRevelar.forEach(elemento => observador.observe(elemento));

            setTimeout(() => {

                for (const elemento of paraRevelar) {

                    if (!elemento.classList.contains("visivel")) {
                        elemento.classList.add("visivel");
                        observador.unobserve(elemento);
                    }

                }

            }, 1800);

        }

    }

    function digitosTelefone(valor) {
        return String(valor == null ? "" : valor).replace(/\D/g, "");
    }

    function aplicarEmpresaPublica(dados) {
        if (!dados || typeof dados !== "object") return;

        window.__magnusEmpresa = dados;

        const telVisivel = String(dados.telefone || "").trim();
        const e164 = digitosTelefone(dados.telefone_e164 || dados.telefone);
        const email = String(dados.email || "").trim().toLowerCase();
        const endereco = String(dados.endereco || "").trim();

        if (telVisivel && e164.length >= 12) {
            document.querySelectorAll('a[href^="tel:"]').forEach((el) => {
                el.setAttribute("href", `tel:+${e164}`);
                if (el.childElementCount === 0) {
                    const t = el.textContent.trim();
                    if (/^Ligar:/i.test(t)) el.textContent = `Ligar: ${telVisivel}`;
                    else if (/^\(\d{2}\)/.test(t) || /^\+?\d[\d\s().-]{8,}$/.test(t)) el.textContent = telVisivel;
                }
                const aria = el.getAttribute("aria-label");
                if (aria && /Magnus/i.test(aria)) {
                    el.setAttribute("aria-label", `Ligar para a Magnus: ${telVisivel}`);
                }
            });

            document.querySelectorAll('a[href*="wa.me/"]').forEach((el) => {
                const original = el.getAttribute("href") || "";
                const q = original.indexOf("?");
                el.setAttribute("href", q >= 0 ? `https://wa.me/${e164}${original.slice(q)}` : `https://wa.me/${e164}`);
                if (el.childElementCount === 0 && /^\(\d{2}\)/.test(el.textContent.trim())) {
                    el.textContent = telVisivel;
                }
            });
        }

        if (telVisivel) {
            document.querySelectorAll("[data-empresa-telefone]").forEach((el) => {
                el.textContent = telVisivel;
            });
        }

        if (email && email.includes("@")) {
            document.querySelectorAll("[data-empresa-email]").forEach((el) => {
                el.textContent = email;
            });
        }

        if (email && email.includes("@")) {
            document.querySelectorAll('a[href^="mailto:"]').forEach((el) => {
                el.setAttribute("href", `mailto:${email}`);
                if (el.childElementCount === 0 && el.textContent.includes("@")) {
                    el.textContent = email;
                }
            });
        }

        if (endereco) {
            document.querySelectorAll("ul.footer-contato a[href*='maps']").forEach((el) => {
                if (el.childElementCount === 0) el.textContent = endereco;
            });
            document.querySelectorAll("[data-empresa-endereco]").forEach((el) => {
                el.textContent = endereco;
            });

            if (/\d{5}-?\d{3}/.test(endereco) || /\bMS\b/i.test(endereco)) {
                document.querySelectorAll("[data-empresa-endereco-complemento]").forEach((el) => {
                    el.textContent = "";
                });
            }
        }

        const regiao = String(dados.regiao || "").trim();
        if (regiao) {
            document.querySelectorAll("[data-empresa-regiao]").forEach((el) => {
                el.textContent = regiao;
            });
        }
    }

    fetch("/api/empresa/public", { credentials: "omit" })
        .then((r) => (r.ok ? r.json() : null))
        .then((dados) => { if (dados) aplicarEmpresaPublica(dados); })
        .catch(() => {  });

    const anoAtual = document.querySelectorAll("[data-ano]");

    anoAtual.forEach(elemento => {

        elemento.textContent = String(new Date().getFullYear());

    });

})();
