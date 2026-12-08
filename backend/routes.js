const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const NodeCache = require('node-cache');
const { randomUUID } = require('node:crypto');
const { isObjectIdOrHexString } = require('mongoose');
const { Customer, Hub, Parcel, FLOW } = require('./models');
const authGuard = require('./middleware/authGuard');
const authorize = require('./middleware/authorize');
const validateParcel = require('./middleware/validateParcel');
const parcelEvents = require('./events/parcelEvents');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const hubsKey = 'hubs:all';
let hubRevision = 0;
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const customerDetails = ({ id, name, email, phone, role }) => ({ id, name, email, phone, role });
const parcelLookup = id => isObjectIdOrHexString(id) ? { _id: id } : { trackingId: id };

router.post('/auth/register', async (req, res) => {
  const { name, email, phone, password } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string'
      || (phone != null && typeof phone !== 'string') || typeof password !== 'string'
      || password.length < 6 || Buffer.byteLength(password) > 72) {
    return fail(res, 400, 'Provide a name, email, and password of at least 6 characters and at most 72 bytes.');
  }
  const customer = await Customer.create({ name, email, phone, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ success: true, customer: customerDetails(customer) });
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return fail(res, 400, 'Email and password are required.');
  }
  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!customer || Buffer.byteLength(password) > 72 || !await bcrypt.compare(password, customer.password)) {
    return fail(res, 401, 'Invalid email or password.');
  }
  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, customer: customerDetails(customer), token });
});

router.get('/hubs', async (_req, res) => {
  const cached = cache.get(hubsKey);
  if (cached !== undefined) return res.set('X-Cache', 'HIT').json({ success: true, hubs: cached });
  const revision = hubRevision;
  const hubs = await Hub.find().sort('name').lean();
  if (revision === hubRevision) cache.set(hubsKey, hubs);
  res.set('X-Cache', 'MISS').json({ success: true, hubs });
});

router.patch('/hubs/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findOneAndUpdate(
    { _id: req.params.id }, [{ $set: { isOperational: { $not: ['$isOperational'] } } }], { new: true },
  );
  if (!hub) return fail(res, 404, 'Hub not found.');
  hubRevision++;
  cache.del(hubsKey);
  res.json({ success: true, hub });
});

router.post('/parcels', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
  const hub = await Hub.findById(originHubId);
  if (!hub?.isOperational) return fail(res, 400, 'Choose an operational origin hub.');
  const customer = await Customer.findById(req.user.id).select('email');
  if (!customer) return fail(res, 401, 'Customer account no longer exists.');
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
  const parcel = await Parcel.create({
    trackingId: `SP-${randomUUID()}`, customerId: req.user.id,
    originHubId, destinationCity, weightKg, serviceType, charge,
  });
  parcelEvents.emit('parcel-booked', { trackingId: parcel.trackingId, destinationCity: parcel.destinationCity, email: customer.email });
  res.status(201).json({ success: true, trackingId: parcel.trackingId, parcel });
});

router.get('/parcels/my', authGuard, authorize('customer'), async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city');
  res.json({ success: true, parcels });
});

router.patch('/parcels/:id/cancel', authGuard, authorize('customer'), async (req, res) => {
  const current = await Parcel.findOne(parcelLookup(req.params.id));
  if (!current) return fail(res, 404, 'Parcel not found.');
  if (!current.customerId.equals(req.user.id)) return fail(res, 403, 'You do not own this parcel.');
  const parcel = await Parcel.findOneAndUpdate(
    { _id: current.id, customerId: req.user.id, status: 'booked' },
    { status: 'cancelled' }, { new: true, runValidators: true },
  ).populate('originHubId', 'name city');
  if (!parcel) return fail(res, 400, 'Only booked parcels can be cancelled.');
  res.json({ success: true, parcel });
});

router.patch('/parcels/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const { status } = req.body ?? {};
  const current = await Parcel.findOne(parcelLookup(req.params.id));
  if (!current) return fail(res, 404, 'Parcel not found.');
  const index = FLOW.indexOf(current.status);
  if (index < 0 || !FLOW[index + 1] || FLOW[index + 1] !== status) {
    return fail(res, 400, 'A parcel can only move to the next delivery status.');
  }
  const parcel = await Parcel.findOneAndUpdate(
    { _id: current.id, status: current.status }, { status }, { new: true, runValidators: true },
  );
  if (!parcel) return fail(res, 400, 'The parcel status has already changed.');
  res.json({ success: true, parcel });
});

module.exports = router;
