import { useState } from 'react';
import { Upload } from 'lucide-react';

export default function UploadDocumentModal({ isOpen, onClose, onUpload }) {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [documentHeading, setDocumentHeading] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      setDocumentHeading(file.name.replace('.pdf', ''));
    }
  };

  const handleSave = async () => {
    if (!uploadedFile || !documentHeading || !startDate || !endDate) {
      alert("Please fill in all fields");
      return;
    }
    if (new Date(startDate) < new Date().setHours(0,0,0,0)) {
      alert("Start date cannot be in the past.");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      alert("End date cannot be before start date.");
      return;
    }


    const result = await onUpload(uploadedFile, documentHeading, startDate, endDate);
    
    if (result.success) {
      alert("File uploaded successfully");
      handleClose();
    } else {
      alert("Error uploading file");
    }
  };

  const handleClose = () => {
    setUploadedFile(null);
    setDocumentHeading('');
    setStartDate('');
    setEndDate('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3 className="modal-title">Upload Document</h3>
        
        <div className="file-upload-section">
          <label className="file-upload-label">Choose PDF File</label>
          <div className="file-upload-area">
            <input
              type="file"
              onChange={handleFileUpload}
              className="file-upload-input"
              id="file-upload"
              accept=".pdf"
            />
            <label htmlFor="file-upload" className="file-upload-label-wrapper">
              <Upload className="file-upload-icon" size={32} />
              <span className="file-upload-text">
                {uploadedFile ? uploadedFile.name : 'Click to upload PDF'}
              </span>
            </label>
          </div>
        </div>

        {uploadedFile && (
          <>
            <div className="form-section">
              <label className="form-label">Document Name</label>
              <input
                type="text"
                value={documentHeading}
                onChange={(e) => setDocumentHeading(e.target.value)}
                className="form-input"
                placeholder="Enter document name"
              />
            </div>

            <div className="form-section">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="form-input"
                min={new Date().toISOString().split("T")[0]} // ⬅️ Prevent past dates

              />
            </div>

            <div className="form-section">
              <label className="form-label">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="form-input"
                min={startDate || new Date().toISOString().split("T")[0]} // ⬅️ Prevent endDate before startDate

              />
            </div>
          </>
        )}

        <div className="modal-buttons">
          <button onClick={handleClose} className="btn-cancel">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!uploadedFile || !documentHeading || !startDate || !endDate}
            className="btn-save"
          >
            Upload
          </button>
        </div>
      </div>
    </div>
  );
}