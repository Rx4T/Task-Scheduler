import time
import random
from queue_manager import get_pending_job, update_job_status, init_db

def process_job(job):
    print(f"[*] Processing Job: {job['id']} | Type: {job['task_type']}")
    # Simulate processing time based on task type
    task_type = job.get('task_type', 'default')
    
    if task_type == 'send_email':
        time.sleep(random.uniform(1.0, 3.0))
    elif task_type == 'process_image':
        time.sleep(random.uniform(3.0, 6.0))
    elif task_type == 'train_model':
        time.sleep(random.uniform(5.0, 10.0))
    else:
        time.sleep(random.uniform(1.0, 2.0))

    # Simulate random failure (15% chance)
    if random.random() < 0.15:
        raise Exception("Random simulated failure occurred during execution.")

def main():
    print("Worker started. Waiting for jobs...")
    init_db() # Ensure DB is initialized
    while True:
        try:
            job = get_pending_job()
            if job:
                try:
                    process_job(job)
                    update_job_status(job['id'], 'COMPLETED')
                    print(f"[+] Completed Job: {job['id']}")
                except Exception as e:
                    update_job_status(job['id'], 'FAILED', str(e))
                    print(f"[-] Failed Job: {job['id']} - {e}")
            else:
                # No pending jobs, sleep briefly
                time.sleep(1)
        except Exception as e:
            print(f"Error checking queue: {e}")
            time.sleep(2)

if __name__ == "__main__":
    main()
