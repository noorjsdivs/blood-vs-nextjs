INSERT INTO drops (id, slug, name, alt, price, opens) VALUES
  (1, 'switchback', 'Switchback', 'Red low-top sneaker with a cream sole and navy laces', 140, ''),
  (2, 'paperboy', 'Paperboy', 'Cream low-top sneaker with a black toe and black laces', 120, ''),
  (3, 'nightbus', 'Night Bus', 'Navy low-top sneaker with yellow laces and a yellow stripe', 160, 'Opens next'),
  (4, 'lowtide', 'Low Tide', 'Teal low-top sneaker with a sand sole and white laces', 130, 'Opens after Night Bus');

INSERT INTO stock (drop_id, size, made, unsold) VALUES
  (1, 38, 4, 4), (1, 39, 6, 6), (1, 40, 9, 9), (1, 41, 13, 13), (1, 42, 16, 16), (1, 43, 17, 17), (1, 44, 14, 14), (1, 45, 10, 10), (1, 46, 7, 7), (1, 47, 4, 4),
  (2, 38, 4, 0), (2, 39, 6, 0), (2, 40, 9, 0), (2, 41, 13, 0), (2, 42, 16, 0), (2, 43, 17, 0), (2, 44, 14, 0), (2, 45, 10, 0), (2, 46, 7, 0), (2, 47, 4, 0),
  (3, 38, 4, 4), (3, 39, 6, 6), (3, 40, 9, 9), (3, 41, 13, 13), (3, 42, 16, 16), (3, 43, 17, 17), (3, 44, 14, 14), (3, 45, 10, 10), (3, 46, 7, 7), (3, 47, 4, 4),
  (4, 38, 4, 4), (4, 39, 6, 6), (4, 40, 9, 9), (4, 41, 13, 13), (4, 42, 16, 16), (4, 43, 17, 17), (4, 44, 14, 14), (4, 45, 10, 10), (4, 46, 7, 7), (4, 47, 4, 4);
