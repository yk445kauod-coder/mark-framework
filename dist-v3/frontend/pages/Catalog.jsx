
import React, { useState } from 'react';

export default function Catalog() {
    const [filter, setFilter] = useState("all");
    const [products, setProducts] = useState([]);
    
    return (
        <div className="page-catalog">
            <Navbar  />
        </div>
    );
}