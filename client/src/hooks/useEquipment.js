import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api';

const upsert = (list, item) => (list.some((i) => i._id === item._id)
  ? list.map((i) => (i._id === item._id ? item : i))
  : [item, ...list]);

export function useEquipment(token, onExpired) {
  const [items, setItems] = useState([]);
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const request = async (path, options) => {
    try {
      setError('');
      return await api(path, { ...options, token });
    } catch (err) {
      if (err.status === 401) onExpired();
      else setError(err.message);
      throw err;
    }
  };

  useEffect(() => {
    const socket = io({ auth: { token } });
    // Reload on every (re)connect so changes made while offline are not missed.
    socket.on('connect', () => {
      setLive(true);
      request('/equipment').then(setItems).catch(() => {}).finally(() => setLoading(false));
    });
    socket.on('disconnect', () => setLive(false));
    socket.on('connect_error', (err) => (err.message === 'Unauthorized' ? onExpired() : setLive(false)));
    socket.on('equipment:saved', (item) => setItems((list) => upsert(list, item)));
    socket.on('equipment:deleted', (id) => setItems((list) => list.filter((i) => i._id !== id)));
    return () => socket.disconnect();
  }, [token]);

  const save = async ({ _id, ...body }) => {
    const item = await request(_id ? `/equipment/${_id}` : '/equipment', { method: _id ? 'PUT' : 'POST', body });
    setItems((list) => upsert(list, item));
  };
  const remove = async (id) => {
    await request(`/equipment/${id}`, { method: 'DELETE' });
    setItems((list) => list.filter((i) => i._id !== id));
  };

  return { items, live, loading, error, save, remove };
}
