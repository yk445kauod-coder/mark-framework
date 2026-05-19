
import React from 'react';

export function Input(props) {
    return <div className="m-input">{props.children || props.label || props.title || 'Input'}</div>;
}