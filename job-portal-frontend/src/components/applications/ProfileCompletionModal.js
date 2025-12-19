import React from 'react';
import { Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const ProfileCompletionModal = ({ show, onHide, missingFields, user }) => {
  const navigate = useNavigate();

  const handleGoToProfile = () => {
    onHide();
    navigate('/dashboardjobseeker', { state: { user } });
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Complete Your Profile</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>Please complete your profile before applying for a job. The following fields are missing:</p>
        <ul>
          {missingFields.map(field => <li key={field}>{field}</li>)}
        </ul>
      </Modal.Body>
      <Modal.Footer>
        <button className="btn btn-secondary" onClick={onHide}>
          Cancel
        </button>
        <button className="btn btn-primary" onClick={handleGoToProfile}>
          Go to Profile
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default ProfileCompletionModal;
