import { loginUsuario } from '../../config/api.js';

const msg = document.getElementById('mensagem');
const btnLogin = document.getElementById('btnLogin');

function setLoading(isLoading) {
    if (isLoading) {
        btnLogin.innerHTML = `
            <div class="flex items-center justify-center">
                <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Entrando...
            </div>
        `;
        btnLogin.disabled = true;
        btnLogin.classList.add('opacity-75', 'cursor-not-allowed');
    } else {
        btnLogin.innerHTML = 'Entrar';
        btnLogin.disabled = false;
        btnLogin.classList.remove('opacity-75', 'cursor-not-allowed');
    }
}

function showMessage(message, isError = true) {
    msg.textContent = message;
    msg.className = `text-center text-sm font-medium min-h-[20px] transition duration-200 ${
        isError ? 'text-red-500' : 'text-green-500'
    }`;
}

document.getElementById('btnLogin').addEventListener('click', async () => {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
        showMessage('Por favor, preencha todos os campos.');
        return;
    }

    if (!email.includes('@')) {
        showMessage('Por favor, insira um email válido.');
        return;
    }

    setLoading(true);
    showMessage(''); 

    try {
        const resultado = await loginUsuario(email, password);

        if (resultado.sessionToken) {
            localStorage.setItem('sessionToken', resultado.sessionToken);
            localStorage.setItem('userName', resultado.username);
            showMessage('Login realizado com sucesso! Redirecionando...', false);
            
            setTimeout(() => {
                window.location = '../dasboard/dasboard.html';
            }, 1000);
        } else {
            showMessage('Erro no login. Verifique usuário e senha.');
        }
    } catch (error) {
        console.error('Erro no login:', error);
        showMessage('Erro de conexão. Tente novamente.');
    } finally {
        setLoading(false);
    }
});

document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('btnLogin').click();
    }
});

document.querySelectorAll('input').forEach(input => {
    input.addEventListener('focus', () => {
        input.parentElement.classList.add('ring-2', 'ring-blue-200');
    });
    
    input.addEventListener('blur', () => {
        input.parentElement.classList.remove('ring-2', 'ring-blue-200');
    });
});