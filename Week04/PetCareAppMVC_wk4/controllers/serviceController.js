const Pet = require('../models/petModel');
const Service = require('../models/serviceModel');
const ServiceBooking = require('../models/serviceBookingModel');

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidPositiveInteger(value) {
  if (value === undefined || value === null || value === '') {
    return false;
  }

  const numberValue = Number(value);
  return Number.isInteger(numberValue) && numberValue > 0;
}

function isValidBookingDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const parsedDate = new Date(year, month - 1, day);

  if (
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
  ) {
    return false;
  }

  const today = new Date();
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return parsedDate >= todayDate;
}

function listServices(req, res) {
  const ownerId = req.session.user.id;
  const requestedPetId = req.query.petId;

  Pet.getByOwner(ownerId, (petError, pets) => {
    if (petError) {
      console.error('Unable to load pets:', petError);
      return res.status(500).send('Unable to load pets.');
    }

    Service.getActiveServices((serviceError, services) => {
      if (serviceError) {
        console.error('Unable to load services:', serviceError);
        return res.status(500).send('Unable to load services.');
      }

      let selectedPetId = '';
      if (requestedPetId !== undefined && requestedPetId !== null && requestedPetId !== '') {
        const isOwnedPet = pets.some((pet) => String(pet.id) === String(requestedPetId));
        if (isOwnedPet) {
          selectedPetId = String(requestedPetId);
        }
      }

      res.render('services', {
        session: req.session,
        messages: req.flash('success'),
        errors: req.flash('error'),
        pets: pets || [],
        services: services || [],
        selectedPetId,
        today: getLocalDateString()
      });
    });
  });
}

function createBooking(req, res) {
  const ownerId = req.session.user.id;
  const { petId, serviceId, bookingDate } = req.body;
  const parsedPetId = Number(petId);
  const parsedServiceId = Number(serviceId);

  if (!isValidPositiveInteger(petId) || !isValidPositiveInteger(serviceId) || !isValidBookingDate(bookingDate)) {
    req.flash('error', 'Choose a pet, service, and valid booking date.');
    return res.redirect('/services');
  }

  ServiceBooking.createPendingBooking(ownerId, parsedPetId, parsedServiceId, bookingDate, (bookingError, result) => {
    if (bookingError) {
      console.error('Booking creation failed:', bookingError);
      req.flash('error', 'Unable to create the booking. Please try again.');
      return res.redirect(`/services?petId=${encodeURIComponent(parsedPetId)}`);
    }

    if (!result) {
      req.flash('error', 'That pet or service is unavailable for booking.');
      return res.redirect('/services');
    }

    req.flash('success', 'Booking created. Payment is pending; no payment has been processed.');
    return res.redirect('/bookings');
  });
}

function listBookings(req, res) {
  const ownerId = req.session.user.id;

  ServiceBooking.getBookingsByOwner(ownerId, (bookingError, bookings) => {
    if (bookingError) {
      console.error('Unable to load booking history:', bookingError);
      return res.status(500).send('Unable to load booking history.');
    }

    res.render('bookings', {
      session: req.session,
      messages: req.flash('success'),
      errors: req.flash('error'),
      bookings: bookings || []
    });
  });
}

module.exports = { listServices, createBooking, listBookings };
