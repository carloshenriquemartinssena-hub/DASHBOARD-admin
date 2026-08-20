console.log("ADMIN DASHBOARD INICIADO");


async function carregarPedidos() {

    console.log("1 - Iniciando busca...");

    try {

        const resultado = await supabaseClient
            .from("Banco de clientes")
            .select("*");

        console.log("2 - RESPOSTA COMPLETA:");
        console.log(resultado);

        const { data, error } = resultado;

        console.log("3 - DATA:");
        console.log(data);

        console.log("4 - ERROR:");
        console.log(error);

        if (error) {

            console.error(
                "ERRO AO BUSCAR PEDIDOS:",
                error
            );

            return;
        }

        console.log(
            "5 - QUANTIDADE DE PEDIDOS:",
            data.length
        );

        renderizarPedidos(data);

    } catch (erro) {

        console.error(
            "6 - ERRO INESPERADO:",
            erro
        );

    }

}


function renderizarPedidos(pedidos) {

    const tabela =
        document.getElementById(
            "tabela-pedidos"
        );


    if (!pedidos || pedidos.length === 0) {

        tabela.innerHTML = `
            <tr>
                <td colspan="5">
                    Nenhum pedido encontrado.
                </td>
            </tr>
        `;

        return;
    }


    tabela.innerHTML = pedidos.map(
        pedido => {

            const data =
                pedido.Created_at
                    ? new Date(
                        pedido.Created_at
                    ).toLocaleString("pt-BR")
                    : "-";


            const valor =
                Number(
                    pedido.Valor_total || 0
                ).toLocaleString(
                    "pt-BR",
                    {
                        style: "currency",
                        currency: "BRL"
                    }
                );


            return `
                <tr>

                    <td>
                        #${pedido.id}
                    </td>

                    <td>
                        ${pedido.Nome || "-"}
                    </td>

                    <td>
                        ${valor}
                    </td>

                    <td>
                        ${pedido.Status || "-"}
                    </td>

                    <td>
                        ${data}
                    </td>

                </tr>
            `;

        }
    ).join("");

}


async function carregarDashboard() {

    console.log(
        "DASHBOARD: iniciando busca..."
    );

    try {

        const resultado =
            await supabaseClient
                .from("Banco de clientes")
                .select("*");


        console.log(
            "DASHBOARD: resposta:",
            resultado
        );


        if (resultado.error) {

            console.error(
                "DASHBOARD: erro:",
                resultado.error
            );

            return;
        }


        const pedidos =
            resultado.data;


        console.log(
            "DASHBOARD: pedidos encontrados:",
            pedidos.length
        );


        calcularMetricas(pedidos);

    } catch (erro) {

        console.error(
            "DASHBOARD: erro inesperado:",
            erro
        );

    }

}


function calcularMetricas(pedidos) {

    const pedidosValidos =
        pedidos.filter(
            pedido =>
                pedido.Status !== "cancelado"
        );


    const faturamento =
        pedidosValidos.reduce(
            (total, pedido) =>
                total +
                Number(
                    pedido.Valor_total || 0
                ),
            0
        );


    const quantidade =
        pedidosValidos.length;


    const ticketMedio =
        quantidade > 0
            ? faturamento / quantidade
            : 0;


    const clientes =
        new Set(
            pedidos.map(
                pedido =>
                    pedido.Telefone
            )
        ).size;


    document.getElementById(
        "faturamento"
    ).innerText =
        formatarMoeda(
            faturamento
        );


    document.getElementById(
        "total-pedidos"
    ).innerText =
        quantidade;


    document.getElementById(
        "ticket-medio"
    ).innerText =
        formatarMoeda(
            ticketMedio
        );


    document.getElementById(
        "total-clientes"
    ).innerText =
        clientes;

}


function formatarMoeda(valor) {

    return valor.toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );

}


/* BOTÃO ATUALIZAR */

const botaoAtualizar =
    document.getElementById(
        "btn-atualizar"
    );


if (botaoAtualizar) {

    botaoAtualizar.addEventListener(
        "click",
        async () => {

            await carregarDashboard();

            await carregarPedidos();

        }
    );

}


/* INICIALIZAÇÃO */

carregarDashboard();

carregarPedidos();