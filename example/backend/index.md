# Task Service

```yaml
schema:
  Task:
    id: uuid
    title: string
    completed: boolean
    created_at: timestamp
```

```javascript
async function AddTask(title) {
    const newTask = {
        id: crypto.randomUUID(),
        title,
        completed: false,
        created_at: Date.now()
    };
    console.log('Task Created:', newTask);
    return newTask;
}
```
