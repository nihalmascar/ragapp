import { useState, useEffect } from 'react';
import { Edit2, Save, Eye, X } from 'lucide-react';
import { getUploadUrl } from '../../services/api';

export default function DocumentViewModal({ 
  isOpen, 
  onClose, 
  document, 
  onUpdate 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDoc, setEditedDoc] = useState(null);

  useEffect(() => {
    if (document) {
      setEditedDoc({ ...document });
    }
  }, [document]);

  if (!isOpen || !editedDoc) return null;

  const handleToggleStatus = () => {
    if (!isEditing) return; // Only allow toggle when in edit mode
    
    const newStatus = editedDoc.status === 'active' ? 'inactive' : 'active';
    setEditedDoc({ ...editedDoc, status: newStatus });
  };

  const handleSave = async () => {
    const result = await onUpdate(editedDoc.id, {
      file_heading: editedDoc.file_heading,
      start_date: editedDoc.start_date,
      end_date: editedDoc.end_date,
      status: editedDoc.status,
    });

    if (result.success) {
      alert("Document updated successfully");
      setIsEditing(false);
    } else {
      alert("Error updating document");
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset to original document data
    setEditedDoc({ ...document });
  };

  const handleClose = () => {
    setIsEditing(false); // Reset editing state when closing modal
    setEditedDoc({ ...document }); // Reset to original document data
    onClose();
  };

  const handleOpenDocument = () => {
    window.open(
      getUploadUrl(editedDoc.filename), 
      '_blank', 
      'width=800,height=600'
    );
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-large">
        <div className="modal-header-with-actions">
          <h3 className="modal-title">Document Details</h3>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="btn-icon-header"
              title="Edit"
            >
              <Edit2 size={20} />
            </button>
          ) : (
            <button
              onClick={handleCancelEdit}
              className="btn-icon-header"
              title="Cancel Edit"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="document-details-container">
          <div className="form-section">
            <label className="form-label">Document Name</label>
            {isEditing ? (
              <input
                type="text"
                value={editedDoc.file_heading}
                onChange={(e) => setEditedDoc({
                  ...editedDoc, 
                  file_heading: e.target.value
                })}
                className="form-input"
              />
            ) : (
              <p className="form-display">{editedDoc.file_heading}</p>
            )}
          </div>

          <div className="form-section">
            <label className="form-label">File Name</label>
            <p className="form-display">{editedDoc.filename}</p>
          </div>

          <div className="form-section">
            <label className="form-label">Status</label>
            <div className="status-toggle-container">
              {isEditing ? (
                <button
                  onClick={handleToggleStatus}
                  className={`status-toggle ${editedDoc.status === 'active' ? 'active' : 'inactive'}`}
                  style={{ minWidth: '120px', cursor: 'pointer' }}
                >
                  {editedDoc.status === 'active' ? 'Active' : 'Inactive'}
                </button>
              ) : (
                <span 
                  className={`status-label ${editedDoc.status === 'active' ? 'active' : 'inactive'}`}
                  style={{ minWidth: '120px', textAlign: 'center', display: 'inline-block' }}
                >
                  {editedDoc.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              )}
            </div>
          </div>

          <div className="form-section">
            <label className="form-label">Start Date</label>
            {isEditing ? (
              <input
                type="date"
                value={editedDoc.start_date || ''}
                onChange={(e) => setEditedDoc({
                  ...editedDoc, 
                  start_date: e.target.value
                })}
                className="form-input"
              />
            ) : (
              <p className="form-display">{editedDoc.start_date || 'Not set'}</p>
            )}
          </div>

          <div className="form-section">
            <label className="form-label">End Date</label>
            {isEditing ? (
              <input
                type="date"
                value={editedDoc.end_date || ''}
                onChange={(e) => setEditedDoc({
                  ...editedDoc, 
                  end_date: e.target.value
                })}
                className="form-input"
              />
            ) : (
              <p className="form-display">{editedDoc.end_date || 'Not set'}</p>
            )}
          </div>

          <div className="form-section">
            <button onClick={handleOpenDocument} className="btn-view-document">
              <Eye size={16} />
              Open Document in New Window
            </button>
          </div>
        </div>

        <div className="modal-buttons">
          <button onClick={handleClose} className="btn-cancel">
            Close
          </button>
          {isEditing && (
            <button onClick={handleSave} className="btn-save">
              <Save size={16} />
              Save Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
}