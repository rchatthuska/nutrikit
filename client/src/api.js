
const API_URL = "http://localhost:4999";

// GET a path on the server and return its JSON.
// If the server is down, or answers with an error code, the promise fails (→ .catch).
function getJson(path) {
  return fetch(API_URL + path).then((response) => {
    if (response.status !== 200) {
      throw new Error("HTTP error " + response.status + ": " + response.statusText);
    }
    return response.json();
  });
}

function getCategories() {
  return getJson("/categories");
}

function getFoods() {
  return getJson("/foods");
}

const SERVER_DOWN = "Can't reach the NutriKit server. Is it running?";

// The server's error message from a failed request, e.g. 409 {"message": "..."}.
// reqparse errors look like {"message": {"calories": "..."}}, so take the first one.
function errorMessage(json){
    if(json && typeof json.message ==="string"){
        return json.message;
    }
    if(json && json.message && typeof json.message==="object"){
        return Object.values(json.message)[0];
    }
    return "The server could not save the change.";
}

//send Json to the server(PUT or POST) and return the JSON if send back.

function sendJson(method, path, body){
    return fetch(API_URL + path,{
        method : method,
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify(body),
    })
        .catch(() => {
            throw new Error (SERVER_DOWN);
        })
        .then((response)=>
            response.json().then((json) =>{
                if(!response.ok){
                    throw new Error(errorMessage(json));
                }
                return json;
            }))
}
// PUT/foods/<id> : save change to an existing food
function updateFood(id, fields){
    return sendJson("PUT", "/foods/" + id, fields);
}

//POSR create a new food 
function createFood(fields){
    return sendJson("POST", "/foods", fields);
}

// DELETE /foods/<id>. A successful delete sends back no body (204), so only
// read the body when something went wrong.
function deleteFood(id) {
  return fetch(API_URL + "/foods/" + id, { method: "DELETE" })
    .catch(() => {
      throw new Error(SERVER_DOWN);
    })
    .then((response) => {
      if (!response.ok) {
        return response.json().then((json) => {
          throw new Error(errorMessage(json));
        });
      }
    });
}

// GET /goal: the daily calorie goal, e.g. { calories: 2000 }.
function getGoal() {
  return getJson("/goal");
}

// PUT /goal: save a new daily calorie goal.
function updateGoal(calories) {
  return sendJson("PUT", "/goal", { calories: calories });
}

export { getCategories, getFoods, updateFood, createFood, deleteFood, getGoal, updateGoal };

