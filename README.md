📘 Complete MERN + Docker Manual Setup Documentation
AWS EC2 + MongoDB + Node.js + React + Docker

📋 Table of Contents
Prerequisites
EC2 Setup
Project Structure
MongoDB Setup
Docker Network
Backend Setup
Frontend Setup
Container Management
Volume Management
Network Management
Testing Commands
Troubleshooting
Quick Reference

🔰 1. PREREQUISITES
System Requirements:
AWS EC2 Ubuntu 20.04/22.04 Instance
t2.micro or higher
Security Group with ports: 22, 80, 3000, 5000, 27017
SSH access to EC2
Initial EC2 Connection:
bash
ssh -i your-key.pem ubuntu@your-ec2-ip

🚀 2. EC2 SETUP
2.1 Update System & Install Docker
bash
# Update system
sudo apt-get update -y
sudo apt-get upgrade -y

# Install Docker
sudo apt-get install -y docker.io

# Start and enable Docker
sudo systemctl start docker
sudo systemctl enable docker

# Add user to docker group
sudo usermod -aG docker $USER

# Apply group changes (logout/login or use)
newgrp docker

# Verify Docker
docker --version
2.2 Get EC2 Public IP
bash
# Get EC2 public IP
EC2_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)
echo "Your EC2 IP: $EC2_IP"

📁 3. PROJECT STRUCTURE
3.1 Create Project Directory
bash
# Create main project directory
mkdir -p ~/mern-project
cd ~/mern-project

# Create subdirectories
mkdir -p backend frontend/src frontend/public database

# Verify structure
tree ~/mern-project -L 2
Expected Structure:
text
~/mern-project/
├── backend/
├── frontend/
│   ├── src/
│   └── public/
└── database/

🗄️ 4. MONGODB SETUP
4.1 Create MongoDB Volume
bash
# Create persistent volume for MongoDB
docker volume create mongo_data

# Verify volume
docker volume ls | grep mongo_data
4.2 Run MongoDB Container
bash
# Run MongoDB with authentication
docker run -d \
  --name mongodb \
  -v mongo_data:/data/db \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  mongo:latest

# Check container status
docker ps | grep mongodb
4.3 Initialize MongoDB Database
bash
# Connect to MongoDB shell
docker exec -it mongodb mongosh -u admin -p admin123 --authenticationDatabase admin

# MongoDB Commands (run inside shell):
show dbs
use testdb
db.createUser({
  user: 'appuser',
  pwd: 'apppassword',
  roles: [{role: 'readWrite', db: 'testdb'}]
})
db.createCollection('items')
db.items.insertMany([
  {name: 'Docker', description: 'Container platform'},
  {name: 'MongoDB', description: 'NoSQL database'}
])
exit
4.4 MongoDB Management Commands
bash
# View MongoDB logs
docker logs mongodb

# Enter MongoDB shell
docker exec -it mongodb mongosh -u admin -p admin123 --authenticationDatabase admin

# Backup MongoDB data
docker exec mongodb mongodump --uri="mongodb://admin:admin123@localhost:27017/admin" --out=/tmp/backup

# Restore MongoDB data
docker exec mongodb mongorestore --uri="mongodb://admin:admin123@localhost:27017/admin" /tmp/backup

🌐 5. DOCKER NETWORK
5.1 Create Network
bash
# Create custom bridge network
docker network create mern-network

# Verify network
docker network ls | grep mern-network
5.2 Connect MongoDB to Network
bash
# Connect existing MongoDB container
docker network connect mern-network mongodb

# Verify connection
docker network inspect mern-network
5.3 Network Management Commands
bash
# List all networks
docker network ls

# Inspect network details
docker network inspect mern-network

# Remove network
docker network rm mern-network

# Remove unused networks
docker network prune

⚙️ 6. BACKEND SETUP (Node.js + Express)
6.1 Create Backend Files
bash
cd ~/mern-project/backend
6.2 Create Dockerfile
bash
cat > Dockerfile << 'EOF'
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
EOF
6.3 Create package.json
bash
cat > package.json << 'EOF'
{
  "name": "mern-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  }
}
EOF
6.4 Create server.js
bash
cat > server.js << 'EOF'
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
const mongoURL = 'mongodb://admin:admin123@mongodb:27017/testdb?authSource=admin';

mongoose.connect(mongoURL, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.log('❌ MongoDB Connection Error:', err));

// Define Item model
const ItemSchema = new mongoose.Schema({
  name: String,
  description: String
});
const Item = mongoose.model('Item', ItemSchema);

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Backend API is running!' });
});

app.get('/api/items', async (req, res) => {
  try {
    const items = await Item.find();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/items', async (req, res) => {
  try {
    const newItem = new Item(req.body);
    await newItem.save();
    res.status(201).json(newItem);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
EOF
6.5 Create Backend Volume
bash
# Create volume for backend data
docker volume create backend_data
6.6 Build Backend Image
bash
# Build Docker image
docker build -t mern-backend:1.0 .

# Verify image
docker images | grep mern-backend
6.7 Run Backend Container
bash
# Run backend container
docker run -d \
  --name backend \
  --network mern-network \
  -p 5000:5000 \
  -v ~/mern-project/backend:/app \
  -v backend_data:/app/data \
  -v /app/node_modules \
  -w /app \
  node:18-alpine sh -c "npm install && npm start"

# Check logs
docker logs backend -f
6.8 Backend Management Commands
bash
# View backend logs
docker logs backend

# Follow logs in real-time
docker logs -f backend

# Restart backend
docker restart backend

# Enter backend container shell
docker exec -it backend sh

# Check backend health
curl http://localhost:5000

🎨 7. FRONTEND SETUP (React)
7.1 Create Frontend Files
bash
cd ~/mern-project/frontend
7.2 Create Dockerfile (Production)
bash
cat > Dockerfile << 'EOF'
# Build stage
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy build files to nginx
COPY --from=build /app/build /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
EOF
7.3 Create Dockerfile.dev (Development)
bash
cat > Dockerfile.dev << 'EOF'
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
EOF
7.4 Create nginx.conf
bash
cat > nginx.conf << 'EOF'
server {
    listen 80;
    
    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://backend:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
EOF
7.5 Create package.json
bash
cat > package.json << 'EOF'
{
  "name": "mern-frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "axios": "^1.4.0",
    "web-vitals": "^2.1.4"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "proxy": "http://backend:5000",
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
EOF
7.6 Create Public Files
bash
# Create index.html
cat > public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="MERN Docker App running on EC2" />
    <title>MERN Docker App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
EOF

# Create favicon.ico
touch public/favicon.ico

# Create manifest.json
cat > public/manifest.json << 'EOF'
{
  "short_name": "MERN App",
  "name": "MERN Docker Application",
  "icons": [],
  "start_url": ".",
  "display": "standalone",
  "theme_color": "#000000",
  "background_color": "#ffffff"
}
EOF
7.7 Create App.js (Important - Public Access)
bash
mkdir -p src
cat > src/App.js << 'EOF'
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Get EC2 IP dynamically or set it manually
const EC2_IP = window.location.hostname;
const API_BASE_URL = EC2_IP.includes('localhost') 
  ? 'http://localhost:5000' 
  : `http://${EC2_IP}:5000`;

function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('Checking connection...');

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/items`);
      setItems(response.data);
      setConnectionStatus('✅ Connected to Backend');
    } catch (error) {
      console.error('Error:', error);
      setConnectionStatus('❌ Cannot connect to Backend');
    } finally {
      setLoading(false);
    }
  };

  const addItem = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/api/items`, { name, description });
      setName('');
      setDescription('');
      fetchItems();
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to add item. Check backend connection.');
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>MERN Docker Application</h1>
      <p><strong>Frontend:</strong> {window.location.origin}</p>
      <p><strong>Backend API:</strong> {API_BASE_URL}</p>
      <p><strong>Status:</strong> {connectionStatus}</p>
      
      <div style={{ margin: '20px 0', padding: '15px', background: '#f5f5f5', borderRadius: '5px' }}>
        <h3>Add New Item</h3>
        <form onSubmit={addItem} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ padding: '8px', flex: 1 }}
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            style={{ padding: '8px', flex: 1 }}
          />
          <button 
            type="submit"
            style={{ padding: '8px 16px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            Add Item
          </button>
        </form>
      </div>

      <div style={{ padding: '20px', background: 'white', border: '1px solid #ddd', borderRadius: '5px' }}>
        <h3>Items List</h3>
        {loading ? (
          <p>Loading items...</p>
        ) : items.length === 0 ? (
          <p>No items found. Add some items!</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {items.map((item, index) => (
              <li key={index} style={{ padding: '10px', margin: '5px 0', background: '#f9f9f9' }}>
                <strong>{item.name}</strong>: {item.description}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ marginTop: '20px', padding: '10px', background: '#e9ecef', fontSize: '12px' }}>
        <p>📦 Docker Containers | 🌐 AWS EC2 | 🚀 MERN Stack</p>
      </div>
    </div>
  );
}

export default App;
EOF
7.8 Create index.js
bash
cat > src/index.js << 'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
EOF
7.9 Create Frontend Volume
bash
# Create volume for frontend build
docker volume create frontend_build
7.10 Build Frontend Images
bash
# Build development image
docker build -f Dockerfile.dev -t mern-frontend:dev .

# Build production image
docker build -t mern-frontend:prod .

# Verify images
docker images | grep mern-frontend
7.11 Run Frontend Containers
Option A: Development (Hot Reload)
bash
docker run -d \
  --name frontend-dev \
  --network mern-network \
  -p 3000:3000 \
  -v ~/mern-project/frontend:/app \
  -v /app/node_modules \
  -w /app \
  mern-frontend:dev
Option B: Production (Port 80)
bash
# Ensure port 80 is free
sudo fuser -k 80/tcp 2>/dev/null || true

docker run -d \
  --name frontend-prod \
  --network mern-network \
  -p 80:80 \
  -v frontend_build:/usr/share/nginx/html \
  mern-frontend:prod
7.12 Frontend Management Commands
bash
# View frontend logs
docker logs frontend-dev

# Rebuild frontend image
cd ~/mern-project/frontend
docker build -f Dockerfile.dev -t mern-frontend:dev .

# Restart frontend
docker restart frontend-dev

🐳 8. CONTAINER MANAGEMENT
8.1 Container Status Commands
bash
# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# List containers with custom format
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}\t{{.Image}}"

# Check specific container
docker ps | grep -E "(mongodb|backend|frontend)"
8.2 Container Lifecycle Commands
bash
# Start container
docker start container_name

# Stop container
docker stop container_name

# Restart container
docker restart container_name

# Remove container
docker rm container_name

# Remove container forcefully
docker rm -f container_name

# Stop and remove all containers
docker stop $(docker ps -aq) 2>/dev/null || true
docker rm $(docker ps -aq) 2>/dev/null || true
8.3 Container Inspection
bash
# Inspect container details
docker inspect container_name

# View container logs
docker logs container_name

# Follow logs (real-time)
docker logs -f container_name

# View last N lines of logs
docker logs --tail 50 container_name

# View logs with timestamps
docker logs -t container_name
8.4 Container Exec Commands
bash
# Execute command in container
docker exec container_name command

# Enter container shell
docker exec -it container_name sh
docker exec -it container_name bash

# Check container processes
docker exec container_name ps aux

# Check container environment
docker exec container_name env

💾 9. VOLUME MANAGEMENT
9.1 Volume Commands
bash
# List all volumes
docker volume ls

# Create volume
docker volume create volume_name

# Inspect volume details
docker volume inspect volume_name

# Remove volume
docker volume rm volume_name

# Remove all unused volumes
docker volume prune

# Remove specific volume
docker volume rm mongo_data backend_data frontend_build
9.2 Volume Backup
bash
# Backup MongoDB volume
docker run --rm \
  -v mongo_data:/source \
  -v ~/backups:/backup \
  alpine tar czf /backup/mongo_data_backup.tar.gz -C /source .

# Restore volume
docker run --rm \
  -v mongo_data:/target \
  -v ~/backups:/backup \
  alpine tar xzf /backup/mongo_data_backup.tar.gz -C /target

🌐 10. NETWORK MANAGEMENT
10.1 Network Commands
bash
# List networks
docker network ls

# Create network
docker network create network_name

# Inspect network
docker network inspect network_name

# Connect container to network
docker network connect network_name container_name

# Disconnect container from network
docker network disconnect network_name container_name

# Remove network
docker network rm network_name

# Remove unused networks
docker network prune
10.2 Network Diagnostics
bash
# Check container IP in network
docker network inspect mern-network --format '{{range .Containers}}{{.Name}} {{.IPv4Address}}{{"\n"}}{{end}}'

# Test connectivity between containers
docker exec frontend-dev ping backend
docker exec backend ping mongodb

# Check DNS resolution
docker exec frontend-dev nslookup backend

🧪 11. TESTING COMMANDS
11.1 Backend API Tests
bash
# Test backend health
curl http://localhost:5000

# Test items API
curl http://localhost:5000/api/items

# Add item via API
curl -X POST http://localhost:5000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","description":"From API"}'

# Test from frontend container
docker exec frontend-dev wget -qO- http://backend:5000/api/items
11.2 MongoDB Tests
bash
# Test MongoDB connection from backend
docker exec backend node -e "
const mongoose = require('mongoose');
mongoose.connect('mongodb://admin:admin123@mongodb:27017/testdb?authSource=admin')
  .then(() => {
    console.log('✅ MongoDB Connected');
    mongoose.connection.db.collection('items').countDocuments()
      .then(count => console.log('Items count:', count))
      .finally(() => mongoose.connection.close());
  })
  .catch(err => console.log('❌ Error:', err.message));
"

# Check MongoDB data
docker exec mongodb mongosh -u admin -p admin123 --authenticationDatabase admin --eval "db.getSiblingDB('testdb').items.find()"
11.3 Frontend Tests
bash
# Test frontend locally
curl -I http://localhost:3000  # Development
curl -I http://localhost       # Production (port 80)

# Test from public IP
EC2_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)
curl -I http://$EC2_IP:3000
curl -I http://$EC2_IP:5000/api/items
11.4 Complete Health Check
bash
cat > ~/mern-project/health_check.sh << 'EOF'
#!/bin/bash

echo "=== MERN DOCKER HEALTH CHECK ==="
echo "Timestamp: $(date)"
echo ""

echo "1. Container Status:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "2. Backend API Test:"
curl -s http://localhost:5000/api/items > /dev/null && echo "✅ Backend OK" || echo "❌ Backend Failed"
echo ""

echo "3. MongoDB Test:"
docker exec backend node -e "
const mongoose = require('mongoose');
mongoose.connect('mongodb://admin:admin123@mongodb:27017/testdb?authSource=admin', {serverSelectionTimeoutMS: 3000})
  .then(() => {
    console.log('✅ MongoDB: Connected');
    process.exit(0);
  })
  .catch(err => {
    console.log('❌ MongoDB: Failed -', err.message);
    process.exit(1);
  });
" 2>/dev/null && echo "✅ MongoDB OK" || echo "❌ MongoDB Failed"
echo ""

echo "4. Network Connectivity:"
echo "Frontend -> Backend:"
docker exec frontend-dev ping -c 1 backend >/dev/null 2>&1 && echo "✅ OK" || echo "❌ Failed"
echo ""

echo "5. Public Access Test:"
EC2_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)
echo "Frontend: http://$EC2_IP:3000"
echo "Backend:  http://$EC2_IP:5000"
echo ""

echo "=== HEALTH CHECK COMPLETE ==="
EOF

chmod +x ~/mern-project/health_check.sh
~/mern-project/health_check.sh

🔧 12. TROUBLESHOOTING
12.1 Common Issues & Solutions
Issue: Port already in use
bash
# Find process using port
sudo lsof -i :3000
sudo lsof -i :5000
sudo lsof -i :80

# Kill process
sudo kill -9 <PID>

# Or change port mapping
-p 3001:3000
Issue: Container won't start
bash
# Check logs
docker logs container_name

# Run with interactive mode
docker run -it --rm image_name sh

# Check exit code
docker inspect container_name | grep -A 5 "State"
Issue: MongoDB connection failed
bash
# Check MongoDB logs
docker logs mongodb

# Test MongoDB connection
docker exec mongodb mongosh -u admin -p admin123 --authenticationDatabase admin --eval "db.adminCommand('ping')"

# Update backend connection URL
# Ensure URL is: mongodb://admin:admin123@mongodb:27017/testdb?authSource=admin
Issue: Frontend can't connect to backend
bash
# Check if containers are in same network
docker network inspect mern-network

# Test from frontend container
docker exec frontend-dev wget -qO- http://backend:5000

# Update App.js API_BASE_URL to use EC2 public IP
Issue: Docker permission denied
bash
# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Or run with sudo
sudo docker ps
12.2 Reset Everything
bash
# Stop all containers
docker stop $(docker ps -aq) 2>/dev/null || true

# Remove all containers
docker rm $(docker ps -aq) 2>/dev/null || true

# Remove all volumes
docker volume prune -f

# Remove all networks (except default)
docker network prune -f

# Remove all images
docker rmi $(docker images -q) 2>/dev/null || true

# Start fresh setup

📋 13. QUICK REFERENCE
13.1 Essential Commands
bash
# Start all services
docker start mongodb backend frontend-dev

# Stop all services
docker stop mongodb backend frontend-dev

# View all logs
docker-compose logs -f  # if using compose

# Rebuild and restart
cd ~/mern-project/frontend && docker build -f Dockerfile.dev -t mern-frontend:dev .
docker restart frontend-dev
13.2 Access URLs
bash
EC2_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)
echo "Frontend (Dev):  http://$EC2_IP:3000"
echo "Frontend (Prod): http://$EC2_IP"
echo "Backend API:     http://$EC2_IP:5000"
echo "Backend Items:   http://$EC2_IP:5000/api/items"
echo "MongoDB:         mongodb://admin:admin123@$EC2_IP:27017/admin"
13.3 Daily Operations
bash
# Daily startup
docker start mongodb backend frontend-dev

# Check status
docker ps --format "table {{.Names}}\t{{.Status}}"

# View logs
docker logs -f backend

# Backup data
docker run --rm -v mongo_data:/source -v ~/backups:/backup alpine tar czf /backup/mongo_$(date +%Y%m%d).tar.gz -C /source .

# Cleanup
docker system prune -f
13.4 Monitoring
bash
# Resource usage
docker stats

# Disk usage
docker system df

# Events
docker events

# Container resource limits
docker inspect container_name | grep -i memory

✅ FINAL VERIFICATION CHECKLIST
✅ MongoDB container running on port 27017
✅ Backend container running on port 5000
✅ Frontend container running on port 3000
✅ All containers in mern-network
✅ MongoDB data persists in mongo_data volume
✅ Backend connects to MongoDB
✅ Frontend connects to backend API
✅ API endpoints accessible
✅ Application accessible via public IP
✅ Data persists after container restart

📞 SUPPORT & MAINTENANCE
Regular Maintenance
bash
# Weekly cleanup
docker system prune -f

# Backup schedule (add to crontab)
0 2 * * * docker run --rm -v mongo_data:/source -v /backups:/backup alpine tar czf /backup/mongo_$(date +\%Y\%m\%d).tar.gz -C /source .

# Health check cron
*/30 * * * * /home/ubuntu/mern-project/health_check.sh >> /var/log/docker_health.log
Emergency Recovery
bash
# If services crash
docker-compose down && docker-compose up -d  # if using compose

# Manual recovery
docker stop $(docker ps -aq)
docker start mongodb backend frontend-dev

# Data recovery
docker run --rm -v mongo_data:/target -v /backups:/backup alpine tar xzf /backup/mongo_latest.tar.gz -C /target

🎉 CONGRATULATIONS!
Your MERN stack application is now fully containerized with Docker!
Next Steps:
Production Deployment: Use production frontend on port 80
SSL/TLS: Add HTTPS with Let's Encrypt
CI/CD: Set up GitHub Actions for auto-deployment
Monitoring: Add Prometheus + Grafana
Scaling: Implement Docker Swarm or Kubernetes
Access Your Application:
bash
EC2_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)
echo "🌐 Application URLs:"
echo "Frontend: http://$EC2_IP:3000"
echo "Backend API: http://$EC2_IP:5000"
echo "API Data: http://$EC2_IP:5000/api/items"
Documentation Complete! Save this guide for future reference. 🚀

