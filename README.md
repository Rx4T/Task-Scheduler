# Distributed Job Queue Dashboard

A lightweight, distributed task scheduler and job queue built from scratch using Python, Flask, and SQLite. This project demonstrates a strong understanding of backend engineering, concurrency, background processing, and real-time dashboard updates.

## Features
- **FastAPI / Flask Backend**: A robust REST API to enqueue new jobs and stream queue metrics.
- **SQLite Database**: Uses WAL (Write-Ahead Logging) mode to safely handle concurrent reads and writes from multiple processes without locking errors.
- **Background Worker Process**: An independent Python worker that continuously polls the queue, executes tasks, and updates their status.
- **Real-time Web Dashboard**: A premium, dark-themed UI that polls the backend to display live metrics (Total Jobs, Pending, Processing, Completed, Failed) and dynamically renders the job list.

## Project Structure
- `api.py`: The web server (Producer) serving the dashboard and API endpoints.
- `worker.py`: The background processor (Consumer) executing the jobs.
- `queue_manager.py`: Core logic for managing the SQLite queue.
- `static/`: Contains the frontend HTML, CSS, and JS files.
- `queue.db`: Auto-generated SQLite database file (created on startup).

## How to Run

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Start the API Server**
   ```bash
   python api.py
   ```
   *The dashboard will be available at [http://localhost:8000](http://localhost:8000).*

3. **Start the Background Worker**
   Open a new terminal window and run:
   ```bash
   python worker.py
   ```

4. **Test the Application**
   Open the dashboard in your browser and click "Spawn Test Job". You will see the job appear in the queue, transition to `PROCESSING` as the worker picks it up, and finally move to `COMPLETED` or `FAILED`.
