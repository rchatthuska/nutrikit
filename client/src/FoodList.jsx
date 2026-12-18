import { Component } from "react";
import { Label, ListGroup, ListGroupItem } from "reactstrap";

// A tappable list of foods. We don't use <select size={...}> because iPhones ignore
// "size" and squash it into a one-line picker, which hides the list.
class FoodList extends Component {
  render() {
    // Grows with its items up to "size" rows, then scrolls.
    const listStyle = { maxHeight: this.props.size * 2.6 + "rem", overflowY: "auto" };
    const labelId = this.props.id + "-label";

    return (
      <div className="mb-3">
        <Label id={labelId}>{this.props.label}</Label>
        <ListGroup id={this.props.id} className="food-list" style={listStyle} aria-labelledby={labelId}>
          {this.props.foods.length === 0 && (
            <ListGroupItem className="text-muted">{this.props.emptyText}</ListGroupItem>
          )}
          {this.props.foods.map((food, index) => (
            <ListGroupItem
              key={index}
              tag="button"
              type="button"
              action
              active={index === this.props.pickedIndex}
              aria-pressed={index === this.props.pickedIndex}
              onClick={() => this.props.onPick(index)}
            >
              {food.name}
            </ListGroupItem>
          ))}
        </ListGroup>
      </div>
    );
  }
}

export default FoodList;
