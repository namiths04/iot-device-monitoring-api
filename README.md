# IoT Device Data Ingestion & Monitoring API

A real-time backend service built with **Node.js**, **Express**, **WebSockets**, **MongoDB Time-Series**, and **Docker** to ingest, analyze, and stream high-frequency telemetry from concurrent IoT devices.

## Key Features
- **High-Frequency Telemetry Ingestion:** REST endpoint (`POST /api/telemetry`) designed to handle continuous, concurrent data streams from multiple IoT sensors.
- **Real-Time WebSocket Streaming:** Pushes live sensor metrics and anomaly alerts instantly to connected monitoring dashboards without HTTP polling.
- **Rolling Z-Score Anomaly Detection:** Automatically flags abnormal temperature spikes in real time using statistical standard deviation over a sliding window.
- **MongoDB Time-Series Storage:** Uses native MongoDB Time-Series collections (`timeField: timestamp`, `metaField: deviceId`) for optimized storage and fast device/time-range queries.
- **Containerized Deployment:** Fully orchestrated with Docker and Docker Compose for reproducible local and cloud environments.

## Tech Stack
- **Backend:** Node.js, Express.js, `ws` (WebSockets)
- **Database:** MongoDB 7 (Time-Series Collections via Mongoose)
- **DevOps:** Docker, Docker Compose

## Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd iot-device-monitoring-api
   ```

2. **Start the API and MongoDB containers:**
   ```bash
   docker compose up --build -d
   ```

3. **Run the concurrent IoT device simulator:**
   ```bash
   node src/simulator.js
   ```

4. **Open the live dashboard:**
   Visit `http://localhost:3000` in your browser to view real-time sensor streams and anomaly alerts.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/telemetry` | Ingests a telemetry payload (`deviceId`, `temperature`, `vibration`) and broadcasts via WebSocket |
| `GET` | `/api/telemetry/:deviceId?start=&end=` | Queries historical time-series logs for a specific device and optional ISO date range |
