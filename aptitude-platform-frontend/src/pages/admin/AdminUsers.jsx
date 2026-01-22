import React, { useEffect, useState } from 'react';
import { getAllUsers } from '../../api/adminApi';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const res = await getAllUsers();
    setUsers(res.data.data || res.data);
  };

  return (
    <div className="admin-users">
      <h2>All Students</h2>
      <ul>
        {users.filter(u => u.role === 'student').map(u => (
          <li key={u._id}>
            <b>{u.name}</b> ({u.email})
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminUsers;
