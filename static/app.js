const spawnBtn = document.getElementById('spawn-job-btn');
const archQueue = document.getElementById('arch-queue');
const archWorker = document.getElementById('arch-worker');

let previousJobs = new Map();

function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Polling mechanism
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

function updateDashboard(jobs) {
    let pending = 0, processing = 0, completed = 0, failed = 0;
    const tbody = document.getElementById('jobs-tbody');
    
    if (jobs.length === 0) {
        return; // keep empty state
    }
    
    tbody.innerHTML = '';

    jobs.forEach(job => {
        if (job.status === 'PENDING') pending++;
        else if (job.status === 'PROCESSING') processing++;
        else if (job.status === 'COMPLETED') completed++;
        else if (job.status === 'FAILED') failed++;

        // Notify if job completed
        if (previousJobs.has(job.id)) {
            const prevStatus = previousJobs.get(job.id);
            if (prevStatus !== 'COMPLETED' && job.status === 'COMPLETED') {
                showToast(`Job ${job.id.substring(0,6)} completed!`);
            }
        }
        previousJobs.set(job.id, job.status);

        const tr = document.createElement('tr');
        const dateObj = new Date(job.created_at + 'Z'); // ensure UTC parsing
        const updatedObj = new Date(job.updated_at + 'Z');
        const timeFmt = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(dateObj);
        const updateTimeFmt = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(updatedObj);

        tr.innerHTML = `
            <td class="cell-id" title="${job.id}">${job.id.substring(0, 8)}</td>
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
    
    // Architecture diagram animations
    if (pending > 0) archQueue.classList.add('active-queue');
    else archQueue.classList.remove('active-queue');
    
    if (processing > 0) archWorker.classList.add('active-worker');
    else archWorker.classList.remove('active-worker');
}

const taskTypes = ['send_welcome_email', 'process_user_avatar', 'train_ml_model', 'generate_pdf_report', 'sync_external_api'];

spawnBtn.addEventListener('click', async () => {
    const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)];
    spawnBtn.disabled = true;
    const originalText = spawnBtn.innerHTML;
    spawnBtn.innerHTML = 'Spawning...';
    
    try {
        await fetch('/api/jobs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                task_type: taskType,
                payload: { priority: 'high', timestamp: new Date().toISOString() }
            })
        });
        showToast(`Enqueued: ${taskType}`);
    } catch (e) {
        console.error("Failed to spawn job", e);
    } finally {
        setTimeout(() => {
            spawnBtn.disabled = false;
            spawnBtn.innerHTML = originalText;
        }, 500);
    }
});
