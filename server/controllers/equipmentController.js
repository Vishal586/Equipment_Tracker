import Equipment from '../models/Equipment.js';

// Only these fields can be set by a client.
const pick = (body = {}) => Object.fromEntries(
  ['name', 'type', 'status'].filter((k) => body[k] !== undefined).map((k) => [k, body[k]]),
);
const notFound = (res) => res.status(404).json({ error: 'Equipment not found' });
const broadcast = (req, event, data) => req.app.get('io').emit(`equipment:${event}`, data);

export async function list(req, res) {
  res.json(await Equipment.find().sort({ createdAt: -1 }));
}

export async function create(req, res) {
  const item = await Equipment.create(pick(req.body));
  broadcast(req, 'saved', item);
  res.status(201).json(item);
}

export async function update(req, res) {
  const item = await Equipment.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!item) return notFound(res);
  broadcast(req, 'saved', item);
  res.json(item);
}

export async function remove(req, res) {
  const item = await Equipment.findByIdAndDelete(req.params.id);
  if (!item) return notFound(res);
  broadcast(req, 'deleted', item.id);
  res.status(204).end();
}
