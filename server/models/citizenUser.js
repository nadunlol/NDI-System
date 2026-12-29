const mongoose = require('mongoose');

const CitizenUserSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email:    { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

module.exports = mongoose.models.CitizenUser || mongoose.model('CitizenUser', CitizenUserSchema);
