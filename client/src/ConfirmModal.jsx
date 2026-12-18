import { Component } from "react";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Alert } from "reactstrap";

// A small "Are you sure?" dialog. Nothing happens until the user confirms.
class ConfirmModal extends Component {
  render() {
    return (
      <Modal isOpen={true} toggle={this.props.onCancel} centered>
        <ModalHeader toggle={this.props.onCancel}>{this.props.title}</ModalHeader>
        <ModalBody>
          {this.props.error && <Alert color="danger">{this.props.error}</Alert>}
          <p className="mb-0">{this.props.message}</p>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={this.props.onCancel}>
            Cancel
          </Button>
          <Button color="danger" disabled={this.props.busy} onClick={this.props.onConfirm}>
            {this.props.busy ? "Please wait…" : this.props.confirmLabel}
          </Button>
        </ModalFooter>
      </Modal>
    );
  }
}

export default ConfirmModal;