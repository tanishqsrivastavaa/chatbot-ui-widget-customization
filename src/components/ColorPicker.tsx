'use client';

import React from 'react';

interface ColorPickerProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    id: string;
}

export default function ColorPicker({ label, value, onChange, id }: ColorPickerProps) {
    return (
        <div className="color-picker-control">
            <label htmlFor={id} className="color-picker-label">{label}</label>
            <div className="color-picker-input-group">
                <input
                    type="color"
                    id={id}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="color-picker-swatch"
                />
                <input
                    type="text"
                    value={value.toUpperCase()}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                            onChange(val);
                        }
                    }}
                    className="color-picker-hex"
                    maxLength={7}
                    spellCheck={false}
                />
            </div>
        </div>
    );
}
