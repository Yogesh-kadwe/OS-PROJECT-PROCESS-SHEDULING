def run_fcfs(processes):
    processes = sorted(processes, key=lambda x: x['arrival'])
    timeline = []
    current_time = 0
    
    for p in processes:
        if current_time < p['arrival']:
            timeline.append({'process': 'IDLE', 'start': current_time, 'end': p['arrival']})
            current_time = p['arrival']
        
        start_time = current_time
        end_time = current_time + p['burst']
        timeline.append({'process': p['id'], 'start': start_time, 'end': end_time})
        current_time = end_time
        
    return timeline
