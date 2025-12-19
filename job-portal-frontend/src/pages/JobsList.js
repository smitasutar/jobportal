
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "bootstrap/dist/css/bootstrap.min.css";
import "./JobsList.css";
import JobCard from "../components/jobs/JobCard";
import SearchBar from "../components/search/SearchBar";
import ApplyModal from "../components/applications/ApplyModal";
import ProfileCompletionModal from "../components/applications/ProfileCompletionModal";

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showProfileCompletionModal, setShowProfileCompletionModal] = useState(false);
  const [missingFields, setMissingFields] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));
  const jobseekerDetails = JSON.parse(localStorage.getItem('jobseekerDetails'));
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
    fetchSavedJobs();
    if (user && user.role === 'JOBSEEKER' && jobseekerDetails) {
      fetchAppliedJobIds();
    }
  }, []);

  useEffect(() => {
    filterJobs();
  }, [jobs, searchTerm]);

  const fetchJobs = async () => {
    try {
      const response = await api.get("/api/getallpost");
      setJobs(response.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch jobs. Please try again later.");
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      // Mock saved jobs for now - replace with actual API call
      const saved = JSON.parse(localStorage.getItem('savedJobs') || '[]');
      setSavedJobs(saved);
    } catch (err) {
      console.error("Error fetching saved jobs:", err);
    }
  };

  const fetchAppliedJobIds = async () => {
    try {
      const response = await api.get(`/api/jobapplications/jobseeker/${jobseekerDetails.jobseekerId}/applied-posts`);
      setAppliedJobIds(new Set(response.data));
    } catch (err) {
      console.error("Error fetching applied job ids:", err);
    }
  };

  const filterJobs = () => {
    if (!searchTerm) {
      setFilteredJobs(jobs);
      return;
    }

    const filtered = jobs.filter(job => 
      job.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.employerInfo?.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.jobLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.skillsRequired?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredJobs(filtered);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const isProfileComplete = () => {
    if (!jobseekerDetails) return ['all'];
    const mandatoryFields = ['fullName', 'dob', 'gender', 'address', 'education', 'experience', 'skills'];
    const missing = mandatoryFields.filter(field => !jobseekerDetails[field]);
    return missing;
  };

  const handleApply = (job) => {
    const missing = isProfileComplete();
    if (missing.length > 0) {
      setMissingFields(missing);
      setShowProfileCompletionModal(true);
      return;
    }
    setSelectedJob(job);
    setShowApplyModal(true);
  };

  const handleApplySubmit = async (applicationData) => {
    try {
      if (!user || !jobseekerDetails) {
        alert("Please login as a jobseeker to apply for jobs.");
        return;
      }

      const formData = new FormData();
      formData.append('jobseekerId', jobseekerDetails.jobseekerId);
      formData.append('postId', applicationData.jobId);
      formData.append('coverLetter', applicationData.coverLetter);
      formData.append('expectedSalary', applicationData.expectedSalary || '');
      formData.append('availability', applicationData.availability);
      formData.append('resume', applicationData.resume);

      const response = await api.post(`/api/jobapplications/apply`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      alert(response.data);
      if (response.data === "Job application submitted successfully!") {
        setAppliedJobIds(new Set([...appliedJobIds, applicationData.jobId]));
      }
      setShowApplyModal(false);
      setSelectedJob(null);
    } catch (err) {
      console.error("Error submitting application:", err);
      alert("Failed to submit application. Please try again.");
    }
  };

  const handleSaveJob = (job) => {
    const isSaved = savedJobs.includes(job.id);
    
    if (isSaved) {
      const newSaved = savedJobs.filter(id => id !== job.id);
      setSavedJobs(newSaved);
      localStorage.setItem('savedJobs', JSON.stringify(newSaved));
      alert("Job removed from saved list");
    } else {
      const newSaved = [...savedJobs, job.id];
      setSavedJobs(newSaved);
      localStorage.setItem('savedJobs', JSON.stringify(newSaved));
      alert("Job saved successfully!");
    }
  };

  const isJobSaved = (jobId) => {
    return savedJobs.includes(jobId);
  };

  return (
    <div className="container-fluid mt-4">
      <div className="row">
        <div className="col-12">
          <h1 className="text-center job-title mb-4">Available Jobs</h1>
          
          {/* Search Bar */}
          <div className="row mb-4">
            <div className="col-md-8 mx-auto">
              <SearchBar onSearch={handleSearch} />
            </div>
          </div>

          {loading && (
            <div className="text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="alert alert-danger text-center">
              {error}
              <button 
                className="btn btn-sm btn-outline-danger ms-2" 
                onClick={fetchJobs}
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && filteredJobs.length === 0 && (
            <div className="alert alert-warning text-center">
              {searchTerm 
                ? `No jobs found for "${searchTerm}". Try a different search term.`
                : "No jobs available at the moment."
              }
            </div>
          )}

          {!loading && !error && filteredJobs.length > 0 && (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <p className="text-muted mb-0">
                  {searchTerm 
                    ? `Found ${filteredJobs.length} job${filteredJobs.length !== 1 ? 's' : ''} for "${searchTerm}"`
                    : `Showing ${filteredJobs.length} available job${filteredJobs.length !== 1 ? 's' : ''}`
                  }
                </p>
                {savedJobs.length > 0 && (
                  <p className="text-muted mb-0">
                    {savedJobs.length} saved job{savedJobs.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>

              <div className="row">
                {filteredJobs.map((job) => (
                  <div key={job.id} className="col-lg-8 col-xl-6 mx-auto">
                    <JobCard
                      job={job}
                      onApply={handleApply}
                      onSave={handleSaveJob}
                      isSaved={isJobSaved(job.id)}
                      isApplied={appliedJobIds.has(job.id)}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      <ApplyModal
        show={showApplyModal}
        onHide={() => setShowApplyModal(false)}
        job={selectedJob}
        onSubmit={handleApplySubmit}
      />
      <ProfileCompletionModal
        show={showProfileCompletionModal}
        onHide={() => setShowProfileCompletionModal(false)}
        missingFields={missingFields}
        user={user}
      />
    </div>
  );
};

export default JobList;
