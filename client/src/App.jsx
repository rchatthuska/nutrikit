import { Component } from "react";
import { Container, Row, Col, Button, Alert } from "reactstrap";
import Heading from "./Heading.jsx";
import CategorySelect from "./CategorySelect.jsx";
import FoodList from "./FoodList.jsx";
import NutritionLabel from "./NutritionLabel.jsx";
import CalorieGoal from "./CalorieGoal.jsx";
import GoalModal from "./GoalModal.jsx";
import FoodModal from "./FoodModal.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import { getCategories, getFoods, updateFood, createFood, deleteFood, getGoal, updateGoal } from "./api.js";
import { sumNutrition } from "./nutrition.js";

const DEFAULT_GOAL = 2000;

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      categories: [], // from the server: GET /categories
      foods: [], // from the server: GET /foods
      loadStatus: "loading", // "loading", "ready" or "error"
      category: "",
      selected: [], // ids of the selected foods, in order (duplicates allowed)
      menuIndex: -1,
      selectedIndex: -1,
      lastPicked: null, // "menu" or "selected": which list the single-item label follows
      calorieGoal: DEFAULT_GOAL,
      editingGoal: false, // true while the goal dialog is open
      foodModal: null, // "add" or "edit" while the food dialog is open
      saving: false, // true while a food is being saved to the server
      saveError: null, // the server's message if saving failed
      confirmingDelete: false, // true while the "Delete …?" dialog is open
    };
  }

  // Runs once, right after the page first appears: load the data from the server.
  componentDidMount() {
    this.loadData();
  }

  // Fetch categories and foods from the server. Also used by "Try again".
  loadData = () => {
    this.setState({ loadStatus: "loading" });
    return Promise.all([getCategories(), getFoods(), getGoal()])
      .then((results) => {
        const foods = results[1];
        this.setState((prevState) => ({
          categories: results[0],
          foods: foods,
          calorieGoal: results[2].calories,
          // Keep only selected foods that still exist on the server.
          selected: prevState.selected.filter((id) => foods.some((food) => food.id === id)),
          selectedIndex: -1,
          loadStatus: "ready",
        }));
      })
      .catch((error) => {
        // Server not running (e.g. on GitLab Pages) or it answered with an error:
        // show empty lists and a message instead of crashing.
        console.log(error);
        this.setState({
          categories: [],
          foods: [],
          calorieGoal: DEFAULT_GOAL, // reasonable default when the server is down
          loadStatus: "error",
          category: "",
          selected: [],
          menuIndex: -1,
          selectedIndex: -1,
        });
      });
  };

  // The foods in the chosen category. No category chosen → no matches → empty list.
  menuFoods() {
    return this.state.foods.filter((food) => food.category === this.state.category);
  }

  // The selected foods, looked up by id so they always show the latest values.
  selectedFoods() {
    return this.state.selected.map((id) => this.state.foods.find((food) => food.id === id));
  }

  // A new category shows new foods, so nothing in the menu is highlighted.
  categoryChanged = (category) => {
    this.setState({ category: category, menuIndex: -1 });
  };

  menuPicked = (index) => {
    this.setState({ menuIndex: index, lastPicked: "menu" });
  };

  selectedPicked = (index) => {
    this.setState({ selectedIndex: index, lastPicked: "selected" });
  };

  // The food for the single-item label: the item last clicked in either list,
  // or null when that item is no longer highlighted (removed, or new category).
  pickedFood(menuFoods, selectedFoods) {
    if (this.state.lastPicked === "menu" && this.state.menuIndex !== -1) {
      return menuFoods[this.state.menuIndex];
    }
    if (this.state.lastPicked === "selected" && this.state.selectedIndex !== -1) {
      return selectedFoods[this.state.selectedIndex];
    }
    return null;
  }

  // Add the highlighted menu item's id to the selected list.
  // The menu item stays highlighted, so tapping Add again adds another.
  addFood = () => {
    const food = this.menuFoods()[this.state.menuIndex];
    this.setState((prevState) => ({
      selected: [...prevState.selected, food.id],
    }));
  };

  // Remove the highlighted item from the selected list.
  removeFood = () => {
    this.setState((prevState) => ({
      selected: prevState.selected.filter((id, i) => i !== prevState.selectedIndex),
      selectedIndex: -1,
    }));
  };

  openGoalEditor = () => {
    this.setState({ editingGoal: true, saveError: null });
  };

  closeGoalEditor = () => {
    this.setState({ editingGoal: false, saveError: null });
  };

  // PUT /goal, then reload so the bar shows what the database holds.
  saveGoal = (goal) => {
    this.setState({ saving: true, saveError: null });
    updateGoal(goal)
      .then(() => {
        this.setState({ saving: false, editingGoal: false });
        this.loadData();
      })
      .catch((error) => {
        // Keep the dialog open so the user can fix it or cancel.
        this.setState({ saving: false, saveError: error.message });
      });
  };

  openAddFood = () => {
    this.setState({ foodModal: "add", saveError: null });
  };

  openEditFood = () => {
    this.setState({ foodModal: "edit", saveError: null });
  };

  closeFoodModal = () => {
    this.setState({ foodModal: null, saveError: null });
  };

  openDeleteFood = () => {
    this.setState({ confirmingDelete: true, saveError: null });
  };

  closeDeleteFood = () => {
    this.setState({ confirmingDelete: false, saveError: null });
  };

  // DELETE /foods/<id>, then reload. 
  confirmDeleteFood = () => {
    const food = this.menuFoods()[this.state.menuIndex];
    this.setState({ saving: true, saveError: null });
    deleteFood(food.id)
      .then(() => {
        this.setState({ saving: false, confirmingDelete: false, menuIndex: -1 });
        this.loadData();
      })
      .catch((error) => {
        this.setState({ saving: false, saveError: error.message });
      });
  };

  // fields = { name, calories, totalFat, saturatedFat, transFat, carbohydrate, protein }
  
  saveFood = (fields) => {
    if (this.state.foodModal === "edit") {
      const id = this.menuFoods()[this.state.menuIndex].id;
      this.setState({ saving: true, saveError: null });
      updateFood(id, fields)
        .then(() => {
          this.setState({ saving: false, foodModal: null });
          this.loadData(); // show what the database now holds
        })
        .catch((error) => {
          // Keep the dialog open so the user can fix it or cancel.
          this.setState({ saving: false, saveError: error.message });
        });
    } else {
      this.setState({ saving: true, saveError: null });
      createFood({ ...fields, category: this.state.category })
        .then((newFood) => {
          this.setState({ saving: false, foodModal: null });
          // Reload from the database, then highlight the new food in the menu.
          this.loadData().then(() => {
            const index = this.menuFoods().findIndex((food) => food.id === newFood.id);
            this.setState({ menuIndex: index, lastPicked: "menu" });
          });
        })
        .catch((error) => {
          this.setState({ saving: false, saveError: error.message });
        });
    }
  };

  render() {
    const menuFoods = this.menuFoods();
    const selectedFoods = this.selectedFoods();
    const total = sumNutrition(selectedFoods);
    const pickedFood = this.pickedFood(menuFoods, selectedFoods);

    // For the food dialog.
    const editingFood = this.state.foodModal === "edit" ? menuFoods[this.state.menuIndex] : null;
    const takenNames = menuFoods
      .filter((food) => food !== editingFood)
      .map((food) => food.name.toLowerCase());
    const category = this.state.categories.find((cat) => cat.value === this.state.category);

    // For the delete dialog.
    const deletingFood = this.state.confirmingDelete ? menuFoods[this.state.menuIndex] : null;
    const timesSelected = deletingFood
      ? this.state.selected.filter((id) => id === deletingFood.id).length
      : 0;

    return (
      <Container className="py-4">
        <Heading />

        {this.state.loadStatus === "loading" && (
          <Alert color="info">Loading foods from the server…</Alert>
        )}
        {this.state.loadStatus === "error" && (
          <Alert color="warning" className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span>
              Can't reach the NutriKit server, so no foods can be shown. Start it with{" "}
              <code>python3 server/server.py</code>, then try again.
            </span>
            <Button color="warning" onClick={this.loadData}>
              Try again
            </Button>
          </Alert>
        )}

        <Row className="g-3">
          <Col xs={12} md={4}>
            <CategorySelect
              categories={this.state.categories}
              value={this.state.category}
              onCategoryChange={this.categoryChanged}
            />
            <FoodList
              id="food-list"
              label="Menu Items"
              size={6}
              foods={menuFoods}
              emptyText={this.state.category ? "No foods in this category." : "Choose a category first."}
              pickedIndex={this.state.menuIndex}
              onPick={this.menuPicked}
            />
            <div className="d-flex gap-2">
              <Button
                color="secondary"
                outline
                className="flex-fill py-2"
                disabled={this.state.menuIndex === -1}
                onClick={this.openEditFood}
              >
                Edit item
              </Button>
              <Button
                color="success"
                outline
                className="flex-fill py-2"
                disabled={this.state.category === ""}
                onClick={this.openAddFood}
              >
                + New food
              </Button>
              <Button
                color="danger"
                outline
                className="flex-fill py-2"
                disabled={this.state.menuIndex === -1}
                onClick={this.openDeleteFood}
              >
                Delete
              </Button>
            </div>
          </Col>
          <Col xs={12} md={2} className="d-grid gap-2 align-self-center">
            <Button
              color="primary"
              size="lg"
              disabled={this.state.menuIndex === -1}
              onClick={this.addFood}
            >
              Add →
            </Button>
            <Button
              color="danger"
              size="lg"
              disabled={this.state.selectedIndex === -1}
              onClick={this.removeFood}
            >
              ← Remove
            </Button>
          </Col>
          <Col xs={12} md={6}>
            <FoodList
              id="selection-list"
              label="Selected Items"
              size={10}
              foods={selectedFoods}
              emptyText="Nothing selected yet."
              pickedIndex={this.state.selectedIndex}
              onPick={this.selectedPicked}
            />
            <CalorieGoal
              total={total.calories}
              goal={this.state.calorieGoal}
              onEditClick={this.openGoalEditor}
            />
          </Col>
        </Row>

        <Row className="g-4 mt-2">
          <Col xs={12} md={6}>
            {pickedFood ? (
              <NutritionLabel title={"1 serving " + pickedFood.name} nutrition={pickedFood} />
            ) : (
              <p className="text-muted text-center">Pick an item in either list to see its nutrition facts.</p>
            )}
          </Col>
          <Col xs={12} md={6}>
            <NutritionLabel
              title={"Selected items (" + selectedFoods.length + ")"}
              nutrition={total}
            />
          </Col>
        </Row>

        {this.state.editingGoal && (
          <GoalModal
            goal={this.state.calorieGoal}
            saving={this.state.saving}
            serverError={this.state.saveError}
            onSave={this.saveGoal}
            onCancel={this.closeGoalEditor}
          />
        )}

        {this.state.foodModal && (
          <FoodModal
            title={editingFood ? "Edit " + editingFood.name : "New food"}
            food={editingFood}
            categoryLabel={category.label}
            takenNames={takenNames}
            saving={this.state.saving}
            serverError={this.state.saveError}
            onSave={this.saveFood}
            onCancel={this.closeFoodModal}
          />
        )}

        {deletingFood && (
          <ConfirmModal
            title={"Delete " + deletingFood.name + "?"}
            message={
              deletingFood.name +
              " will be removed from the database." +
              (timesSelected > 0 ? " It will also be taken out of Selected Items (" + timesSelected + ")." : "") +
              " This can't be undone."
            }
            confirmLabel="Delete"
            busy={this.state.saving}
            error={this.state.saveError}
            onConfirm={this.confirmDeleteFood}
            onCancel={this.closeDeleteFood}
          />
        )}
      </Container>
    );
  }
}

export default App;