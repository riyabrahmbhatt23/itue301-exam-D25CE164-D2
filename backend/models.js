const { Schema, model } = require('mongoose');

const Customer = model('Customer', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { type: String, required: true, select: false },
  phone: String,
  role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
}, { timestamps: true, collection: 'customers' }));

const Hub = model('Hub', new Schema({
  name: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, match: /^\d{6}$/ },
  isOperational: { type: Boolean, default: true },
}, { timestamps: true, collection: 'hubs' }));

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const parcelSchema = new Schema({
  trackingId: { type: String, required: true, unique: true },
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  originHubId: { type: Schema.Types.ObjectId, ref: 'Hub', required: true },
  destinationCity: { type: String, required: true, trim: true },
  weightKg: { type: Number, required: true, min: 0.1, max: 30 },
  serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
  charge: { type: Number, required: true, min: 0 },
  status: { type: String, enum: [...FLOW, 'cancelled'], default: 'booked' },
}, { timestamps: true, collection: 'parcels' });
parcelSchema.index({ customerId: 1, createdAt: -1 });
module.exports = { Customer, Hub, Parcel: model('Parcel', parcelSchema), FLOW };
