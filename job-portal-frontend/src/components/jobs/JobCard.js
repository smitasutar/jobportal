import React from 'react';
import { FaMapMarkerAlt, FaBriefcase, FaMoneyBillWave, FaEdit, FaTrash, FaBookmark } from 'react-icons/fa';
import 'bootstrap/dist/css/bootstrap.min.css';

const JobCard = ({ job, onEdit, onDelete, onApply, onSave, showActions = false, isSaved = false, isApplied = false }) => {
  const formatSalary = (salary) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(salary);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="card shadow-sm mb-3 job-card">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div className="flex-grow-1">
            <h5 className="card-title text-primary mb-1">{job.jobTitle}</h5>
            <p className="text-muted mb-2">{job.employerInfo?.companyName || 'Company Name'}</p>
          </div>
          <div className="d-flex gap-2">
            {onSave && (
              <button
                className={`btn btn-sm ${isSaved ? 'btn-warning' : 'btn-outline-warning'}`}
                onClick={() => onSave(job)}
                title={isSaved ? 'Remove from saved' : 'Save job'}
              >
                <FaBookmark />
              </button>
            )}
            {showActions && (
              <>
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => onEdit(job)}
                  title="Edit Job"
                >
                  <FaEdit />
                </button>
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => onDelete(job.id)}
                  title="Delete Job"
                >
                  <FaTrash />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-md-6 mb-2">
            <p className="card-text mb-1">
              <FaMapMarkerAlt className="text-muted me-2" />
              <small>{job.jobLocation}</small>
            </p>
          </div>
          <div className="col-md-6 mb-2">
            <p className="card-text mb-1">
              <FaMoneyBillWave className="text-muted me-2" />
              <small>{formatSalary(job.salary)}</small>
            </p>
          </div>
          <div className="col-md-6 mb-2">
            <p className="card-text mb-1">
              <FaBriefcase className="text-muted me-2" />
              <small className="text-capitalize">{job.jobType}</small>
            </p>
          </div>
          <div className="col-md-6 mb-2">
            <p className="card-text mb-1">
              <small className="text-muted">Posted: {formatDate(job.createdAt)}</small>
            </p>
          </div>
        </div>

        {job.skillsRequired && (
          <div className="mb-3">
            <strong>Skills Required: </strong>
            <span className="text-muted">{job.skillsRequired}</span>
          </div>
        )}

        {job.description && (
          <div className="mb-3">
            <p className="card-text">
              <strong>Description: </strong>
              <span className="text-muted">
                {job.description.length > 150 
                  ? `${job.description.substring(0, 150)}...` 
                  : job.description
                }
              </span>
            </p>
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center">
          <span className={`badge ${job.isActive ? 'bg-success' : 'bg-secondary'}`}>
            {job.isActive ? 'Active' : 'Inactive'}
          </span>
          <div className="d-flex gap-2">
            {onApply && (
              <button 
                className={`btn btn-sm ${isApplied ? 'btn-secondary' : 'btn-primary'}`} 
                onClick={() => onApply(job)}
                disabled={isApplied}
              >
                {isApplied ? 'Applied' : 'Apply Now'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


export default JobCard;
