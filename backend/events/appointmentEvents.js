const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

// One shared instance, so every file talks to the same emitter
module.exports = new AppointmentEvents();
