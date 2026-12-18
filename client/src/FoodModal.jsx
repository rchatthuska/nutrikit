import { Component } from "react";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  Row,
  Col,
  FormGroup,
  FormFeedback,
  Label,
  Input,
  Button,
  Alert,
} from "reactstrap";

// The number fields in the form, per serving. max is a sanity limit.
const NUMBER_FIELDS = [
  { key: "calories", label: "Calories", unit: "", wholeNumber: true, max: 5000 },
  { key: "totalFat", label: "Total fat", unit: "g", max: 500 },
  { key: "saturatedFat", label: "Saturated fat", unit: "g", max: 500 },
  { key: "transFat", label: "Trans fat", unit: "g", max: 500 },
  { key: "carbohydrate", label: "Total carbohydrate", unit: "g", max: 500 },
  { key: "protein", label: "Protein", unit: "g", max: 500 },
];

class FoodModal extends Component {
  constructor(props) {
    super(props);
    // Editing: start with the food's values. Adding (food is null): start empty.
    const food = props.food;
    const state = { name: food ? food.name : "", triedSave: false };
    for (const field of NUMBER_FIELDS) {
      state[field.key] = food ? String(food[field.key]) : "";
    }
    this.state = state;
  }

  // One handler for every input: the input's name says which state value to change.
  fieldChanged = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  // Returns { fieldKey: "message" } for every field with a problem. Empty = all valid.
  errors() {
    const errors = {};

    const name = this.state.name.trim();
    if (name === "") {
      errors.name = "Enter a name.";
    } else if (this.props.takenNames.includes(name.toLowerCase())) {
      errors.name = "That name is already in this category.";
    }

    for (const field of NUMBER_FIELDS) {
      const text = this.state[field.key].trim();
      const value = Number(text);
      if (text === "" || Number.isNaN(value)) {
        errors[field.key] = "Enter a number.";
      } else if (value < 0 || value > field.max) {
        errors[field.key] = "Enter 0 to " + field.max + ".";
      } else if (field.wholeNumber && !Number.isInteger(value)) {
        errors[field.key] = "Enter a whole number.";
      }
    }

    const fatsOk = !errors.totalFat && !errors.saturatedFat && !errors.transFat;
    const partsOfFat = Number(this.state.saturatedFat) + Number(this.state.transFat);
    if (fatsOk && partsOfFat > Number(this.state.totalFat)) {
      errors.totalFat = "Total fat must be at least saturated + trans fat.";
    }

    return errors;
  }

  // Show a field's error once the user has typed in it, or after they pressed Save.
  showError(key, errors) {
    return Boolean(errors[key]) && (this.state.triedSave || this.state[key] !== "");
  }

  save = (e) => {
    e.preventDefault();
    if (Object.keys(this.errors()).length > 0) {
      this.setState({ triedSave: true });
      return;
    }
    const food = { name: this.state.name.trim() };
    for (const field of NUMBER_FIELDS) {
      food[field.key] = Number(this.state[field.key]);
    }
    this.props.onSave(food);
  };

  render() {
    const errors = this.errors();

    return (
      <Modal isOpen={true} toggle={this.props.onCancel} centered>
        <Form onSubmit={this.save} noValidate>
          <ModalHeader toggle={this.props.onCancel}>{this.props.title}</ModalHeader>
          <ModalBody>
            {this.props.serverError && <Alert color="danger">{this.props.serverError}</Alert>}
            <p className="text-muted">
              Category: <strong>{this.props.categoryLabel}</strong> · amounts per serving
            </p>
            <FormGroup>
              <Label for="food-name">Name</Label>
              <Input
                id="food-name"
                name="name"
                value={this.state.name}
                onChange={this.fieldChanged}
                invalid={this.showError("name", errors)}
                autoFocus
              />
              <FormFeedback>{errors.name}</FormFeedback>
            </FormGroup>
            <Row className="g-2">
              {NUMBER_FIELDS.map((field) => (
                <Col xs={6} key={field.key}>
                  <FormGroup>
                    <Label for={"food-" + field.key}>
                      {field.label}
                      {field.unit && " (" + field.unit + ")"}
                    </Label>
                    <Input
                      id={"food-" + field.key}
                      name={field.key}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      value={this.state[field.key]}
                      onChange={this.fieldChanged}
                      invalid={this.showError(field.key, errors)}
                    />
                    <FormFeedback>{errors[field.key]}</FormFeedback>
                  </FormGroup>
                </Col>
              ))}
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" type="button" onClick={this.props.onCancel}>
              Cancel
            </Button>
            <Button color="primary" type="submit" disabled={this.props.saving}>
              {this.props.saving ? "Saving…" : "Save"}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    );
  }
}

export default FoodModal;
