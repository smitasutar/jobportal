import React from 'react';
import { FaMapMarkerAlt, FaBriefcase, FaMoneyBillWave, FaCalendarAlt, FaUser, FaEnvelope } from 'react-icons/fa';
import 'bootstrap/dist/css/bootstrap.min.css';
import api from '../../api';

const ApplicationList = ({ applications, onStatusChange }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatSalary = (salary) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(salary);
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'bg-warning',
      reviewed: 'bg-info',
      shortlisted: 'bg-primary',
      hired: 'bg-success',
      rejected: 'bg-danger'
    };
    
    return statusClasses[status.toLowerCase()] || 'bg-secondary';
  };

  const handleStatusChange = (applicationId, newStatus) => {
    if (onStatusChange) {
      onStatusChange(applicationId, newStatus);
    }
  };

  if (!applications || applications.length === 0) {
    return (
      <div className="text-center py-5">
        <h5 className="text-muted">No applications found</h5>
        <p className="text-muted">Applications will appear here once candidates apply for your jobs.</p>
      </div>
    );
  }

  return (
    <div className="applications-list">
      <h4 className="mb-4">Job Applications ({applications.length})</h4>
      
      <div className="row">
        {applications.map((application) => (
          <div key={application.applicationId} className="col-12 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="flex-grow-1">
                    <h5 className="card-title mb-2">{application.jobTitle}</h5>
                    <p className="text-muted mb-2">{application.companyName}</p>
                  </div>
                  <div className="text-end">
                    <span className={`badge ${getStatusBadge(application.applicationStatus)} mb-2`}>
                      {application.applicationStatus}
                    </span>
                    <br />
                    <small className="text-muted">
                      Applied on {formatDate(application.appliedAt)}
                    </small>
                  </div>
                </div>

                <div className="row mb-3">
                  <div className="col-md-4 mb-2">
                    <p className="card-text mb-1">
                      <FaUser className="text-muted me-2" />
                      <strong>{application.applicantName}</strong>
                    </p>
                  </div>
                  <div className="col-md-4 mb-2">
                    <p className="card-text mb-1">
                      <FaEnvelope className="text-muted me-2" />
                      <small>{application.applicantEmail}</small>
                    </p>
                  </div>
                  {/* <div className="col-md-4 mb-2">
                    <p className="card-text mb-1">
                      <FaCalendarAlt className="text-muted me-2" />
                      <small>Available: {application.availability}</small>
                    </p>
                  </div> */}
                </div>
{/* 
                {application.expectedSalary && (
                  <div className="mb-3">
                    <p className="card-text">
                      <FaMoneyBillWave className="text-muted me-2" />
                      <strong>Expected Salary: </strong>
                      <span>{formatSalary(application.expectedSalary)}</span>
                    </p>
                  </div>
                )} */}

                {/* <div className="mb-3">
                  <h6>Cover Letter:</h6>
                  <p className="card-text text-muted">
                    {application.coverLetter && application.coverLetter.length > 200 
                      ? `${application.coverLetter.substring(0, 200)}...` 
                      : application.coverLetter
                    }
                  </p>
                </div> */}

                {application.resume && (
                  <div className="mb-3">
                    <a 
                      href={`${api.defaults.baseURL}/api/jobseeker/resume/${application.userId}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-outline-primary btn-sm"
                    >
                      View Resume
                    </a>
                  </div>
                )}

                {onStatusChange && (
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <small className="text-muted">
                      Application ID: #{application.applicationId}
                    </small>
                    <div className="btn-group" role="group">
                      <button
                        type="button"
                        className={`btn btn-sm ${application.applicationStatus === 'pending' ? 'btn-warning' : 'btn-outline-warning'}`}
                        onClick={() => handleStatusChange(application.applicationId, 'pending')}
                      >
                        Pending
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${application.applicationStatus === 'reviewed' ? 'btn-info' : 'btn-outline-info'}`}
                        onClick={() => handleStatusChange(application.applicationId, 'reviewed')}
                      >
                        Reviewed
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${application.applicationStatus === 'shortlisted' ? 'btn-primary' : 'btn-outline-primary'}`}
                        onClick={() => handleStatusChange(application.applicationId, 'shortlisted')}
                      >
                        Shortlist
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${application.applicationStatus === 'rejected' ? 'btn-danger' : 'btn-outline-danger'}`}
                        onClick={() => handleStatusChange(application.applicationId, 'rejected')}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApplicationList;
