INSERT INTO drops (id, slug, name, alt, price, opens, story, upper, sole, fit) VALUES
  (1, 'switchback', 'Switchback', 'Red low-top sneaker with a cream sole and navy laces', 140, '', 'Named after the sharp turns on a mountain road. The cream stripe leans forward, so it looks quick even when you stand still.', 'Red suede with a cream leather stripe', 'Cream rubber on a navy base', 'True to size'),
  (2, 'paperboy', 'Paperboy', 'Cream low-top sneaker with a black toe and black laces', 120, '', 'Made for early rounds on a bicycle. The black toe hides the marks a pedal leaves behind.', 'Cream canvas with a black leather toe', 'White rubber on a black base', 'True to size'),
  (3, 'nightbus', 'Night Bus', 'Navy low-top sneaker with yellow laces and a yellow stripe', 160, 'Opens next', 'For the last ride home. The yellow is the color of the lit windows when the bus comes around the corner.', 'Navy suede with a yellow leather stripe', 'White rubber on a yellow base', 'A little narrow. Between two sizes, take the larger one'),
  (4, 'lowtide', 'Low Tide', 'Teal low-top sneaker with a sand sole and white laces', 130, 'Opens after Night Bus', 'Teal like shallow water, sand like the beach it leaves behind. Our lightest shoe.', 'Teal canvas with a sand leather stripe', 'Sand rubber on a teal base', 'True to size');

INSERT INTO stock (drop_id, size, made, unsold) VALUES
  (1, 38, 4, 4), (1, 39, 6, 6), (1, 40, 9, 9), (1, 41, 13, 13), (1, 42, 16, 16), (1, 43, 17, 17), (1, 44, 14, 14), (1, 45, 10, 10), (1, 46, 7, 7), (1, 47, 4, 4),
  (2, 38, 4, 0), (2, 39, 6, 0), (2, 40, 9, 0), (2, 41, 13, 0), (2, 42, 16, 0), (2, 43, 17, 0), (2, 44, 14, 0), (2, 45, 10, 0), (2, 46, 7, 0), (2, 47, 4, 0),
  (3, 38, 4, 4), (3, 39, 6, 6), (3, 40, 9, 9), (3, 41, 13, 13), (3, 42, 16, 16), (3, 43, 17, 17), (3, 44, 14, 14), (3, 45, 10, 10), (3, 46, 7, 7), (3, 47, 4, 4),
  (4, 38, 4, 4), (4, 39, 6, 6), (4, 40, 9, 9), (4, 41, 13, 13), (4, 42, 16, 16), (4, 43, 17, 17), (4, 44, 14, 14), (4, 45, 10, 10), (4, 46, 7, 7), (4, 47, 4, 4);

INSERT INTO orders (drop_id, pair, size, shopper, placed_at) VALUES
  (2, 1, 38, 'seed-1', 1798192800), (2, 2, 40, 'seed-2', 1798192804), (2, 3, 42, 'seed-3', 1798192806), (2, 4, 45, 'seed-4', 1798192807), (2, 5, 47, 'seed-5', 1798192808),
  (2, 6, 45, 'seed-6', 1798192809), (2, 7, 42, 'seed-7', 1798192810), (2, 8, 43, 'seed-8', 1798192811), (2, 9, 38, 'seed-9', 1798192812), (2, 10, 40, 'seed-10', 1798192812),
  (2, 11, 43, 'seed-11', 1798192813), (2, 12, 43, 'seed-12', 1798192814), (2, 13, 39, 'seed-13', 1798192814), (2, 14, 45, 'seed-14', 1798192815), (2, 15, 38, 'seed-15', 1798192815),
  (2, 16, 45, 'seed-16', 1798192816), (2, 17, 40, 'seed-17', 1798192816), (2, 18, 42, 'seed-18', 1798192817), (2, 19, 43, 'seed-19', 1798192817), (2, 20, 47, 'seed-20', 1798192818),
  (2, 21, 44, 'seed-21', 1798192818), (2, 22, 45, 'seed-22', 1798192819), (2, 23, 46, 'seed-23', 1798192819), (2, 24, 46, 'seed-24', 1798192820), (2, 25, 42, 'seed-25', 1798192820),
  (2, 26, 43, 'seed-26', 1798192821), (2, 27, 45, 'seed-27', 1798192821), (2, 28, 43, 'seed-28', 1798192821), (2, 29, 44, 'seed-29', 1798192822), (2, 30, 40, 'seed-30', 1798192822),
  (2, 31, 41, 'seed-31', 1798192823), (2, 32, 47, 'seed-32', 1798192823), (2, 33, 44, 'seed-33', 1798192823), (2, 34, 43, 'seed-34', 1798192824), (2, 35, 41, 'seed-35', 1798192824),
  (2, 36, 44, 'seed-36', 1798192824), (2, 37, 41, 'seed-37', 1798192825), (2, 38, 43, 'seed-38', 1798192825), (2, 39, 44, 'seed-39', 1798192825), (2, 40, 42, 'seed-40', 1798192826),
  (2, 41, 38, 'seed-41', 1798192826), (2, 42, 42, 'seed-42', 1798192826), (2, 43, 43, 'seed-43', 1798192827), (2, 44, 44, 'seed-44', 1798192827), (2, 45, 41, 'seed-45', 1798192827),
  (2, 46, 41, 'seed-46', 1798192828), (2, 47, 42, 'seed-47', 1798192828), (2, 48, 40, 'seed-48', 1798192828), (2, 49, 43, 'seed-49', 1798192829), (2, 50, 41, 'seed-50', 1798192829),
  (2, 51, 43, 'seed-51', 1798192829), (2, 52, 41, 'seed-52', 1798192829), (2, 53, 46, 'seed-53', 1798192830), (2, 54, 45, 'seed-54', 1798192830), (2, 55, 44, 'seed-55', 1798192830),
  (2, 56, 40, 'seed-56', 1798192831), (2, 57, 42, 'seed-57', 1798192831), (2, 58, 41, 'seed-58', 1798192831), (2, 59, 40, 'seed-59', 1798192831), (2, 60, 41, 'seed-60', 1798192832),
  (2, 61, 42, 'seed-61', 1798192832), (2, 62, 40, 'seed-62', 1798192832), (2, 63, 43, 'seed-63', 1798192832), (2, 64, 44, 'seed-64', 1798192833), (2, 65, 39, 'seed-65', 1798192833),
  (2, 66, 43, 'seed-66', 1798192833), (2, 67, 42, 'seed-67', 1798192833), (2, 68, 44, 'seed-68', 1798192834), (2, 69, 44, 'seed-69', 1798192834), (2, 70, 41, 'seed-70', 1798192834),
  (2, 71, 42, 'seed-71', 1798192834), (2, 72, 39, 'seed-72', 1798192835), (2, 73, 44, 'seed-73', 1798192835), (2, 74, 40, 'seed-74', 1798192835), (2, 75, 41, 'seed-75', 1798192835),
  (2, 76, 43, 'seed-76', 1798192836), (2, 77, 43, 'seed-77', 1798192836), (2, 78, 39, 'seed-78', 1798192836), (2, 79, 46, 'seed-79', 1798192836), (2, 80, 41, 'seed-80', 1798192837),
  (2, 81, 44, 'seed-81', 1798192837), (2, 82, 42, 'seed-82', 1798192837), (2, 83, 42, 'seed-83', 1798192837), (2, 84, 44, 'seed-84', 1798192838), (2, 85, 44, 'seed-85', 1798192838),
  (2, 86, 43, 'seed-86', 1798192838), (2, 87, 45, 'seed-87', 1798192838), (2, 88, 42, 'seed-88', 1798192838), (2, 89, 42, 'seed-89', 1798192839), (2, 90, 45, 'seed-90', 1798192839),
  (2, 91, 47, 'seed-91', 1798192839), (2, 92, 39, 'seed-92', 1798192839), (2, 93, 46, 'seed-93', 1798192840), (2, 94, 42, 'seed-94', 1798192840), (2, 95, 45, 'seed-95', 1798192840),
  (2, 96, 39, 'seed-96', 1798192840), (2, 97, 46, 'seed-97', 1798192840), (2, 98, 43, 'seed-98', 1798192841), (2, 99, 46, 'seed-99', 1798192841), (2, 100, 41, 'seed-100', 1798192841);
