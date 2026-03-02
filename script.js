const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const result = document.getElementById("result");
const ctx = document.getElementById("trendChart").getContext("2d");

let chart;

// Currency symbols
const symbols = {
    USD: "$",
    INR: "₹",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    AUD: "A$",
    CAD: "C$"
};

// Load currencies
document.addEventListener("DOMContentLoaded", async () => {

    const res = await fetch("https://api.frankfurter.app/currencies");
    const data = await res.json();

    for (let currency in data) {
        fromCurrency.add(new Option(currency, currency));
        toCurrency.add(new Option(currency, currency));
    }

    fromCurrency.value = "USD";
    toCurrency.value = "INR";
});

async function convertCurrency() {

    const amount = document.getElementById("amount").value;

    if (!amount || amount <= 0) {
        alert("Enter valid amount");
        return;
    }

    result.innerHTML = "Converting...";

    const from = fromCurrency.value;
    const to = toCurrency.value;

    const res = await fetch(
        `https://api.frankfurter.app/latest?amount=${amount}&from=${from}&to=${to}`
    );

    const data = await res.json();
    const converted = data.rates[to];

    result.innerHTML =
        `${symbols[from] || from}${amount} = ${symbols[to] || to}${converted.toFixed(2)}`;

    loadTrendChart(from, to);
}

function swapCurrency() {
    let temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
}

async function loadTrendChart(from, to) {

    const end = new Date().toISOString().split("T")[0];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const start = startDate.toISOString().split("T")[0];

    const res = await fetch(
        `https://api.frankfurter.app/${start}..${end}?from=${from}&to=${to}`
    );

    const data = await res.json();

    const labels = Object.keys(data.rates);
    const values = labels.map(date => data.rates[date][to]);

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: `${from} → ${to} (30 Days)`,
                data: values,
                borderColor: "#00f2fe",
                backgroundColor: "rgba(0,242,254,0.2)",
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: "white" }
                }
            },
            scales: {
                x: { ticks: { color: "white" } },
                y: { ticks: { color: "white" } }
            }
        }
    });
}