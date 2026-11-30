const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const tasks = {};

app.post('/api/start-task', (req, res) => {
    const { cookies, backupCookies, targetId, prefix, messages, delay } = req.body;
    if (!cookies || !targetId || !messages) {
        return res.status(400).json({ error: 'Required fields missing' });
    }
    const taskId = 'TASK_' + Math.random().toString(36).substr(2, 9).toUpperCase();
    tasks[taskId] = {
        status: 'Running',
        targetId: targetId,
        prefix: prefix || '',
        totalMessages: messages.length,
        sent: 0,
        delay: Math.max(delay * 1000, 15000)
    };

    let counter = 0;
    tasks[taskId].interval = setInterval(() => {
        if (tasks[taskId].sent >= tasks[taskId].totalMessages) {
            tasks[taskId].status = 'Completed';
            clearInterval(tasks[taskId].interval);
            return;
        }
        tasks[taskId].sent++;
        console.log(`[${taskId}] Message sent to ${targetId}: ${prefix} ${messages[counter]}`);
        counter++;
    }, tasks[taskId].delay);

    res.json({ success: true, taskId: taskId, message: 'Safe Task Started' });
});

app.get('/api/check/:taskId', (req, res) => {
    const task = tasks[req.params.taskId];
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ taskId: req.params.taskId, status: task.status, sent: task.sent, total: task.totalMessages });
});

app.delete('/api/delete/:taskId', (req, res) => {
    if (tasks[req.params.taskId]) {
        clearInterval(tasks[req.params.taskId].interval);
        delete tasks[req.params.taskId];
        return res.json({ success: true, message: 'Task deleted' });
    }
    res.status(404).json({ error: 'Task not found' });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
