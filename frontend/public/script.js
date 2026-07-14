// URL base da API do backend
const API_URL = "http://localhost:6700";

const formLogin = document.getElementById("form-login");
const inputCpf = document.getElementById("input-cpf");
const inputSenha = document.getElementById("input-senha");
const mensagemErro = document.getElementById("mensagem-erro");
const checkboxLembrar = document.getElementById("checkbox-lembrar");

// Se já existir um usuario logado (lembrado), manda direto pro sistema
document.addEventListener("DOMContentLoaded", () => {
    const usuarioSalvo = localStorage.getItem("usuarioLogado");
    if (usuarioSalvo) {
        window.location.href = "system.html";
    }
});

formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensagemErro.textContent = "";

    const cpf = inputCpf.value.trim();
    const senha = inputSenha.value;

    if (!cpf || !senha) {
        mensagemErro.textContent = "Preencha o CPF e a senha.";
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}/usuarios/documento/${cpf}`);

        if (resposta.status === 404) {
            mensagemErro.textContent = "Usuario nao encontrado.";
            return;
        }
        if (!resposta.ok) {
            mensagemErro.textContent = "Erro ao acessar o servidor.";
            return;
        }

        const usuario = await resposta.json();

        if (usuario.senha !== senha) {
            mensagemErro.textContent = "Senha incorreta.";
            return;
        }

        const usuarioLogado = {
            id: usuario.id,
            nome: usuario.nome,
            cargo: usuario.cargo
        };

        if (checkboxLembrar.checked) {
            localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
        } else {
            sessionStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
        }

        window.location.href = "system.html";
    } catch (err) {
        console.error(err);
        mensagemErro.textContent = "Nao foi possivel conectar ao servidor.";
    }
});
