<p align="center">
  <img src="images/logo/magnus-escudo-128.webp" alt="Logo Magnus Monitoramento" width="96">
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Português</b>
</p>

# Magnus Monitoramento: site institucional e catálogo

Site da **Magnus Monitoramento**, empresa de segurança eletrônica em Dourados (MS).
Apresenta os serviços (CFTV, alarmes, cerca elétrica, motores de portão, controle de acesso, interfone e rede estruturada), um catálogo de produtos com filtro por categoria e um fluxo de orçamento que termina no WhatsApp.

🔗 **No ar:** [magnusmonitoramento.com.br](https://magnusmonitoramento.com.br)

![Página inicial](docs/screenshots/home-desktop.jpg)

| Catálogo | Produto | Celular |
|---|---|---|
| ![Catálogo](docs/screenshots/produtos.jpg) | ![Produto](docs/screenshots/produto.jpg) | ![Celular](docs/screenshots/home-mobile.jpg) |

## Destaques

- **HTML, CSS e JavaScript puros**, sem framework, com CSS modular (um arquivo por seção) empacotado em `site.min.css`.
- **SEO local:** title e description por página, Open Graph e Twitter Card, `sitemap.xml`, `robots.txt`, URLs amigáveis (`/empresa`, `/produtos/intelbras-vhd-1520`) e dados estruturados JSON-LD (`LocalBusiness`, `BreadcrumbList`, área de atendimento com 15 cidades).
- **Desempenho:** imagens em WebP com `srcset` (480 / 960 px), `loading="lazy"`, pré-carregamento da imagem principal e fonte carregada sem bloquear a página.
- **Acessibilidade:** link "pular para o conteúdo", `aria-*` no menu e nas seções, foco visível e respeito a `prefers-reduced-motion`.
- **Responsivo:** pensado do celular ao desktop, com menu mobile.
- **Catálogo dinâmico:** lista e filtro por categoria com página de detalhe, galeria e versões leves das fotos.
- **Orçamento pelo WhatsApp:** o formulário monta a mensagem e abre a conversa já preenchida.
- **LGPD:** página de Política de Privacidade.

## Estrutura

```
├── index.html                 Página inicial
├── empresa.html               Quem somos
├── servicos.html              Serviços e perguntas frequentes
├── produtos.html              Catálogo com filtros
├── produto.html               Detalhe de produto (por ?id=)
├── produtos/*.html            Páginas de produto já geradas (URL amigável)
├── contato.html               Canais, mapa e formulário de orçamento
├── politica-de-privacidade.html
├── css/
│   ├── style.css              Ponto de entrada: importa os módulos abaixo
│   ├── variables.css … responsive.css
│   └── site.min.css           Pacote final usado pelas páginas
├── js/
│   ├── main.js                Menu, cabeçalho, ano no rodapé, dados da empresa
│   ├── util.js                Funções comuns e acesso à API (com modo estático)
│   ├── produtos.js            Lista e filtros do catálogo
│   ├── produto.js             Página de detalhe e galeria
│   └── contato.js             Formulário de orçamento → WhatsApp
├── data/                      Catálogo em JSON para o modo estático
├── images/                    Logo, fotos, marcas e produtos
├── docs/                      Prints do README e imagem de capa do repositório
├── sitemap.xml · robots.txt · favicon.ico
```

## Como rodar no computador

Precisa do [Node.js](https://nodejs.org) instalado.

```bash
npm install
npm run dev
```

Abra http://localhost:3000. O servidor local entende as URLs sem `.html`, igual ao site no ar.

### Modo estático

Em produção, o catálogo vem de uma API (`/api/produtos`, `/api/categorias`).
Quando a API não responde (rodando localmente, por exemplo), o `js/util.js` lê os mesmos dados da pasta `data/`. Assim o projeto funciona completo em qualquer servidor de arquivos.

Para atualizar o catálogo estático, substitua `data/produtos.json` e `data/categorias.json`.

### Editar o CSS

Edite os arquivos separados em `css/` e gere o pacote final:

```bash
npm run build:css
```

Depois troque o `?v=` do `site.min.css` nas páginas para o navegador baixar a versão nova.

## Tecnologias

HTML5 · CSS3 (custom properties, grid, flexbox) · JavaScript (ES2017+) · JSON-LD · esbuild · Cloudflare

## Autor

Desenvolvido por **Allan Trautmann** · [GitHub](https://github.com/AllanTrautm4nn)

---

© 2026 Magnus Monitoramento. Marcas e logotipos de fabricantes pertencem aos seus donos e aparecem apenas para indicar os equipamentos com que a empresa trabalha. O conteúdo e a identidade visual da Magnus não podem ser reutilizados sem autorização.
