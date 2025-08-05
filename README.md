# 🏥 Hospital Bed Availability Tracker

A real-time web application for tracking hospital bed availability across healthcare facilities. Built with Node.js, Express, Socket.IO, and modern web technologies.

## ✨ Features

### 🔄 Real-time Updates
- **WebSocket-powered** live updates
- **Instant notifications** when bed availability changes
- **Connection status** indicator
- **Auto-reconnection** on network issues

### 📊 Dashboard
- **Live statistics** showing total beds, available beds, and hospital count
- **Real-time charts** and metrics
- **Filter options** (All, Available, Full)
- **Search functionality** by hospital name or location

### 🏥 Hospital Management
- **Edit bed counts** in real-time
- **View detailed information** for each hospital
- **Add new hospitals** dynamically
- **Status badges** (Available/Full)

### 🎨 Modern UI/UX
- **Responsive design** for all devices
- **Beautiful gradients** and animations
- **Glass morphism** effects
- **Smooth transitions** and hover effects

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone or download** the project files

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

### Development Mode
For development with auto-restart:
```bash
npm run dev
```

## 📁 Project Structure

```
Hospital_bed Availability system/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── index.html             # Main HTML file
├── style.css              # Modern CSS styles
├── app.js                 # Frontend JavaScript
├── data/
│   └── hospitals.json     # Hospital data
└── README.md             # This file
```

## 🔧 Configuration

### Server Configuration
- **Port**: Default 3000 (configurable via PORT environment variable)
- **Update Interval**: 5 seconds for simulated updates
- **CORS**: Enabled for all origins

### Data Structure
Each hospital in `data/hospitals.json` follows this structure:
```json
{
  "name": "Hospital Name",
  "location": "City, State",
  "generalBeds": 5,
  "icuBeds": 2,
  "ventilators": 1,
  "lastUpdated": "2024-01-01T10:30:00.000Z"
}
```

## 🔌 API Endpoints

### GET `/api/hospitals`
Returns all hospital data

### POST `/api/hospitals`
Add a new hospital
```json
{
  "name": "New Hospital",
  "location": "City, State",
  "generalBeds": 10,
  "icuBeds": 5,
  "ventilators": 2
}
```

### PUT `/api/hospitals/:name`
Update hospital data

## 🔄 WebSocket Events

### Client to Server
- `updateBed`: Update bed counts
- `addHospital`: Add new hospital

### Server to Client
- `fullDataUpdate`: Complete hospital data
- `hospitalUpdate`: Individual hospital updates
- `newHospital`: New hospital added

## 🎯 Real-time Features

### Automatic Updates
- **Simulated bed changes** every 5 seconds
- **Random availability fluctuations** for demo purposes
- **Persistent data storage** in JSON file

### Live Notifications
- **Update notifications** when bed counts change
- **New hospital notifications** when added
- **Connection status** indicators

### Interactive Features
- **Edit bed counts** via modal dialogs
- **View detailed information** for each hospital
- **Real-time search** and filtering

## 🛠️ Customization

### Adding Real Data
Replace the simulation in `server.js` with real data sources:
```javascript
// Replace simulateBedUpdates() with real API calls
function updateRealData() {
  // Fetch from your hospital management system
  // Update hospitalData array
  // Emit updates via Socket.IO
}
```

### Styling
Modify `style.css` to match your brand colors and design preferences.

### Database Integration
Replace JSON file storage with a database:
- MongoDB
- PostgreSQL
- MySQL
- SQLite

## 🔒 Security Considerations

For production deployment:
- **HTTPS/WSS** for secure connections
- **Authentication** for admin functions
- **Rate limiting** on API endpoints
- **Input validation** and sanitization
- **CORS** configuration for specific domains

## 📱 Browser Support

- **Chrome** 60+
- **Firefox** 55+
- **Safari** 12+
- **Edge** 79+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for your own applications.

## 🆘 Support

If you encounter any issues:
1. Check the browser console for errors
2. Verify the server is running on port 3000
3. Ensure all dependencies are installed
4. Check the network connection

## 🚀 Deployment

### Heroku
```bash
heroku create your-app-name
git push heroku main
```

### Vercel
```bash
npm install -g vercel
vercel
```

### DigitalOcean
- Upload files to your droplet
- Install Node.js
- Run `npm start`
- Configure nginx as reverse proxy

---

**Built with ❤️ for healthcare professionals** 