const pSlider = document.getElementById("pSlider");
const iSlider = document.getElementById("iSlider");
const dSlider = document.getElementById("dSlider");
const targetSlider = document.getElementById("targetSlider");
const speedSlider = document.getElementById("speedSlider");

const pValue = document.getElementById("pValue");
const iValue = document.getElementById("iValue");
const dValue = document.getElementById("dValue");
const targetValue = document.getElementById("targetValue");
const speedValue = document.getElementById("speedValue");

const positionStat = document.getElementById("positionStat");
const errorStat = document.getElementById("errorStat");
const velocityStat = document.getElementById("velocityStat");

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const restartBtn = document.getElementById("restartBtn");

const ctx = document.getElementById("chart").getContext("2d");

const chart = new Chart(ctx, {
    type: "line",
    data: {
        labels: Array.from({ length: 120 }, (_, i) => i),
        datasets: [
            {
                label: "Poziție",
                data: Array(120).fill(0),
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.25
            },
            {
                label: "Țintă",
                data: Array(120).fill(100),
                borderDash: [8, 6],
                borderWidth: 2,
                pointRadius: 0
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
            y: {
                min: 0,
                max: 160,
                ticks: {
                    color: "white"
                },
                grid: {
                    color: "rgba(255,255,255,0.08)"
                }
            },
            x: {
                ticks: {
                    color: "white"
                },
                grid: {
                    color: "rgba(255,255,255,0.08)"
                }
            }
        },
        plugins: {
            legend: {
                labels: {
                    color: "white"
                }
            }
        }
    }
});

let position = 0;
let velocity = 0;
let integral = 0;
let lastError = 0;
let history = Array(120).fill(0);
let simulationRunning = true;

function updateLabels() {
    pValue.textContent = Number(pSlider.value).toFixed(2);
    iValue.textContent = Number(iSlider.value).toFixed(2);
    dValue.textContent = Number(dSlider.value).toFixed(2);
    targetValue.textContent = Number(targetSlider.value).toFixed(0);
    speedValue.textContent = Number(speedSlider.value).toFixed(1) + "x";
}

function resetSimulation() {
    position = 0;
    velocity = 0;
    integral = 0;
    lastError = 0;
    history = Array(120).fill(0);

    chart.data.datasets[0].data = history;
    chart.update();

    refreshStats();
}

function refreshStats() {
    const target = Number(targetSlider.value);
    positionStat.textContent = position.toFixed(2);
    errorStat.textContent = (target - position).toFixed(2);
    velocityStat.textContent = velocity.toFixed(2);
}

function updateSimulation() {
    if (!simulationRunning) return;

    const p = Number(pSlider.value);
    const i = Number(iSlider.value);
    const d = Number(dSlider.value);
    const target = Number(targetSlider.value);
    const simulationSpeed = Number(speedSlider.value);

    const dt = 0.016 * simulationSpeed;

    let error = target - position;
    integral += error * dt;
    const derivative = (error - lastError) / dt;

    const output = (p * error) + (i * integral) + (d * derivative);

    velocity += output * 0.01 * simulationSpeed;
    velocity *= 0.985;
    position += velocity * dt;

    if (Math.abs(error) < 0.1 && Math.abs(velocity) < 0.02) {
        position = target;
        velocity = 0;
    }

    lastError = error;

    history.push(position);
    if (history.length > 120) {
        history.shift();
    }

    chart.data.datasets[0].data = history;
    chart.data.datasets[1].data = Array(120).fill(target);
    chart.update();

    refreshStats();
}

pSlider.addEventListener("input", updateLabels);
iSlider.addEventListener("input", updateLabels);
dSlider.addEventListener("input", updateLabels);
targetSlider.addEventListener("input", updateLabels);
speedSlider.addEventListener("input", updateLabels);

restartBtn.addEventListener("click", resetSimulation);

startBtn.addEventListener("click", () => {
    simulationRunning = true;
});

stopBtn.addEventListener("click", () => {
    simulationRunning = false;
});

updateLabels();
resetSimulation();
setInterval(updateSimulation, 16);