from collections import deque

def run_round_robin(processes, quantum):
    processes = sorted(processes, key=lambda x: x['arrival'])
    for p in processes:
        p['remaining'] = p['burst']
        
    timeline = []
    current_time = 0
    ready_queue = deque()
    completed = 0
    num_processes = len(processes)
    
    # Process index to add to ready queue when they arrive
    idx = 0
    
    # Add processes that arrived at time 0
    while idx < num_processes and processes[idx]['arrival'] <= current_time:
        ready_queue.append(processes[idx])
        idx += 1
        
    while completed < num_processes:
        if not ready_queue:
            # Idle
            if idx < num_processes:
                next_arrival = processes[idx]['arrival']
                timeline.append({'process': 'IDLE', 'start': current_time, 'end': next_arrival})
                current_time = next_arrival
                while idx < num_processes and processes[idx]['arrival'] <= current_time:
                    ready_queue.append(processes[idx])
                    idx += 1
            else:
                break
                
        # Pop from ready queue
        current_p = ready_queue.popleft()
        
        # Execute
        execute_time = min(quantum, current_p['remaining'])
        start_time = current_time
        end_time = current_time + execute_time
        timeline.append({'process': current_p['id'], 'start': start_time, 'end': end_time})
        
        current_time = end_time
        current_p['remaining'] -= execute_time
        
        # Add newly arrived processes to queue BEFORE adding current_p back
        while idx < num_processes and processes[idx]['arrival'] <= current_time:
            ready_queue.append(processes[idx])
            idx += 1
            
        # Add current_p back if not finished
        if current_p['remaining'] > 0:
            ready_queue.append(current_p)
        else:
            completed += 1
            
    # merge consecutive timelines with same process (optional but makes gantt chart cleaner)
    merged_timeline = []
    if timeline:
        merged_timeline.append(timeline[0])
        for t in timeline[1:]:
            last = merged_timeline[-1]
            if last['process'] == t['process']:
                last['end'] = t['end']
            else:
                merged_timeline.append(t)
    return merged_timeline
