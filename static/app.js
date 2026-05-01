let ws;
const connectionStatus = document.getElementById('connection-status');
const spawnBtn = document.getElementById('spawn-job-btn');

function connect() {
    connectionStatus.textContent = 'Live';
    connectionStatus.className = 'status-indicator connected';
    
    // Fallback to polling instead of WebSocket
    setInterval(async () => {
        try {
            const res = await fetch('/api/jobs');
            if (res.ok) {
                const data = await res.json();
                updateDashboard(data.jobs);
            }
        } catch (e) {
            console.error("Polling error", e);
        }
    }, 1000);
}

function updateDashboard(jobs) {
    let pending = 0, processing = 0, completed = 0, failed = 0;
    const tbody = document.getElementById('jobs-tbody');
    tbody.innerHTML = '';

    jobs.forEach(job => {
        // Update metrics
        if (job.status === 'PENDING') pending++;
        else if (job.status === 'PROCESSING') processing++;
        else if (job.status === 'COMPLETED') completed++;
        else if (job.status === 'FAILED') failed++;

        // Render row
        const tr = document.createElement('tr');
        
        const dateObj = new Date(job.created_at);
        const updatedObj = new Date(job.updated_at);
        const timeFmt = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(dateObj);
        const updateTimeFmt = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(updatedObj);

        tr.innerHTML = `
            <td class="cell-id" title="${job.id}">${job.id.substring(0, 8)}...</td>
            <td>${job.task_type}</td>
            <td><span class="badge ${job.status.toLowerCase()}">${job.status}</span></td>
            <td>${timeFmt}</td>
            <td>${updateTimeFmt}</td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('metric-total').textContent = jobs.length;
    document.getElementById('metric-pending').textContent = pending;
    document.getElementById('metric-processing').textContent = processing;
    document.getElementById('metric-completed').textContent = completed;
    document.getElementById('metric-failed').textContent = failed;
}

const taskTypes = ['send_email', 'process_image', 'train_model', 'generate_report'];

spawnBtn.addEventListener('click', async () => {
    const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)];
    spawnBtn.disabled = true;
    spawnBtn.textContent = 'Spawning...';
    try {
        await fetch('/api/jobs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                task_type: taskType,
                payload: { priority: 'high', userId: Math.floor(Math.random() * 1000) }
            })
        });
    } catch (e) {
        console.error("Failed to spawn job", e);
    } finally {
        spawnBtn.disabled = false;
        spawnBtn.textContent = 'Spawn Test Job';
    }
});

connect();
