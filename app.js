let hospitalData = [];
let currentFilter = 'all';
let socket = null;
let isConnected = false;

// Initialize Socket.IO connection
function initializeSocket() {
  socket = io();
  
  socket.on('connect', () => {
    console.log('Connected to server');
    isConnected = true;
    updateConnectionStatus(true);
  });
  
  socket.on('disconnect', () => {
    console.log('Disconnected from server');
    isConnected = false;
    updateConnectionStatus(false);
  });
  
  // Handle full data updates
  socket.on('fullDataUpdate', (data) => {
    hospitalData = data;
    displayHospitals(hospitalData);
    updateStats(hospitalData);
  });
  
  // Handle individual hospital updates
  socket.on('hospitalUpdate', (update) => {
    const hospital = hospitalData.find(h => h.name === update.hospitalId);
    if (hospital) {
      Object.assign(hospital, update.updates);
      displayHospitals(hospitalData);
      updateStats(hospitalData);
      
      // Show update notification
      showUpdateNotification(update.hospitalId, update.updates);
    }
  });
  
  // Handle new hospital additions
  socket.on('newHospital', (newHospital) => {
    hospitalData.push(newHospital);
    displayHospitals(hospitalData);
    updateStats(hospitalData);
    
    // Show new hospital notification
    showNewHospitalNotification(newHospital);
  });
  
  // Handle connection errors
  socket.on('connect_error', (error) => {
    console.error('Connection error:', error);
    showError('Connection lost. Trying to reconnect...');
  });
}

function updateConnectionStatus(connected) {
  const statusElement = document.getElementById('connectionStatus');
  if (statusElement) {
    statusElement.textContent = connected ? '🟢 Live' : '🔴 Offline';
    statusElement.className = connected ? 'status-connected' : 'status-disconnected';
  }
}

function showUpdateNotification(hospitalName, updates) {
  const notification = document.createElement('div');
  notification.className = 'notification update-notification';
  notification.innerHTML = `
    <i class="fas fa-sync-alt"></i>
    <span>${hospitalName} updated</span>
  `;
  
  document.body.appendChild(notification);
  
  // Remove notification after 3 seconds
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

function showNewHospitalNotification(hospital) {
  const notification = document.createElement('div');
  notification.className = 'notification new-hospital-notification';
  notification.innerHTML = `
    <i class="fas fa-hospital-alt"></i>
    <span>New hospital added: ${hospital.name}</span>
  `;
  
  document.body.appendChild(notification);
  
  // Remove notification after 5 seconds
  setTimeout(() => {
    notification.remove();
  }, 5000);
}

function displayHospitals(hospitals) {
  const list = document.getElementById("hospitalList");
  
  if (hospitals.length === 0) {
    list.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: #666;">
        <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
        <h3>No hospitals found</h3>
        <p>Try adjusting your search or filter criteria</p>
      </div>
    `;
    return;
  }

  list.innerHTML = "";

  hospitals.forEach((hospital, index) => {
    const isAvailable = hospital.generalBeds > 0;
    const statusClass = isAvailable ? "available" : "full";
    const statusText = isAvailable ? "Available" : "Full";
    
    const card = `
      <div class="hospital-card" style="animation-delay: ${index * 0.1}s;">
        <h3>
          ${hospital.name}
          <span class="status-badge ${statusClass}">${statusText}</span>
        </h3>
        
        <div class="hospital-info">
          <div class="info-row">
            <span class="info-label">
              <i class="fas fa-map-marker-alt"></i>
              Location
            </span>
            <span class="info-value">${hospital.location}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">
              <i class="fas fa-bed"></i>
              General Beds
            </span>
            <span class="info-value bed-count">
              <i class="fas fa-bed"></i>
              ${hospital.generalBeds}
            </span>
          </div>
          
          <div class="info-row">
            <span class="info-label">
              <i class="fas fa-procedures"></i>
              ICU Beds
            </span>
            <span class="info-value bed-count">
              <i class="fas fa-procedures"></i>
              ${hospital.icuBeds}
            </span>
          </div>
          
          <div class="info-row">
            <span class="info-label">
              <i class="fas fa-lungs"></i>
              Ventilators
            </span>
            <span class="info-value bed-count">
              <i class="fas fa-lungs"></i>
              ${hospital.ventilators}
            </span>
          </div>
        </div>
        
        <div class="last-updated">
          <i class="fas fa-clock"></i>
          Last updated: ${formatDate(hospital.lastUpdated)}
        </div>
        
        <div class="hospital-actions">
          <button class="action-btn" onclick="editHospital('${hospital.name}')">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn" onclick="viewDetails('${hospital.name}')">
            <i class="fas fa-info-circle"></i>
          </button>
        </div>
      </div>
    `;
    list.innerHTML += card;
  });
}

function updateStats(hospitals) {
  const totalBeds = hospitals.reduce((sum, hospital) => 
    sum + hospital.generalBeds + hospital.icuBeds, 0);
  
  const availableBeds = hospitals.reduce((sum, hospital) => 
    sum + hospital.generalBeds, 0);
  
  const totalHospitals = hospitals.length;

  document.getElementById('totalBeds').textContent = totalBeds;
  document.getElementById('availableBeds').textContent = availableBeds;
  document.getElementById('totalHospitals').textContent = totalHospitals;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now - date) / (1000 * 60));
  
  if (diffInMinutes < 1) {
    return 'Just now';
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
  } else if (diffInMinutes < 1440) {
    const hours = Math.floor(diffInMinutes / 60);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  }
}

function filterHospitals() {
  const searchValue = document.getElementById("searchInput").value.toLowerCase();
  
  let filtered = hospitalData.filter(hospital => {
    const matchesSearch = hospital.name.toLowerCase().includes(searchValue) || 
                         hospital.location.toLowerCase().includes(searchValue);
    
    if (currentFilter === 'all') {
      return matchesSearch;
    } else if (currentFilter === 'available') {
      return matchesSearch && hospital.generalBeds > 0;
    } else if (currentFilter === 'full') {
      return matchesSearch && hospital.generalBeds === 0;
    }
    
    return matchesSearch;
  });
  
  displayHospitals(filtered);
}

function showError(message) {
  const list = document.getElementById("hospitalList");
  list.innerHTML = `
    <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: #ef4444;">
      <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
      <h3>Connection Error</h3>
      <p>${message}</p>
      <button onclick="location.reload()" class="retry-btn">Retry Connection</button>
    </div>
  `;
}

function editHospital(hospitalName) {
  const hospital = hospitalData.find(h => h.name === hospitalName);
  if (hospital) {
    showEditModal(hospital);
  }
}

function viewDetails(hospitalName) {
  const hospital = hospitalData.find(h => h.name === hospitalName);
  if (hospital) {
    showDetailsModal(hospital);
  }
}

function showEditModal(hospital) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>Edit ${hospital.name}</h3>
        <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>General Beds:</label>
          <input type="number" id="editGeneralBeds" value="${hospital.generalBeds}" min="0">
        </div>
        <div class="form-group">
          <label>ICU Beds:</label>
          <input type="number" id="editICUBeds" value="${hospital.icuBeds}" min="0">
        </div>
        <div class="form-group">
          <label>Ventilators:</label>
          <input type="number" id="editVentilators" value="${hospital.ventilators}" min="0">
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancel</button>
        <button class="btn btn-primary" onclick="saveHospitalChanges('${hospital.name}')">Save Changes</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function saveHospitalChanges(hospitalName) {
  const generalBeds = parseInt(document.getElementById('editGeneralBeds').value);
  const icuBeds = parseInt(document.getElementById('editICUBeds').value);
  const ventilators = parseInt(document.getElementById('editVentilators').value);
  
  if (socket && isConnected) {
    socket.emit('updateBed', {
      hospitalName: hospitalName,
      bedType: 'general',
      count: generalBeds
    });
    
    socket.emit('updateBed', {
      hospitalName: hospitalName,
      bedType: 'icu',
      count: icuBeds
    });
    
    socket.emit('updateBed', {
      hospitalName: hospitalName,
      bedType: 'ventilator',
      count: ventilators
    });
  }
  
  document.querySelector('.modal').remove();
}

function showDetailsModal(hospital) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>${hospital.name} Details</h3>
        <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
      </div>
      <div class="modal-body">
        <div class="detail-row">
          <strong>Location:</strong> ${hospital.location}
        </div>
        <div class="detail-row">
          <strong>General Beds:</strong> ${hospital.generalBeds}
        </div>
        <div class="detail-row">
          <strong>ICU Beds:</strong> ${hospital.icuBeds}
        </div>
        <div class="detail-row">
          <strong>Ventilators:</strong> ${hospital.ventilators}
        </div>
        <div class="detail-row">
          <strong>Last Updated:</strong> ${new Date(hospital.lastUpdated).toLocaleString()}
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-primary" onclick="this.closest('.modal').remove()">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

// Event listeners
document.getElementById("searchInput").addEventListener("input", filterHospitals);

// Filter button event listeners
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    // Remove active class from all buttons
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    
    // Add active class to clicked button
    e.target.classList.add('active');
    
    // Update current filter
    currentFilter = e.target.dataset.filter;
    
    // Re-filter hospitals
    filterHospitals();
  });
});

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  // Add connection status to header
  const header = document.querySelector('.header-content');
  const statusDiv = document.createElement('div');
  statusDiv.className = 'connection-status';
  statusDiv.innerHTML = '<span id="connectionStatus">🔄 Connecting...</span>';
  header.appendChild(statusDiv);
  
  // Initialize Socket.IO
  initializeSocket();
  
  // Show loading state
  const list = document.getElementById("hospitalList");
  list.innerHTML = '<div class="loading"></div>';
});