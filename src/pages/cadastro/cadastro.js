import { cadastrarUsuario } from '../../config/api.js';

const btnCadastro = document.getElementById('btnCadastro');
const mensagem = document.getElementById('mensagem');

function setLoading(isLoading) {
    if (isLoading) {
        btnCadastro.innerHTML = `
            <div class="flex items-center justify-center">
                <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Criando conta...
            </div>
        `;
        btnCadastro.disabled = true;
        btnCadastro.classList.add('opacity-75', 'cursor-not-allowed');
    } else {
        btnCadastro.innerHTML = 'Criar conta';
        btnCadastro.disabled = false;
        btnCadastro.classList.remove('opacity-75', 'cursor-not-allowed');
    }
}

function showMessage(message, isSuccess = false) {
    mensagem.textContent = message;
    mensagem.className = `min-h-[20px] text-center text-sm font-medium transition duration-200 ${
        isSuccess ? 'text-green-500' : 'text-red-500'
    }`;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validarFormulario() {
    const nomeCompleto = document.getElementById('nome').value.trim();
    const username = document.getElementById('NomeU').value.trim();
    const email = document.getElementById('emailC').value.trim();
    const senha = document.getElementById('senhaC').value;
    const confirmarSenha = document.getElementById('CsenhaC').value;

    if (!nomeCompleto || !username || !email || !senha || !confirmarSenha) {
        showMessage('Por favor, preencha todos os campos.');
        return false;
    }

    if (!isValidEmail(email)) {
        showMessage('Por favor, insira um email válido.');
        return false;
    }

    if (senha.length < 8) {
        showMessage('A senha deve ter no mínimo 8 caracteres.');
        return false;
    }

    if (senha !== confirmarSenha) {
        showMessage('As senhas não coincidem.');
        return false;
    }

    return true;
}

document.getElementById('btnCadastro').addEventListener('click', async () => {
    console.log('Botão de cadastro clicado!');
    
    if (!validarFormulario()) {
        return;
    }

    const nomeCompleto = document.getElementById('nome').value.trim();
    const username = document.getElementById('NomeU').value.trim();
    const email = document.getElementById('emailC').value.trim();
    const senha = document.getElementById('senhaC').value;
    const confirmarSenha = document.getElementById('CsenhaC').value;

    setLoading(true);
    showMessage(''); 

    try {
        console.log('Tentando cadastrar usuário...');
        
        const resultado = await cadastrarUsuario(username, email, senha);
        
        console.log('Resposta do servidor:', resultado);

        if (resultado.objectId) {
            showMessage('Cadastro realizado com sucesso! Redirecionando...', true);
            
            setTimeout(() => {
                window.location.href = '../login/login.html';
            }, 1500);
        } else {
            const erro = resultado.error || 'Erro desconhecido no cadastro';
            showMessage(`Erro no cadastro: ${erro}`);
        }
    } catch (error) {
        console.error('Erro no cadastro:', error);
        showMessage('Erro ao realizar cadastro. Tente novamente.');
    } finally {
        setLoading(false);
    }
});

document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('btnCadastro').click();
    }
});

document.querySelectorAll('input').forEach(input => {
    input.addEventListener('focus', () => {
        input.parentElement.classList.add('ring-2', 'ring-blue-200', 'rounded-lg');
    });
    
    input.addEventListener('blur', () => {
        input.parentElement.classList.remove('ring-2', 'ring-blue-200');
    });
});

document.getElementById('senhaC').addEventListener('input', function() {
    const senha = this.value;
    if (senha.length > 0 && senha.length < 8) {
        this.classList.add('border-red-300');
        this.classList.remove('border-gray-300');
    } else {
        this.classList.remove('border-red-300');
        this.classList.add('border-gray-300');
    }
});

document.getElementById('CsenhaC').addEventListener('input', function() {
    const senha = document.getElementById('senhaC').value;
    const confirmarSenha = this.value;
    
    if (confirmarSenha.length > 0 && senha !== confirmarSenha) {
        this.classList.add('border-red-300');
        this.classList.remove('border-gray-300');
    } else {
        this.classList.remove('border-red-300');
        this.classList.add('border-gray-300');
    }
});