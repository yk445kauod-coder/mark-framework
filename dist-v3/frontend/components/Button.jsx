
import React from 'react';

export function Button(props) {
    return <div className="m-button">{props.children || props.label || props.title || 'Button'}</div>;
}