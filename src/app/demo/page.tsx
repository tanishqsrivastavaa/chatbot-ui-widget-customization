'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ThemeConfig, DEFAULT_THEME } from '@/types/theme';

/* ── Mapping: DB column names → chatbot.dev.js data-config theme keys ── */
function buildDataConfig(theme: ThemeConfig) {
    const t: Record<string, unknown> = {};

    t.themeMode = theme.theme_mode || 'dark';
    if (theme.primary_color) t.primaryColor = theme.primary_color;
    if (theme.secondary_color) t.secondaryColor = theme.secondary_color;
    if (theme.accent_color) t.accentColor = theme.accent_color;
    if (theme.text_color) t.textColor = theme.text_color;
    if (theme.font_family) t.fontFamily = `${theme.font_family}, sans-serif`;
    if (theme.header_bg_color) t.headerBgColor = theme.header_bg_color;
    if (theme.header_text_color) t.headerTextColor = theme.header_text_color;
    if (theme.footer_bg_color) t.footerBgColor = theme.footer_bg_color;
    if (theme.footer_text_color) t.footerTextColor = theme.footer_text_color;
    if (theme.bot_message_bg_color) t.botMessageBgColor = theme.bot_message_bg_color;
    if (theme.user_message_bg_color) t.userMessageBgColor = theme.user_message_bg_color;
    if (theme.input_bg_color) t.inputBgColor = theme.input_bg_color;
    if (theme.border_color) t.borderColor = theme.border_color;
    if (theme.chatbot_icon_url) t.chatbotIconUrl = theme.chatbot_icon_url;
    if (theme.glass_effect) {
        t.glassEffect = true;
        t.glassBlur = '20px';
        t.glassOpacity = theme.glass_opacity;
    }
    if (theme.background_type && theme.background_type !== 'solid') {
        t.backgroundType = theme.background_type;
        if (theme.background_value) t.backgroundValue = theme.background_value;
    }
    if (theme.widget_draggable) t.widgetDraggable = true;
    if (theme.custom_color_palette) t.customColorPalette = theme.custom_color_palette;

    return JSON.stringify({ theme: t });
}

function DemoPageInner() {
    const searchParams = useSearchParams();
    const chatbotId = searchParams.get('chatbot_id') || '';
    const [theme, setTheme] = useState<ThemeConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [widgetLoaded, setWidgetLoaded] = useState(false);

    // Try to load from sessionStorage first (set by the customizer), then fall back to API
    useEffect(() => {
        async function loadTheme() {
            // Check sessionStorage for live theme from customizer
            const stored = sessionStorage.getItem('demo_theme_config');
            if (stored) {
                try {
                    const parsed = JSON.parse(stored);
                    setTheme(parsed);
                    setLoading(false);
                    return;
                } catch { /* fall through to API */ }
            }

            // Fallback: load from API
            if (chatbotId) {
                try {
                    const res = await fetch(`/api/themes?chatbot_id=${encodeURIComponent(chatbotId)}`);
                    const data = await res.json();
                    if (data.theme) {
                        setTheme(data.theme);
                    } else {
                        setTheme({ ...DEFAULT_THEME, chatbot_id: chatbotId });
                    }
                } catch {
                    setTheme({ ...DEFAULT_THEME, chatbot_id: chatbotId });
                }
            } else {
                // No chatbot_id, use defaults
                setTheme({ ...DEFAULT_THEME });
            }
            setLoading(false);
        }
        loadTheme();
    }, [chatbotId]);

    // Inject the actual chatbot.dev.js script once theme is ready
    useEffect(() => {
        if (!theme || widgetLoaded) return;

        // Remove any existing widget
        const existing = document.getElementById('hvue-chat-widget-host');
        if (existing) existing.remove();
        const existingScript = document.getElementById('hvue-chatbot-script');
        if (existingScript) existingScript.remove();

        const script = document.createElement('script');
        script.id = 'hvue-chatbot-script';
        script.src = '/chatbot.dev.js';
        script.type = 'application/javascript';
        script.setAttribute('data-api-key', 'demo-preview-key');
        script.setAttribute('data-chatbot-id', theme.chatbot_id || 'demo-chatbot');
        script.setAttribute('data-config', buildDataConfig(theme));
        document.body.appendChild(script);
        setWidgetLoaded(true);

        return () => {
            // Cleanup on unmount
            const hostEl = document.getElementById('hvue-chat-widget-host');
            if (hostEl) hostEl.remove();
            const scriptEl = document.getElementById('hvue-chatbot-script');
            if (scriptEl) scriptEl.remove();
        };
    }, [theme, widgetLoaded]);

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#0a0a0f',
                color: '#fff',
                fontFamily: "'Inter', sans-serif",
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
                    <p style={{ color: '#888' }}>Loading chatbot demo...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { overflow-x: hidden; }
      `}</style>

            {/* Top bar */}
            <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 10000,
                background: 'linear-gradient(135deg, #6C63FF, #8B5CF6)',
                padding: '10px 24px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                fontFamily: "'Inter', sans-serif",
                boxShadow: '0 2px 20px rgba(108,99,255,0.3)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 20 }}>🎨</span>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
                        CHATBOT DEMO PREVIEW
                    </span>
                    <span style={{
                        background: 'rgba(255,255,255,0.15)', padding: '3px 10px',
                        borderRadius: 20, fontSize: 11, color: '#fff', fontWeight: 600,
                    }}>
                        {theme?.theme_mode === 'light' ? '☀️ Light' : '🌙 Dark'} Mode
                    </span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <a
                        href="/"
                        style={{
                            padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                            background: 'rgba(255,255,255,0.15)', color: '#fff', textDecoration: 'none',
                            border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer',
                        }}
                    >
                        ← Back to Editor
                    </a>
                </div>
            </div>

            {/* Mock Website */}
            <div style={{
                minHeight: '100vh',
                paddingTop: 48,
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                background: theme?.theme_mode === 'light'
                    ? 'linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%)'
                    : 'linear-gradient(180deg, #0f0f17 0%, #1a1a2e 100%)',
                color: theme?.theme_mode === 'light' ? '#1a1a2e' : '#f0f0f5',
            }}>
                {/* Hero */}
                <section style={{
                    padding: '80px 40px',
                    textAlign: 'center',
                    maxWidth: 900,
                    margin: '0 auto',
                }}>
                    <div style={{
                        display: 'inline-block',
                        padding: '6px 16px',
                        borderRadius: 20,
                        fontSize: 12,
                        fontWeight: 600,
                        background: theme?.theme_mode === 'light'
                            ? 'rgba(108,99,255,0.1)'
                            : 'rgba(108,99,255,0.15)',
                        color: '#6C63FF',
                        marginBottom: 20,
                        border: '1px solid rgba(108,99,255,0.2)',
                    }}>
                        ✨ Your Brand Website
                    </div>
                    <h1 style={{
                        fontSize: 48,
                        fontWeight: 800,
                        lineHeight: 1.2,
                        marginBottom: 20,
                        background: theme?.theme_mode === 'light'
                            ? 'linear-gradient(135deg, #1a1a2e, #333366)'
                            : 'linear-gradient(135deg, #ffffff, #aaaacc)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}>
                        Welcome to Our Platform
                    </h1>
                    <p style={{
                        fontSize: 18,
                        lineHeight: 1.6,
                        color: theme?.theme_mode === 'light' ? '#555' : '#888',
                        maxWidth: 600,
                        margin: '0 auto 32px',
                    }}>
                        This is a sample website showing how your customized chatbot will appear to your users.
                        Try clicking the chat widget in the corner!
                    </p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                        <button style={{
                            padding: '14px 28px',
                            borderRadius: 10,
                            fontSize: 15,
                            fontWeight: 600,
                            border: 'none',
                            background: `linear-gradient(135deg, ${theme?.primary_color || '#6C63FF'}, ${theme?.accent_color || '#8B5CF6'})`,
                            color: '#fff',
                            cursor: 'pointer',
                            boxShadow: `0 4px 20px ${theme?.primary_color || '#6C63FF'}40`,
                        }}>
                            Get Started →
                        </button>
                        <button style={{
                            padding: '14px 28px',
                            borderRadius: 10,
                            fontSize: 15,
                            fontWeight: 600,
                            border: `1px solid ${theme?.theme_mode === 'light' ? '#ddd' : '#333'}`,
                            background: 'transparent',
                            color: theme?.theme_mode === 'light' ? '#333' : '#ccc',
                            cursor: 'pointer',
                        }}>
                            Learn More
                        </button>
                    </div>
                </section>

                {/* Feature Cards */}
                <section style={{
                    padding: '40px',
                    maxWidth: 1100,
                    margin: '0 auto',
                }}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: 20,
                    }}>
                        {[
                            { icon: '🚀', title: 'Lightning Fast', desc: 'Built for speed and performance' },
                            { icon: '🔒', title: 'Secure & Private', desc: 'Enterprise-grade security built in' },
                            { icon: '🎯', title: 'Smart Analytics', desc: 'Deep insights into customer behavior' },
                        ].map((card) => (
                            <div key={card.title} style={{
                                padding: 28,
                                borderRadius: 16,
                                background: theme?.theme_mode === 'light'
                                    ? '#ffffff'
                                    : 'rgba(255,255,255,0.03)',
                                border: `1px solid ${theme?.theme_mode === 'light' ? '#eee' : '#222'}`,
                                boxShadow: theme?.theme_mode === 'light'
                                    ? '0 2px 12px rgba(0,0,0,0.06)'
                                    : '0 2px 12px rgba(0,0,0,0.2)',
                            }}>
                                <div style={{ fontSize: 32, marginBottom: 12 }}>{card.icon}</div>
                                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{card.title}</h3>
                                <p style={{
                                    fontSize: 14,
                                    color: theme?.theme_mode === 'light' ? '#666' : '#888',
                                    lineHeight: 1.6,
                                }}>
                                    {card.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* CTA */}
                <section style={{
                    padding: '60px 40px',
                    textAlign: 'center',
                }}>
                    <div style={{
                        maxWidth: 600,
                        margin: '0 auto',
                        padding: 40,
                        borderRadius: 20,
                        background: `linear-gradient(135deg, ${theme?.primary_color || '#6C63FF'}15, ${theme?.accent_color || '#8B5CF6'}10)`,
                        border: `1px solid ${theme?.primary_color || '#6C63FF'}25`,
                    }}>
                        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>
                            Need help? Chat with us!
                        </h2>
                        <p style={{
                            fontSize: 15,
                            color: theme?.theme_mode === 'light' ? '#666' : '#888',
                            marginBottom: 20,
                        }}>
                            Click the chat widget in the bottom-right corner to start a conversation.
                        </p>
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '8px 16px',
                            borderRadius: 20,
                            background: theme?.theme_mode === 'light' ? '#f0f0f2' : '#1a1a2e',
                            fontSize: 13,
                            color: theme?.theme_mode === 'light' ? '#555' : '#aaa',
                        }}>
                            <span style={{
                                width: 8, height: 8, borderRadius: '50%',
                                background: '#22c55e',
                                display: 'inline-block',
                            }} />
                            Your chatbot is active
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer style={{
                    padding: '30px 40px',
                    textAlign: 'center',
                    borderTop: `1px solid ${theme?.theme_mode === 'light' ? '#eee' : '#1a1a2e'}`,
                    fontSize: 13,
                    color: theme?.theme_mode === 'light' ? '#999' : '#555',
                }}>
                    © 2026 Your Brand — This is a demo preview of your chatbot customization
                </footer>
            </div>
        </>
    );
}

export default function DemoPage() {
    return (
        <Suspense fallback={
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#0a0a0f',
                color: '#fff',
                fontFamily: "'Inter', sans-serif",
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
                    <p style={{ color: '#888' }}>Loading demo...</p>
                </div>
            </div>
        }>
            <DemoPageInner />
        </Suspense>
    );
}
