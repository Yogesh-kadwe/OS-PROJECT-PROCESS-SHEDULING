def calculate_metrics(processes, timeline):
    # Calculate Completion, Turnaround, Waiting, Response Times
    # processes: list of dicts: {'id': 'P1', 'arrival': 0, 'burst': 5}
    # timeline: list of dicts: {'process': 'P1', 'start': 0, 'end': 2}
    
    metrics = {}
    for p in processes:
        metrics[p['id']] = {
            'id': p['id'],
            'arrival': p['arrival'],
            'burst': p['burst'],
            'priority': p.get('priority', 0),
            'completion': 0,
            'turnaround': 0,
            'waiting': 0,
            'response': -1
        }
        
    for block in timeline:
        pid = block['process']
        if pid == 'IDLE':
            continue
        if metrics[pid]['response'] == -1:
            metrics[pid]['response'] = block['start'] - metrics[pid]['arrival']
        metrics[pid]['completion'] = max(metrics[pid]['completion'], block['end'])
        
    total_waiting = 0
    total_turnaround = 0
    valid_processes = 0
    
    for pid, data in metrics.items():
        if data['completion'] > 0 and data['burst'] > 0: # Check if completed
            data['turnaround'] = data['completion'] - data['arrival']
            data['waiting'] = data['turnaround'] - data['burst']
            total_waiting += data['waiting']
            total_turnaround += data['turnaround']
            valid_processes += 1

    avg_waiting = total_waiting / valid_processes if valid_processes > 0 else 0
    avg_turnaround = total_turnaround / valid_processes if valid_processes > 0 else 0
    
    # Calculate System Metrics
    total_time = max([block['end'] for block in timeline]) if timeline else 0
    start_time = min([block['start'] for block in timeline]) if timeline else 0
    makespan = total_time - start_time
    
    idle_time = sum([block['end'] - block['start'] for block in timeline if block['process'] == 'IDLE'])
    cpu_utilization = ((makespan - idle_time) / makespan * 100) if makespan > 0 else 0
    throughput = valid_processes / makespan if makespan > 0 else 0
    
    return {
        'process_metrics': list(metrics.values()),
        'averages': {
            'waiting_time': round(avg_waiting, 2),
            'turnaround_time': round(avg_turnaround, 2),
            'cpu_utilization': round(cpu_utilization, 2),
            'throughput': round(throughput, 4)
        }
    }
