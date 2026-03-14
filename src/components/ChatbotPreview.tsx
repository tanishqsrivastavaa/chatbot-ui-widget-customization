'use client';

import React, { useMemo } from 'react';
import { ThemeConfig } from '@/types/theme';

interface ChatbotPreviewProps {
    theme: ThemeConfig;
}

function hexToRgba(hex: string, opacity: number): string {
    const cleaned = hex.replace('#', '');
    const r = parseInt(cleaned.substring(0, 2), 16) || 0;
    const g = parseInt(cleaned.substring(2, 4), 16) || 0;
    const b = parseInt(cleaned.substring(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

const LIGHT_DEFAULTS: Record<string, string> = {
    '--hvue-bg': '#ffffff',
    '--hvue-bg-elevated': '#f5f5f7',
    '--hvue-text': '#1a1a2e',
    '--hvue-text-muted': '#555555',
    '--hvue-header-bg': '#ffffff',
    '--hvue-header-text': '#1a1a2e',
    '--hvue-header-subtitle': 'rgba(0,0,0,0.5)',
    '--hvue-footer-bg': '#ffffff',
    '--hvue-footer-text': '#999999',
    '--hvue-bot-msg-bg': '#f0f0f2',
    '--hvue-bot-msg-text': '#333333',
    '--hvue-user-msg-bg': '#0066FF',
    '--hvue-user-msg-text': '#ffffff',
    '--hvue-input-bg': '#f5f5f7',
    '--hvue-input-text': '#1a1a2e',
    '--hvue-input-placeholder': '#999999',
    '--hvue-border': '#e0e0e0',
    '--hvue-msg-border': '#e0e0e0',
    '--hvue-send-btn-bg': '#0066FF',
    '--hvue-send-btn-text': '#ffffff',
    '--hvue-toggle-bg': '#ffffff',
    '--hvue-toggle-border': '#e0e0e0',
};

const DARK_DEFAULTS: Record<string, string> = {
    '--hvue-bg': '#000000',
    '--hvue-bg-elevated': '#1a1a1a',
    '--hvue-text': '#ffffff',
    '--hvue-text-muted': '#aaaaaa',
    '--hvue-header-bg': '#000000',
    '--hvue-header-text': '#ffffff',
    '--hvue-header-subtitle': 'rgba(255,255,255,0.6)',
    '--hvue-footer-bg': '#000000',
    '--hvue-footer-text': '#555555',
    '--hvue-bot-msg-bg': '#1a1a1a',
    '--hvue-bot-msg-text': '#e0e0e0',
    '--hvue-user-msg-bg': '#252525',
    '--hvue-user-msg-text': '#ffffff',
    '--hvue-input-bg': '#1a1a1a',
    '--hvue-input-text': '#ffffff',
    '--hvue-input-placeholder': '#666666',
    '--hvue-border': '#333333',
    '--hvue-msg-border': '#333333',
    '--hvue-send-btn-bg': '#ffffff',
    '--hvue-send-btn-text': '#000000',
    '--hvue-toggle-bg': '#000000',
    '--hvue-toggle-border': '#333333',
};

export default function ChatbotPreview({ theme }: ChatbotPreviewProps) {
    const cssVars = useMemo(() => {
        const base = theme.theme_mode === 'light' ? { ...LIGHT_DEFAULTS } : { ...DARK_DEFAULTS };

        // Override with user's custom picks
        if (theme.primary_color) base['--hvue-primary'] = theme.primary_color;
        if (theme.secondary_color) base['--hvue-secondary'] = theme.secondary_color;
        if (theme.accent_color) base['--hvue-accent'] = theme.accent_color;
        if (theme.text_color) base['--hvue-text'] = theme.text_color;
        if (theme.header_bg_color) base['--hvue-header-bg'] = theme.header_bg_color;
        if (theme.header_text_color) base['--hvue-header-text'] = theme.header_text_color;
        if (theme.footer_bg_color) base['--hvue-footer-bg'] = theme.footer_bg_color;
        if (theme.footer_text_color) base['--hvue-footer-text'] = theme.footer_text_color;
        if (theme.bot_message_bg_color) base['--hvue-bot-msg-bg'] = theme.bot_message_bg_color;
        if (theme.user_message_bg_color) base['--hvue-user-msg-bg'] = theme.user_message_bg_color;
        if (theme.input_bg_color) base['--hvue-input-bg'] = theme.input_bg_color;
        if (theme.border_color) {
            base['--hvue-border'] = theme.border_color;
            base['--hvue-msg-border'] = theme.border_color;
        }
        if (theme.font_family) base['--hvue-font'] = `'${theme.font_family}', sans-serif`;

        // Glass effect
        if (theme.glass_effect) {
            base['--hvue-glass-blur'] = '20px';
            const baseBg = base['--hvue-bg'] || '#000000';
            base['--hvue-container-bg'] = hexToRgba(baseBg, theme.glass_opacity);
        } else {
            base['--hvue-glass-blur'] = '0px';
            base['--hvue-container-bg'] = base['--hvue-bg'];
        }

        // Background
        if (theme.background_type === 'gradient' && theme.background_value) {
            base['--hvue-container-bg'] = theme.background_value;
        } else if (theme.background_type === 'solid' && theme.background_value) {
            base['--hvue-container-bg'] = theme.background_value;
        }

        // Custom palette overrides
        if (theme.custom_color_palette) {
            Object.entries(theme.custom_color_palette).forEach(([k, v]) => {
                if (k.startsWith('--hvue-')) base[k] = v;
            });
        }

        return base as React.CSSProperties & Record<string, string | number>;
    }, [theme]);

    const bgImageStyle: React.CSSProperties =
        theme.background_type === 'image' && theme.background_value
            ? {
                backgroundImage: `url(${theme.background_value})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }
            : {};

    return (
        <div className="chatbot-preview-wrapper" style={cssVars}>
            {/* Toggle FAB */}
            <div
                className="cb-preview-toggle"
                style={{
                    background: cssVars['--hvue-toggle-bg'] as string,
                    border: `1px solid ${cssVars['--hvue-toggle-border'] as string}`,
                }}
            >
                {theme.chatbot_icon_url ? (
                    <img
                        src={theme.chatbot_icon_url}
                        alt="Bot"
                        style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }}
                    />
                ) : (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={cssVars['--hvue-primary'] as string || '#0066FF'} strokeWidth="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                )}
            </div>

            {/* Chat Window */}
            <div
                className="cb-preview-container"
                style={{
                    background: cssVars['--hvue-container-bg'] as string,
                    fontFamily: cssVars['--hvue-font'] as string || "'Inter', sans-serif",
                    backdropFilter: theme.glass_effect ? `blur(${cssVars['--hvue-glass-blur']})` : 'none',
                    WebkitBackdropFilter: theme.glass_effect ? `blur(${cssVars['--hvue-glass-blur']})` : 'none',
                    ...bgImageStyle,
                }}
            >
                {/* Header */}
                <div
                    className="cb-preview-header"
                    style={{
                        background: cssVars['--hvue-header-bg'] as string,
                        color: cssVars['--hvue-header-text'] as string,
                    }}
                >
                    <div className="cb-preview-header-left">
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div className="cb-preview-header-title" style={{ fontSize: '15px' }}>Chatbot Assistant</div>
                                <span style={{
                                    fontSize: '10px',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    background: 'rgba(255,255,255,0.1)'
                                }}>
                                    BETA
                                </span>
                            </div>
                            <div
                                className="cb-preview-header-subtitle"
                                style={{ color: cssVars['--hvue-header-subtitle'] as string, marginTop: '2px' }}
                            >
                                Online • Typically replies instantly
                            </div>
                        </div>
                    </div>
                    <div className="cb-preview-header-actions" style={{ gap: '4px', alignItems: 'center' }}>
                        {/* History icon */}
                        <button className="cb-preview-icon-btn" style={{ color: cssVars['--hvue-header-text'] as string, background: 'transparent' }}>
                            {theme.history_icon_url ? (
                                <img src={theme.history_icon_url} alt="History" style={{ width: 18, height: 18 }} />
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 .49-4.95"></path><polyline points="12 7 12 12 15 15"></polyline></svg>
                            )}
                        </button>
                        {/* Close icon */}
                        <button className="cb-preview-icon-btn" style={{ color: cssVars['--hvue-header-text'] as string, fontSize: '20px', background: 'transparent' }}>
                            ×
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div
                    className="cb-preview-messages"
                    style={{ background: cssVars['--hvue-container-bg'] as string }}
                >
                    {/* Bot message */}
                    <div className="cb-preview-msg cb-preview-msg--bot">
                        <div className="cb-preview-msg-avatar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={cssVars['--hvue-primary'] as string || '#0066FF'} strokeWidth="2">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                            </svg>
                        </div>
                        <div
                            className="cb-preview-msg-bubble"
                            style={{
                                background: cssVars['--hvue-bot-msg-bg'] as string,
                                color: cssVars['--hvue-bot-msg-text'] as string,
                                border: `1px solid ${cssVars['--hvue-msg-border'] as string}`,
                            }}
                        >
                            Hi! I'm your assistant. Feel free to ask me anything!
                        </div>
                    </div>

                    {/* User message */}
                    <div className="cb-preview-msg cb-preview-msg--user">
                        <div
                            className="cb-preview-msg-bubble"
                            style={{
                                background: cssVars['--hvue-user-msg-bg'] as string,
                                color: cssVars['--hvue-user-msg-text'] as string,
                                border: `1px solid ${cssVars['--hvue-msg-border'] as string}`,
                            }}
                        >
                            What can you help me with?
                        </div>
                    </div>

                    {/* Bot reply */}
                    <div className="cb-preview-msg cb-preview-msg--bot">
                        <div className="cb-preview-msg-avatar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={cssVars['--hvue-primary'] as string || '#0066FF'} strokeWidth="2">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                            </svg>
                        </div>
                        <div
                            className="cb-preview-msg-bubble"
                            style={{
                                background: cssVars['--hvue-bot-msg-bg'] as string,
                                color: cssVars['--hvue-bot-msg-text'] as string,
                                border: `1px solid ${cssVars['--hvue-msg-border'] as string}`,
                            }}
                        >
                            I'm here to answer your questions and help you navigate our platform. Let me know what you need!
                        </div>
                    </div>
                </div>

                {/* Suggested Questions */}
                <div
                    className="cb-preview-suggested"
                    style={{ background: cssVars['--hvue-bg'] as string, borderTop: `1px solid ${cssVars['--hvue-border'] as string}` }}
                >
                    <span
                        className="cb-preview-suggested-chip"
                        style={{
                            background: cssVars['--hvue-bg-elevated'] as string,
                            color: cssVars['--hvue-text-muted'] as string,
                            border: `1px solid ${cssVars['--hvue-border'] as string}`,
                        }}
                    >
                        What can you help me with?
                    </span>
                    <span
                        className="cb-preview-suggested-chip"
                        style={{
                            background: cssVars['--hvue-bg-elevated'] as string,
                            color: cssVars['--hvue-text-muted'] as string,
                            border: `1px solid ${cssVars['--hvue-border'] as string}`,
                        }}
                    >
                        How do I get started?
                    </span>
                </div>

                {/* Input */}
                <div
                    className="cb-preview-input-bar"
                    style={{
                        background: cssVars['--hvue-bg'] as string,
                        borderTop: `1px solid ${cssVars['--hvue-border'] as string}`,
                    }}
                >
                    <div
                        className="cb-preview-input-field"
                        style={{
                            background: cssVars['--hvue-input-bg'] as string,
                            color: cssVars['--hvue-input-placeholder'] as string,
                            border: `1px solid ${cssVars['--hvue-border'] as string}`,
                        }}
                    >
                        Type your message...
                    </div>
                    <div
                        className="cb-preview-send-btn"
                        style={{
                            background: cssVars['--hvue-send-btn-bg'] as string,
                            color: cssVars['--hvue-send-btn-text'] as string,
                        }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                        </svg>
                    </div>
                </div>

                {/* Footer */}
                <div
                    className="cb-preview-footer"
                    style={{
                        background: cssVars['--hvue-footer-bg'] as string,
                        color: cssVars['--hvue-footer-text'] as string,
                    }}
                >
                    Powered by <span style={{ color: cssVars['--hvue-primary'] as string }}>HeapVue</span>
                </div>
            </div>
        </div>
    );
}
