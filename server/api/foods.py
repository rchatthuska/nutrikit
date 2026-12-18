"""REST API for NutriKit foods and categories.

GET    /categories               all categories, in dropdown order
GET    /foods                    all foods (optional filter: ?category=proteins)
GET    /foods/<id>               one food
POST   /foods                    create a food in an existing category  -> 201
PUT    /foods/<id>               change a food's name and nutrition      -> 200
DELETE /foods/<id>               delete a food                           -> 204

Food JSON uses the same field names as the React client:
{ id, name, category, calories, totalFat, saturatedFat, transFat, carbohydrate, protein }
"""
from flask_restful import Resource, reqparse, abort

from api.swen_344_db_utils import exec_get_all, exec_get_one, exec_commit, exec_commit_returning

FOOD_COLUMNS = ('id, name, category, calories, total_fat, saturated_fat, '
                'trans_fat, carbohydrate, protein')

# Sanity limits per serving, matching the client's form checks.
MAX_CALORIES = 5000
MAX_GRAMS = 500


def food_json(row):
    """Turn a database row (in FOOD_COLUMNS order) into the client's JSON shape."""
    return {
        'id': row[0],
        'name': row[1],
        'category': row[2],
        'calories': row[3],
        'totalFat': row[4],
        'saturatedFat': row[5],
        'transFat': row[6],
        'carbohydrate': row[7],
        'protein': row[8],
    }


def find_food(food_id):
    row = exec_get_one(f'SELECT {FOOD_COLUMNS} FROM foods WHERE id = %(id)s', {'id': food_id})
    if row is None:
        abort(404, message=f'No food with id {food_id}')
    return food_json(row)


def read_food_fields(require_category):
    """Read and check the food fields in the request's JSON body. Stops with 400 if invalid."""
    parser = reqparse.RequestParser()
    if require_category:
        parser.add_argument('category', type=str, required=True, location='json',
                            help='category is required')
    parser.add_argument('name', type=str, required=True, location='json', help='name is required')
    parser.add_argument('calories', type=int, required=True, location='json',
                        help='calories must be a whole number')
    for key in ('totalFat', 'saturatedFat', 'transFat', 'carbohydrate', 'protein'):
        parser.add_argument(key, type=float, required=True, location='json',
                            help=f'{key} must be a number')
    fields = parser.parse_args()

    fields['name'] = fields['name'].strip()
    if fields['name'] == '':
        abort(400, message='name must not be blank')
    if not 0 <= fields['calories'] <= MAX_CALORIES:
        abort(400, message=f'calories must be 0 to {MAX_CALORIES}')
    for key in ('totalFat', 'saturatedFat', 'transFat', 'carbohydrate', 'protein'):
        if not 0 <= fields[key] <= MAX_GRAMS:
            abort(400, message=f'{key} must be 0 to {MAX_GRAMS}')
    if fields['saturatedFat'] + fields['transFat'] > fields['totalFat']:
        abort(400, message='totalFat must be at least saturatedFat + transFat')
    return fields


def check_name_free(category, name, except_id=None):
    """409 if another food in this category already has this name (ignoring capitals)."""
    row = exec_get_one(
        'SELECT id FROM foods WHERE category = %(category)s AND LOWER(name) = LOWER(%(name)s) '
        'AND id <> %(except_id)s',
        {'category': category, 'name': name, 'except_id': except_id if except_id is not None else -1})
    if row is not None:
        abort(409, message=f'A food named {name} already exists in {category}')


class Categories(Resource):
    def get(self):
        """GET /categories"""
        rows = exec_get_all('SELECT value, label FROM categories ORDER BY sort_order')
        return [{'value': row[0], 'label': row[1]} for row in rows]


class Foods(Resource):
    def get(self):
        """GET /foods, or GET /foods?category=proteins"""
        parser = reqparse.RequestParser()
        parser.add_argument('category', type=str, location='args')
        category = parser.parse_args()['category']
        if category:
            rows = exec_get_all(f'SELECT {FOOD_COLUMNS} FROM foods WHERE category = %(category)s '
                                'ORDER BY id', {'category': category})
        else:
            rows = exec_get_all(f'SELECT {FOOD_COLUMNS} FROM foods ORDER BY id')
        return [food_json(row) for row in rows]

    def post(self):
        """POST /foods: create a food in an existing category."""
        fields = read_food_fields(require_category=True)
        if exec_get_one('SELECT 1 FROM categories WHERE value = %(category)s', fields) is None:
            abort(400, message=f"No category {fields['category']}")
        check_name_free(fields['category'], fields['name'])
        row = exec_commit_returning(
            'INSERT INTO foods (name, category, calories, total_fat, saturated_fat, trans_fat, '
            'carbohydrate, protein) VALUES (%(name)s, %(category)s, %(calories)s, %(totalFat)s, '
            f'%(saturatedFat)s, %(transFat)s, %(carbohydrate)s, %(protein)s) RETURNING {FOOD_COLUMNS}',
            fields)
        return food_json(row), 201


class Food(Resource):
    def get(self, food_id):
        """GET /foods/<id>"""
        return find_food(food_id)

    def put(self, food_id):
        """PUT /foods/<id>: change a food's name and nutrition (not its category)."""
        food = find_food(food_id)
        fields = read_food_fields(require_category=False)
        check_name_free(food['category'], fields['name'], except_id=food_id)
        fields['id'] = food_id
        row = exec_commit_returning(
            'UPDATE foods SET name = %(name)s, calories = %(calories)s, total_fat = %(totalFat)s, '
            'saturated_fat = %(saturatedFat)s, trans_fat = %(transFat)s, '
            'carbohydrate = %(carbohydrate)s, protein = %(protein)s '
            f'WHERE id = %(id)s RETURNING {FOOD_COLUMNS}',
            fields)
        return food_json(row)

    def delete(self, food_id):
        """DELETE /foods/<id>"""
        find_food(food_id)
        exec_commit('DELETE FROM foods WHERE id = %(id)s', {'id': food_id})
        return '', 204