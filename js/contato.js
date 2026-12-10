

(function () {

    "use strict";

    const WHATSAPP_PADRAO = "5567981217091";

    function numeroWhatsAppEmpresa() {
        const vivo = window.__magnusEmpresa && window.__magnusEmpresa.telefone_e164;
        const digitos = String(vivo || WHATSAPP_PADRAO).replace(/\D/g, "");
        return digitos.length >= 12 ? digitos : WHATSAPP_PADRAO;
    }

    const formularios = document.querySelectorAll("form[data-orcamento-whatsapp]");

    if (formularios.length === 0) {
        return;
    }

    function mostrarErro(campo, mensagem) {

        const bloco = campo.closest(".campo-form");
        const aviso = bloco ? bloco.querySelector(".erro-campo") : null;

        if (bloco) {
            bloco.classList.toggle("com-erro", Boolean(mensagem));
        }

        if (aviso) {
            aviso.textContent = mensagem || "";
            aviso.hidden = !mensagem;
        }

        campo.setAttribute("aria-invalid", mensagem ? "true" : "false");

        if (aviso) {

            if (!aviso.id && campo.id) {
                aviso.id = `${campo.id}-erro`;
            }

            if (aviso.id) {

                const ligados = (campo.getAttribute("aria-describedby") || "")
                    .split(/\s+/)
                    .filter(id => id && id !== aviso.id);

                if (mensagem) {
                    ligados.push(aviso.id);
                }

                if (ligados.length > 0) {
                    campo.setAttribute("aria-describedby", ligados.join(" "));
                } else {
                    campo.removeAttribute("aria-describedby");
                }

            }

        }

    }

    function formatarTelefone(valor) {

        const digitos = valor.replace(/\D/g, "").slice(0, 11);

        if (digitos.length <= 2) {
            return digitos;
        }

        if (digitos.length <= 6) {
            return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
        }

        if (digitos.length <= 10) {
            return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
        }

        return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;

    }

    function preSelecionarServico(select) {

        if (!select || !window.URLSearchParams) {
            return;
        }

        const pedido = new URLSearchParams(window.location.search).get("servico");

        if (!pedido) {
            return;
        }

        const alvo = pedido.trim().toLowerCase();

        for (const opcao of select.options) {

            if (opcao.value && opcao.value.toLowerCase() === alvo) {
                select.value = opcao.value;
                break;
            }

        }

    }

    function registrarPedido(dados) {

        try {

            const corpo = JSON.stringify(dados);

            if (window.fetch) {

                window.fetch("/api/orcamentos/solicitar", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: corpo,
                    credentials: "same-origin",
                    keepalive: true
                }).catch(() => {

                });

            } else if (navigator.sendBeacon) {

                navigator.sendBeacon(
                    "/api/orcamentos/solicitar",
                    new Blob([corpo], { type: "application/json" })
                );

            }

        } catch (erro) {

        }

    }

    function abrirWhatsApp(endereco) {

        const janela = window.open(endereco, "_blank");

        if (janela) {

            try {
                janela.opener = null;
            } catch (erro) {

            }

            return true;

        }

        window.location.href = endereco;

        return false;

    }

    function configurar(formulario) {

        const pegar = nome => formulario.elements.namedItem(nome);

        const campos = {
            nome: pegar("nome"),
            whatsapp: pegar("whatsapp"),
            local: pegar("local"),
            servico: pegar("servico"),
            imovel: pegar("imovel"),
            mensagem: pegar("mensagem"),
            visita: pegar("visita"),
            armadilha: pegar("empresa_site")
        };

        const aviso = formulario.querySelector("[data-aviso-envio]");

        preSelecionarServico(campos.servico);

        if (campos.whatsapp) {

            campos.whatsapp.addEventListener("input", () => {
                campos.whatsapp.value = formatarTelefone(campos.whatsapp.value);
            });

        }

        for (const campo of Object.values(campos)) {

            if (!campo || campo.type === "checkbox" || campo === campos.armadilha) {
                continue;
            }

            campo.addEventListener("input", () => mostrarErro(campo, null));
            campo.addEventListener("change", () => mostrarErro(campo, null));

        }

        function validar() {

            let primeiroComErro = null;

            const marcar = (campo, mensagem) => {

                mostrarErro(campo, mensagem);

                if (!primeiroComErro) {
                    primeiroComErro = campo;
                }

            };

            if (campos.nome.value.trim().length < 2) {
                marcar(campos.nome, "Diga como podemos te chamar.");
            }

            const digitos = campos.whatsapp.value.replace(/\D/g, "");

            if (digitos.length < 10 || digitos.length > 11) {
                marcar(campos.whatsapp, "Informe o WhatsApp com DDD. Ex.: (67) 99999-9999.");
            }

            if (campos.local.value.trim().length < 2) {
                marcar(campos.local, "Informe a cidade e o bairro.");
            }

            if (campos.servico.value === "") {
                marcar(campos.servico, "Escolha o tipo de serviço.");
            }

            if (primeiroComErro) {
                primeiroComErro.focus();
                return false;
            }

            return true;

        }

        formulario.addEventListener("submit", evento => {

            evento.preventDefault();

            if (!validar()) {
                return;
            }

            const servico = campos.servico.value;

            const abertura = servico && servico !== "Outro"
                ? `Olá, vim pelo site da Magnus e quero um orçamento de ${servico}.`
                : "Olá, vim pelo site da Magnus e quero um orçamento.";

            const linhas = [
                abertura,
                "",
                `Nome: ${campos.nome.value.trim()}`,
                `WhatsApp: ${campos.whatsapp.value.trim()}`,
                `Cidade/bairro: ${campos.local.value.trim()}`,
                `Serviço: ${servico}`
            ];

            if (campos.imovel && campos.imovel.value) {
                linhas.push(`Tipo de imóvel: ${campos.imovel.value}`);
            }

            if (campos.visita && campos.visita.checked) {
                linhas.push("Quero agendar uma visita técnica.");
            }

            const mensagem = campos.mensagem ? campos.mensagem.value.trim() : "";

            if (mensagem) {
                linhas.push("");
                linhas.push(`Mensagem: ${mensagem}`);
            }

            const endereco = `https://wa.me/${numeroWhatsAppEmpresa()}?text=${encodeURIComponent(linhas.join("\n"))}`;

            const extras = [];

            if (campos.imovel && campos.imovel.value) {
                extras.push(`Tipo de imóvel: ${campos.imovel.value}`);
            }

            if (campos.visita && campos.visita.checked) {
                extras.push("Quer agendar uma visita técnica.");
            }

            if (mensagem) {
                extras.push(mensagem);
            }

            registrarPedido({
                nome: campos.nome.value.trim(),
                telefone: campos.whatsapp.value.trim(),
                local: campos.local.value.trim(),
                servico: servico,
                mensagem: extras.join("\n"),
                origem: formulario.dataset.origem || "site",
                empresa_site: campos.armadilha ? campos.armadilha.value : ""
            });

            abrirWhatsApp(endereco);

            if (aviso) {

                aviso.hidden = false;

                aviso.textContent =
                    "Abrimos o WhatsApp com o seu pedido pronto. É só tocar em enviar. "
                    + "Se nada apareceu, chame no (67) 98121-7091.";

            }

        });

    }

    formularios.forEach(configurar);

})();
