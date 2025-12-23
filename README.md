## MQTT Dashboard Setup Guide

### Project Structure
```
project_1/
├── server.js                    (MQTT server with PostgreSQL)
├── server_database.js           (Alternative MQTT + DB server)
├── package.json
└── HTTP_project_1/
    ├── HTTPserver.js            (Express server with API)
    ├── dashboard.html           (Web dashboard)
    └── package.json
```

### Installation

#### 1. Install Dependencies
```powershell
# Main project
npm install mqtt pg

# HTTP server
cd HTTP_project_1
npm install express cors pg
cd ..
```

#### 2. PostgreSQL Setup
- Database: `datahome`
- User: `postgres`
- Password: `850850`
- Host: `192.168.110.234`
- Port: `5432`

The tables will be created automatically when the servers start.

### Running the Servers

#### Option A: Using server_database.js (Standalone)
```powershell
node .\server_database.js
```
- Connects to MQTT broker at `mqtt://192.168.110.234:1883`
- Stores all messages in PostgreSQL
- Runs independently

#### Option B: Using HTTP Server with Dashboard
```powershell
# Terminal 1: Start MQTT server
node .\server.js

# Terminal 2: Start HTTP API server
cd HTTP_project_1
node .\HTTPserver.js
```
- MQTT server: Subscribes to all topics and stores data
- HTTP server: Provides API endpoints and web dashboard
- Dashboard URL: `http://localhost:3000/dashboard.html`

### API Endpoints

**Get all messages**
```
GET http://localhost:3000/api/messages?limit=100
```

**Get distinct topics**
```
GET http://localhost:3000/api/topics
```

**Get messages by topic**
```
GET http://localhost:3000/api/messages/topic/:topic?limit=50
```

**Get statistics**
```
GET http://localhost:3000/api/stats
```

**Search messages**
```
GET http://localhost:3000/api/search?q=keyword&limit=50
```

**Get message count**
```
GET http://localhost:3000/api/count
```

**Get latest message for each topic**
```
GET http://localhost:3000/api/latest-by-topic
```

**Get messages by date range**
```
GET http://localhost:3000/api/messages/range?start=2024-12-01&end=2024-12-31&limit=1000
```

### Dashboard Features

- **Real-time Data Display**: Shows all MQTT messages with auto-refresh every 5 seconds
- **Statistics**: Total messages, number of topics, last update time
- **Search**: Filter messages by topic or content
- **Topic Filtering**: View messages for specific topics
- **Message Limit**: Choose how many messages to display (50, 100, 200, 500)
- **Responsive Design**: Works on desktop and mobile

### Troubleshooting

**Connection Error**: "no pg_hba.conf entry"
- Ensure PostgreSQL allows connections from the host
- Check PostgreSQL configuration allows network connections

**SSL Error**: "The server does not support SSL connections"
- This is normal for local PostgreSQL connections
- The servers are configured to work without SSL

**MQTT Connection Failed**
- Verify MQTT broker is running at `192.168.110.234:1883`
- Check firewall settings

**Database Table Not Found**
- The tables are created automatically on first run
- Check PostgreSQL logs for errors
- Verify the database `datahome` exists

### Database Tables

**mqtt_data** (created automatically)
```sql
id SERIAL PRIMARY KEY
topic VARCHAR(255)
message TEXT
received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

**mqtt_messages** (if using server.js)
```sql
id SERIAL PRIMARY KEY
topic VARCHAR(255) NOT NULL
message TEXT NOT NULL
timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

### Performance Tips

- For large datasets, use the `limit` parameter
- Use date range queries to filter old data
- Delete old messages regularly: `/api/delete?days=30`
- Monitor database size and clean up periodically
