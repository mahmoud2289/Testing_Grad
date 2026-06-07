import { useState, useRef } from 'react';
import { FiUpload, FiFile, FiX, FiCode, FiInfo } from 'react-icons/fi';
import styles from '../InitiateContractMain.module.css';

const DYNAMIC_PLACEHOLDERS = [
  { placeholder: '{{Candidate_Name}}', description: 'Full name of the candidate' },
  { placeholder: '{{Position_Title}}', description: 'Job title/position' },
  { placeholder: '{{Start_Date}}', description: 'Employment start date' },
  { placeholder: '{{Salary}}', description: 'Base salary amount' },
  { placeholder: '{{Department}}', description: 'Department/team name' },
  { placeholder: '{{Manager_Name}}', description: 'Reporting manager\'s name' },
  { placeholder: '{{Company_Name}}', description: 'Your company name' },
  { placeholder: '{{Contract_Date}}', description: 'Date contract is issued' }
];

export default function DocumentManagement({
  attachments = [],
  onAttachmentAdd,
  onAttachmentRemove,
  showPlaceholders = true
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => onAttachmentAdd(file));
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => onAttachmentAdd(file));
    e.target.value = '';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (['pdf'].includes(ext)) return '📄';
    if (['doc', 'docx'].includes(ext)) return '📝';
    if (['xls', 'xlsx'].includes(ext)) return '📊';
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return '🖼️';
    return '📎';
  };

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionIcon}>
          <FiUpload />
        </div>
        <div>
          <h2 className={styles.sectionTitle}>Document Management</h2>
          <p className={styles.sectionSubtitle}>Attachments and template variables</p>
        </div>
      </div>

      {/* File Upload Area */}
      <div className={styles.uploadSection}>
        <label className={styles.label}>Supplementary Documents</label>
        <p className={styles.helpText}>
          Attach Employee Handbook, NDA, Privacy Policy, or other relevant documents
        </p>

        <div
          className={`${styles.dropZone} ${isDragging ? styles.dropZoneDragging : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
            className={styles.fileInput}
          />
          <div className={styles.dropZoneContent}>
            <FiUpload className={styles.uploadIcon} />
            <p className={styles.dropZoneText}>
              <span className={styles.dropZoneHighlight}>Click to upload</span> or drag and drop
            </p>
            <p className={styles.dropZoneSubtext}>PDF, DOC, DOCX, XLS, XLSX up to 10MB</p>
          </div>
        </div>

        {/* Attached Files List */}
        {attachments.length > 0 && (
          <div className={styles.attachmentsList}>
            {attachments.map((file, index) => (
              <div key={index} className={styles.attachmentItem}>
                <span className={styles.attachmentIcon}>{getFileIcon(file.name)}</span>
                <div className={styles.attachmentInfo}>
                  <span className={styles.attachmentName}>{file.name}</span>
                  <span className={styles.attachmentSize}>{formatFileSize(file.size)}</span>
                </div>
                <button
                  type="button"
                  className={styles.removeAttachment}
                  onClick={() => onAttachmentRemove(index)}
                  aria-label="Remove file"
                >
                  <FiX />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
