// URL base da API do backend
const API_URL = "http://localhost:6700";

// ---------- Estado em memoria ----------
let produtosCache = [];
let clientesCache = [];
let usuariosCache = [];
let carrinho = []; // { id_produto, nome, marca, referencia, preco_venda, estoque, quantidade }
let clienteSelecionado = null;

// ---------- Autenticacao ----------
function getUsuarioLogado() {
    const dado = localStorage.getItem("usuarioLogado") || sessionStorage.getItem("usuarioLogado");
    return dado ? JSON.parse(dado) : null;
}

function sair() {
    localStorage.removeItem("usuarioLogado");
    sessionStorage.removeItem("usuarioLogado");
    window.location.href = "index.html";
}

// ---------- Navegacao entre secoes ----------
function mostrar_secao(id) {
    document.querySelectorAll(".secao").forEach(s => {
        s.classList.remove("ativo");
    });
    document.getElementById(id).classList.add("ativo");

    if (id === "dashboard") carregarDashboard();
    if (id === "estoque") carregarEstoque();
}

// ---------- Inicializacao ----------
document.addEventListener("DOMContentLoaded", async () => {
    const usuario = getUsuarioLogado();
    if (!usuario) {
        window.location.href = "index.html";
        return;
    }

    const nomeSpan = document.getElementById("nome-usuario-logado");
    if (nomeSpan) nomeSpan.textContent = usuario.nome;

    await Promise.all([carregarProdutosCache(), carregarClientesCache(), carregarUsuariosCache()]);

    popularVendedores();
    renderCarrinho();
    mostrar_secao("dashboard");

    configurarEventosEstoque();
    configurarEventosPdv();
});

// ---------- Requisicoes de cache ----------
async function carregarProdutosCache() {
    try {
        const resposta = await fetch(`${API_URL}/produtos`);
        produtosCache = await resposta.json() || [];
    } catch (err) {
        console.error("Erro ao carregar produtos:", err);
        produtosCache = [];
    }
}

async function carregarClientesCache() {
    try {
        const resposta = await fetch(`${API_URL}/clientes`);
        clientesCache = await resposta.json() || [];
    } catch (err) {
        console.error("Erro ao carregar clientes:", err);
        clientesCache = [];
    }
}

async function carregarUsuariosCache() {
    try {
        const resposta = await fetch(`${API_URL}/usuarios`);
        usuariosCache = await resposta.json() || [];
    } catch (err) {
        console.error("Erro ao carregar usuarios:", err);
        usuariosCache = [];
    }
}

function popularVendedores() {
    const select = document.getElementById("vendedores");
    if (!select) return;

    let vendedores = usuariosCache.filter(u => u.cargo === "vendedor");
    if (vendedores.length === 0) vendedores = usuariosCache;

    select.querySelectorAll("option:not(:first-child)").forEach(o => o.remove());
    vendedores.forEach(v => {
        const opcao = document.createElement("option");
        opcao.value = v.id;
        opcao.textContent = v.nome;
        select.appendChild(opcao);
    });
}

// ---------- DASHBOARD ----------
async function carregarDashboard() {
    const hojeStr = new Date().toISOString().slice(0, 10);
    let vendas = [];
    try {
        const resposta = await fetch(`${API_URL}/vendas`);
        vendas = await resposta.json() || [];
    } catch (err) {
        console.error("Erro ao carregar vendas:", err);
    }

    const vendasHoje = vendas.filter(v => v.data_venda && String(v.data_venda).slice(0, 10) === hojeStr);

    document.getElementById("vendas-hoje").textContent = vendasHoje.length;

    const faturamentoHoje = vendasHoje
        .filter(v => v.status_venda === "Concluida")
        .reduce((soma, v) => soma + Number(v.total), 0);
    document.getElementById("faturamento-hoje").textContent = faturamentoHoje.toFixed(2).replace(".", ",");

    await carregarProdutosCache();
    const estoqueTotal = produtosCache.reduce((soma, p) => soma + Number(p.estoque), 0);
    const estoqueBaixo = produtosCache.filter(p => Number(p.estoque) < Number(p.estoque_minimo)).length;
    document.getElementById("estoque-total").textContent = estoqueTotal;
    document.getElementById("estoque-baixo").textContent = estoqueBaixo;

    const corpoTabela = document.getElementById("corpo-tabela");
    corpoTabela.innerHTML = "";

    for (const venda of vendasHoje) {
        let itens = [];
        try {
            const respostaItens = await fetch(`${API_URL}/produto-vendas/venda/${venda.id}`);
            itens = await respostaItens.json() || [];
        } catch (err) {
            console.error("Erro ao carregar itens da venda:", err);
        }

        const vendedor = usuariosCache.find(u => u.id === venda.id_usuario);
        const dataFormatada = venda.data_venda ? new Date(venda.data_venda).toLocaleString("pt-BR") : "-";

        if (itens.length === 0) {
            const linha = document.createElement("tr");
            linha.innerHTML = `
                <td>-</td><td>-</td><td>${venda.id}</td>
                <td>${vendedor ? vendedor.nome : "-"}</td>
                <td>${dataFormatada}</td>
                <td colspan="2">Sem itens registrados</td>
                <td>${Number(venda.total).toFixed(2)}</td>
                <td>${venda.status_venda}</td>
            `;
            corpoTabela.appendChild(linha);
            continue;
        }

        itens.forEach(item => {
            const produto = produtosCache.find(p => p.id === item.id_produto);
            const linha = document.createElement("tr");
            linha.innerHTML = `
                <td>${produto ? produto.referencia : "-"}</td>
                <td>${produto ? produto.cod_barras : "-"}</td>
                <td>${venda.id}</td>
                <td>${vendedor ? vendedor.nome : "-"}</td>
                <td>${dataFormatada}</td>
                <td>${produto ? produto.nome : "-"}</td>
                <td>${produto ? produto.marca : "-"}</td>
                <td>${Number(item.subtotal).toFixed(2)}</td>
                <td>${venda.status_venda}</td>
            `;
            corpoTabela.appendChild(linha);
        });
    }
}

// ---------- ESTOQUE ----------
async function carregarEstoque() {
    await carregarProdutosCache();
    const corpo = document.getElementById("corpo-tabela-estoque");
    corpo.innerHTML = "";

    produtosCache.forEach(p => {
        const linha = document.createElement("tr");
        if (Number(p.estoque) < Number(p.estoque_minimo)) {
            linha.classList.add("linha-baixo-estoque");
        }
        linha.innerHTML = `
            <td>${p.cod_barras}</td>
            <td>${p.nome}</td>
            <td>${p.marca}</td>
            <td>${p.setor}</td>
            <td>${p.referencia}</td>
            <td>${Number(p.preco_compra).toFixed(2)}</td>
            <td>${Number(p.preco_venda).toFixed(2)}</td>
            <td>${p.estoque}</td>
            <td>${p.estoque_minimo}</td>
            <td>
                <button class="editar" onclick="editarEstoqueProduto(${p.id})">Editar estoque</button>
                <button class="remover" onclick="removerProduto(${p.id})">Remover</button>
            </td>
        `;
        corpo.appendChild(linha);
    });
}

function configurarEventosEstoque() {
    const botao = document.getElementById("botao-novo-produto");
    if (!botao) return;

    botao.addEventListener("click", async () => {
        const novoProduto = {
            cod_barras: document.getElementById("novo-cod-barras").value.trim(),
            nome: document.getElementById("novo-nome").value.trim(),
            marca: document.getElementById("novo-marca").value.trim(),
            setor: document.getElementById("novo-setor").value.trim(),
            referencia: document.getElementById("novo-referencia").value.trim(),
            preco_compra: parseFloat(document.getElementById("novo-preco-compra").value) || 0,
            preco_venda: parseFloat(document.getElementById("novo-preco-venda").value) || 0,
            estoque: parseInt(document.getElementById("novo-estoque").value) || 0,
            estoque_minimo: parseInt(document.getElementById("novo-estoque-minimo").value) || 0
        };

        if (!novoProduto.cod_barras || !novoProduto.nome || !novoProduto.marca) {
            alert("Preencha ao menos codigo de barras, nome e marca do produto.");
            return;
        }

        try {
            const resposta = await fetch(`${API_URL}/produtos`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(novoProduto)
            });
            if (!resposta.ok) {
                alert("Nao foi possivel adicionar o produto.");
                return;
            }
            document.querySelectorAll(".form-novo-produto input").forEach(i => i.value = "");
            await carregarEstoque();
        } catch (err) {
            console.error(err);
            alert("Erro ao conectar com o servidor.");
        }
    });
}

async function editarEstoqueProduto(id) {
    const produto = produtosCache.find(p => p.id === id);
    if (!produto) return;

    const novoEstoque = prompt(`Novo estoque para "${produto.nome}":`, produto.estoque);
    if (novoEstoque === null) return;

    const valor = parseInt(novoEstoque);
    if (isNaN(valor) || valor < 0) {
        alert("Valor invalido.");
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/produtos/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...produto, estoque: valor })
        });
        if (!resposta.ok) {
            alert("Nao foi possivel atualizar o estoque.");
            return;
        }
        await carregarEstoque();
    } catch (err) {
        console.error(err);
        alert("Erro ao conectar com o servidor.");
    }
}

async function removerProduto(id) {
    const produto = produtosCache.find(p => p.id === id);
    if (!produto) return;
    if (!confirm(`Remover o produto "${produto.nome}"?`)) return;

    try {
        const resposta = await fetch(`${API_URL}/produtos/${id}`, { method: "DELETE" });
        if (!resposta.ok) {
            alert("Nao foi possivel remover o produto.");
            return;
        }
        await carregarEstoque();
    } catch (err) {
        console.error(err);
        alert("Erro ao conectar com o servidor.");
    }
}

// ---------- PDV ----------
function configurarEventosPdv() {
    const formCodigo = document.getElementById("form-codigo-barras");
    const inputCodigo = document.getElementById("codigo-barras");
    const inputDescricao = document.getElementById("descricao-produto");
    const dropdown = document.getElementById("dropdown");
    const inputCliente = document.getElementById("campo-cliente");
    const dropdownCliente = document.getElementById("dropdown-cliente");
    const inputDesconto = document.getElementById("desconto-adicional");
    const botaoLimpar = document.getElementById("botao-limpar-carrinho");
    const botaoFinalizar = document.getElementById("botao-finalizar-venda");

    formCodigo.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const codigo = inputCodigo.value.trim();
        if (!codigo) return;

        const produto = produtosCache.find(p => p.cod_barras === codigo);
        if (!produto) {
            alert("Produto nao encontrado para esse codigo de barras.");
        } else {
            adicionarAoCarrinho(produto);
        }
        inputCodigo.value = "";
        inputCodigo.focus();
    });

    inputDescricao.addEventListener("input", () => {
        const termo = inputDescricao.value.trim().toLowerCase();
        dropdown.innerHTML = "";
        if (!termo) {
            dropdown.style.display = "none";
            return;
        }

        const encontrados = produtosCache.filter(p =>
            p.nome.toLowerCase().includes(termo) ||
            p.marca.toLowerCase().includes(termo) ||
            p.referencia.toLowerCase().includes(termo)
        ).slice(0, 8);

        if (encontrados.length === 0) {
            dropdown.style.display = "none";
            return;
        }

        encontrados.forEach(produto => {
            const item = document.createElement("div");
            item.classList.add("item-dropdown");
            item.textContent = `${produto.nome} - ${produto.marca} (estoque: ${produto.estoque})`;
            item.addEventListener("click", () => {
                adicionarAoCarrinho(produto);
                inputDescricao.value = "";
                dropdown.innerHTML = "";
                dropdown.style.display = "none";
            });
            dropdown.appendChild(item);
        });
        dropdown.style.display = "block";
    });

    inputDescricao.addEventListener("blur", () => {
        setTimeout(() => { dropdown.style.display = "none"; }, 150);
    });

    inputCliente.addEventListener("input", () => {
        clienteSelecionado = null;
        const termo = inputCliente.value.trim().toLowerCase();
        dropdownCliente.innerHTML = "";
        if (!termo) {
            dropdownCliente.style.display = "none";
            return;
        }

        const encontrados = clientesCache.filter(c =>
            c.nome.toLowerCase().includes(termo) ||
            c.documento.toLowerCase().includes(termo)
        ).slice(0, 8);

        if (encontrados.length === 0) {
            dropdownCliente.style.display = "none";
            return;
        }

        encontrados.forEach(cliente => {
            const item = document.createElement("div");
            item.classList.add("item-dropdown");
            item.textContent = `${cliente.nome} - ${cliente.documento}`;
            item.addEventListener("click", () => {
                clienteSelecionado = cliente;
                inputCliente.value = cliente.nome;
                dropdownCliente.innerHTML = "";
                dropdownCliente.style.display = "none";
            });
            dropdownCliente.appendChild(item);
        });
        dropdownCliente.style.display = "block";
    });

    inputCliente.addEventListener("blur", () => {
        setTimeout(() => { dropdownCliente.style.display = "none"; }, 150);
    });

    inputDesconto.addEventListener("input", atualizarResumo);

    botaoLimpar.addEventListener("click", limparCarrinho);
    botaoFinalizar.addEventListener("click", finalizarVenda);
}

function adicionarAoCarrinho(produto) {
    const existente = carrinho.find(i => i.id_produto === produto.id);

    if (existente) {
        if (existente.quantidade + 1 > produto.estoque) {
            alert("Estoque insuficiente para esse produto.");
            return;
        }
        existente.quantidade += 1;
    } else {
        if (produto.estoque < 1) {
            alert("Produto sem estoque disponivel.");
            return;
        }
        carrinho.push({
            id_produto: produto.id,
            nome: produto.nome,
            marca: produto.marca,
            referencia: produto.referencia,
            preco_venda: Number(produto.preco_venda),
            estoque: produto.estoque,
            quantidade: 1
        });
    }
    renderCarrinho();
}

function alterarQuantidade(id_produto, delta) {
    const item = carrinho.find(i => i.id_produto === id_produto);
    if (!item) return;

    const nova = item.quantidade + delta;
    if (nova < 1) {
        removerDoCarrinho(id_produto);
        return;
    }
    if (nova > item.estoque) {
        alert("Estoque insuficiente para esse produto.");
        return;
    }
    item.quantidade = nova;
    renderCarrinho();
}

function removerDoCarrinho(id_produto) {
    carrinho = carrinho.filter(i => i.id_produto !== id_produto);
    renderCarrinho();
}

function renderCarrinho() {
    const container = document.getElementById("carrinho");
    container.innerHTML = "";

    if (carrinho.length === 0) {
        container.innerHTML = `<p class="carrinho-vazio">Carrinho vazio</p>`;
        atualizarResumo();
        return;
    }

    carrinho.forEach(item => {
        const div = document.createElement("div");
        div.classList.add("item-carrinho");
        div.innerHTML = `
            <button class="remover-item" onclick="removerDoCarrinho(${item.id_produto})">x</button>
            <h2>${item.nome}</h2>
            <h2><strong>R$:</strong> ${item.preco_venda.toFixed(2)}</h2>
            <p><strong>Marca:</strong> ${item.marca}</p>
            <p><strong>Aplicacao:</strong> ${item.referencia}</p>
            <h3>Estoque: ${item.estoque}</h3>
            <div class="controle-quantidade">
                <button onclick="alterarQuantidade(${item.id_produto}, -1)">-</button>
                <span>${item.quantidade}</span>
                <button onclick="alterarQuantidade(${item.id_produto}, 1)">+</button>
            </div>
        `;
        container.appendChild(div);
    });

    atualizarResumo();
}

function calcularSubtotal() {
    return carrinho.reduce((soma, item) => soma + item.preco_venda * item.quantidade, 0);
}

function atualizarResumo() {
    const subtotal = calcularSubtotal();
    const desconto = parseFloat(document.getElementById("desconto-adicional").value) || 0;
    const total = Math.max(subtotal - desconto, 0);

    document.getElementById("valor-sub-total").textContent = subtotal.toFixed(2);
    document.getElementById("valor-total").textContent = total.toFixed(2);
}

function limparCarrinho() {
    carrinho = [];
    clienteSelecionado = null;
    document.getElementById("campo-cliente").value = "";
    document.getElementById("desconto-adicional").value = 0;
    document.getElementById("metodo-pagamento").value = "";
    document.getElementById("vendedores").selectedIndex = 0;
    renderCarrinho();
}

async function finalizarVenda() {
    const idVendedor = document.getElementById("vendedores").value;
    const metodoPagamento = document.getElementById("metodo-pagamento").value;

    if (!idVendedor) {
        alert("Selecione um vendedor.");
        return;
    }
    if (!clienteSelecionado) {
        alert("Selecione um cliente cadastrado.");
        return;
    }
    if (!metodoPagamento) {
        alert("Selecione o metodo de pagamento.");
        return;
    }
    if (carrinho.length === 0) {
        alert("O carrinho esta vazio.");
        return;
    }

    const subtotal = calcularSubtotal();
    const desconto = parseFloat(document.getElementById("desconto-adicional").value) || 0;
    const total = Math.max(subtotal - desconto, 0);

    const agora = new Date();
    const dataVenda = agora.toISOString().slice(0, 19).replace("T", " ");

    const payloadVenda = {
        id_cliente: clienteSelecionado.id,
        id_usuario: parseInt(idVendedor),
        status_venda: "Concluida",
        total: total,
        metodo_pagamento: metodoPagamento,
        data_venda: dataVenda
    };

    try {
        const respostaVenda = await fetch(`${API_URL}/vendas`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payloadVenda)
        });

        if (!respostaVenda.ok) {
            alert("Nao foi possivel registrar a venda.");
            return;
        }

        const { id: idVenda } = await respostaVenda.json();

        for (const item of carrinho) {
            await fetch(`${API_URL}/produto-vendas`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id_produto: item.id_produto,
                    id_venda: idVenda,
                    quantidade: item.quantidade,
                    preco_unitario: item.preco_venda,
                    subtotal: item.preco_venda * item.quantidade,
                    desconto: 0
                })
            });

            const produtoAtual = produtosCache.find(p => p.id === item.id_produto);
            if (produtoAtual) {
                const novoEstoque = Number(produtoAtual.estoque) - item.quantidade;
                await fetch(`${API_URL}/produtos/${item.id_produto}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...produtoAtual, estoque: novoEstoque })
                });
            }
        }

        alert("Venda finalizada com sucesso!");
        limparCarrinho();
        await carregarProdutosCache();
    } catch (err) {
        console.error(err);
        alert("Erro ao conectar com o servidor.");
    }
}
