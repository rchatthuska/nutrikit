import { Component } from "react";

// The page title and subtitle.
class Heading extends Component {
  render() {
    return (
      <header className="mb-4">
        <h1 className="text-center">NutriKit Food Planner</h1>
        <h3 className="text-center fs-5 fw-normal">
          NutriKit allows you to select your groceries, and track your nutritional progress (good or bad)
        </h3>
      </header>
    );
  }
}

export default Heading;
