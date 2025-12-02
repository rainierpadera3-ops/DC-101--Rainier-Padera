
CREATE DATABASE IF NOT EXISTS event_reg_db;
USE event_reg_db;

CREATE TABLE events(
 id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(100),
 date DATE,
 location VARCHAR(100)
);

CREATE TABLE participants(
 id INT AUTO_INCREMENT PRIMARY KEY,
 fullname VARCHAR(100),
 email VARCHAR(100)
);

CREATE TABLE registrations(
 id INT AUTO_INCREMENT PRIMARY KEY,
 event_id INT,
 participant_id INT,
 FOREIGN KEY(event_id) REFERENCES events(id),
 FOREIGN KEY(participant_id) REFERENCES participants(id)
);

INSERT INTO events(name,date,location) VALUES
('Tech Seminar','2025-03-20','Auditorium'),
('Workshop','2025-04-10','Room 101');

INSERT INTO participants(fullname,email) VALUES
('Juan Dela Cruz','juan@test.com'),
('Maria Santos','maria@test.com');

INSERT INTO registrations(event_id,participant_id) VALUES (1,1),(2,2);
