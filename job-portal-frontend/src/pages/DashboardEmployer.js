import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import "bootstrap/dist/css/bootstrap.min.css";
import JobForm from "../components/jobs/JobForm";
import JobCard from "../components/jobs/JobCard";
import ApplicationList from "../components/applications/ApplicationList";

const DashboardEmployer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user || {};
  const [employerDetails, setEmployerDetails] = useState(null);
  const [error, setError] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showApplications, setShowApplications] = useState(false);
  const [formData, setFormData] = useState({});
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [editingJob, setEditingJob] = useState(null);

  useEffect(() => {
    fetchEmployerDetails();
    fetchMyJobs();
  }, [user.userId]);

  const fetchEmployerDetails = async () => {
    try {
      const response = await api.get(
        `/api/employer/${user.userId}`
      );
      setEmployerDetails(response.data);
      setFormData(response.data);
    } catch (err) {
      console.error("Error fetching employer details:", err);
      setError("Unable to fetch employer details. Please try again later.");
    }
  };

  const fetchMyJobs = async () => {
    try {
      const response = await api.get(`/api/employer/jobs/${user.userId}`);
      setMyJobs(response.data);
    } catch (err) {
      console.error("Error fetching my jobs:", err);
      setMyJobs([]);
    }
  };


  const fetchAppliedJobs = async () => {
    if (!employerDetails) return;
    try {
      const response = await api.get(`/api/jobapplications/employer/${employerDetails.employer_id}`);
      setAppliedJobs(response.data);
      setShowApplications(true);
    } catch (error) {
      console.error("Error fetching applied jobs:", error);
      setAppliedJobs([]);
      setShowApplications(true);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleUpdateDetails = async (e) => {
    e.preventDefault();
    try {
      await api.put(
        `/api/employer/${employerDetails.employer_id}`,
        formData
      );
      setEmployerDetails(formData);
      setShowEditModal(false);
      alert("Employer details updated successfully!");
    } catch (err) {
      console.error("Error updating employer details:", err);
      setError("Failed to update details. Please try again.");
    }
  };

  const handleJobSubmit = async (jobData) => {
    try {
      if (editingJob) {
        // Update existing job
        await api.put(`/api/post/${editingJob.id}`, jobData);
        alert("Job updated successfully!");
      } else {
        // Create new job
        await api.post(
          `/api/post?employerid=${employerDetails.employer_id}`,
          jobData
        );
        alert("Job posted successfully!");
      }
      
      setShowJobModal(false);
      setEditingJob(null);
      setFormData({});
      fetchMyJobs(); // Refresh jobs list
    } catch (err) {
      console.error("Error saving job:", err);
      alert("Failed to save job. Please try again.");
    }
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setFormData(job);
    setShowJobModal(true);
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      await api.delete(`/api/post/${jobId}`);
      alert("Job deleted successfully!");
      fetchMyJobs(); // Refresh jobs list
    } catch (err) {
      console.error("Error deleting job:", err);
      alert("Failed to delete job. Please try again.");
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await api.put(`/api/jobapplications/${applicationId}/status`, {
        status: newStatus
      });
      
      // Update local state
      setAppliedJobs(prev => 
        prev.map(app => 
          app.id === applicationId 
            ? { ...app, status: newStatus }
            : app
        )
      );
      
      alert("Application status updated successfully!");
    } catch (err) {
      console.error("Error updating application status:", err);
      alert("Failed to update application status. Please try again.");
    }
  };

  const openEmployerPage = async (endpoint, jobseekerId, postId) => {
    try {
      const url = `/api/employer/${endpoint}`;
      const formData = {
        jid: jobseekerId,
        pid: postId
      };
      const response = await api.post(url, formData);
      if (response.status === 200) {
        alert("Action successful!");
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to complete the action.");
    }
  };

  return (
    <div className="container mt-4">
      <h1 className="text-primary">Welcome, {user.username || "Employer"}!</h1>
      <p className="text-muted">Your role is: {user.role}</p>
      <p>Email: {user.email}</p>
      <hr />
      {error && <p className="text-danger">{error}</p>}

      <div className="mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/login")}
        >
          Logout
        </button>
        <button
          className="btn btn-success ms-3"
          onClick={() => {
            setEditingJob(null);
            setFormData({});
            setShowJobModal(true);
          }}
        >
          Post New Job
        </button>
        <button 
          className="btn btn-primary ms-3" 
          onClick={fetchAppliedJobs}
        >
          Show Applications
        </button>
        <button 
          className="btn btn-info ms-3" 
          onClick={() => setShowApplications(!showApplications)}
        >
          {showApplications ? 'Hide' : 'Show'} My Jobs
        </button>
      </div>

      {employerDetails ? (
        <div className="card shadow-lg p-4 mb-4">
          <div className="d-flex align-items-center mb-4">
            <img
              src={`./company logo.png`}
              alt="Company Logo"
              className="rounded-circle me-3"
              style={{
                width: "80px",
                height: "80px",
                objectFit: "cover",
                border: "3px solid #007bff",
              }}
            />
            <h3 className="text-primary mb-0">{employerDetails.companyName}</h3>
          </div>
          <table className="table table-borderless align-middle mt-4">
            <tbody>
              <tr>
                <th className="text-secondary">Company Name</th>
                <td>{employerDetails.companyName}</td>
                <th className="text-secondary">Contact</th>
                <td>{user.phoneNumber || "N/A"}</td>
              </tr>
              <tr>
                <th className="text-secondary">Location</th>
                <td>{employerDetails.location || "N/A"}</td>
                <th className="text-secondary">Industry</th>
                <td>{employerDetails.industry || "N/A"}</td>
              </tr>
              <tr>
                <th className="text-secondary">Open Positions</th>
                <td>{employerDetails.openPositions}</td>
                <th className="text-secondary">Website</th>
                <td>
                  <a
                    href={employerDetails.portfolioUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {employerDetails.portfolioUrl || "N/A"}
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
          <div className="text-center mt-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => setShowEditModal(true)}
            >
              Edit Profile
            </button>
          </div>
        </div>
      ) : (
        <p>Loading employer details...</p>
      )}

      {/* My Jobs Section */}
      {showApplications && (
        <div className="mb-5">
          <h3 className="mb-4">My Job Posts ({myJobs.length})</h3>
          {myJobs.length === 0 ? (
            <div className="alert alert-info">
              <p>You haven't posted any jobs yet.</p>
              <button 
                className="btn btn-primary" 
                onClick={() => setShowJobModal(true)}
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="row">
              {myJobs.map((job) => (
                <div key={job.id} className="col-lg-8 col-xl-6 mx-auto">
                  <JobCard
                    job={job}
                    onEdit={handleEditJob}
                    onDelete={handleDeleteJob}
                    showActions={true}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Applications Section */}
      {showApplications && (
        <div className="mb-5">
          <ApplicationList 
            applications={appliedJobs}
            onStatusChange={handleStatusChange}
          />
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-lg" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Employer Details</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleUpdateDetails}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Company Name</label>
                      <input
                        type="text"
                        name="companyName"
                        className="form-control"
                        value={formData.companyName || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Contact</label>
                      <input
                        type="text"
                        disabled
                        name="contact"
                        className="form-control"
                        value={user.phoneNumber || ""}
                      />
                    </div>
                    <div className="col-md-12 mb-3">
                      <label className="form-label">Location</label>
                      <input
                        type="text"
                        name="location"
                        className="form-control"
                        value={formData.location || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-12 mb-3">
                      <label className="form-label">Industry</label>
                      <input
                        type="text"
                        name="industry"
                        className="form-control"
                        value={formData.industry || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-12 mb-3">
                      <label className="form-label">Open Positions</label>
                      <input
                        type="text"
                        name="openPositions"
                        className="form-control"
                        value={formData.openPositions || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-12 mb-3">
                      <label className="form-label">Website</label>
                      <input
                        type="url"
                        name="portfolioUrl"
                        className="form-control"
                        value={formData.portfolioUrl || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-success mt-3">
                    Save Changes
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Job Form Modal */}
      <JobForm
        show={showJobModal}
        onHide={() => {
          setShowJobModal(false);
          setEditingJob(null);
          setFormData({});
        }}
        onSubmit={handleJobSubmit}
        job={editingJob}
        isEdit={!!editingJob}
      />
    </div>
  );
};

export default DashboardEmployer;
