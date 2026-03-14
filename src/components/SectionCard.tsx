'use client';

import React, { useState } from 'react';

interface SectionCardProps {
    title: string;
    icon: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

export default function SectionCard({ title, icon, children, defaultOpen = false }: SectionCardProps) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className={`section-card ${open ? 'section-card--open' : ''}`}>
            <button
                className="section-card-header"
                onClick={() => setOpen(!open)}
                type="button"
            >
                <div className="section-card-header-left">
                    <span className="section-card-icon">{icon}</span>
                    <span className="section-card-title">{title}</span>
                </div>
                <span className={`section-card-chevron ${open ? 'section-card-chevron--open' : ''}`}>
                    ▾
                </span>
            </button>
            {open && <div className="section-card-body">{children}</div>}
        </div>
    );
}
