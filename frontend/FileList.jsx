import React, { useState, useEffect } from "react";
import axios from "axios";

function FileList({ deptId }) {
  const [files, setFiles] = useState([]);

  useEffect(() => {
    fetchFiles();
  }, [deptId]);

  const fetchFiles = async () => {
    const res = await axios.get(`http://localhost:8000/files?dept_id=${deptId}`);
    setFiles(res.data);
  };

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:8000/files/${id}`);
    fetchFiles();
  };

  return (
    <div>
      <h3>Uploaded Files</h3>
      <ul>
        {files.map((f) => (
          <li key={f.id}>
            {f.filename}
            {" "}
            <a
              href={`http://localhost:8000/uploads/${encodeURIComponent(f.filename)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <button>View</button>
            </a>
            {" "}
            <button onClick={() => handleDelete(f.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default FileList;
