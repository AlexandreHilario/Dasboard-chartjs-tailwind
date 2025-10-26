import { buscarDadosAutenticados } from '../../config/api.js';

const sessionToken = localStorage.getItem('sessionToken');

if (!sessionToken) {
    alert('Você precisa fazer login!');
    window.location = 'src/pages/login/login.html';
}

document.getElementById('logout').addEventListener('click', () => {
    localStorage.removeItem('sessionToken');
    window.location = '../../../index.html';
});

async function criarGraficos() {
    try {
        const dados = await buscarDadosAutenticados(sessionToken);

        if (dados.length === 0) {
            const container = document.querySelector('.grid');
            container.innerHTML = `
                <div class="col-span-2 bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                    <p class="text-yellow-700 font-medium">Nenhum dado encontrado para exibir nos gráficos.</p>
                </div>
            `;
            return;
        }

        const jogosMap = {};
        dados.forEach(item => {
            if (item.action === 'play') {
                const nome = item.game_name || 'Desconhecido';
                jogosMap[nome] = (jogosMap[nome] || 0) + 1;
            }
        });

        const topJogos = Object.entries(jogosMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        const jogosLabels = topJogos.map(([nome]) => nome);
        const jogosValores = topJogos.map(([, count]) => count);

        const coresBarras = [
            'rgba(160, 82, 45, 0.8)',    
            'rgba(54, 162, 235, 0.8)',   
            'rgba(255, 159, 64, 0.8)',   
            'rgba(75, 192, 192, 0.8)',   
            'rgba(153, 102, 255, 0.8)'   
        ];

        new Chart(document.getElementById('jogosChart'), {
            type: 'bar',
            data: {
                labels: jogosLabels,
                datasets: [{
                    label: 'Quantidade de Jogadas',
                    data: jogosValores,
                    backgroundColor: coresBarras,
                    borderColor: coresBarras.map(cor => cor.replace('0.8', '1')),
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { 
                        display: false 
                    },
                    title: {
                        display: true,
                        text: 'Top 5 Jogos Mais Populares',
                        font: {
                            size: 16
                        },
                        color: 'rgb(55, 65, 81)'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(107, 114, 128, 0.1)'
                        },
                        ticks: {
                            color: 'rgb(107, 114, 128)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: 'rgb(107, 114, 128)'
                        }
                    }
                },
                animation: {
                    duration: 1500,
                    easing: 'easeOutQuart'
                }
            }
        });

        const acoesMap = {};
        dados.forEach(item => {
            const acao = item.action || 'Outra';
            acoesMap[acao] = (acoesMap[acao] || 0) + 1;
        });

        const acoesLabels = Object.keys(acoesMap);
        const acoesValores = Object.values(acoesMap);

        const coresPizza = [
            'rgba(160, 82, 45, 0.8)',    
            'rgba(54, 162, 235, 0.8)',   
            'rgba(255, 159, 64, 0.8)',   
            'rgba(75, 192, 192, 0.8)',   
            'rgba(153, 102, 255, 0.8)',  
            'rgba(255, 99, 132, 0.8)',   
            'rgba(201, 203, 207, 0.8)',  
            'rgba(255, 205, 86, 0.8)'    
        ];

        new Chart(document.getElementById('acoesChart'), {
            type: 'pie',
            data: {
                labels: acoesLabels.map(label => {
                    const traducoes = {
                        'play': 'Jogados',
                        'purchase': 'Comprados'
                    };
                    return traducoes[label] || label;
                }),
                datasets: [{
                    data: acoesValores,
                    backgroundColor: coresPizza,
                    borderColor: 'rgba(255, 255, 255, 0.8)',
                    borderWidth: 2,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: 'rgb(107, 114, 128)',
                            padding: 20
                        }
                    },
                    title: {
                        display: true,
                        text: 'Distribuição de Ações nos Jogos',
                        font: {
                            size: 16
                        },
                        color: 'rgb(55, 65, 81)'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true,
                    duration: 1500,
                    easing: 'easeOutQuart'
                },
                cutout: '0%'
            }
        });

    } catch (error) {
        console.error('Erro ao carregar gráficos:', error);
        const container = document.querySelector('.grid');
        container.innerHTML = `
            <div class="col-span-2 bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <p class="text-red-700 font-medium">Erro ao carregar os dados. Tente novamente.</p>
            </div>
        `;
    }
}

criarGraficos();