
import React from 'react';

export function Card(props) {
    return <div className="m-card">{props.children || props.label || props.title || 'Card'}</div>;
}