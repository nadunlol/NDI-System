const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const CitizenUser = require('./models/citizenUser');

const app = express();
const PORT = process.env.PORT || 3000;
const path = require('path');

// Serve static frontend files
app.use(express.static('public'));
app.use(express.static(path.join(__dirname, 'public')));


// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MongoDB Connection
const MONGODB_URI = 'mongodb://localhost:27017/ndi_system';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// Citizen Schema
const citizenSchema = new mongoose.Schema({
  ApplicationID: { type: String, required: true, unique: true },
  Status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },

  NDI_ID: {
    type: String,
    required: true,
    unique: true
  },
  FirstName: {
    type: String,
    required: true
  },
  LastName: {
    type: String,
    required: true
  },
  DoB: {
    type: String,
    required: true
  },
  Email: {
    type: String,
    required: true,
    unique: true
  },
  Phone: {
    type: String,
    required: true
  },
  Occupation: {
    type: [String],
    default: []
  },
  Nationality: {
    type: String,
    default: 'Sri Lankan'
  },
  Blood_Group: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

const Citizen = mongoose.model('Citizen', citizenSchema);

// Helper function to generate NDI ID
function generateApplicationID() {
  return "APP-" + Math.floor(100000 + Math.random() * 900000);
}

// Helper function to generate NDI ID
function generateNDI_ID(dob) {
  // Format: YYYYMMDD + random 3 digits
  const dobParts = dob.split('-');
  const year = dobParts[0] || dobParts[2];
  const month = dobParts[1];
  const day = dobParts[2] || dobParts[0];
  const randomNum = Math.floor(100 + Math.random() * 900);
  return `${year}${month}${day}${randomNum}`;
}

// ==================== REST API ENDPOINTS ====================

// Insert a Citizen (POST)
app.post('/api/citizens', async (req, res) => {
  try {
    const { firstName, lastName, dob, email, phone, occupation, nationality, bloodGroup } = req.body;

    // Generate Application ID
    const appID = generateApplicationID();
    
    // Generate unique NDI_ID
    const ndiId = generateNDI_ID(dob);

    // Parse occupation into array
    let occupationArray = [];
    if (occupation) {
      occupationArray = occupation.split(',').map(o => o.trim());
    }
    
    const newCitizen = new Citizen({
      ApplicationID: appID,
      Status: "pending",

      NDI_ID: ndiId,
      FirstName: firstName,
      LastName: lastName,
      DoB: dob,
      Email: email,
      Phone: phone,
      Occupation: occupationArray,
      Nationality: nationality || 'Sri Lankan',
      Blood_Group: bloodGroup || ''
    });

    const savedCitizen = await newCitizen.save();
    res.status(201).json({
      success: true,
      message: 'Citizen registered successfully',
      data: savedCitizen
    });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Email or NDI_ID already exists'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error registering citizen',
        error: error.message
      });
    }
  }
});

// Show all Citizens (GET)
app.get('/api/citizens', async (req, res) => {
  try {
    const citizens = await Citizen.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: citizens.length,
      data: citizens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching citizens',
      error: error.message
    });
  }
});

// Find a Citizen by NDI ID (GET)
app.get('/api/citizens/ndi/:id', async (req, res) => {
  try {
    const citizen = await Citizen.findOne({ NDI_ID: req.params.id });
    if (!citizen) {
      return res.status(404).json({
        success: false,
        message: 'Citizen not found'
      });
    }
    res.status(200).json({
      success: true,
      data: citizen
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error finding citizen',
      error: error.message
    });
  }
});

// Find Citizen by First Name (GET)
app.get('/api/citizens/firstname/:name', async (req, res) => {
  try {
    const citizens = await Citizen.find({ 
      FirstName: new RegExp(req.params.name, 'i') 
    });
    res.status(200).json({
      success: true,
      count: citizens.length,
      data: citizens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error finding citizens',
      error: error.message
    });
  }
});

// Find Citizen by Last Name (GET)
app.get('/api/citizens/lastname/:name', async (req, res) => {
  try {
    const citizens = await Citizen.find({ 
      LastName: new RegExp(req.params.name, 'i') 
    });
    res.status(200).json({
      success: true,
      count: citizens.length,
      data: citizens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error finding citizens',
      error: error.message
    });
  }
});

// Find Citizen by Date of Birth (GET)
app.get('/api/citizens/dob/:date', async (req, res) => {
  try {
    const citizens = await Citizen.find({ DoB: req.params.date });
    res.status(200).json({
      success: true,
      count: citizens.length,
      data: citizens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error finding citizens',
      error: error.message
    });
  }
});

// Find Citizen by Email (GET)
app.get('/api/citizens/email/:email', async (req, res) => {
  try {
    const citizen = await Citizen.findOne({ Email: req.params.email });
    if (!citizen) {
      return res.status(404).json({
        success: false,
        message: 'Citizen not found'
      });
    }
    res.status(200).json({
      success: true,
      data: citizen
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error finding citizen',
      error: error.message
    });
  }
});

// Find Citizens by Phone Number (GET)
app.get('/api/citizens/phone/:phone', async (req, res) => {
  try {
    const citizens = await Citizen.find({ 
      Phone: new RegExp(req.params.phone, 'i') 
    });
    res.status(200).json({
      success: true,
      count: citizens.length,
      data: citizens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error finding citizens',
      error: error.message
    });
  }
});

// Find Citizen by Occupation (GET)
app.get('/api/citizens/occupation/:occupation', async (req, res) => {
  try {
    const citizens = await Citizen.find({ 
      Occupation: new RegExp(req.params.occupation, 'i') 
    });
    res.status(200).json({
      success: true,
      count: citizens.length,
      data: citizens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error finding citizens',
      error: error.message
    });
  }
});

// Update Citizen NDI ID (PUT)
app.put('/api/citizens/ndi/:oldId', async (req, res) => {
  try {
    const { newNDI_ID } = req.body;
    const citizen = await Citizen.findOneAndUpdate(
      { NDI_ID: req.params.oldId },
      { NDI_ID: newNDI_ID },
      { new: true, runValidators: true }
    );
    
    if (!citizen) {
      return res.status(404).json({
        success: false,
        message: 'Citizen not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'NDI ID updated successfully',
      data: citizen
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating NDI ID',
      error: error.message
    });
  }
});

// Update Citizen by First Name (PUT)
app.put('/api/citizens/:id', async (req, res) => {
  try {
    const updates = req.body;
    const citizen = await Citizen.findOneAndUpdate(
      { NDI_ID: req.params.id },
      updates,
      { new: true, runValidators: true }
    );
    
    if (!citizen) {
      return res.status(404).json({
        success: false,
        message: 'Citizen not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Citizen updated successfully',
      data: citizen
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating citizen',
      error: error.message
    });
  }
});

// Edit Citizen Status 
app.put('/api/citizens/:ndi/status', async (req, res) => {
  try {
    const ndi = req.params.ndi;
    const { Status } = req.body;

    const updated = await Citizen.findOneAndUpdate(
      { NDI_ID: ndi },
      { Status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Citizen not found" });
    }

    res.json({ success: true, data: updated });

  } catch (err) {
    res.status(500).json({ success: false, message: "Error updating", error: err.message });
  }
});

// Delete Citizen by NDI ID (DELETE)
app.delete('/api/citizens/ndi/:id', async (req, res) => {
  try {
    const citizen = await Citizen.findOneAndDelete({ NDI_ID: req.params.id });
    
    if (!citizen) {
      return res.status(404).json({
        success: false,
        message: 'Citizen not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Citizen deleted successfully',
      data: citizen
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting citizen',
      error: error.message
    });
  }
});

// Search by ApplicationID
app.get('/api/citizens/app/:appid', async (req, res) => {
  try {
    const citizen = await Citizen.findOne({ ApplicationID: req.params.appid });
    if (!citizen) return res.status(404).json({ success: false, message: "Application not found" });

    res.status(200).json({ success: true, data: citizen });

  } catch (e) {
    res.status(500).json({ success: false, message: "Error", error: e.message });
  }
});


// REGISTER endpoint
app.post('/api/citizen/register', async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        // Check if email already exists
        const existing = await CitizenUser.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "Email already registered" });
        }

        // Hash password
        const hashed = await bcrypt.hash(password, 10);

        // Save citizen
        const user = new CitizenUser({
            fullName,
            email,
            password: hashed
        });

        await user.save();
        res.json({ message: "Registration successful", user });
    }
    catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// LOGIN endpoint
app.post('/api/citizen/login', async (req, res) => {
    try {
        const { emailOrNdi, password } = req.body;

        // Find by email OR NDI
        const user = await CitizenUser.findOne({
            $or: [
                { email: emailOrNdi },
                { ndi: emailOrNdi } // only if you later add NDI to this model
            ]
        });

        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        // Check password
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: "Invalid password" });
        }

        res.json({
            message: "Login successful",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email
            }
        });
    }
    catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'NDI System API is running',
    timestamp: new Date()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
});

