def run_priority(processes):
    processes = processes.copy()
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
            
        # Select highest priority (lowest number)
        # If tie, use FCFS on arrival time
        highest_priority = min(available, key=lambda x: (x.get('priority', 999), x['arrival']))
        
        # Execute highest priority job
        start_time = current_time
        end_time = current_time + highest_priority['burst']
        timeline.append({'process': highest_priority['id'], 'start': start_time, 'end': end_time})
        current_time = end_time
        completed.append(highest_priority)
        
    return timeline
