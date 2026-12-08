const { setTimeout } = require('node:timers/promises');
const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId} to ${destinationCity}`);
    await setTimeout(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId}`);
  } catch (error) {
    console.error('[NOTIFY] failed', trackingId, error);
  }
});
