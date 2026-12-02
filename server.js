const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

const users = [];
const todos = [];
let nextTodoId = 1;

app.post('/api/register', (req, res) => {
  const { username, age } = req.body;
  if (!username) return res.status(400).json({ error: 'Username required' });
  if (age === undefined || age === null || typeof age !== 'number' || Number.isNaN(age)) {
    return res.status(400).json({ error: 'Age required' });
  }
  if (age < 18) {
    return res.status(400).json({ error: 'Must be 18 or older' });
  }
  users.push({ username, age });
  res.json({ success: true, username });
});

app.get('/api/todos', (req, res) => res.json(todos));

app.post('/api/todos', (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Text required' });
  const todo = { id: nextTodoId++, text, done: false };
  todos.push(todo);
  res.json(todo);
});

app.patch('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const todo = todos.find(t => t.id === id);
  if (!todo) return res.status(404).json({ error: 'Not found' });
  todo.done = !todo.done;
  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  todos.splice(idx, 1);
  res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
