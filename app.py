from flask import Flask, render_template, request, jsonify
from algorithms import run_fcfs, run_sjf, run_round_robin, run_priority, calculate_metrics
import copy

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/run-scheduler', methods=['POST'])
def run_scheduler():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400
        
    processes = data.get('processes', [])
    algorithm = data.get('algorithm', '')
    quantum = int(data.get('quantum', 0))
    preemptive = data.get('preemptive', False)
    
    if not processes:
        return jsonify({"error": "No processes provided"}), 400
        
    # Ensure properties are integers
    for p in processes:
        p['arrival'] = int(p['arrival'])
        p['burst'] = int(p['burst'])
        if 'priority' in p and p['priority'] != '':
            p['priority'] = int(p['priority'])
        else:
            p['priority'] = 0
            
    # Deepcopy to avoid modifying the original list
    processes_copy = copy.deepcopy(processes)
    
    timeline = []
    if algorithm == 'FCFS':
        timeline = run_fcfs(processes_copy)
    elif algorithm == 'SJF':
        timeline = run_sjf(processes_copy, preemptive)
    elif algorithm == 'RR':
        timeline = run_round_robin(processes_copy, quantum)
    elif algorithm == 'Priority':
        timeline = run_priority(processes_copy, preemptive)
    else:
        return jsonify({"error": "Unknown algorithm"}), 400
        
    # calculate metrics
    results = calculate_metrics(processes, timeline)
    
    return jsonify({
        "timeline": timeline,
        "metrics": results['process_metrics'],
        "averages": results['averages']
    })

# For local development
if __name__ == '__main__':
    app.run(debug=True, port=5000)
