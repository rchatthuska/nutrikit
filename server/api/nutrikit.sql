-- NutriKit database: rebuilt and seeded every time the Flask server starts.
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS foods;
DROP TABLE IF EXISTS categories;

-- The food groups shown in the category dropdown.
CREATE TABLE categories (
  value      TEXT PRIMARY KEY,          -- used in code and URLs, e.g. 'proteins'
  label      TEXT NOT NULL,             -- shown to the user, e.g. 'Proteins'
  sort_order INTEGER NOT NULL UNIQUE    -- dropdown order
);

-- One row per food. Amounts are per serving; fats, carbohydrate and protein in grams.
CREATE TABLE foods (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL CHECK (name <> ''),
  category      TEXT NOT NULL REFERENCES categories(value),
  calories      INTEGER NOT NULL CHECK (calories >= 0),
  total_fat     DOUBLE PRECISION NOT NULL CHECK (total_fat >= 0),
  saturated_fat DOUBLE PRECISION NOT NULL CHECK (saturated_fat >= 0),
  trans_fat     DOUBLE PRECISION NOT NULL CHECK (trans_fat >= 0),
  carbohydrate  DOUBLE PRECISION NOT NULL CHECK (carbohydrate >= 0),
  protein       DOUBLE PRECISION NOT NULL CHECK (protein >= 0)
);

-- No two foods with the same name (ignoring capitals) in one category.
CREATE UNIQUE INDEX foods_category_name ON foods (category, LOWER(name));

INSERT INTO categories (value, label, sort_order) VALUES
  ('proteins', 'Proteins', 1),
  ('fruits', 'Fruits', 2),
  ('vegetables', 'Vegetables', 3),
  ('dairy', 'Dairy', 4),
  ('grain', 'Grain', 5);

INSERT INTO foods (name, category, calories, total_fat, saturated_fat, trans_fat, carbohydrate, protein) VALUES
  -- Proteins
  ('Steak', 'proteins', 300, 5.73, 2.183, 0.182, 0, 29.44),
  ('Ground beef', 'proteins', 200, 13.1, 5.3, 0.6, 0, 15.18),
  ('Chicken', 'proteins', 100, 9.3, 2.5, 0.1, 0, 27.14),
  ('Fish', 'proteins', 80, 6.34, 1, 0, 0, 19.84),
  ('Soy', 'proteins', 50, 19.94, 2.884, 0, 30.16, 36.49),
  -- Fruits
  ('Orange', 'fruits', 300, 0.12, 0, 0, 11.75, 0.94),
  ('Banana', 'fruits', 200, 0.33, 0, 0, 22.84, 1.09),
  ('Pineapple', 'fruits', 100, 0.12, 0, 0, 13.12, 0.54),
  ('Grapes', 'fruits', 80, 0.16, 0, 0, 18.1, 0.72),
  ('Blueberries', 'fruits', 50, 0.33, 0, 0, 14.49, 0.74),
  -- Vegetables
  ('Romaine', 'vegetables', 30, 0.3, 0, 0, 3.3, 1.2),
  ('Green beans', 'vegetables', 40, 0.22, 0, 0, 6.97, 1.83),
  ('Squash', 'vegetables', 100, 0.2, 0, 0, 3.4, 1.2),
  ('Spinach', 'vegetables', 50, 0.4, 0, 0, 3.6, 2.9),
  ('Kale', 'vegetables', 10, 0.9, 0, 0, 8.8, 4.3),
  -- Dairy
  ('Milk', 'dairy', 300, 3.9, 2.4, 0, 4.8, 3.2),
  ('Yoghurt', 'dairy', 200, 5, 0, 0, 3.98, 9),
  ('Cheddar cheese', 'dairy', 200, 9, 6, 0, 0, 7),
  ('Skim milk', 'dairy', 100, 0.2, 0.1, 0, 12.5, 8.3),
  ('Cottage cheese', 'dairy', 80, 4.3, 0, 0, 3.38, 11.12),
  -- Grain
  ('Bread', 'grain', 200, 1.1, 0, 0, 13.8, 4),
  ('Bagel', 'grain', 300, 1.7, 0.1, 0, 68, 13.8),
  ('Pita', 'grain', 250, 1.7, 0.3, 0, 35.2, 6.3),
  ('Naan', 'grain', 210, 3.3, 0.1, 0, 16.9, 2.7),
  ('Tortilla', 'grain', 120, 0.5, 0.1, 0, 8.5, 1.1);


-- App-wide settings. Exactly one row (id = 1): the daily calorie goal.
CREATE TABLE settings (
  id           INTEGER PRIMARY KEY CHECK (id = 1),
  calorie_goal INTEGER NOT NULL CHECK (calorie_goal BETWEEN 500 AND 10000)
);

INSERT INTO settings (id, calorie_goal) VALUES (1, 2000);