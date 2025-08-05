const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Store connected clients
let connectedClients = new Set();

// Load initial hospital data
let hospitalData = [];
const dataPath = path.join(__dirname, 'data', 'hospitals.json');

function loadHospitalData() {
  try {
    const data = fs.readFileSync(dataPath, 'utf8');
    hospitalData = JSON.parse(data);
    console.log('Hospital data loaded successfully');
  } catch (error) {
    console.error('Error loading hospital data:', error);
    hospitalData = [];
  }
}

function saveHospitalData() {
  try {
    fs.writeFileSync(dataPath, JSON.stringify(hospitalData, null, 2));
    console.log('Hospital data saved successfully');
  } catch (error) {
    console.error('Error saving hospital data:', error);
  }
}

// Simulate real-time updates
function simulateBedUpdates() {
  hospitalData.forEach(hospital => {
    // Randomly change bed availability
    if (Math.random() < 0.3) { // 30% chance of change
      const change = Math.random() < 0.5 ? 1 : -1;
      const newBeds = Math.max(0, hospital.generalBeds + change);
      
      if (newBeds !== hospital.generalBeds) {
        hospital.generalBeds = newBeds;
        hospital.lastUpdated = new Date().toISOString();
        
        // Emit update to all connected clients
        io.emit('hospitalUpdate', {
          hospitalId: hospital.name,
          updates: {
            generalBeds: hospital.generalBeds,
            lastUpdated: hospital.lastUpdated
          }
        });
        
        console.log(`Updated ${hospital.name}: ${hospital.generalBeds} beds available`);
      }
    }
    
    // Randomly change ICU beds
    if (Math.random() < 0.2) { // 20% chance of change
      const change = Math.random() < 0.5 ? 1 : -1;
      const newICUBeds = Math.max(0, hospital.icuBeds + change);
      
      if (newICUBeds !== hospital.icuBeds) {
        hospital.icuBeds = newICUBeds;
        hospital.lastUpdated = new Date().toISOString();
        
        io.emit('hospitalUpdate', {
          hospitalId: hospital.name,
          updates: {
            icuBeds: hospital.icuBeds,
            lastUpdated: hospital.lastUpdated
          }
        });
        
        console.log(`Updated ${hospital.name}: ${hospital.icuBeds} ICU beds available`);
      }
    }
    
    // Randomly change ventilators
    if (Math.random() < 0.15) { // 15% chance of change
      const change = Math.random() < 0.5 ? 1 : -1;
      const newVentilators = Math.max(0, hospital.ventilators + change);
      
      if (newVentilators !== hospital.ventilators) {
        hospital.ventilators = newVentilators;
        hospital.lastUpdated = new Date().toISOString();
        
        io.emit('hospitalUpdate', {
          hospitalId: hospital.name,
          updates: {
            ventilators: hospital.ventilators,
            lastUpdated: hospital.lastUpdated
          }
        });
        
        console.log(`Updated ${hospital.name}: ${hospital.ventilators} ventilators available`);
      }
    }
  });
  
  // Save updated data
  saveHospitalData();
  
  // Emit full data update
  io.emit('fullDataUpdate', hospitalData);
}

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  connectedClients.add(socket.id);
  
  // Send initial data to new client
  socket.emit('fullDataUpdate', hospitalData);
  
  // Handle client disconnection
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    connectedClients.delete(socket.id);
  });
  
  // Handle manual bed updates from admin
  socket.on('updateBed', (data) => {
    const { hospitalName, bedType, count } = data;
    const hospital = hospitalData.find(h => h.name === hospitalName);
    
    if (hospital) {
      switch (bedType) {
        case 'general':
          hospital.generalBeds = Math.max(0, count);
          break;
        case 'icu':
          hospital.icuBeds = Math.max(0, count);
          break;
        case 'ventilator':
          hospital.ventilators = Math.max(0, count);
          break;
      }
      
      hospital.lastUpdated = new Date().toISOString();
      saveHospitalData();
      
      // Broadcast update to all clients
      io.emit('hospitalUpdate', {
        hospitalId: hospital.name,
        updates: {
          [bedType === 'general' ? 'generalBeds' : bedType === 'icu' ? 'icuBeds' : 'ventilators']: count,
          lastUpdated: hospital.lastUpdated
        }
      });
      
      console.log(`Manual update: ${hospital.name} ${bedType} beds set to ${count}`);
    }
  });
  
  // Handle new hospital addition
  socket.on('addHospital', (hospitalData) => {
    const newHospital = {
      name: hospitalData.name,
      location: hospitalData.location,
      generalBeds: parseInt(hospitalData.generalBeds) || 0,
      icuBeds: parseInt(hospitalData.icuBeds) || 0,
      ventilators: parseInt(hospitalData.ventilators) || 0,
      lastUpdated: new Date().toISOString()
    };
    
    hospitalData.push(newHospital);
    saveHospitalData();
    
    // Broadcast new hospital to all clients
    io.emit('newHospital', newHospital);
    io.emit('fullDataUpdate', hospitalData);
    
    console.log(`New hospital added: ${newHospital.name}`);
  });
});

// API Routes
app.get('/api/hospitals', (req, res) => {
  res.json(hospitalData);
});

app.post('/api/hospitals', (req, res) => {
  const newHospital = {
    name: req.body.name,
    location: req.body.location,
    generalBeds: parseInt(req.body.generalBeds) || 0,
    icuBeds: parseInt(req.body.icuBeds) || 0,
    ventilators: parseInt(req.body.ventilators) || 0,
    lastUpdated: new Date().toISOString()
  };
  
  hospitalData.push(newHospital);
  saveHospitalData();
  
  // Broadcast to all connected clients
  io.emit('newHospital', newHospital);
  io.emit('fullDataUpdate', hospitalData);
  
  res.json({ success: true, hospital: newHospital });
});

app.put('/api/hospitals/:name', (req, res) => {
  const hospitalName = req.params.name;
  const hospital = hospitalData.find(h => h.name === hospitalName);
  
  if (hospital) {
    Object.assign(hospital, req.body);
    hospital.lastUpdated = new Date().toISOString();
    saveHospitalData();
    
    // Broadcast update
    io.emit('hospitalUpdate', {
      hospitalId: hospital.name,
      updates: req.body
    });
    
    res.json({ success: true, hospital });
  } else {
    res.status(404).json({ error: 'Hospital not found' });
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize
loadHospitalData();

// Start real-time updates
setInterval(simulateBedUpdates, 5000); // Update every 5 seconds

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Real-time hospital bed tracker active`);
  console.log(`🔗 WebSocket server ready for connections`);
}); 