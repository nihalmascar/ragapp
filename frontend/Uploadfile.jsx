import React, { useState } from "react";
import axios from "axios";

function Upload({ deptId }) {
  const [file, setFile] = useState(null);

  const handleUpload = async () => {
    if (!file) return alert("Choose a file first");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("dept_id", deptId);

    await axios.post("http://localhost:8000/upload", formData);
    alert("File uploaded successfully");
  };

  return (
    <div>
      <h3><center>Upload PDF</center></h3>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={handleUpload}>Upload</button>
    </div>
  );
}

export default Upload;
