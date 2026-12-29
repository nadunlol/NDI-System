const express = require('express');
const Citizen = require('../models/Citizen');
const router = express.Router();

// INSERT new citizen
router.post('/', async (req, res) => {
    try {
        const citizen = new Citizen(req.body);
        await citizen.save();
        res.json({ success: true, data: citizen });
    } catch (err) {
        res.status(500).json({ success: false, error: err });
    }
});

// SHOW all citizens
router.get('/', async (req, res) => {
    const data = await Citizen.find();
    res.json(data);
});

// FIND by NDI ID
router.get('/id/:ndi', async (req, res) => {
    const data = await Citizen.findOne({ NDI_ID: req.params.ndi });
    res.json(data);
});

// FIND by first name
router.get('/first/:name', async (req, res) => {
    const data = await Citizen.find({ FirstName: req.params.name });
    res.json(data);
});

// FIND by last name
router.get('/last/:name', async (req, res) => {
    const data = await Citizen.find({ LastName: req.params.name });
    res.json(data);
});

// FIND by DoB
router.get('/dob/:dob', async (req, res) => {
    const data = await Citizen.find({ DoB: req.params.dob });
    res.json(data);
});

// FIND by Email
router.get('/email/:email', async (req, res) => {
    const data = await Citizen.findOne({ Email: req.params.email });
    res.json(data);
});

// FIND by Phone
router.get('/phone/:phone', async (req, res) => {
    const data = await Citizen.find({ Phone: req.params.phone });
    res.json(data);
});

// FIND by Occupation
router.get('/occupation/:occ', async (req, res) => {
    const data = await Citizen.find({ Occupation: req.params.occ });
    res.json(data);
});

// UPDATE by NDI ID
router.put('/id/:ndi', async (req, res) => {
    const updated = await Citizen.findOneAndUpdate(
        { NDI_ID: req.params.ndi },
        req.body,
        { new: true }
    );
    res.json(updated);
});

// UPDATE by First Name
router.put('/first/:name', async (req, res) => {
    const updated = await Citizen.findOneAndUpdate(
        { FirstName: req.params.name },
        req.body,
        { new: true }
    );
    res.json(updated);
});

// DELETE by NDI ID
router.delete('/id/:ndi', async (req, res) => {
    await Citizen.deleteOne({ NDI_ID: req.params.ndi });
    res.json({ success: true, message: "Citizen deleted" });
});

// Update citizen/application status
app.put('/api/citizens/:ndi/status', async (req, res) => {
  const { ndi } = req.params;
  const { Status } = req.body;

  try {
    const citizen = await Citizen.findOne({ NDI_ID: ndi });
    if (!citizen) return res.status(404).json({ success: false, message: "Citizen not found" });

    citizen.Status = Status;
    await citizen.save();

    res.json({ success: true, message: "Status updated successfully", data: citizen });

  } catch (err) {
    res.status(500).json({ success: false, message: "Error updating status", error: err.message });
  }
});

module.exports = router;
