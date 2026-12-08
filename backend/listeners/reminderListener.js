const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates sending an SMS (takes 2 seconds). Runs in background, API does not wait.
appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${appointmentNo} (${doctorName}, ${date} ${timeSlot})`);
    await delay(2000);
    console.log(`[REMINDER] done  ${new Date().toISOString()} - ${appointmentNo}`);
  } catch (err) {
    // never crash the server because of a listener
    console.error('[REMINDER] failed:', err.message);
  }
});
