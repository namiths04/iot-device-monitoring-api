const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// 1. MongoDB Connection & Time-Series Schema
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/iot_monitoring';
mongoose.connect(MONGO_URI).then(() => console.log('Connected to MongoDB'));

const telemetrySchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  deviceId: { type: String, required: true },
  temperature: Number,
  vibration: Number,
  isAnomaly: Boolean
}, {
  timeseries: {
    timeField: 'timestamp',
    metaField: 'deviceId',
    granularity: 'seconds'
  }
});

const Telemetry = mongoose.model('Telemetry', telemetrySchema);

// Lightweight Real-Time Z-Score Anomaly Detector
const recentReadings = [];
function detectAnomaly(temp) {
  recentReadings.push(temp);
  if (recentReadings.length > 30) recentReadings.shift();
  if (recentReadings.length < 10) return false;

  const mean = recentReadings.reduce((a, b) => a + b, 0) / recentReadings.length;
  const stdDev = Math.sqrt(recentReadings.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / recentReadings.length);
  return stdDev > 0 && Math.abs((temp - mean) / stdDev) > 2.5;
}

// 2. High-Frequency Ingestion Endpoint
app.post('/api/telemetry', async (req, res) => {
  try {
    const { deviceId, temperature, vibration } = req.body;
    const isAnomaly = detectAnomaly(temperature);

    const record = await Telemetry.create({
      deviceId,
      temperature,
      vibration,
      isAnomaly
    });

    // 3. Push live updates to all WebSocket clients without polling
    const payload = JSON.stringify({ type: 'TELEMETRY_UPDATE', data: record });
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });

    res.status(201).json({ status: 'ingested', isAnomaly });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Query Endpoint by Device and Time Range
app.get('/api/telemetry/:deviceId', async (req, res) => {
  const { deviceId } = req.params;
  const { start, end } = req.query;
  
  const query = { deviceId };
  if (start || end) {
    query.timestamp = {};
    if (start) query.timestamp.$gte = new Date(start);
    if (end) query.timestamp.$lte = new Date(end);
  }

  const logs = await Telemetry.find(query).sort({ timestamp: -1 }).limit(100);
  res.json(logs);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
