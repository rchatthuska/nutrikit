import { Component } from "react";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  FormFeedback,
  Label,
  Input,
  Button,
  Alert,
} from "reactstrap";

const MIN_GOAL = 500;
const MAX_GOAL = 10000;

class GoalModal extends Component {
  constructor(props) {
    super(props);
    // Start with the current goal filled in.
    this.state = { text: String(props.goal) };
  }

  textChanged = (e) => {
    this.setState({ text: e.target.value });
  };

  isValid() {
    const goal = Number(this.state.text);
    return (
      this.state.text.trim() !== "" &&
      Number.isInteger(goal) &&
      goal >= MIN_GOAL &&
      goal <= MAX_GOAL
    );
  }

  // Runs for the Save button and for pressing Enter in the input.
  save = (e) => {
    e.preventDefault();
    if (this.isValid()) {
      this.props.onSave(Number(this.state.text));
    }
  };

  render() {
    const valid = this.isValid();

    return (
      <Modal isOpen={true} toggle={this.props.onCancel} centered>
        <Form onSubmit={this.save}>
          <ModalHeader toggle={this.props.onCancel}>Daily calorie goal</ModalHeader>
          <ModalBody>
            {this.props.serverError && <Alert color="danger">{this.props.serverError}</Alert>}
            <FormGroup>
              <Label for="goal-input">Calories per day</Label>
              <Input
                id="goal-input"
                type="number"
                inputMode="numeric"
                value={this.state.text}
                onChange={this.textChanged}
                invalid={!valid}
                autoFocus
              />
              <FormFeedback>
                Enter a whole number from {MIN_GOAL} to {MAX_GOAL}.
              </FormFeedback>
            </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" type="button" onClick={this.props.onCancel}>
              Cancel
            </Button>
            <Button color="primary" type="submit" disabled={!valid || this.props.saving}>
              {this.props.saving ? "Saving…" : "Save"}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    );
  }
}

export default GoalModal;
