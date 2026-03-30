# OS Process Scheduling Visualizer

An interactive web application for visualizing CPU scheduling algorithms including FCFS, SJF, Round Robin, and Priority Scheduling.

## Features

- **Interactive Process Configuration**: Add, remove, and customize processes with arrival time, burst time, and priority
- **Multiple Scheduling Algorithms**: 
  - First Come First Serve (FCFS)
  - Shortest Job First (SJF)
  - Round Robin (RR)
  - Priority Scheduling
- **Visual Gantt Chart**: Timeline visualization of process execution
- **Performance Metrics**: Calculate and display waiting time, turnaround time, CPU utilization, and throughput
- **Ready Queue Simulation**: Step-by-step visualization of process scheduling

## Project Structure
```
os-project/
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── Dockerfile         # Docker configuration
├── algorithms/         # Scheduling algorithm implementations
│   ├── __init__.py
│   ├── fcfs.py
│   ├── sjf.py
│   ├── round_robin.py
│   ├── priority.py
│   └── utils.py
├── templates/          # HTML templates
│   └── index.html
└── static/            # CSS and JavaScript files
    ├── css/
    └── js/
```

## Technologies Used
- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript, Chart.js
- **Deployment**: Docker, Railway, PythonAnywhere
