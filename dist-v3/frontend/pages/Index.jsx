
import React, { useState } from 'react';

export default function Index() {
    const [filter, setFilter] = useState("all");
    const [products, setProducts] = useState([]);
    
    return (
        <div className="page-index">
            <Card title="TaskMaster AI" />
            <Input type="text" placeholder="What needs to be done?" name="task" />
            <Button variant="primary" label="Add Task" action="AddTask" />
        </div>
    );
}