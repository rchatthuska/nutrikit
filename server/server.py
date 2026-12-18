"""NutriKit Flask server. Run from the repo root:  python3 server/server.py"""
from flask import Flask
from flask_cors import CORS
from flask_restful import Api
from api.goal import Goal

from api.foods import Categories, Foods, Food
from api.swen_344_db_utils import exec_sql_file

app = Flask(__name__)
CORS(app)  # lets the React app (a different port) call this server
api = Api(app)

api.add_resource(Categories, '/categories')
api.add_resource(Foods, '/foods')
api.add_resource(Food, '/foods/<int:food_id>')
api.add_resource(Goal, '/goal')

if __name__ == '__main__':
    # Rebuild the tables and load the starting foods every time the server starts.
    exec_sql_file('nutrikit.sql')
    # Port 4999 instead of the Flask default 5000: on macOS, Control Center
    # (AirPlay) already listens on 5000. The React client calls 4999 to match.
    app.run(debug=True, port=4999)
