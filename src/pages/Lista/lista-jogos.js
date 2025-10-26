document.addEventListener('DOMContentLoaded', function() {
    const nomeUsuario = localStorage.getItem('userName') || 'Usuário';
    document.getElementById('nomeUsuario').textContent = nomeUsuario;

    const searchInput = document.getElementById('filtro-busca');
    const resultadosPesquisa = document.getElementById('resultados-pesquisa');
    const listaResultados = document.getElementById('lista-resultados');
    const statusPesquisa = document.getElementById('status-pesquisa');
    const listaJogos = document.getElementById('lista-jogos');
    const listaVazia = document.getElementById('lista-vazia');
    const contadorJogos = document.getElementById('contador-jogos');
    const btnRemoverTodos = document.getElementById('btn-remover-todos');

    let jogosFavoritos = JSON.parse(localStorage.getItem('jogosFavoritos')) || [];
    let timeoutPesquisa;

    carregarJogosFavoritos();

    searchInput.addEventListener('input', function(e) {
        clearTimeout(timeoutPesquisa);
        const termo = e.target.value.trim();

        if (termo.length < 2) {
            resultadosPesquisa.classList.add('hidden');
            statusPesquisa.textContent = 'Digite pelo menos 2 caracteres para pesquisar';
            return;
        }

        statusPesquisa.textContent = 'Pesquisando...';
        
        timeoutPesquisa = setTimeout(() => {
            pesquisarJogos(termo);
        }, 500);
    });

    btnRemoverTodos.addEventListener('click', function() {
        if (jogosFavoritos.length === 0) return;
        
        if (confirm('Tem certeza que deseja remover todos os jogos da sua lista?')) {
            jogosFavoritos = [];
            localStorage.setItem('jogosFavoritos', JSON.stringify(jogosFavoritos));
            carregarJogosFavoritos();
        }
    });

    async function pesquisarJogos(termo) {
        try {
            statusPesquisa.textContent = 'Buscando jogos...';
            
            const response = await fetch(`https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(termo)}&limit=20`);
            
            if (!response.ok) {
                throw new Error(`Erro: ${response.status}`);
            }

            const data = await response.json();
            exibirResultadosPesquisa(data, termo);

        } catch (error) {
            console.error('Erro:', error);
            statusPesquisa.textContent = 'Erro ao buscar jogos. Tente novamente.';
            resultadosPesquisa.classList.add('hidden');
        }
    }

    function exibirResultadosPesquisa(jogos, termo) {
        listaResultados.innerHTML = '';

        if (!jogos || jogos.length === 0) {
            statusPesquisa.textContent = `Nenhum jogo encontrado para "${termo}"`;
            resultadosPesquisa.classList.add('hidden');
            return;
        }

        statusPesquisa.textContent = `Encontrados ${jogos.length} jogos para "${termo}"`;
        
        jogos.forEach(jogo => {
            const jaFavoritado = jogosFavoritos.some(fav => fav.gameID === jogo.gameID);
            const preco = jogo.cheapest ? `$${jogo.cheapest}` : 'Preço não disponível';
            const thumb = jogo.thumb || 'https://via.placeholder.com/300x150/4B5563/FFFFFF?text=Sem+Imagem';
            
            const cardJogo = document.createElement('div');
            cardJogo.className = 'bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition duration-200';
            cardJogo.innerHTML = `
                <div class="mb-3">
                    <img 
                        src="${thumb}" 
                        alt="${jogo.external}"
                        class="w-full h-32 object-cover rounded-lg mb-2"
                        onerror="this.src='https://via.placeholder.com/300x150/4B5563/FFFFFF?text=Imagem+Não+Disponível'"
                    >
                    <h3 class="font-semibold text-gray-800 text-sm mb-1">${jogo.external}</h3>
                    <p class="text-xs text-gray-600 mb-1">Menor preço: ${preco}</p>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Steam</span>
                    <button 
                        class="favoritar-btn ${jaFavoritado ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'} text-white px-3 py-1 rounded text-xs transition duration-200"
                        data-gameid="${jogo.gameID}"
                        data-title="${jogo.external}"
                        data-thumbnail="${thumb}"
                        data-price="${preco}"
                    >
                        ${jaFavoritado ? 'Remover' : 'Favoritar'}
                    </button>
                </div>
            `;
            
            listaResultados.appendChild(cardJogo);
        });

        resultadosPesquisa.classList.remove('hidden');

        document.querySelectorAll('.favoritar-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const jogoData = {
                    gameID: this.getAttribute('data-gameid'),
                    title: this.getAttribute('data-title'),
                    thumbnail: this.getAttribute('data-thumbnail'),
                    price: this.getAttribute('data-price')
                };
                toggleFavorito(jogoData, this);
            });
        });
    }

    function toggleFavorito(jogo, botao) {
        const index = jogosFavoritos.findIndex(fav => fav.gameID === jogo.gameID);
        
        if (index === -1) {
            jogosFavoritos.push(jogo);
            botao.textContent = 'Remover';
            botao.classList.remove('bg-green-500', 'hover:bg-green-600');
            botao.classList.add('bg-red-500', 'hover:bg-red-600');
        } else {
            jogosFavoritos.splice(index, 1);
            botao.textContent = 'Favoritar';
            botao.classList.remove('bg-red-500', 'hover:bg-red-600');
            botao.classList.add('bg-green-500', 'hover:bg-green-600');
        }

        localStorage.setItem('jogosFavoritos', JSON.stringify(jogosFavoritos));
        carregarJogosFavoritos();
    }

    function carregarJogosFavoritos() {
        listaJogos.innerHTML = '';

        if (jogosFavoritos.length === 0) {
            listaVazia.classList.remove('hidden');
            listaJogos.classList.add('hidden');
            contadorJogos.textContent = '0 jogos';
            return;
        }

        listaVazia.classList.add('hidden');
        listaJogos.classList.remove('hidden');
        contadorJogos.textContent = `${jogosFavoritos.length} jogo${jogosFavoritos.length !== 1 ? 's' : ''}`;

        jogosFavoritos.forEach(jogo => {
            const card = document.createElement('div');
            card.className = 'bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition duration-200';
            card.innerHTML = `
                <div class="mb-3">
                    <img 
                        src="${jogo.thumbnail}" 
                        alt="${jogo.title}"
                        class="w-full h-32 object-cover rounded-lg mb-2"
                        onerror="this.src='https://via.placeholder.com/300x150/4B5563/FFFFFF?text=Imagem+Não+Disponível'"
                    >
                    <h3 class="font-semibold text-gray-800 mb-1">${jogo.title}</h3>
                    <p class="text-sm text-gray-600 mb-1">${jogo.price}</p>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Steam</span>
                    <button 
                        class="remover-favorito bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition duration-200"
                        data-gameid="${jogo.gameID}"
                    >
                         Remover
                    </button>
                </div>
            `;
            
            listaJogos.appendChild(card);
        });

        document.querySelectorAll('.remover-favorito').forEach(btn => {
            btn.addEventListener('click', function() {
                const gameID = this.getAttribute('data-gameid');
                removerFavorito(gameID);
            });
        });
    }

    function removerFavorito(gameID) {
        jogosFavoritos = jogosFavoritos.filter(jogo => jogo.gameID !== gameID);
        localStorage.setItem('jogosFavoritos', JSON.stringify(jogosFavoritos));
        carregarJogosFavoritos();
        
        if (!resultadosPesquisa.classList.contains('hidden')) {
            const termo = searchInput.value.trim();
            if (termo.length >= 2) {
                pesquisarJogos(termo);
            }
        }
    }

    document.getElementById('logout').addEventListener('click', function() {
        localStorage.removeItem('sessionToken');
        localStorage.removeItem('userName');
        window.location.href = '../../../index.html';
    });
});