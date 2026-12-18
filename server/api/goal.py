"""REST API for the daily calorie goal.

GET /goal                          -> {"calories": 2000}
PUT /goal  {"calories": 2500}      -> {"calories": 2500}
"""
from flask_restful import Resource, reqparse, abort

from api.swen_344_db_utils import exec_get_one, exec_commit_returning

MIN_GOAL = 500
MAX_GOAL = 10000


class Goal(Resource):
    def get(self):
        """GET /goal"""
        row = exec_get_one('SELECT calorie_goal FROM settings WHERE id = 1')
        return {'calories': row[0]}

    def put(self):
        """PUT /goal: change the daily calorie goal."""
        parser = reqparse.RequestParser()
        parser.add_argument('calories', type=int, required=True, location='json',
                            help='calories must be a whole number')
        calories = parser.parse_args()['calories']
        if not MIN_GOAL <= calories <= MAX_GOAL:
            abort(400, message=f'calories must be {MIN_GOAL} to {MAX_GOAL}')
        row = exec_commit_returning(
            'UPDATE settings SET calorie_goal = %(calories)s WHERE id = 1 RETURNING calorie_goal',
            {'calories': calories})
        return {'calories': row[0]}