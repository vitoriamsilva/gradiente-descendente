
// 1. Função de erro
function f(x, y) {
    return x * x + y * y;
}


// 2. Gradiente da função
function gradiente(x, y) {
    return [2 * x, 2 * y];
}


// 3. Algoritmo de gradiente descendente
function descidaGradiente(x0, y0, taxa, passos) {

    let x = x0;
    let y = y0;

    let caminho = [[x, y]];

    for (let i = 0; i < passos; i++) {

        let [gx, gy] = gradiente(x, y);

        x = x - taxa * gx;
        y = y - taxa * gy;

        caminho.push([x, y]);
    }

    return caminho;
}


// 4. Criação das curvas de nível
function criarCurvas(limite) {

    let valores = [];
    let z = [];

    let quantidade = 100;

    for (let i = 0; i < quantidade; i++) {

        valores.push(
            -limite + (2 * limite * i) / (quantidade - 1)
        );

    }

    for (let i = 0; i < quantidade; i++) {

        let linha = [];

        for (let j = 0; j < quantidade; j++) {

            linha.push(f(valores[j], valores[i]));

        }

        z.push(linha);

    }

    return { valores, z };
}


// 5. Desenho dos gráficos
function desenharGrafico(elemento, caminho, titulo, grande) {

    let maiorValor = 5;

    for (let ponto of caminho) {

        maiorValor = Math.max(
            maiorValor,
            Math.abs(ponto[0]),
            Math.abs(ponto[1])
        );

    }

    let limite = Math.min(
        100,
        Math.max(5, maiorValor * 1.15)
    );

    let curvas = criarCurvas(limite);

    let x = caminho.map(p => p[0]);
    let y = caminho.map(p => p[1]);

    let dados = [

        {
            x: curvas.valores,
            y: curvas.valores,
            z: curvas.z,
            type: "contour",
            colorscale: "Viridis",
            contours: {
                coloring: "lines",
                showlabels: false
            },
            showscale: false,
            hoverinfo: "skip"
        },

        {
            x: x,
            y: y,
            type: "scatter",
            mode: "lines+markers",
            name: "Caminho",
            line: {
                color: "#df5555",
                width: 2
            },
            marker: {
                size: grande ? 6 : 4
            }
        },

        {
            x: [x[0]],
            y: [y[0]],
            type: "scatter",
            mode: "markers",
            name: "Início",
            marker: {
                color: "black",
                size: 10,
                symbol: "square"
            }
        },

        {
            x: [0],
            y: [0],
            type: "scatter",
            mode: "markers",
            name: "Mínimo",
            marker: {
                color: "#159b70",
                size: 13,
                symbol: "star"
            }
        }

    ];

    let layout = {

        title: {
            text: titulo,
            font: { size: grande ? 15 : 13 }
        },

        xaxis: {
            title: grande ? "x" : "",
            range: [-limite, limite],
            zeroline: true
        },

        yaxis: {
            title: grande ? "y" : "",
            range: [-limite, limite],
            scaleanchor: "x",
            scaleratio: 1
        },

        margin: grande
            ? { l: 45, r: 15, t: 45, b: 45 }
            : { l: 30, r: 10, t: 40, b: 30 },

        showlegend: grande,

        legend: {
            orientation: "h",
            y: -0.2,
            font: { size: 10 }
        },

        paper_bgcolor: "white",
        plot_bgcolor: "white"
    };

    Plotly.react(elemento, dados, layout, {
        responsive: true,
        displayModeBar: false
    });

}


// 6. Execução do simulador
function executar() {

    let taxa = Number(
        document.getElementById("rate").value
    );

    let passos = Number(
        document.getElementById("steps").value
    );

    let caminho = descidaGradiente(4, 3, taxa, passos);

    let ultimo = caminho[caminho.length - 1];

    let erroFinal = f(ultimo[0], ultimo[1]);

    document.getElementById("rateValue").textContent =
        taxa.toFixed(2);

    document.getElementById("stepsValue").textContent =
        passos;

    document.getElementById("finalError").textContent =
        erroFinal.toExponential(3);

    document.getElementById("finalPoint").textContent =
        `(${ultimo[0].toFixed(3)}, ${ultimo[1].toFixed(3)})`;

    let status = document.getElementById("status");

    if (taxa > 1) {

        status.textContent =
            "Divergência: o erro aumenta a cada atualização.";

    } else if (taxa === 1) {

        status.textContent =
            "Não converge: o algoritmo oscila sem diminuir o erro.";

    } else if (taxa === 0.5) {

        status.textContent =
            "Convergência imediata: o algoritmo chega ao mínimo no primeiro passo.";

    } else if (taxa < 0.1) {

        status.textContent =
            "Convergência lenta: os passos são pequenos.";

    } else if (taxa > 0.5) {

        status.textContent =
            "Convergência com oscilações: o algoritmo ultrapassa o mínimo.";

    } else {

        status.textContent =
            "Convergência: o algoritmo está se aproximando do mínimo.";

    }

    desenharGrafico(
        "mainPlot",
        caminho,
        "Trajetória do gradiente descendente",
        true
    );

}


// 7. Comparação das quatro taxas
function comparar() {

    let taxas = [0.05, 0.3, 0.9, 1.05];

    for (let i = 0; i < taxas.length; i++) {

        let caminho = descidaGradiente(
            4,
            3,
            taxas[i],
            20
        );

        desenharGrafico(
            "plot" + (i + 1),
            caminho,
            "",
            false
        );

    }

}


// 8. Eventos dos controles
document.getElementById("rate").addEventListener(
    "input",
    executar
);

document.getElementById("steps").addEventListener(
    "input",
    executar
);

document.getElementById("run").addEventListener(
    "click",
    executar
);

document.getElementById("reset").addEventListener(
    "click",
    function() {

        document.getElementById("rate").value = 0.3;
        document.getElementById("steps").value = 20;

        executar();

    }
);


// 9. Inicialização
executar();
comparar();
