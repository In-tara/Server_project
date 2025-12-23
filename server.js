const mqtt = require('mqtt');
const db = require('./server_database');

// MQTT Broker connection options
const brokerUrl = 'mqtt://192.168.10.223:1883';

// Create MQTT client
const mqttClient = mqtt.connect(brokerUrl, {
  clientId: 'nodejs-subscriber',
  clean: true,
});

// Initialize database on startup
(async () => {
  try {
    await db.initializeDatabase();
  } catch (err) {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  }
})();

// Handle MQTT connection
mqttClient.on('connect', () => {
  console.log('Connected to MQTT Broker');
  
  // Subscribe to all topics using wildcard
  mqttClient.subscribe('#', (err) => {
    if (!err) {
      console.log('Subscribed to all topics (#)');
    } else {
      console.log('Subscription error:', err);
    }
  });
});

// Handle incoming messages from all topics
mqttClient.on('message', async (topic, message) => {
  const messageText = message.toString();

  console.log(`Topic: ${topic}`);
  console.log(`Message: ${messageText}`);
  console.log('---');

  // Store message in database using server_database module
  try {
    await db.storeMessage(topic, messageText);
  } catch (err) {
    console.error('Failed to store message:', err);
  }
});

// Handle errors
mqttClient.on('error', (error) => {
  console.error('MQTT Error:', error);
});

// Handle disconnect
mqttClient.on('disconnect', () => {
  console.log('Disconnected from MQTT Broker');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  mqttClient.end();
  await db.closeConnection();
  process.exit(0);
});

console.log('MQTT Server with PostgreSQL started. Listening to all topics...');
