
// Início da interatividade da aba Catálogo
document.addEventListener("DOMContentLoaded", () => {


    const form = document.getElementById("form-catalogo");
    const nome = document.getElementById("catalogo-nome");
    const preco = document.getElementById("catalogo-preco");
    const lista = document.getElementById("catalogo-lista");
    const contador = document.getElementById("catalogo-contador");
    const botoesTipo = document.querySelectorAll(".catalogo-tipo");

    if (!form) return;

    let tipoSelecionado = "Peça";

    let catalogo = OrcaStorage.get(STORAGE_KEYS.CATALOGO, []);

    botoesTipo.forEach(botao => {
        botao.addEventListener("click", () => {
            botoesTipo.forEach(item => {
                item.classList.remove("active");
            });
            botao.classList.add("active");
            tipoSelecionado = botao.dataset.tipo;

        });
    });

    function renderizarCatalogo() {

        lista.innerHTML = "";
        contador.textContent = catalogo.length;

        if (catalogo.length === 0) {
            lista.innerHTML = `
                <p class="itens-vazio">Nenhum item cadastrado ainda</p> `;
            return;
        }

        catalogo.forEach(item => {
            const card = document.createElement("article");
            card.className = "catalogo-item";
            const classeTipo = item.tipo === "Peça" ? "badge-peca" : "badge-servico";
            card.innerHTML = ` <div class="catalogo-item-topo">
                <strong class="catalogo-item-nome"></strong>
                <button type="button" class="catalogo-excluir" aria-label="Excluir item">
                    <svg
                        width="16" height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round">
                        <path d="M3 6h18"></path>
                        <path d="M19 6v14H5V6"></path>
                        <path d="M9 6V3h6v3"></path>
                        <path d="M10 10v6"></path>
                        <path d="M14 10v6"></path>
                    </svg>
                </button>

            </div>

            <div class="catalogo-item-base">
                <span class="badge-tipo ${classeTipo}"></span>
                <strong class="catalogo-item-preco">${formatarMoeda(item.preco)}

                </strong>


            </div>
            `;

            card.querySelector(".catalogo-item-nome").textContent = item.nome;
            card.querySelector(".badge-tipo").textContent = item.tipo;
            card.querySelector(".catalogo-excluir").addEventListener("click", () => {
                excluirItem(item.id);
            });
            lista.appendChild(card);

        });
    }

    form.addEventListener("submit", event => {
        event.preventDefault();
        const nomeItem = nome.value.trim();
        const precoItem = Number(preco.value);
        if (!nomeItem || !Number.isFinite(precoItem) || precoItem <= 0) {
            alert("Preencha os campos corretamente");
            return;
        }
        const novoItem = {
            id: Date.now(),
            nome: nomeItem,
            tipo: tipoSelecionado,
            preco: precoItem,
        };

        catalogo.push(novoItem);

        OrcaStorage.set(STORAGE_KEYS.CATALOGO, catalogo);

        renderizarCatalogo();

        form.reset();

        tipoSelecionado = "Peça";

        botoesTipo.forEach(botao => {
            botao.classList.toggle(
                "active",
                botao.dataset.tipo === "Peça"
            );
        });

        nome.focus();
    });

    function excluirItem(id) {

        if (!confirm("Deseja excluir este item do catálogo?")) {
            return;
        }
        catalogo = catalogo.filter(item => item.id !== id);
        OrcaStorage.set(STORAGE_KEYS.CATALOGO, catalogo);
        renderizarCatalogo();

    }
    renderizarCatalogo();
});

// Final da interatividade da aba Catálogo