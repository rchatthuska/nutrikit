# NutriKit

NutriKit is a meal-planning web app. You pick foods from a menu, build a list
of what you plan to eat, and see a running **Nutrition Facts** label and a
progress bar for your daily calorie goal. It has a React front end and a
Flask + PostgreSQL REST API. I built it as the term project for SWEN-344
(Web Engineering) at RIT.

![NutriKit screenshot](docs/screenshot.png)

## Features

- **Browse foods by category**: Proteins, Fruits, Vegetables, Dairy and Grain,
  with 25 foods to start with.
- **Build a meal**: add foods to a "selected" list (the same food can be
  added more than once) and remove them again.
- **Nutrition Facts label**: totals for calories, total, saturated and trans
  fat, carbohydrate and protein. Each nutrient shows its % Daily Value, using
  FDA values for a 2,000-calorie diet, and gets a "High" badge at 20% or more.
  Clicking a single food shows the label for that food alone.
- **Daily calorie goal**: a progress bar that compares your meal with your
  goal. The goal can be changed from 500 to 10,000 calories and is saved on
  the server.
- **Add, edit and delete foods**: every change is saved to the database.
  Validation happens in both the form and the API: no blank names, no negative
  or unrealistic amounts, saturated + trans fat can't exceed total fat, and no
  duplicate names within a category (ignoring capitals).
- **Handles a missing server**: if the API can't be reached, the app shows a
  message and a "Try again" button instead of crashing.

## Tech stack

| Layer    | Technology                                        |
|----------|---------------------------------------------------|
| Client   | React 19, Vite, Reactstrap (Bootstrap 5)          |
| Server   | Python, Flask, Flask-RESTful, Flask-CORS          |
| Database | PostgreSQL, through psycopg2                      |

## How it works

```
React client (Vite dev server)  ──HTTP/JSON──▶  Flask REST API (port 4999)  ──SQL──▶  PostgreSQL
```

- The client ([client/src/api.js](client/src/api.js)) calls the API at
  `http://localhost:4999`. CORS is turned on in the server because the client
  and the server run on different ports.
- The server's resources are in [server/api/foods.py](server/api/foods.py)
  and [server/api/goal.py](server/api/goal.py). They check every request and
  answer with suitable status codes (`201`, `204`, `400`, `404`, `409`).
- The schema and starting data are in
  [server/api/nutrikit.sql](server/api/nutrikit.sql). The database also has
  its own rules (`CHECK` constraints and a unique index on category + lower-case
  name), so bad data is rejected even if it gets past the API.
- **The database is reset every time the server starts.** The server runs
  `nutrikit.sql`, which drops the tables, creates them again and loads the
  starting foods. Changes last only until the server restarts.
- The server uses port 4999 instead of Flask's default 5000 because on macOS,
  AirPlay Receiver already listens on port 5000.

## Running locally

**You need:** Python 3, Node.js, and a running PostgreSQL server.

1. **Database login.** Copy the example config and fill in your PostgreSQL
   details. `db.yml` is gitignored, so your password is never committed.

   ```sh
   cp server/api/db.yml.example server/api/db.yml
   ```

2. **Python environment** (from the repo root):

   ```sh
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements-mac.txt   # macOS
   # or: pip install -r requirements.txt
   ```

   `requirements-mac.txt` uses `psycopg2-binary`, which installs without
   building psycopg2 from source.

3. **Start the API** (from the repo root, with the venv active):

   ```sh
   python3 server/server.py
   ```

4. **Start the client** (in a second terminal):

   ```sh
   cd client
   npm install
   npm run dev
   ```

   Vite opens the app in your browser.

## API

All bodies are JSON. A food looks like this:

```json
{
  "id": 1,
  "name": "Steak",
  "category": "proteins",
  "calories": 300,
  "totalFat": 5.73,
  "saturatedFat": 2.183,
  "transFat": 0.182,
  "carbohydrate": 0,
  "protein": 29.44
}
```

| Method | Route                      | Description                                                    | Success |
|--------|----------------------------|----------------------------------------------------------------|---------|
| GET    | `/categories`              | All categories, in display order (`[{ value, label }]`)        | 200     |
| GET    | `/foods`                   | All foods                                                      | 200     |
| GET    | `/foods?category=proteins` | Foods in one category                                          | 200     |
| POST   | `/foods`                   | Create a food (needs `category` plus all nutrition fields)     | 201     |
| GET    | `/foods/<id>`              | One food                                                       | 200     |
| PUT    | `/foods/<id>`              | Change a food's name and nutrition (not its category)          | 200     |
| DELETE | `/foods/<id>`              | Delete a food                                                  | 204     |
| GET    | `/goal`                    | The daily calorie goal                                         | 200     |
| PUT    | `/goal`                    | Change the daily calorie goal (500 to 10,000)                  | 200     |

**Errors:** `400` for invalid input, `404` for an unknown food id, `409` for a
duplicate food name in the same category. The body is `{ "message": "..." }`.

**Example: the calorie goal**

```sh
curl http://localhost:4999/goal
# {"calories": 2000}

curl -X PUT http://localhost:4999/goal \
     -H "Content-Type: application/json" \
     -d '{"calories": 2500}'
# {"calories": 2500}
```

## What I learned

- **Designing a REST API**: choosing resources and routes, and returning the
  right status code (`201`, `204`, `400`, `404`, `409`) instead of
  `200` for everything.
- **Validating at every layer**: the React form gives quick feedback, the API
  enforces the rules, and PostgreSQL constraints are the last line of defense.
- **Connecting React to a backend**: loading data when the app starts, handling
  loading and error states, and reloading after each change so the UI always
  matches the database.
- **Keeping secrets out of git**: database credentials live in a gitignored
  `db.yml`, with a committed `db.yml.example` showing the format.
- **Parameterized SQL**: every query passes values separately with psycopg2
  instead of building SQL strings, which prevents SQL injection.

## Credits

This project started from the starter code for **SWEN-344 Web Engineering**
at the Rochester Institute of Technology. The starter code provided the
Flask/PostgreSQL project setup and the database helper module
[server/api/swen_344_db_utils.py](server/api/swen_344_db_utils.py).
I wrote the React client, the REST API, the database schema and the starting
data.
