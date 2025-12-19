import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';

const ApplyModal = ({ show, onHide, job, onSubmit }) => {
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    expectedSalary: '',
    availability: 'immediately',
    resume: null
  });

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      setApplicationData(prev => ({
        ...prev,
        [name]: files[0]
      }));
    } else {
      setApplicationData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!applicationData.coverLetter.trim()) {
      alert('Please write a cover letter');
      return;
    }
    if (!applicationData.resume) {
      alert('Please upload your resume');
      return;
    }

    const data = {
      ...applicationData,
      jobId: job.id,
      jobTitle: job.jobTitle,
      companyName: job.employerInfo?.companyName || 'Company'
    };

    onSubmit(data);
  };

  const availabilityOptions = [
    { value: 'immediately', label: 'Immediately' },
    { value: '1-week', label: 'Within 1 week' },
    { value: '2-weeks', label: 'Within 2 weeks' },
    { value: '1-month', label: 'Within 1 month' },
    { value: '3-months', label: 'Within 3 months' }
  ];

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Apply for {job?.jobTitle}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {job && (
          <div className="mb-4 p-3 bg-light rounded">
            <h6 className="mb-2">{job.jobTitle}</h6>
            <p className="text-muted mb-1">
              {job.employerInfo?.companyName || 'Company Name'}
            </p>
            <p className="text-muted mb-0">
              {job.jobLocation} • ₹{job.salary?.toLocaleString()} • {job.jobType}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Cover Letter *</label>
            <textarea
              className="form-control"
              name="coverLetter"
              value={applicationData.coverLetter}
              onChange={handleChange}
              rows="6"
              placeholder="Write a compelling cover letter explaining why you're the right fit for this position..."
              required
            />
            <small className="form-text text-muted">
              Tell the employer why you're interested in this role and what makes you a great candidate.
            </small>
          </div>

          <div className="mb-3">
            <label className="form-label">Resume *</label>
            <input
              type="file"
              className="form-control"
              name="resume"
              onChange={handleChange}
              accept=".pdf,.doc,.docx"
              required
            />
            <small className="form-text text-muted">
              Upload your resume in PDF, DOC, or DOCX format.
            </small>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Expected Salary (₹)</label>
              <input
                type="number"
                className="form-control"
                name="expectedSalary"
                value={applicationData.expectedSalary}
                onChange={handleChange}
                placeholder="e.g. 600000"
                min="0"
              />
              <small className="form-text text-muted">
                Optional - leave blank if negotiable
              </small>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Availability *</label>
              <select
                className="form-control"
                name="availability"
                value={applicationData.availability}
                onChange={handleChange}
                required
              >
                {availabilityOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="alert alert-info">
            <small>
              <strong>Note:</strong> Your application will be sent to the employer. 
              They may contact you directly if they're interested in your profile.
            </small>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={onHide}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Submit Application
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default ApplyModal;
