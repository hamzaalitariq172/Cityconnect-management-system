import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/api';

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState({ category: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter.category) params.category = filter.category;
      if (filter.status) params.status = filter.status;
      
      const res = await api.get('/admin/complaints', { params });
      setComplaints(res.data);
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleStatusUpdate = async (id, newStatus) => {
    setUpdating(id);
    try {
      await api.patch(`/admin/complaints/${id}`, { status: newStatus });
      fetchComplaints();
    } catch (err) {
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Resolved': 'bg-green-100 text-green-800',
      'In Progress': 'bg-yellow-100 text-yellow-800',
      'Pending': 'bg-gray-100 text-gray-800'
    };
    return styles[status] || styles['Pending'];
  };

  const getCategoryBadge = (category) => {
    const styles = {
      'Electricity': 'bg-yellow-50 text-yellow-700',
      'Water': 'bg-blue-50 text-blue-700',
      'Roads': 'bg-gray-100 text-gray-700',
      'Traffic': 'bg-orange-50 text-orange-700',
      'Government Offices': 'bg-purple-50 text-purple-700'
    };
    return styles[category] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Panel</h1>
        <p className="mt-1 text-sm text-gray-600">Manage and track all citizen complaints</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Category</label>
            <select 
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition"
              value={filter.category} 
              onChange={(e) => setFilter({...filter, category: e.target.value})}
            >
              <option value="">All Categories</option>
              <option value="Electricity">Electricity</option>
              <option value="Water">Water</option>
              <option value="Roads">Roads</option>
              <option value="Traffic">Traffic</option>
              <option value="Government Offices">Government Offices</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Status</label>
            <select 
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition"
              value={filter.status} 
              onChange={(e) => setFilter({...filter, status: e.target.value})}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
          {(filter.category || filter.status) && (
            <div className="flex items-end">
              <button
                onClick={() => setFilter({ category: '', status: '' })}
                className="w-full sm:w-auto px-4 py-2.5 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
        <div className="mt-4 text-sm text-gray-600">
          Showing <span className="font-semibold">{complaints.length}</span> complaint{complaints.length !== 1 ? 's' : ''}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading complaints...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500 text-lg">No complaints found.</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="p-4 text-sm font-semibold text-gray-900">User</th>
                  <th className="p-4 text-sm font-semibold text-gray-900">Complaint Details</th>
                  <th className="p-4 text-sm font-semibold text-gray-900">Status</th>
                  <th className="p-4 text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {complaints.map(c => (
                  <tr key={c._id} className="hover:bg-gray-50 transition">
                    <td className="p-4">
                      <div className="font-medium text-gray-900">{c.userId?.name || 'Unknown'}</div>
                      <div className="text-gray-500 text-xs">{c.userId?.email || 'No email'}</div>
                    </td>
                    <td className="p-4">
                      <div className="mb-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryBadge(c.category)}`}>
                          {c.category}
                        </span>
                      </div>
                      <div className="font-medium text-gray-900 mb-1">{c.title}</div>
                      <div className="text-gray-500 text-sm max-w-xs truncate">{c.description}</div>
                      <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {c.location}
                      </div>
                      {c.image && (
                        <img 
                          src={`${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000'}${c.image}`}
                          alt="Complaint"
                          className="mt-2 h-16 w-auto rounded object-cover"
                        />
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(c.status)}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <select 
                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white disabled:opacity-50 transition"
                        value={c.status}
                        disabled={updating === c._id}
                        onChange={(e) => handleStatusUpdate(c._id, e.target.value)}
                      >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                      </select>
                      {updating === c._id && (
                        <div className="mt-1 text-xs text-gray-500">Updating...</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
