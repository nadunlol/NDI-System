const mongoose = require('mongoose');

const CitizenSchema = new mongoose.Schema({
    NDI_ID: Number,
    ApplicationID: { type: String, required: true },
    FirstName: String,
    LastName: String,
    DoB: String,
    Email: String,
    Phone: String,
    Occupation: [String],
    Nationality: String,
    Blood_Group: String,
    Status: { type: String, enum: ['verified', 'pending', 'rejected'], default: 'pending' }
});

module.exports = mongoose.model('Citizen', CitizenSchema);

