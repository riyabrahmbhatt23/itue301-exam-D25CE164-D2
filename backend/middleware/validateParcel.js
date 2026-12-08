const { isObjectIdOrHexString } = require('mongoose');

module.exports = (req, res, next) => {
  const { destinationCity, weightKg, serviceType = 'standard', originHubId } = req.body ?? {};
  if (typeof destinationCity !== 'string' || !destinationCity.trim()
      || typeof weightKg !== 'number' || !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30
      || !['standard', 'express'].includes(serviceType) || !isObjectIdOrHexString(originHubId)) {
    return res.status(400).json({
      success: false,
      message: 'Provide a destination city, a valid origin hub, a weight from 0.1 to 30 kg, and a valid service type.',
    });
  }
  next();
};
