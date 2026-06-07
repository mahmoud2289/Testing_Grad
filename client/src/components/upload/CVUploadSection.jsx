import { useState, useRef } from 'react';
import { FiUploadCloud, FiFile, FiCheckCircle } from 'react-icons/fi';
import { parseResumeAxios } from '../../services/ResumeService';
import useAuth from '../../hooks/useAuth';
import ErrorMessage from '../common/ErrorMessage';
import './CVUploadSection.css';

export default function CVUploadSection()
{ 
    const [dragActive, setDragActive] = useState(false);
    const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, parsing, success, error
    const [uploadProgress, setUploadProgress] = useState(0);
    const [parseProgress, setParseProgress] = useState(0);
    const [, setFileName] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [, setParsedData] = useState(null);
    const fileInputRef = useRef(null);
    const { auth } = useAuth();

    const clearError = () => {
        setErrorMessage('');
        setUploadStatus('idle');
    };

    const handleFiles = async (files) => {
        const file = files[0];
        if (!file) return;

        // Clear any previous errors
        clearError();

        // Validate file type and size
        const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        const maxSize = 5 * 1024 * 1024; // 5MB

        if (!allowedTypes.includes(file.type)) {
            setErrorMessage('Unsupported file type. Please upload a PDF or DOCX file.');
            setUploadStatus('error');
            return;
        }

        if (file.size > maxSize) {
            setErrorMessage('File too large. Maximum file size is 5MB.');
            setUploadStatus('error');
            return;
        }

        setFileName(file.name);
        await uploadAndParseResume(file);
    };

    const uploadAndParseResume = async (file) => {
        setUploadStatus('uploading');
        setUploadProgress(0);
        
        // Simulate upload progress
        const uploadInterval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 90) {
                    clearInterval(uploadInterval);
                    return 90;
                }
                return prev + 10;
            });
        }, 100);

        try {
            // Set to parsing status
            setUploadProgress(100);
            clearInterval(uploadInterval);
            setUploadStatus('parsing');
            setParseProgress(30);

            // Call the parseResumeAxios function with the file and token
            const response = await parseResumeAxios(file, auth?.accessToken);
            
            setParseProgress(100);
            setParsedData(response);
            setUploadStatus('success');
            localStorage.setItem("Resume" , true);
            return response;
        } catch (error) {
            clearInterval(uploadInterval);
            setUploadProgress(0);
            setParseProgress(0);
            setErrorMessage(error.response?.data?.message || error.message || 'Failed to parse resume. Please try again.');
            setUploadStatus('error');
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFiles(e.target.files);
        }
    };

    const handleBrowseFiles = () => {
        fileInputRef.current.click();
    };

    return (
        <div className="cv-upload-container">
            <div className="cv-upload-header">
                <h1>Upload Your CV</h1>
                <p>We'll automatically parse your information to create your profile.</p>
            </div>

            <div 
                className={`upload-area ${
                    dragActive ? 'drag-active' : ''
                } ${
                    uploadStatus === 'success' ? 'upload-success' : ''
                } ${
                    uploadStatus === 'error' ? 'upload-error' : ''
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <div className="upload-content">
                    <FiUploadCloud className="upload-icon" />
                    <p className="upload-text">
                        Drag & drop your CV here, or browse files
                    </p>
                    <p className="file-info">
                        Accepted file types: PDF, DOCX. Max file size: 5MB
                    </p>
                    <button 
                        className="browse-button"
                        onClick={handleBrowseFiles}
                        type="button"
                    >
                        Browse Files
                    </button>
                </div>
            </div>

            <input 
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileInput}
                style={{ display: 'none' }}
            />

            {(uploadStatus === 'uploading' || uploadStatus === 'parsing' || uploadStatus === 'success') && (
                <div className="progress-section">
                    {(uploadStatus === 'uploading' || uploadStatus === 'success') && (
                        <div className="progress-item">
                            <div className="progress-header">
                                <span className="progress-label">Uploading your CV...</span>
                                <span className="progress-percentage">{uploadProgress}%</span>
                            </div>
                            <div className="progress-bar">
                                <div 
                                    className="progress-fill"
                                    style={{ width: `${uploadProgress}%` }}
                                ></div>
                            </div>
                        </div>
                    )}

                    {(uploadStatus === 'parsing' || uploadStatus === 'success') && (
                        <div className="progress-item">
                            <div className="progress-header">
                                <span className="progress-label">Parsing your CV...</span>
                                <span className="progress-percentage">{parseProgress}%</span>
                            </div>
                            <div className="progress-bar">
                                <div 
                                    className="progress-fill"
                                    style={{ width: `${parseProgress}%` }}
                                ></div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Success Message */}
            {uploadStatus === 'success' && (
                <div className="status-message success-message">
                    <FiCheckCircle className="status-icon" />
                    <span>Your CV has been successfully parsed! Please review your profile.</span>
                </div>
            )}

            {/* Error Message */}
            <ErrorMessage 
                message={errorMessage} 
                type="error" 
                onDismiss={clearError}
                autoHideDuration={0}
            />
        </div>
    );
}