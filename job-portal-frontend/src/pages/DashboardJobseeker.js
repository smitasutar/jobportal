import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import "bootstrap/dist/css/bootstrap.min.css";
import "../style/JobseekerDashboard.css";
import ProfileCompletionModal from "../components/applications/ProfileCompletionModal";

const DashboardJobseeker = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user || {};
  const [jobseekerDetails, setJobseekerDetails] = useState(null);
  const [error, setError] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [formData, setFormData] = useState({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false); // For photo update modal
  const [showResumeModal, setShowResumeModal] = useState(false); // For resume update modal
  const [selectedFile, setSelectedFile] = useState(null); // For photo file upload
  const [selectedResumeFile, setSelectedResumeFile] = useState(null); // For resume file upload
  const [jobs, setJobs] = useState([]);
  const [showJobsModal, setShowJobsModal] = useState(false);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [jobApplications, setJobApplications] = useState([]);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [missingFields, setMissingFields] = useState([]);
  useEffect(() => {
    const fetchJobseekerDetails = async () => {
      try {
        const response = await api.get(
          `/api/jobseeker/${user.userId}`
        );
        setJobseekerDetails(response.data);
        setFormData(response.data);
      } catch (err) {
        console.error("Error fetching jobseeker details:", err);
        setError("Unable to fetch jobseeker details. Please try again later.");
      }
    };

    if (user.userId) {
      fetchJobseekerDetails();
    }
  }, [user.userId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleUpdateDetails = async (e) => {
    e.preventDefault();
    try {
      await api.put(
        `/api/jobseeker/update/${jobseekerDetails.jobseekerId}`,
        formData
      );
      setJobseekerDetails(formData);
      setShowEditModal(false);
      alert("Jobseeker details updated successfully!");
    } catch (err) {
      console.error("Error updating jobseeker details:", err);
      setError("Failed to update details. Please try again.");
    }
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handlePhotoUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await api.post(
        `/api/jobseeker/updatePhoto/${jobseekerDetails.jobseekerId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setJobseekerDetails({
        ...jobseekerDetails,
        profilePicture: `${response.data.profilePicture}?${new Date().getTime()}`,
      });
      setShowPhotoModal(false);
      setSelectedFile(null);
      alert("Profile photo updated successfully!");
    } catch (err) {
      console.error("Error uploading photo:", err);
      setError("Failed to upload photo. Please try again.");
    }
  };

  const handleResumeFileChange = (e) => {
    setSelectedResumeFile(e.target.files[0]);
  };

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!selectedResumeFile) {
      setError("Please select a file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedResumeFile);

    try {
      await api.post(
        `/api/jobseeker/updateResume/${jobseekerDetails.jobseekerId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      // Refetch jobseeker details to get the updated resume info
      const response = await api.get(
        `/api/jobseeker/${user.userId}`
      );
      setJobseekerDetails(response.data);
      setShowResumeModal(false);
      setSelectedResumeFile(null);
      alert("Resume uploaded successfully!");
    } catch (err) {
      console.error("Error uploading resume:", err);
      setError("Failed to upload resume. Please try again.");
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await api.get("/api/getallpost");
      setJobs(response.data);
      setShowJobsModal(true);
    } catch (err) {
      setError("Failed to fetch jobs. Please try again.");
    }
  };

  const applyForJob = async (jobseekerId, postId) => {
    const requiredFields = [
      "fullName",
      "dob",
      "gender",
      "address",
      "education",
      "course",
      "branch",
      "experience",
      "skills",
      "resume",
    ];
    const missing = requiredFields.filter((field) => !jobseekerDetails[field]);

    if (missing.length > 0) {
      setMissingFields(missing);
      setShowCompletionModal(true);
      return;
    }

    try {
      const response = await api.post(
        `/api/jobapplications/apply?jobseekerId=${jobseekerId}&postId=${postId}`
      );
      alert(response.data); // Message from backend
    } catch (error) {
      console.error("Error applying for the job:", error);
      alert("Failed to apply for the job. Please try again.");
    }
  };





  const fetchJobApplications = async () => {
    try {
      // Use the correct jobseekerId parameter (camelCase) as expected by the backend
      const response = await api.get(
        `/api/jobapplications/jobseeker/${jobseekerDetails.jobseekerId}`
      );
      console.log("Applications response:", response.data);
      setJobApplications(response.data);
      setShowApplicationsModal(true);
      
      if (response.data.length === 0) {
        alert("You haven't applied to any jobs yet. Click 'Jobs' to browse available opportunities!");
      }
    } catch (err) {
      console.error("Error fetching job applications:", err);
      
      // Show detailed error messages to user
      if (err.response) {
        console.error("Server responded with:", err.response.status, err.response.data);
        const errorMessage = err.response.data.message || err.response.statusText || "Unknown server error";
        if (err.response.status === 404) {
          alert(`No job applications found. You may not have applied to any jobs yet.`);
        } else if (err.response.status === 403) {
          alert(`Access denied. Please check if you're logged in correctly.`);
        } else {
          alert(`Failed to fetch applications: ${errorMessage}. Please try again later.`);
        }
      } else if (err.request) {
        console.error("No response received");
        alert("Unable to connect to the server. Please check your internet connection and try again.");
      } else {
        console.error("Request setup error:", err.message);
        alert(`Failed to fetch applications: ${err.message}. Please refresh the page and try again.`);
      }
      
      // Set empty array for consistency
      setJobApplications([]);
      setShowApplicationsModal(true);
    }
  };






  return (
    <div className="container mt-4">
      <h1 className="text-primary">Welcome, {user.username || "Jobseeker"}!</h1>
      <p className="text-muted">Your role is: {user.role}</p>
      <p>Email: {user.email}</p>
      <hr />
      {error && <p className="text-danger">{error}</p>}

      <div className="mb-4">
        <button
          className="btn btn-primary me-3"
          onClick={() => setShowProfile(!showProfile)}
        >
          {showProfile ? "Hide Profile" : "Show Profile"}
        </button>
        <button className="btn btn-secondary" onClick={fetchJobs}>
          Jobs
        </button>
        &nbsp;&nbsp;&nbsp;
        <button className="btn btn-secondary me-3" onClick={fetchJobApplications}>
          My Applications
        </button>
         &nbsp;&nbsp;&nbsp;
        <button className="btn btn-primary" onClick={() => navigate("/login")}>
          Logout
        </button>
        
      </div>

      {showProfile && jobseekerDetails ? (
        <div className="card shadow-lg p-4 mb-4">
          <div className="d-flex align-items-center mb-4">
            <img
              src={`${api.defaults.baseURL}/api/jobseeker/imgs/${jobseekerDetails.userId}?${jobseekerDetails.profilePicture}`}
              alt="Profile"
              className="rounded-circle me-3"
              style={{
                width: "80px",
                height: "80px",
                objectFit: "cover",
                border: "3px solid #007bff",
              }}
            />
            <h3 className="text-primary mb-0">{jobseekerDetails.fullName}</h3>
          </div>
          <div className="text-center mt-2">
            <button
              className="btn btn-outline-primary updatebtn"
              onClick={() => setShowPhotoModal(true)}
            >
              Update Photo
            </button>
            <button
              className="btn btn-outline-primary updatebtn ms-2"
              onClick={() => setShowResumeModal(true)}
            >
              Update Resume
            </button>
          </div>
          <table className="table table-borderless align-middle mt-4">
            <tbody>
              <tr>
                <th className="text-secondary">Gender *</th>
                <td>{jobseekerDetails.gender}</td>
                <th className="text-secondary">Date of Birth *</th>
                <td>{jobseekerDetails.dob}</td>
              </tr>
              <tr>
                <th className="text-secondary">Address *</th>
                <td>{jobseekerDetails.address}</td>
                  <th className="text-secondary">Education *</th>
                  <td>{jobseekerDetails.education}</td>
              </tr>
              {/* ------------------------------------ */}
              <tr>
              <th className="text-secondary">Course *</th>
              <td>{jobseekerDetails.course}</td>
                <th className="text-secondary">Branch *</th>
                <td>{jobseekerDetails.branch}</td>
              </tr>
              {/* _____-------------------------------------- */}
              <tr>
                <th className="text-secondary">Experience *</th>
                <td>{jobseekerDetails.experience}</td>
                <th className="text-secondary">Skills *</th>
                <td>{jobseekerDetails.skills}</td>
              </tr>
              <tr>
                <th className="text-secondary">Portfolio</th>
                <td colSpan="3">
                  <a
                    href={jobseekerDetails.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary"
                  >
                    {jobseekerDetails.portfolioUrl}
                  </a>
                </td>
              </tr>
              <tr>
                <th className="text-secondary">Resume</th>
                <td colSpan="3">
                  <a
                    href={`${api.defaults.baseURL}/api/jobseeker/resume/${jobseekerDetails.userId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary"
                  >
                    {jobseekerDetails.resume}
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
        showProfile && !error && <p>Loading jobseeker details...</p>
      )}

      {/* Photo Update Modal */}
      {showPhotoModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Update Profile Photo</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowPhotoModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handlePhotoUpload}>
                  <div className="mb-3">
                    <label className="form-label">Choose a photo</label>
                    <input
                      type="file"
                      className="form-control"
                      onChange={handleFileChange}
                      accept="image/*"
                    />
                  </div>
                 
                  <button type="submit" className="btn btn-success">
                    Upload
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary ms-2"
                    onClick={() => setShowPhotoModal(false)}
                  >
                    Cancel
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resume Update Modal */}
      {showResumeModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Update Resume</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowResumeModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleResumeUpload}>
                  <div className="mb-3">
                    <label className="form-label">Choose a resume</label>
                    <input
                      type="file"
                      className="form-control"
                      onChange={handleResumeFileChange}
                      accept=".pdf,.doc,.docx"
                    />
                  </div>
                 
                  <button type="submit" className="btn btn-success">
                    Upload
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary ms-2"
                    onClick={() => setShowResumeModal(false)}
                  >
                    Cancel
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-labelledby="editModalLabel"
          aria-hidden="true"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-lg" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="editModalLabel">
                  Edit Jobseeker Details
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowEditModal(false)}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleUpdateDetails}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        name="fullName"
                        className="form-control"
                        value={formData.fullName || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Date of Birth *</label>
                      <input
                        type="date"
                        name="dob"
                        className="form-control"
                        value={formData.dob || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Gender *</label>
                      <select
                        name="gender"
                        className="form-control"
                        value={formData.gender || ""}
                        onChange={handleInputChange}
                      >
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Address *</label>
                      <input
                        type="text"
                        name="address"
                        className="form-control"
                        value={formData.address || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    {/* <div className="col-md-6 mb-3">
                      <label className="form-label">Education</label>
                      <input
                        type="text"
                        name="education"
                        className="form-control"
                        value={formData.education || ""}
                        onChange={handleInputChange}
                      />
                    </div> */}

<div className="col-md-6 mb-3">
  <label className="form-label">Education *</label>
  <select
    name="education"
    className="form-select"
    value={formData.education || ""}
    onChange={handleInputChange}
  >
    <option value="">Select Education</option>
    <option value="Diploma">Diploma</option>
    <option value="Bachelor's Degree">Bachelor's Degree</option>
    <option value="Master's Degree">Master's Degree</option>
    <option value="PhD">PhD</option>
    <option value="Other">Other</option>
  </select>
</div>

                    
                     {/* -------------------------------- */}
                     {/* <div className="col-md-6 mb-3">
                      <label className="form-label">Course</label>
                      <input
                        type="text"
                        name="course"
                        className="form-control"
                        value={formData.course || ""}
                        onChange={handleInputChange}
                      />
                    </div> */}
                    <div className="col-md-6 mb-3">
  <label className="form-label">Course *</label>
  <select
    name="course"
    className="form-select"
    value={formData.course || ""}
    onChange={handleInputChange}
  >
    <option value="">Select Course</option>

    {/* Undergraduate Courses */}
    <optgroup label="Undergraduate Courses">
      <option value="BCA (Bachelor of Computer Applications)">BCA (Bachelor of Computer Applications)</option>
      <option value="BA (Bachelor of Arts)">BA (Bachelor of Arts)</option>
      <option value="BSc (Bachelor of Science)">BSc (Bachelor of Science)</option>
      <option value="BBA (Bachelor of Business Administration)">BBA (Bachelor of Business Administration)</option>
      <option value="BCom (Bachelor of Commerce)">BCom (Bachelor of Commerce)</option>
      <option value="BTech (Bachelor of Technology)">BTech (Bachelor of Technology)</option>
      <option value="BE (Bachelor of Engineering)">BE (Bachelor of Engineering)</option>
      <option value="B.Arch (Bachelor of Architecture)">B.Arch (Bachelor of Architecture)</option>
      <option value="B.Pharm (Bachelor of Pharmacy)">B.Pharm (Bachelor of Pharmacy)</option>
      <option value="LLB (Bachelor of Laws)">LLB (Bachelor of Laws)</option>
      <option value="MBBS (Bachelor of Medicine & Surgery)">MBBS (Bachelor of Medicine & Surgery)</option>
      <option value="BDS (Bachelor of Dental Surgery)">BDS (Bachelor of Dental Surgery)</option>
      <option value="BAMS (Bachelor of Ayurvedic Medicine & Surgery)">BAMS (Bachelor of Ayurvedic Medicine & Surgery)</option>
    </optgroup>

    {/* Postgraduate Courses */}
    <optgroup label="Postgraduate Courses">
      <option value="MCA (Master of Computer Applications)">MCA (Master of Computer Applications)</option>
      <option value="MA (Master of Arts)">MA (Master of Arts)</option>
      <option value="MSc (Master of Science)">MSc (Master of Science)</option>
      <option value="MBA (Master of Business Administration)">MBA (Master of Business Administration)</option>
      <option value="MCom (Master of Commerce)">MCom (Master of Commerce)</option>
      <option value="MTech (Master of Technology)">MTech (Master of Technology)</option>
      <option value="ME (Master of Engineering)">ME (Master of Engineering)</option>
      <option value="M.Arch (Master of Architecture)">M.Arch (Master of Architecture)</option>
      <option value="M.Pharm (Master of Pharmacy)">M.Pharm (Master of Pharmacy)</option>
      <option value="LLM (Master of Laws)">LLM (Master of Laws)</option>
      <option value="MD (Doctor of Medicine)">MD (Doctor of Medicine)</option>
      <option value="MS (Master of Surgery)">MS (Master of Surgery)</option>
      <option value="PhD (Doctor of Philosophy)">PhD (Doctor of Philosophy)</option>
    </optgroup>

    {/* Diploma & Certificate Courses */}
    <optgroup label="Diploma & Certificate Courses">
      <option value="Diploma in Engineering (Polytechnic)">Diploma in Engineering (Polytechnic)</option>
      <option value="Diploma in Pharmacy">Diploma in Pharmacy</option>
      <option value="D.Ed (Diploma in Education)">D.Ed (Diploma in Education)</option>
      <option value="B.Ed (Bachelor of Education)">B.Ed (Bachelor of Education)</option>
      <option value="Other">Other</option>
    </optgroup>

  </select>
</div>

                    {/* __________________________________ */}
                    {/* -------------------------------- */}
                    {/* <div className="col-md-6 mb-3">
                      <label className="form-label">Branch</label>
                      <input
                        type="text"
                        name="branch"
                        className="form-control"
                        value={formData.branch || ""}
                        onChange={handleInputChange}
                      />
                    </div> */}
                    <div className="col-md-6 mb-3">
  <label className="form-label">Branch *</label>
  <select
    name="branch"
    className="form-select"
    value={formData.branch || ""}
    onChange={handleInputChange}
  >
    <option value="">Select Branch</option>

    {/* Engineering Branches */}
    <optgroup label="Engineering Branches">
      <option value="Computer Science Engineering">Computer Science Engineering</option>
      <option value="Information Technology">Information Technology</option>
      <option value="Mechanical Engineering">Mechanical Engineering</option>
      <option value="Civil Engineering">Civil Engineering</option>
      <option value="Electronics and Communication Engineering">Electronics and Communication Engineering</option>
      <option value="Electrical Engineering">Electrical Engineering</option>
      <option value="Chemical Engineering">Chemical Engineering</option>
      <option value="Automobile Engineering">Automobile Engineering</option>
      <option value="Aerospace Engineering">Aerospace Engineering</option>
      <option value="Biomedical Engineering">Biomedical Engineering</option>
      <option value="Biotechnology">Biotechnology</option>
    </optgroup>

    {/* Medical Branches */}
    <optgroup label="Medical Branches">
      <option value="General Medicine">General Medicine</option>
      <option value="Dentistry">Dentistry</option>
      <option value="Ayurvedic Medicine">Ayurvedic Medicine</option>
      <option value="Homeopathy">Homeopathy</option>
      <option value="Nursing">Nursing</option>
      <option value="Pharmacy">Pharmacy</option>
      <option value="Physiotherapy">Physiotherapy</option>
      <option value="Radiology">Radiology</option>
      <option value="Surgery">Surgery</option>
    </optgroup>

    {/* Management Branches */}
    <optgroup label="Management Branches">
      <option value="Finance">Finance</option>
      <option value="Marketing">Marketing</option>
      <option value="Human Resource Management">Human Resource Management</option>
      <option value="Operations Management">Operations Management</option>
      <option value="International Business">International Business</option>
      <option value="Business Analytics">Business Analytics</option>
    </optgroup>

    {/* Science & Arts Branches */}
    <optgroup label="Science & Arts Branches">
      <option value="Physics">Physics</option>
      <option value="Chemistry">Chemistry</option>
      <option value="Mathematics">Mathematics</option>
      <option value="Biotechnology">Biotechnology</option>
      <option value="Zoology">Zoology</option>
      <option value="Botany">Botany</option>
      <option value="Political Science">Political Science</option>
      <option value="History">History</option>
      <option value="Sociology">Sociology</option>
      <option value="Economics">Economics</option>
      <option value="Psychology">Psychology</option>
      <option value="English Literature">English Literature</option>
      <option value="Mass Communication">Mass Communication</option>
    </optgroup>

    {/* Law & Other Professional Branches */}
    <optgroup label="Law & Other Professional Branches">
      <option value="Corporate Law">Corporate Law</option>
      <option value="Criminal Law">Criminal Law</option>
      <option value="Cyber Law">Cyber Law</option>
      <option value="Constitutional Law">Constitutional Law</option>
      <option value="Hotel Management">Hotel Management</option>
      <option value="Tourism Management">Tourism Management</option>
      <option value="Fashion Designing">Fashion Designing</option>
      <option value="Interior Designing">Interior Designing</option>
      <option value="Animation & VFX">Animation & VFX</option>
      <option value="Event Management">Event Management</option>
    </optgroup>

    <option value="Other">Other</option>

  </select>
</div>

                    {/* __________________________________ */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Experience *</label>
                      <input
                        type="text"
                        name="experience"
                        className="form-control"
                        value={formData.experience || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    
                    <div className="col-md-12 mb-3">
                      <label className="form-label">Skills *</label>
                      <input
                        type="text"
                        name="skills"
                        className="form-control"
                        value={formData.skills || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-12 mb-3">
                      <label className="form-label">Portfolio URL</label>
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


{showJobsModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Available Jobs</h5>
                <button type="button" className="btn-close" onClick={() => setShowJobsModal(false)}></button>
              </div>
              <div className="modal-body">
                {jobs.length > 0 ? (
                  jobs.map((job) => (
                    <div key={job.id} className="card mb-3 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title">{job.jobTitle}</h5>
                        <h6 className="card-subtitle text-muted">{job.employerInfo.companyName} - {job.jobLocation}</h6>
                        <p className="card-text mt-2">{job.description}</p>
                        <p><strong>Salary:</strong> ₹{job.salary}</p>
                        <p><strong>Skills Required:</strong> {job.skillsRequired}</p>
                        <button className="btn btn-success" onClick={() => applyForJob(jobseekerDetails.jobseekerId, job.id)}>Apply</button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No jobs available at the moment.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Job Applications Modal */}
      {showApplicationsModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">My Job Applications</h5>
                <button type="button" className="btn-close" onClick={() => setShowApplicationsModal(false)}></button>
              </div>
              <div className="modal-body">
                {jobApplications.length > 0 ? (
                  jobApplications.map((app) => (
                    <div key={app.applicationId} className="card mb-3 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title">{app.jobTitle}</h5>
                        <h6 className="card-subtitle text-muted">{app.companyName}</h6>
                        <p className="card-text"><strong>Status:</strong> {app.applicationStatus}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No job applications found.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ProfileCompletionModal
        show={showCompletionModal}
        onHide={() => setShowCompletionModal(false)}
        missingFields={missingFields}
        user={user}
      />
    </div>
  );
};

export default DashboardJobseeker;