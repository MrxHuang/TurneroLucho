-- Categorías de prioridad iniciales
INSERT INTO priority_category (code, name, rank, description) VALUES 
  ('DISCAPACIDAD', 'Personas con Discapacidad', 0, 'Máxima prioridad'),
  ('EMBARAZADA', 'Mujeres Embarazadas', 1, 'Segunda prioridad'),
  ('ADULTO_MAYOR', 'Adultos Mayores', 2, 'Tercera prioridad'),
  ('REGULAR', 'Cliente Regular', 3, 'Prioridad estándar')
ON DUPLICATE KEY UPDATE name=name;
