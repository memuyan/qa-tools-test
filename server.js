const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

// In-memory storage
const users = [];
const todos = [];
let nextTodoId = 1;

// POST /api/register - register new user
app.post('/api/register', (req, res) => {
  const { username, age } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Username required' });
  }
  // NOTE: age validation is intentionally missing here (bug planted for QA tests)
  users.push({ username, age });
  res.json({ success: true, username });
});

// GET /api/todos - list all todos
app.get('/api/todos', (req, res) => {
  res.json(todos);
});

// POST /api/todos - add new todo
app.post('/api/todos', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text required' });
  }
  if (text.length > 140) {
    return res.status(400).json({ error: 'Text too long (max 140)' });
  }
  const todo = { id: nextTodoId++, text, done: false };
  todos.push(todo);
  res.json(todo);
});

// PATCH /api/todos/:id - mark todo done/undone
app.patch('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const todo = todos.find(t => t.id === id);
  if (!todo) return res.status(404).json({ error: 'Not found' });
  todo.done = !todo.done;
  res.json(todo);
});

// DELETE /api/todos/:id - delete todo
app.delete('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  todos.splice(idx, 1);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
