def run_sjf(processes):
    processes = processes.copy()
    for p in processes:
        p['remaining'] = p['burst']
        
    timeline = []
    current_time = 0
    completed = []
    
    while len(completed) < len(processes):
        available = [p for p in processes if p['arrival'] <= current_time and p['id'] not in [c['id'] for c in completed]]
        
        if not available:
            # CPU Idle
            next_arrival = min([p['arrival'] for p in processes if p['id'] not in [c['id'] for c in completed]])
            timeline.append({'process': 'IDLE', 'start': current_time, 'end': next_arrival})
            current_time = next_arrival
            continue
            
        # Select shortest job
        shortest = min(available, key=lambda x: (x['burst'], x['arrival']))
        
        # Execute shortest job
        start_time = current_time
        end_time = current_time + shortest['burst']
        timeline.append({'process': shortest['id'], 'start': start_time, 'end': end_time})
        current_time = end_time
        completed.append(shortest)
        
    return timeline
