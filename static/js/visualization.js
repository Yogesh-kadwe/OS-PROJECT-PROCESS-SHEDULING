window.renderVisualization = function (data) {
    const ganttContainer = document.getElementById('gantt-container');
    const queueCard = document.getElementById('queue-card');

    // Total execution time
    const totalTime = data.timeline.reduce((max, t) => Math.max(max, t.end), 0);

    // Clear Gantt Chart
    ganttContainer.innerHTML = '';
    queueCard.style.display = 'block';

    if (data.timeline.length === 0) {
        ganttContainer.innerHTML = '<div class="empty-state">No timeline events generated.</div>';
        return;
    }

    const ganttWrapper = document.createElement('div');
    ganttWrapper.className = 'gantt-wrapper';

    let chartHTML = '';

    data.timeline.forEach((block, index) => {
        const duration = block.end - block.start;
        const widthPercentage = (duration / totalTime) * 100;
        const color = block.process === 'IDLE' ? '' : `background-color: ${data.colorMap[block.process] || '#ccc'}`;
        const isIdle = block.process === 'IDLE';

        const animationDelay = index * 0.1; // Sequential animation

        let blockHtml = `
            <div class="gantt-block ${isIdle ? 'idle' : ''}" 
                 style="width: ${widthPercentage}%; ${color}; animation-delay: ${animationDelay}s;"
                 title="${isIdle ? 'IDLE' : block.process} \nStart: ${block.start} \nEnd: ${block.end}">
                ${isIdle ? 'IDLE' : block.process}
        `;

        if (index === 0) {
            blockHtml += `<span class="gantt-time start">${block.start}</span>`;
        }
        blockHtml += `<span class="gantt-time end">${block.end}</span>`;

        blockHtml += '</div>';
        chartHTML += blockHtml;
    });

    ganttWrapper.innerHTML = chartHTML;
    ganttContainer.appendChild(ganttWrapper);

    // Initialize Simulator for Ready Queue
    initReadyQueueSimulation(data);
};

function initReadyQueueSimulation(data) {
    let currentSimTime = 0;
    const maxTime = data.timeline.reduce((max, t) => Math.max(max, t.end), 0);
    const cpuBox = document.getElementById('cpu-box');
    const queueList = document.getElementById('queue-list');
    const timeDisplay = document.getElementById('current-sim-time');

    const playBtn = document.getElementById('step-play-btn');
    const prevBtn = document.getElementById('step-prev-btn');
    const nextBtn = document.getElementById('step-next-btn');

    let simInterval = null;
    let isPlaying = false;

    // Generate events mapped by time
    // An event indicates what happens AT currentSimTime
    function updateSimulationState(time) {
        timeDisplay.textContent = time;

        // Determine current running process at this time
        let currentProcess = 'IDLE';
        let remainingForCurrent = 0;

        // Find which block is active exactly at this time
        // E.g. start=0 end=2. time 0 is P1, time 1 is P1. time 2 could be P2.
        for (let i = 0; i < data.timeline.length; i++) {
            const block = data.timeline[i];
            if (time >= block.start && time < block.end) {
                currentProcess = block.process;
                remainingForCurrent = block.end - time;
                break;
            }
        }

        if (time === maxTime) currentProcess = 'FINISHED';

        // Update CPU UI
        if (currentProcess === 'IDLE' || currentProcess === 'FINISHED') {
            cpuBox.textContent = currentProcess;
            cpuBox.className = 'cpu-box';
            cpuBox.style.backgroundColor = '';
        } else {
            cpuBox.textContent = currentProcess;
            cpuBox.className = 'cpu-box running';
            cpuBox.style.backgroundColor = data.colorMap[currentProcess] || '#4F46E5';
        }

        // Determine who's in the ready queue
        // A process is in ready queue if it has arrived (arrival <= time), 
        // hasn't finished (completion > time),
        // and is not CURRENTLY running.
        let readyQueueArr = [];
        data.metrics.forEach(m => {
            if (m.arrival <= time && m.completion > time) {
                // It's technically active. Is it running right now?
                if (m.id !== currentProcess) {
                    readyQueueArr.push(m.id);
                }
            }
        });

        // Update Queue UI
        queueList.innerHTML = '';
        if (readyQueueArr.length === 0) {
            queueList.innerHTML = '<span style="color:var(--text-muted); font-style:italic;">Queue Empty</span>';
        } else {
            readyQueueArr.forEach(p => {
                const qItem = document.createElement('div');
                qItem.className = 'queue-item';
                qItem.textContent = p;
                qItem.style.backgroundColor = data.colorMap[p] || '#ccc';
                queueList.appendChild(qItem);
            });
        }

        // Buttons
        prevBtn.disabled = time === 0;
        nextBtn.disabled = time === maxTime;

        if (time === maxTime && isPlaying) {
            pauseSimulation();
        }
    }

    function playSimulation() {
        if (currentSimTime >= maxTime) currentSimTime = 0; // restart
        isPlaying = true;
        playBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
        playBtn.classList.replace('btn-primary', 'btn-danger');

        simInterval = setInterval(() => {
            currentSimTime++;
            updateSimulationState(currentSimTime);
        }, 1000); // 1 tick per second
    }

    function pauseSimulation() {
        isPlaying = false;
        clearInterval(simInterval);
        playBtn.innerHTML = '<i class="fa-solid fa-play"></i> Play';
        playBtn.classList.replace('btn-danger', 'btn-primary');
    }

    // Event listeners
    playBtn.onclick = () => {
        if (isPlaying) pauseSimulation();
        else playSimulation();
    };

    prevBtn.onclick = () => {
        if (isPlaying) pauseSimulation();
        if (currentSimTime > 0) {
            currentSimTime--;
            updateSimulationState(currentSimTime);
        }
    };

    nextBtn.onclick = () => {
        if (isPlaying) pauseSimulation();
        if (currentSimTime < maxTime) {
            currentSimTime++;
            updateSimulationState(currentSimTime);
        }
    };

    // Initialize time 0
    pauseSimulation(); // Stop any existing intervals
    currentSimTime = 0;
    updateSimulationState(0);
}
