const mqtt = require('mqtt');
const { Pool } = require('pg');

// 1) MQTT broker config
const brokerUrl = 'mqtt://localhost:1883';
const mqttOptions = {
  clientId: 'nodejs-mqtt-to-postgres-' + Math.random().toString(16).slice(2),
};

// 2) PostgreSQL config
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'datahome1',
  password: '850850',
  port: 5432,
});

// 3) Connect to MQTT broker
const client = mqtt.connect(brokerUrl, mqttOptions);

client.on('connect', () => {
  console.log('✅ Connected to MQTT broker');

  // Subscribe to the topics you care about
  // You can also use "sensors/#" to subscribe to all under sensors/
  client.subscribe('#', (err) => {
    if (err) {
      console.error('❌ Subscribe error:', err);
    } else {
      console.log('📡 Subscribed to topic: #');
    }
  });
});

client.on('error', (err) => {
  console.error('❌ MQTT error:', err);
});

// 4) When a message arrives → save to PostgreSQL
client.on('message', async (topic, messageBuffer) => {
  const payloadRaw = messageBuffer.toString();
  let payloadJson = null;

  // Try to parse JSON
  try {
    payloadJson = JSON.parse(payloadRaw);
  } catch (e) {
    // Not JSON → keep payloadJson as null
  }

  console.log(`📥 [${topic}] ${payloadRaw}`);
  
  try {
    await pool.query(
      `INSERT INTO datatesting (topic, payload_raw, payload_json)
       VALUES ($1, $2, $3)`,
      [topic, payloadRaw, payloadJson]
    );
    console.log('💾 Saved to PostgreSQL');
  } catch (dbErr) {
    console.error('❌ DB insert error:', dbErr.message);
  }
});

// Optional: gracefull shutdown (Ctrl+C)
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down...');
  await pool.end();
  client.end();
  process.exit(0);
});
