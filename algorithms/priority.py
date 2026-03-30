def run_priority(processes, preemptive=False):
    processes = processes.copy()
    for p in processes:
        p['remaining'] = p['burst']
        
    timeline = []
    current_time = 0
    completed = []
    current_process = None
    
    while len(completed) < len(processes):
        available = [p for p in processes if p['arrival'] <= current_time and p['id'] not in [c['id'] for c in completed]]
        
        if not available:
            if current_process:
                timeline.append({'process': current_process['id'], 'start': current_time, 'end': current_time})
                current_process = None
            next_arrival = min([p['arrival'] for p in processes if p['id'] not in [c['id'] for c in completed]])
            timeline.append({'process': 'IDLE', 'start': current_time, 'end': next_arrival})
            current_time = next_arrival
            continue
            
        if preemptive:
            available.sort(key=lambda x: (x.get('priority', 999), x['arrival']))
            next_process = available[0]
            
            if current_process is None:
                current_process = next_process
                current_process['remaining'] -= 1
                timeline.append({'process': current_process['id'], 'start': current_time, 'end': current_time + 1})
                current_time += 1
            elif next_process['id'] != current_process['id']:
                timeline.append({'process': current_process['id'], 'start': current_time, 'end': current_time})
                current_process = next_process
                current_process['remaining'] -= 1
                timeline.append({'process': current_process['id'], 'start': current_time, 'end': current_time + 1})
                current_time += 1
            else:
                current_process['remaining'] -= 1
                timeline.append({'process': current_process['id'], 'start': current_time, 'end': current_time + 1})
                current_time += 1
            
            if current_process['remaining'] == 0:
                completed.append(current_process)
                current_process = None
        else:
            highest_priority = min(available, key=lambda x: (x.get('priority', 999), x['arrival']))
            
            start_time = current_time
            end_time = current_time + highest_priority['burst']
            timeline.append({'process': highest_priority['id'], 'start': start_time, 'end': end_time})
            current_time = end_time
            completed.append(highest_priority)
        
    return timeline
