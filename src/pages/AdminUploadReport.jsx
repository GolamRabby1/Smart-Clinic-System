import React, { useState } from 'react';
import api from '../services/api';

const AdminUploadReport = () => {
  const [type, setType] = useState('lab');
  const [id, setId] = useState('');
  const [file, setFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('type', type);
    formData.append('id', id);
    formData.append('file', file);
    try {
      await api.post('/admin/upload-report', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      alert('Uploaded successfully');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Upload Report</h1>
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <select value={type} onChange={(e) => setType(e.target.value)} className="border p-2">
          <option value="lab">Lab Test</option>
          <option value="surgery">Surgery</option>
        </select>
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="ID" className="border p-2 w-full" required />
        <input type="file" onChange={(e) => setFile(e.target.files[0])} className="border p-2 w-full" required />
        <button type="submit" className="bg-blue-500 text-white p-2">Upload</button>
      </form>
    </div>
  );
};

export default AdminUploadReport;
