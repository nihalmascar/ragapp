
import { FileText, Eye, Trash2, Calendar, User } from 'lucide-react';

export default function DocumentListModal({ 
  isOpen, 
  onClose, 
  documents, 
  onViewDocument, 
  onDeleteDocument 
}) {
  if (!isOpen) return null;

  const handleDelete = async (fileId) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    
    const result = await onDeleteDocument(fileId);
    if (result.success) {
      alert("Document deleted successfully");
    } else {
      alert("Error deleting document");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-large">
        <h3 className="modal-title">Uploaded Documents</h3>
        
        <div className="document-list-container">
          {documents.length > 0 ? (
            <ul className="document-list-modal-enhanced">
              {documents.map((doc) => (
                <li key={doc.id} className="document-list-item-enhanced">
                  <div className="document-item-header">
                    <div className="document-item-title-row">
                      <FileText size={20} className="document-item-icon" />
                      <span className="document-item-name">
                        {doc.file_heading || doc.filename}
                      </span>
                      <span 
                        className={`status-badge ${doc.status === 'active' ? 'active' : 'inactive'}`}
                      >
                        {doc.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="document-item-details">
                    <div className="document-detail-item">
                      <FileText size={14} style={{ color: '#6b7280' }} />
                      <span className="document-detail-label">File:</span>
                      <span className="document-detail-value">{doc.filename}</span>
                    </div>
                    
                    <div className="document-detail-item">
                      <Calendar size={14} style={{ color: '#6b7280' }} />
                      <span className="document-detail-label">Valid From:</span>
                      <span className="document-detail-value">{formatDate(doc.start_date)}</span>
                    </div>
                    
                    <div className="document-detail-item">
                      <Calendar size={14} style={{ color: '#6b7280' }} />
                      <span className="document-detail-label">Valid Until:</span>
                      <span className="document-detail-value">{formatDate(doc.end_date)}</span>
                    </div>
                    
                    {doc.created_at && (
                      <div className="document-detail-item">
                        <Calendar size={14} style={{ color: '#6b7280' }} />
                        <span className="document-detail-label">Uploaded:</span>
                        <span className="document-detail-value">{formatDate(doc.created_at)}</span>
                      </div>
                    )}
                  </div>

                  <div className="document-item-actions">
                    <button
                      onClick={() => onViewDocument(doc)}
                      className="btn-icon"
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="btn-icon btn-danger"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-list">No documents uploaded yet</p>
          )}
        </div>

        <div className="modal-buttons">
          <button onClick={onClose} className="btn-cancel">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}