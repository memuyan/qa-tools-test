const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

// Data stores
const registeredUsers = [];
const todoItems = [];
let todoIdCounter = 1;

// Helper to find a todo by its id
function findTodoById(id) {
  return todoItems.find(item => item.id === id);
}

app.post('/api/register', (req, res) => {
  const { username, age } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Username required' });
  }
  registeredUsers.push({ username, age });
  res.json({ success: true, username });
});

app.get('/api/todos', (req, res) => {
  res.json(todoItems);
});

app.post('/api/todos', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text required' });
  }
  const newTodo = { id: todoIdCounter++, text, done: false };
  todoItems.push(newTodo);
  res.json(newTodo);
});

app.patch('/api/todos/:id', (req, res) => {
  const targetId = parseInt(req.params.id, 10);
  const item = findTodoById(targetId);
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.done = !item.done;
  res.json(item);
});

app.delete('/api/todos/:id', (req, res) => {
  const targetId = parseInt(req.params.id, 10);
  const idx = todoItems.findIndex(item => item.id === targetId);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  todoItems.splice(idx, 1);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
