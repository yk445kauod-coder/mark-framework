// Compiled Backend Service: index
const models = [
  {
    "schema": {
      "Task": {
        "id": "uuid",
        "title": "string",
        "completed": "boolean",
        "created_at": "timestamp"
      }
    }
  }
];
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


export async function onRequest(context) {
    return new Response(JSON.stringify({ message: "Hello from index service" }), {
        headers: { "content-type": "application/json" }
    });
}