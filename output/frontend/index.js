// Generated logic for index
async function handleAddTask() {
    console.log('Action AddTask triggered');
    const response = await fetch('/api/index');
    const result = await response.json();
    console.log(result);
}
