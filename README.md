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

## Quick Start with Docker

1. Clone and navigate to the project directory
2. Build and run with Docker:
   ```bash
   docker build -t os-scheduler .
   docker run -p 5000:5000 os-scheduler
   ```
3. Open http://localhost:5000 in your browser

## Manual Installation

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run the application:
   ```bash
   python app.py
   ```
3. Access at http://localhost:5000

## Deployment Options

### Option 1: Railway (Recommended)
1. Push your code to GitHub
2. Connect your GitHub repository to Railway
3. Railway will automatically detect it's a Python app and deploy it
4. Get your live URL from Railway dashboard

### Option 2: PythonAnywhere
1. Upload the project files to PythonAnywhere
2. Install requirements in the virtual environment
3. Configure a web app using Flask
4. Set the working directory and point to app.py

### Option 3: Vercel (with modifications)
1. Create `api/index.py` for serverless deployment
2. Modify the Flask app for serverless compatibility
3. Deploy to Vercel

### Option 4: Heroku
1. Create `Procfile` with: `web: python app.py`
2. Deploy using Heroku CLI
3. Scale the web dyno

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
