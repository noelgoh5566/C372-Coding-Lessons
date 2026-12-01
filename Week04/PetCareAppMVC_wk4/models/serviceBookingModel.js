const connection = require('../config/db');

function getBookingsByOwner(ownerId, callback) {
  const sql = `
    SELECT
      sb.id AS booking_id,
      sb.booking_date,
      p.name AS pet_name,
      s.name AS service_name,
      sb.booked_price,
      sb.booking_status,
      pay.payment_status
    FROM service_bookings sb
    JOIN pets p ON p.id = sb.pet_id
    JOIN services s ON s.id = sb.service_id
    LEFT JOIN payments pay ON pay.booking_id = sb.id
    WHERE p.owner_id = ?
    ORDER BY sb.created_at DESC, sb.id DESC
  `;

  connection.query(sql, [ownerId], callback);
}

function createPendingBooking(ownerId, petId, serviceId, bookingDate, callback) {
  const safeCallback = typeof callback === 'function' ? callback : () => {};

  connection.beginTransaction((transactionError) => {
    if (transactionError) {
      return safeCallback(transactionError);
    }

    const verifyPetSql = 'SELECT id FROM pets WHERE id = ? AND owner_id = ?';
    connection.query(verifyPetSql, [petId, ownerId], (petError, petRows) => {
      if (petError) {
        return connection.rollback(() => safeCallback(petError));
      }

      if (!petRows || petRows.length === 0) {
        return connection.rollback(() => safeCallback(null, null));
      }

      const verifyServiceSql = 'SELECT id, price FROM services WHERE id = ? AND is_active = 1';
      connection.query(verifyServiceSql, [serviceId], (serviceError, serviceRows) => {
        if (serviceError) {
          return connection.rollback(() => safeCallback(serviceError));
        }

        if (!serviceRows || serviceRows.length === 0) {
          return connection.rollback(() => safeCallback(null, null));
        }

        const selectedService = serviceRows[0];
        const bookingSql = `
          INSERT INTO service_bookings (pet_id, service_id, booking_date, booked_price, booking_status)
          VALUES (?, ?, ?, ?, ?)
        `;

        connection.query(
          bookingSql,
          [petId, serviceId, bookingDate, selectedService.price, 'pending'],
          (bookingError, bookingResult) => {
            if (bookingError) {
              return connection.rollback(() => safeCallback(bookingError));
            }

            const paymentSql = `
              INSERT INTO payments (booking_id, amount, payment_status)
              VALUES (?, ?, ?)
            `;

            connection.query(
              paymentSql,
              [bookingResult.insertId, selectedService.price, 'pending'],
              (paymentError, paymentResult) => {
                if (paymentError) {
                  return connection.rollback(() => safeCallback(paymentError));
                }

                connection.commit((commitError) => {
                  if (commitError) {
                    return connection.rollback(() => safeCallback(commitError));
                  }

                  safeCallback(null, {
                    bookingId: bookingResult.insertId,
                    paymentId: paymentResult.insertId
                  });
                });
              }
            );
          }
        );
      });
    });
  });
}

module.exports = { createPendingBooking, getBookingsByOwner };
