import { Component } from "react";
import { FormGroup, Label, Input } from "reactstrap";


class CategorySelect extends Component {
  selectChanged = (e) => {
    this.props.onCategoryChange(e.target.value);
  };

  render() {
    return (
      <FormGroup>
        <Label for="category">Categories</Label>
        <Input type="select" id="category" value={this.props.value} onChange={this.selectChanged}>
          <option value="">-- Select a category --</option>
          {this.props.categories.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </Input>
      </FormGroup>
    );
  }
}

export default CategorySelect;
