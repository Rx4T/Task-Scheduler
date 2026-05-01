from flask import Flask, request, jsonify
import os
from queue_manager import init_db, enqueue_job, get_all_jobs

app = Flask(__name__, static_folder='static')

# Ensure DB is initialized on startup
init_db()
os.makedirs("static", exist_ok=True)

@app.route("/api/jobs", methods=["POST"])
def create_job():
    data = request.json
    task_type = data.get("task_type", "default")
    payload = data.get("payload", {})
    job_id = enqueue_job(task_type, payload)
    return jsonify({"job_id": job_id, "status": "PENDING"}), 201

@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    jobs = get_all_jobs()
    return jsonify({"type": "STATE_UPDATE", "jobs": jobs})

@app.route("/")
def serve_index():
    return app.send_static_file("index.html")

if __name__ == "__main__":
    # Disable werkzeug logging for cleaner output
    import logging
    log = logging.getLogger('werkzeug')
    log.setLevel(logging.ERROR)
    app.run(debug=True, port=8000, use_reloader=False)
