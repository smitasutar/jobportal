import React, { useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';

const JobForm = ({ show, onHide, onSubmit, job = null, isEdit = false }) => {
  const [formData, setFormData] = useState({
    jobTitle: '',
    jobLocation: '',
    salary: '',
    jobType: 'full-time',
    skillsRequired: '',
    description: '',
    isActive: true
  });

  useEffect(() => {
    if (job && isEdit) {
      setFormData({
        jobTitle: job.jobTitle || '',
        jobLocation: job.jobLocation || '',
        salary: job.salary || '',
        jobType: job.jobType || 'full-time',
        skillsRequired: job.skillsRequired || '',
        description: job.description || '',
        isActive: job.isActive !== undefined ? job.isActive : true
      });
    } else {
      // Reset form for new job
      setFormData({
        jobTitle: '',
        jobLocation: '',
        salary: '',
        jobType: 'full-time',
        skillsRequired: '',
        description: '',
        isActive: true
      });
    }
  }, [job, isEdit, show]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.jobTitle.trim() || !formData.jobLocation.trim() || !formData.salary) {
      alert('Please fill in all required fields');
      return;
    }

    const jobData = {
      ...formData,
      salary: parseFloat(formData.salary)
    };

    onSubmit(jobData);
  };

  const jobTypes = [
    { value: 'full-time', label: 'Full Time' },
    { value: 'part-time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' }
  ];

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{isEdit ? 'Edit Job' : 'Post New Job'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Job Title *</label>
              <input
                type="text"
                className="form-control"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                placeholder="e.g. Software Developer"
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Location *</label>
              <input
                type="text"
                className="form-control"
                name="jobLocation"
                value={formData.jobLocation}
                onChange={handleChange}
                placeholder="e.g. Mumbai, India"
                required
              />
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Salary (₹) *</label>
              <input
                type="number"
                className="form-control"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                placeholder="500000"
                min="0"
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Job Type *</label>
              <select
                className="form-control"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                required
              >
                {jobTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Skills Required *</label>
            <input
              type="text"
              className="form-control"
              name="skillsRequired"
              value={formData.skillsRequired}
              onChange={handleChange}
              placeholder="e.g. JavaScript, React, Node.js"
              required
            />
            <small className="form-text text-muted">
              Separate multiple skills with commas
            </small>
          </div>

          <div className="mb-3">
            <label className="form-label">Job Description *</label>
            <textarea
              className="form-control"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Describe the job responsibilities, requirements, and company culture..."
              required
            />
          </div>

          {isEdit && (
            <div className="mb-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  id="isActive"
                />
                <label className="form-check-label" htmlFor="isActive">
                  Job is active (visible to job seekers)
                </label>
              </div>
            </div>
          )}

          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={onHide}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? 'Update Job' : 'Post Job'}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default JobForm;
