CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS service_bookings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pet_id INT UNSIGNED NOT NULL,
  service_id INT UNSIGNED NOT NULL,
  booking_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  booked_price DECIMAL(10,2) NOT NULL,
  booking_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_service_bookings_pet_id (pet_id),
  INDEX idx_service_bookings_service_id (service_id),
  INDEX idx_service_bookings_booking_date (booking_date),
  CONSTRAINT fk_service_bookings_pet
    FOREIGN KEY (pet_id) REFERENCES pets(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_service_bookings_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id INT UNSIGNED NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  payment_reference VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_payments_booking_id (booking_id),
  CONSTRAINT fk_payments_booking
    FOREIGN KEY (booking_id) REFERENCES service_bookings(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;

INSERT INTO services (id, name, price, is_active)
SELECT 1, 'Basic Bath', 25.00, 1
WHERE NOT EXISTS (SELECT 1 FROM services WHERE id = 1);

INSERT INTO services (id, name, price, is_active)
SELECT 2, 'Full Grooming', 55.00, 1
WHERE NOT EXISTS (SELECT 1 FROM services WHERE id = 2);

INSERT INTO services (id, name, price, is_active)
SELECT 3, 'Nail Trimming', 15.00, 1
WHERE NOT EXISTS (SELECT 1 FROM services WHERE id = 3);

INSERT INTO services (id, name, price, is_active)
SELECT 4, 'Health Check-up', 40.00, 1
WHERE NOT EXISTS (SELECT 1 FROM services WHERE id = 4);

INSERT INTO services (id, name, price, is_active)
SELECT 5, 'Vaccination', 35.00, 1
WHERE NOT EXISTS (SELECT 1 FROM services WHERE id = 5);

INSERT INTO services (id, name, price, is_active)
SELECT 6, 'Dental Cleaning', 60.00, 1
WHERE NOT EXISTS (SELECT 1 FROM services WHERE id = 6);

INSERT INTO services (id, name, price, is_active)
SELECT 7, 'Pet Daycare (Full Day)', 45.00, 1
WHERE NOT EXISTS (SELECT 1 FROM services WHERE id = 7);

INSERT INTO services (id, name, price, is_active)
SELECT 8, 'Pet Sitting (Per Visit)', 30.00, 1
WHERE NOT EXISTS (SELECT 1 FROM services WHERE id = 8);
