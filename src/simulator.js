const devices = ['SENSOR-01', 'SENSOR-02', 'SENSOR-03', 'SENSOR-04', 'SENSOR-05'];

setInterval(() => {
  devices.forEach(async (deviceId) => {
    // 5% chance of an anomalous temperature spike
    const isSpike = Math.random() < 0.05;
    const temperature = isSpike ? (85 + Math.random() * 15).toFixed(2) : (40 + Math.random() * 5).toFixed(2);
    const vibration = (0.2 + Math.random() * 0.5).toFixed(3);

    try {
      await fetch('http://localhost:3000/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, temperature: Number(temperature), vibration: Number(vibration) })
      });
    } catch (err) {
      console.error(`Failed to send from ${deviceId}`);
    }
  });
}, 1000); // Sends 5 readings per second
