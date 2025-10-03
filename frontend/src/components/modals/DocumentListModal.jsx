import { FileText, Eye, Trash2 } from 'lucide-react';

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

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-large">
        <h3 className="modal-title">Uploaded Documents</h3>
        
        <div className="document-list-container">
          {documents.length > 0 ? (
            <ul className="document-list-modal">
              {documents.map((doc) => (
                <li key={doc.id} className="document-list-item">
                  <FileText size={20} className="document-item-icon" />
                  <span className="document-item-name">
                    {doc.file_heading || doc.filename}
                  </span>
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