const APP_ID = '7M7DnZls2rOHVljmVjvWAUl4TwtHPVYc9kASwNEO';
const REST_KEY = 'svvvojTn2jpt8QBVWCLRExxzinxxb50hgKYbWt64';
const SERVER_URL = 'https://parseapi.back4app.com';

export async function carregarJogos() {
    try {
        const response = await fetch(`${SERVER_URL}/classes/GameActions?limit=10000`, {
            headers: {
                'X-Parse-Application-Id': APP_ID,
                'X-Parse-REST-API-Key': REST_KEY
            }
        });
        
        const data = await response.json();
        return data.results; 
    } catch (error) {
        console.error('Erro:', error);
        return [];
    }
}

export async function mostrarJogos() {
    const jogos = await carregarJogos();
    const container = document.getElementById('jogos-container');
    
    container.innerHTML = jogos.map(jogo => `
        <div class="jogo-card">
            <img src="${jogo.imagemUrl}" alt="${jogo.nomeJogo}">
            <h3>${jogo.nomeJogo}</h3>
            <p>Gênero: ${jogo.genero}</p>
            <p>Ano: ${jogo.anoLancamento}</p>
            <p>Plataforma: ${jogo.plataforma}</p>
        </div>
    `).join('');
}

export async function cadastrarUsuario(username, email, password) {
    const dados = { username, email, password };
    const res = await fetch(`${SERVER_URL}/users`, {
        method: 'POST',
        headers: {
            'X-Parse-Application-Id': APP_ID,
            'X-Parse-REST-API-Key': REST_KEY,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dados)
    });
    return await res.json();
}

export async function loginUsuario(email, password) {
    const params = new URLSearchParams({ username: email, password });
    try {
        const res = await fetch(`${SERVER_URL}/login?${params}`, {
            headers: {
                'X-Parse-Application-Id': APP_ID,
                'X-Parse-REST-API-Key': REST_KEY,
            }
        });
        
        if (!res.ok) {
            throw new Error('Credenciais inválidas');
        }
        
        return await res.json();
    } catch (error) {
        console.error('Erro ao logar:', error);
        return { error: error.message };
    }
}

export async function buscarDadosAutenticados(sessionToken) {
    const res = await fetch(`${SERVER_URL}/classes/GameActions?limit=10000`, {
        headers: {
            'X-Parse-Application-Id': APP_ID,
            'X-Parse-REST-API-Key': REST_KEY,
            'X-Parse-Session-Token': sessionToken
        }
    });
    const resultado = await res.json();
    return resultado.results || [];
}

document.addEventListener('DOMContentLoaded', mostrarJogos);