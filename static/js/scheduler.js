document.addEventListener('DOMContentLoaded', () => {
   
    const form = document.getElementById('schedule-form');
    const tableBody = document.querySelector('#process-table tbody');
    const addBtn = document.getElementById('add-process-btn');
    const randomBtn = document.getElementById('random-process-btn');
    const clearBtn = document.getElementById('clear-process-btn');
    const runBtn = document.getElementById('run-btn');
    const toggleTheme = document.getElementById('theme-toggle');
    const algoSelect = document.getElementById('algorithm');
    const quantumGroup = document.getElementById('quantum-group');
    const preemptiveGroup = document.getElementById('preemptive-group');

    let processCount = 0;
    const colors = [
        '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
        '#8B5CF6', '#EC4899', '#06B6D4', '#14B8A6',
        '#F97316', '#6366F1'
    ];

    
    const theme = localStorage.getItem('theme') || 'light';
    if(theme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        toggleTheme.innerHTML = '<i class="fa-solid fa-sun"></i> <span>Light Mode</span>';
    }

    toggleTheme.addEventListener('click', () => {
        if(document.body.getAttribute('data-theme') === 'dark') {
            document.body.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            toggleTheme.innerHTML = '<i class="fa-solid fa-moon"></i> <span>Dark Mode</span>';
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            toggleTheme.innerHTML = '<i class="fa-solid fa-sun"></i> <span>Light Mode</span>';
        }
    });

    
    algoSelect.addEventListener('change', (e) => {
        const priorityCol = document.querySelectorAll('.priority-col');
        
        if(e.target.value === 'RR') {
            quantumGroup.style.display = 'block';
            preemptiveGroup.style.display = 'none';
        } else if(e.target.value === 'SJF' || e.target.value === 'Priority') {
            quantumGroup.style.display = 'none';
            preemptiveGroup.style.display = 'block';
        } else {
            quantumGroup.style.display = 'none';
            preemptiveGroup.style.display = 'none';
        }
    });

   
    function createProcessRow(pId, arrival, burst, priority) {
        const color = colors[(processCount) % colors.length];
        const tr = document.createElement('tr');
        tr.dataset.pid = pId;
        tr.dataset.color = color;
        
        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items:center; gap: 8px;">
                    <span style="width:12px; height:12px; border-radius:50%; background-color:${color}; display:inline-block;"></span>
                    <input type="text" class="pid-input" value="${pId}" style="width: 80px;" disabled>
                </div>
            </td>
            <td><input type="number" class="arrival-input" min="0" value="${arrival}"></td>
            <td><input type="number" class="burst-input" min="1" value="${burst}"></td>
            <td class="priority-col"><input type="number" class="priority-input" min="0" value="${priority}"></td>
            <td><button class="delete-process-btn"><i class="fa-solid fa-xmark"></i></button></td>
        `;
        
        tr.querySelector('.delete-process-btn').addEventListener('click', () => {
            tr.remove();
        });
        
        return tr;
    }

    function addProcess(arrival = 0, burst = 5, priority = 0) {
        processCount++;
        const pId = `P${processCount}`;
        const row = createProcessRow(pId, arrival, burst, priority);
        tableBody.appendChild(row);
    }

    addBtn.addEventListener('click', () => addProcess(0, 5, 0));

    randomBtn.addEventListener('click', () => {
        const num = Math.floor(Math.random() * 4) + 3; // 3 to 6 processes
        clearTable();
        for(let i=0; i<num; i++) {
            const arr = Math.floor(Math.random() * 10);
            const bur = Math.floor(Math.random() * 10) + 1;
            const prio = Math.floor(Math.random() * 5) + 1;
            addProcess(arr, bur, prio);
        }
    });

    function clearTable() {
        tableBody.innerHTML = '';
        processCount = 0;
    }

    clearBtn.addEventListener('click', clearTable);

   
    addProcess(0, 5, 2);
    addProcess(1, 3, 1);
    addProcess(2, 8, 3);
    
    
    runBtn.addEventListener('click', async () => {
        const processRows = tableBody.querySelectorAll('tr');
        if(processRows.length === 0) {
            alert("Please add at least one process.");
            return;
        }

        const processes = [];
        const processColorMap = {};

        processRows.forEach(row => {
            const id = row.querySelector('.pid-input').value;
            const arrival = parseInt(row.querySelector('.arrival-input').value) || 0;
            const burst = parseInt(row.querySelector('.burst-input').value) || 1;
            const priority = parseInt(row.querySelector('.priority-input').value) || 0;
            
            processColorMap[id] = row.dataset.color;
            processes.push({ id, arrival, burst, priority });
        });

        const payload = {
            processes: processes,
            algorithm: algoSelect.value,
            quantum: document.getElementById('quantum').value,
            preemptive: document.getElementById('preemptive').checked
        };

        runBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
        runBtn.disabled = true;

        try {
            const response = await fetch('/run-scheduler', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            
            if(response.ok) {
                
                data.colorMap = processColorMap;
                data.originalProcesses = processes;
                updateMetrics(data);
                if(window.renderVisualization) {
                    window.renderVisualization(data);
                }
            } else {
                alert("Error: " + data.error);
            }
        } catch(error) {
            console.error(error);
            alert("Failed to run simulation.");
        } finally {
            runBtn.innerHTML = '<i class="fa-solid fa-play"></i> Run Simulation';
            runBtn.disabled = false;
        }
    });

    function updateMetrics(data) {
        document.getElementById('metrics-card').style.display = 'block';
        
        
        document.getElementById('avg-waiting').textContent = data.averages.waiting_time;
        document.getElementById('avg-turnaround').textContent = data.averages.turnaround_time;
        document.getElementById('cpu-utilization').textContent = data.averages.cpu_utilization + '%';
        document.getElementById('throughput').textContent = data.averages.throughput + ' p/s';

        
        const tbody = document.querySelector('#metrics-table tbody');
        tbody.innerHTML = '';
        
        data.metrics.forEach(m => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${m.id}</strong></td>
                <td>${m.arrival}</td>
                <td>${m.burst}</td>
                <td>${m.completion}</td>
                <td>${m.turnaround}</td>
                <td>${m.waiting}</td>
                <td>${m.response}</td>
            `;
            tbody.appendChild(tr);
        });
    }
});
