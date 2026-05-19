
import React from 'react';

export function Navbar(props) {
    return <div className="m-navbar">{props.children || props.label || props.title || 'Navbar'}</div>;
}