import React, { useState, useEffect } from 'react';
import './App.css';

interface Department {
  dept_id?: number;
  bldg_id: number;
  dept_name: string;
}

const API_URL = 'http://127.0.0.1:8000/api';

function App() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [bldgId, setBldgId] = useState('');
  const [deptName, setDeptName] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => { fetchDepartments(); }, []);

  const fetchDepartments = async () => {
    try {
      const response = await fetch(`${API_URL}/departments/`);
      const data = await response.json();
      setDepartments(data);
    } catch (error) {
      showMessage("Failed to connect to Django API.", "error");
    }
  };

  const handleEditClick = (dept: Department) => {
    setBldgId(dept.bldg_id.toString());
    setDeptName(dept.dept_name);
    setEditingId(dept.dept_id!);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setBldgId('');
    setDeptName('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const deptData = { bldg_id: parseInt(bldgId), dept_name: deptName };
    try {
      let response;
      if (editingId) {
        response = await fetch(`${API_URL}/departments/${editingId}/`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(deptData),
        });
      } else {
        response = await fetch(`${API_URL}/departments/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(deptData),
        });
      }
      if (response.ok) {
        fetchDepartments();
        closeModal();
        showMessage(editingId ? "Department updated successfully!" : "Department added successfully!", "success");
      } else {
        showMessage("Failed to save department.", "error");
      }
    } catch (error) {
      showMessage("Error connecting to server.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;
    try {
      const response = await fetch(`${API_URL}/departments/${id}/`, { method: 'DELETE' });
      if (response.ok) {
        fetchDepartments();
        showMessage("Department deleted.", "success");
      }
    } catch (error) {
      showMessage("Error deleting department.", "error");
    }
  };

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <>
      <header className="site-header">
        <div className="header-left">
          <div className="header-logo">🏢</div>
          <div>
            <h1>Department</h1>
            <span className="header-sub">Juagpao · Building & Department System</span>
          </div>
        </div>
        <div className="tabs">
          <button className="tab active">🏬 Departments</button>
        </div>
      </header>

      <main className="container">
        {message && (
          <div className={`msg ${message.type}`}>
            <span className="msg-icon">{message.type === 'success' ? '✓' : '✕'}</span>
            {message.text}
          </div>
        )}

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <h2>Department Records</h2>
              <span className="count-badge">{departments.length} total</span>
            </div>
            <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
              + Add Department
            </button>
          </div>

          <div className="table-wrap">
            <table className="crud-table">
              <thead>
                <tr>
                  <th>Dept ID</th>
                  <th>Building ID</th>
                  <th>Department Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="empty">
                      <div className="empty-state">
                        <div className="empty-icon">🏙️</div>
                        <p>No departments found in the database.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  departments.map((dept) => (
                    <tr key={dept.dept_id}>
                      <td><span className="id-badge">#{dept.dept_id}</span></td>
                      <td><span className="bldg-badge">🏗 Bldg {dept.bldg_id}</span></td>
                      <td><span className="dept-name">{dept.dept_name}</span></td>
                      <td className="actions-cell">
                        <button className="btn btn-sm btn-edit" onClick={() => handleEditClick(dept)}>✎ Edit</button>
                        <button className="btn btn-sm btn-delete" onClick={() => dept.dept_id && handleDelete(dept.dept_id)}>✕ Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <div className="modal">
          <div className="modal-backdrop" onClick={closeModal}></div>
          <div className="modal-content">
            <div className="modal-header">
              <div className="modal-title-group">
                <div className="modal-icon">{editingId ? '✎' : '+'}</div>
                <h2>{editingId ? 'Edit Department' : 'Add New Department'}</h2>
              </div>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Building ID</label>
                  <input
                    type="number"
                    value={bldgId}
                    onChange={(e) => setBldgId(e.target.value)}
                    required
                    placeholder="e.g. 101"
                  />
                </div>
                <div className="form-group">
                  <label>Department Name</label>
                  <input
                    type="text"
                    value={deptName}
                    onKeyDown={(e) => { if (/[0-9]/.test(e.key)) e.preventDefault(); }}
                    onChange={(e) => setDeptName(e.target.value)}
                    required
                    placeholder="e.g. IT Department"
                  />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn btn-cancel" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    {editingId ? '✓ Update Department' : '+ Save to Database'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;