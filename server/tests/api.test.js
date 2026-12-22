import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { io as connect } from 'socket.io-client';

process.env.JWT_SECRET ??= 'test-secret-that-is-at-least-32-characters';
const { createApp } = await import('../app.js');
const { server, io } = createApp();
let url, token, socket;

const api = (path, method = 'GET', body, auth = token) => fetch(`${url}/api${path}`, {
  method,
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth}` },
  body: body && JSON.stringify(body),
});
const next = (event) => new Promise((resolve) => socket.once(event, resolve));

before(async () => {
  // Uses a separate database, which is dropped afterwards.
  await mongoose.connect(process.env.TEST_MONGO_URI ?? 'mongodb://127.0.0.1:27017/equipment_test');
  await mongoose.connection.dropDatabase();
  await mongoose.model('User').init();
  await new Promise((r) => server.listen(0, r));
  url = `http://localhost:${server.address().port}`;
});
after(async () => {
  socket?.close();
  io.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('register, login and reject bad credentials', async () => {
  const user = { username: 'pilot', password: 'deep-water-1' };
  assert.equal((await api('/auth/register', 'POST', user)).status, 201);
  assert.equal((await api('/auth/register', 'POST', user)).status, 409);
  assert.equal((await api('/auth/login', 'POST', { username: { $ne: null }, password: 'x' })).status, 401);
  token = (await (await api('/auth/login', 'POST', user)).json()).token;
  assert.ok(token);
  assert.equal((await api('/equipment', 'GET', undefined, 'bad')).status, 401);
});

test('CRUD, validation and live events', async () => {
  socket = connect(url, { auth: { token }, transports: ['websocket'] });
  await next('connect');
  assert.equal((await api('/equipment', 'POST', { name: '' })).status, 400);

  let event = next('equipment:saved');
  const res = await api('/equipment', 'POST', { name: 'ROV 1', type: 'ROV' });
  assert.equal(res.status, 201);
  const { _id } = await res.json();
  assert.equal((await event).status, 'Available');

  event = next('equipment:saved');
  assert.equal((await api(`/equipment/${_id}`, 'PUT', { status: 'In use' })).status, 200);
  assert.equal((await event).status, 'In use');
  assert.equal((await api(`/equipment/${_id}`, 'PUT', { status: 'Lost' })).status, 400);
  assert.equal((await api('/equipment/nope', 'DELETE')).status, 400);
  assert.equal((await (await api('/equipment')).json()).length, 1);

  event = next('equipment:deleted');
  assert.equal((await api(`/equipment/${_id}`, 'DELETE')).status, 204);
  assert.equal(await event, _id);
});
