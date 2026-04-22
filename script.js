// ==============================
// ESTADO
// ==============================

let transacciones = JSON.parse(localStorage.getItem("transacciones")) || [];
let grafica;


// ==============================
// FORMATO DINERO
// ==============================

function formatearDinero(num) {
    return num.toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN"
    });
}


// ==============================
// GUARDAR
// ==============================

function guardar() {
    localStorage.setItem("transacciones", JSON.stringify(transacciones));
}


// ==============================
// GRÁFICA
// ==============================

function actualizarGrafica(ingresos, gastos) {

    const ctx = document.getElementById("grafica");

    if (grafica) grafica.destroy();

    const max = Math.max(ingresos, Math.abs(gastos)) * 1.2;

    grafica = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Ingresos", "Gastos"],
            datasets: [{
                data: [ingresos, Math.abs(gastos)],
                backgroundColor: ["#22c55e", "#ef4444"]
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    suggestedMax: max,
                    ticks: {
                        callback: (v) => formatearDinero(v)
                    }
                }
            }
        }
    });
}


// ==============================
// UI
// ==============================

function actualizarUI() {

    const listaI = document.getElementById("lista-ingresos");
    const listaG = document.getElementById("lista-gastos");

    const balanceEl = document.getElementById("balance");
    const ingresosEl = document.getElementById("ingresos");
    const gastosEl = document.getElementById("gastos");

    listaI.innerHTML = "";
    listaG.innerHTML = "";

    let total = 0, ingresos = 0, gastos = 0;

    transacciones.forEach((t, i) => {

        total += t.cantidad;

        const li = document.createElement("li");

        li.innerHTML = `
            <div>
                ${t.texto}
                <div class="fecha">${t.fecha}</div>
            </div>
            <span>
                ${formatearDinero(t.cantidad)}
                <button onclick="eliminar(${i})">X</button>
            </span>
        `;

        if (t.cantidad > 0) {
            ingresos += t.cantidad;
            listaI.appendChild(li);
        } else {
            gastos += t.cantidad;
            listaG.appendChild(li);
        }
    });

    // Mostrar valores
    balanceEl.textContent = formatearDinero(total);
    ingresosEl.textContent = formatearDinero(ingresos);
    gastosEl.textContent = formatearDinero(Math.abs(gastos));

    // Color dinámico del balance
    balanceEl.style.color = total >= 0 ? "#22c55e" : "#ef4444";

    actualizarGrafica(ingresos, gastos);
}


// ==============================
// AGREGAR
// ==============================

function agregarTransaccion() {

    const texto = document.getElementById("texto").value.trim();
    const cantidad = Number(document.getElementById("cantidad").value);
    const tipo = document.getElementById("tipo").value;
    const error = document.getElementById("error");

    error.textContent = "";

    if (!texto) {
        error.textContent = "Agrega una descripción";
        return;
    }

    if (!cantidad || cantidad <= 0) {
        error.textContent = "Cantidad inválida";
        return;
    }

    const valor = tipo === "gasto" ? -cantidad : cantidad;

    transacciones.push({
        texto,
        cantidad: valor,
        fecha: new Date().toLocaleDateString()
    });

    guardar();

    document.getElementById("texto").value = "";
    document.getElementById("cantidad").value = "";

    actualizarUI();
}


// ==============================
// ELIMINAR
// ==============================

function eliminar(index) {
    transacciones.splice(index, 1);
    guardar();
    actualizarUI();
}


// ==============================
// LIMPIAR TODO
// ==============================

function limpiarTodo() {
    if (!confirm("¿Eliminar todo?")) return;

    transacciones = [];
    guardar();
    actualizarUI();
}


// ==============================
// ENTER
// ==============================

document.getElementById("cantidad").addEventListener("keypress", (e) => {
    if (e.key === "Enter") agregarTransaccion();
});


// ==============================
// INICIO
// ==============================

actualizarUI();