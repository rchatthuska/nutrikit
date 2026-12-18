import { Component } from "react";
import { Progress, Button } from "reactstrap";

class CalorieGoal extends Component {
  render() {
    const total = this.props.total;
    const goal = this.props.goal;
    const percent = Math.round((total / goal) * 100);

    let color = "success";
    if (percent > 100) {
      color = "danger";
    } else if (percent >= 90) {
      color = "warning";
    }

    return (
      <div className="mb-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="fs-5">
            Total Calories: <strong id="total-calories">{total}</strong> of {goal}
          </span>
          <Button color="secondary" outline onClick={this.props.onEditClick}>
            Edit goal
          </Button>
        </div>
        <Progress value={Math.min(percent, 100)} color={color} style={{ height: "1.5rem" }}>
          {percent}%
        </Progress>
      </div>
    );
  }
}

export default CalorieGoal;
