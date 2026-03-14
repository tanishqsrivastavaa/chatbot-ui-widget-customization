'use client';

import React, { useReducer, useState, useCallback, useEffect, useRef } from 'react';
import { ThemeConfig, DEFAULT_THEME, themeReducer } from '@/types/theme';
import SectionCard from '@/components/SectionCard';
import ColorPicker from '@/components/ColorPicker';

const FONT_OPTIONS = [
  'Inter', 'Roboto', 'Outfit', 'Poppins', 'DM Sans',
  'Open Sans', 'Lato', 'Montserrat', 'Nunito', 'Raleway',
];

const POSITION_OPTIONS = [
  { value: 'bottom-right', label: 'Bottom Right' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'top-right', label: 'Top Right' },
  { value: 'top-left', label: 'Top Left' },
];

const PRESET_GRADIENTS = [
  { name: 'Sunset', value: 'linear-gradient(135deg, #ff7e5f, #feb47b)' },
  { name: 'Ocean', value: 'linear-gradient(135deg, #2b5876, #4e4376)' },
  { name: 'Purple Haze', value: 'linear-gradient(135deg, #9D50BB, #6E48AA)' },
  { name: 'Mint', value: 'linear-gradient(135deg, #00b09b, #96c93d)' },
  { name: 'Cosmic', value: 'linear-gradient(135deg, #ff0099, #493240)' },
  { name: 'Night', value: 'radial-gradient(circle at 20% 20%, #1a1a2e, #16213e, #0f3460)' },
];

/* ── Light-mode CSS variable preset (mirrors chatbot.dev.js LIGHT_MODE_VARS) ── */
const LIGHT_MODE_VARS: Record<string, string> = {
  '--hvue-primary': '#0066FF',
  '--hvue-secondary': '#1a1a2e',
  '--hvue-accent': '#0088cc',
  '--hvue-text': '#1a1a2e',
  '--hvue-text-muted': '#555555',
  '--hvue-text-dim': '#888888',
  '--hvue-bg': '#ffffff',
  '--hvue-bg-elevated': '#f5f5f7',
  '--hvue-bg-hover': '#ebebed',
  '--hvue-border': '#e0e0e0',
  '--hvue-border-hover': '#cccccc',
  '--hvue-header-bg': '#ffffff',
  '--hvue-header-text': '#1a1a2e',
  '--hvue-header-subtitle': 'rgba(0, 0, 0, 0.5)',
  '--hvue-footer-bg': '#ffffff',
  '--hvue-footer-text': '#999999',
  '--hvue-footer-link': '#666666',
  '--hvue-bot-msg-bg': '#f0f0f2',
  '--hvue-bot-msg-text': '#333333',
  '--hvue-user-msg-bg': '#0066FF',
  '--hvue-user-msg-text': '#ffffff',
  '--hvue-msg-border': '#e0e0e0',
  '--hvue-input-bg': '#f5f5f7',
  '--hvue-input-text': '#1a1a2e',
  '--hvue-input-placeholder': '#999999',
  '--hvue-input-focus-bg': '#ebebed',
  '--hvue-input-focus-border': '#cccccc',
  '--hvue-send-btn-bg': '#0066FF',
  '--hvue-send-btn-text': '#ffffff',
  '--hvue-send-btn-hover': '#0055dd',
  '--hvue-toggle-bg': '#ffffff',
  '--hvue-toggle-hover': '#f5f5f7',
  '--hvue-toggle-border': '#e0e0e0',
  '--hvue-tooltip-bg': '#ffffff',
  '--hvue-tooltip-text': '#1a1a2e',
  '--hvue-tooltip-border': '#e0e0e0',
  '--hvue-container-bg': '#ffffff',
};

const DARK_MODE_VARS: Record<string, string> = {
  '--hvue-bg': '#000000',
  '--hvue-bg-elevated': '#1a1a1a',
  '--hvue-bg-hover': '#252525',
  '--hvue-border': '#333333',
  '--hvue-border-hover': '#555555',
  '--hvue-text': '#ffffff',
  '--hvue-text-muted': '#aaaaaa',
  '--hvue-text-dim': '#666666',
  '--hvue-header-bg': '#000000',
  '--hvue-header-text': '#ffffff',
  '--hvue-header-subtitle': 'rgba(255, 255, 255, 0.6)',
  '--hvue-footer-bg': '#000000',
  '--hvue-footer-text': '#555555',
  '--hvue-footer-link': '#aaaaaa',
  '--hvue-bot-msg-bg': '#1a1a1a',
  '--hvue-bot-msg-text': '#e0e0e0',
  '--hvue-user-msg-bg': '#252525',
  '--hvue-user-msg-text': '#ffffff',
  '--hvue-msg-border': '#333333',
  '--hvue-input-bg': '#1a1a1a',
  '--hvue-input-text': '#ffffff',
  '--hvue-input-placeholder': '#666666',
  '--hvue-input-focus-bg': '#252525',
  '--hvue-input-focus-border': '#555555',
  '--hvue-send-btn-bg': '#ffffff',
  '--hvue-send-btn-text': '#000000',
  '--hvue-send-btn-hover': '#e0e0e0',
  '--hvue-toggle-bg': '#000000',
  '--hvue-toggle-hover': '#1a1a1a',
  '--hvue-toggle-border': '#333333',
  '--hvue-tooltip-bg': '#000000',
  '--hvue-tooltip-text': '#ffffff',
  '--hvue-tooltip-border': '#333333',
  '--hvue-container-bg': '#000000',
};

function hexToRgba(hex: string, opacity: number): string {
  const cleaned = hex.replace('#', '');
  const r = parseInt(cleaned.substring(0, 2), 16) || 0;
  const g = parseInt(cleaned.substring(2, 4), 16) || 0;
  const b = parseInt(cleaned.substring(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export default function HomePage() {
  const [theme, dispatch] = useReducer(themeReducer, DEFAULT_THEME);
  const [chatbotId, setChatbotId] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const widgetLoadedRef = useRef(false);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const setField = useCallback((field: keyof ThemeConfig, value: string | boolean | number | Record<string, string> | null) => {
    dispatch({ type: 'SET_FIELD', field, value });
  }, []);

  // Load existing theme
  const loadTheme = useCallback(async () => {
    if (!chatbotId.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/themes?chatbot_id=${encodeURIComponent(chatbotId)}`);
      const data = await res.json();
      if (data.theme) {
        dispatch({ type: 'SET_ALL', payload: { ...data.theme, chatbot_id: chatbotId } });
        showToast('Theme loaded successfully', 'success');
      } else {
        dispatch({ type: 'SET_FIELD', field: 'chatbot_id', value: chatbotId });
        showToast('No existing theme found — using defaults', 'success');
      }
    } catch {
      showToast('Failed to load theme', 'error');
    } finally {
      setLoading(false);
    }
  }, [chatbotId, showToast]);

  // Save theme
  const saveTheme = useCallback(async () => {
    if (!chatbotId.trim()) {
      showToast('Please enter a Chatbot ID first', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/themes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...theme, chatbot_id: chatbotId }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Theme saved successfully! ✨', 'success');
      } else {
        showToast(data.error || 'Failed to save', 'error');
      }
    } catch {
      showToast('Failed to save theme', 'error');
    } finally {
      setSaving(false);
    }
  }, [theme, chatbotId, showToast]);

  // Sync chatbot_id into theme state
  useEffect(() => {
    if (chatbotId) {
      dispatch({ type: 'SET_FIELD', field: 'chatbot_id', value: chatbotId });
    }
  }, [chatbotId]);

  // ── Load the real chatbot.dev.js widget once on mount ──
  useEffect(() => {
    if (widgetLoadedRef.current) return;
    widgetLoadedRef.current = true;

    // Clean up any existing widget first
    const existing = document.getElementById('hvue-chat-widget-host');
    if (existing) existing.remove();
    const existingScript = document.getElementById('hvue-chatbot-demo-script');
    if (existingScript) existingScript.remove();

    const script = document.createElement('script');
    script.id = 'hvue-chatbot-demo-script';
    script.src = '/chatbot.dev.js';
    script.type = 'application/javascript';
    script.setAttribute('data-api-key', 'demo-preview-key');
    script.setAttribute('data-chatbot-id', 'demo-chatbot');
    // Start with dark mode defaults
    script.setAttribute('data-config', JSON.stringify({
      theme: {
        themeMode: 'dark',
        widgetDraggable: true,
      }
    }));
    document.body.appendChild(script);

    return () => {
      const hostEl = document.getElementById('hvue-chat-widget-host');
      if (hostEl) hostEl.remove();
      const scriptEl = document.getElementById('hvue-chatbot-demo-script');
      if (scriptEl) scriptEl.remove();
    };
  }, []);

  // ── Sync theme state → real chatbot widget CSS variables in real-time ──
  useEffect(() => {
    // Small delay to ensure widget is initialized
    const syncTimer = setTimeout(() => {
      const hostEl = document.getElementById('hvue-chat-widget-host');
      if (!hostEl) return;

      // 1. Apply mode preset first
      const preset = theme.theme_mode === 'light' ? LIGHT_MODE_VARS : DARK_MODE_VARS;
      Object.entries(preset).forEach(([prop, val]) => {
        hostEl.style.setProperty(prop, val);
      });

      // 2. Apply user color overrides on top
      if (theme.primary_color) {
        hostEl.style.setProperty('--hvue-primary', theme.primary_color);
        // Primary also affects send button & user messages in some modes
        if (theme.theme_mode === 'light') {
          hostEl.style.setProperty('--hvue-send-btn-bg', theme.primary_color);
          hostEl.style.setProperty('--hvue-user-msg-bg', theme.primary_color);
        }
      }
      if (theme.secondary_color) hostEl.style.setProperty('--hvue-secondary', theme.secondary_color);
      if (theme.accent_color) hostEl.style.setProperty('--hvue-accent', theme.accent_color);
      if (theme.text_color) hostEl.style.setProperty('--hvue-text', theme.text_color);
      if (theme.header_bg_color) hostEl.style.setProperty('--hvue-header-bg', theme.header_bg_color);
      if (theme.header_text_color) hostEl.style.setProperty('--hvue-header-text', theme.header_text_color);
      if (theme.footer_bg_color) hostEl.style.setProperty('--hvue-footer-bg', theme.footer_bg_color);
      if (theme.footer_text_color) hostEl.style.setProperty('--hvue-footer-text', theme.footer_text_color);
      if (theme.bot_message_bg_color) hostEl.style.setProperty('--hvue-bot-msg-bg', theme.bot_message_bg_color);
      if (theme.user_message_bg_color) hostEl.style.setProperty('--hvue-user-msg-bg', theme.user_message_bg_color);
      if (theme.input_bg_color) hostEl.style.setProperty('--hvue-input-bg', theme.input_bg_color);
      if (theme.border_color) {
        hostEl.style.setProperty('--hvue-border', theme.border_color);
        hostEl.style.setProperty('--hvue-msg-border', theme.border_color);
      }
      if (theme.font_family) {
        hostEl.style.setProperty('--hvue-font', `'${theme.font_family}', sans-serif`);
      }

      // 3. Glass effect
      if (theme.glass_effect) {
        hostEl.style.setProperty('--hvue-glass-blur', '20px');
        const baseBg = getComputedStyle(hostEl).getPropertyValue('--hvue-bg').trim() || '#000000';
        hostEl.style.setProperty('--hvue-container-bg', hexToRgba(baseBg, theme.glass_opacity));
      } else {
        hostEl.style.setProperty('--hvue-glass-blur', '0px');
        const bg = getComputedStyle(hostEl).getPropertyValue('--hvue-bg').trim() || '#000000';
        hostEl.style.setProperty('--hvue-container-bg', bg);
      }

      // 4. Custom background (Primary / Chat Area)
      if (theme.background_type === 'gradient' && theme.background_value) {
        hostEl.style.setProperty('--hvue-bg', theme.background_value);
      } else if (theme.background_type === 'solid' && theme.background_value) {
        hostEl.style.setProperty('--hvue-bg', theme.background_value);
      } else if (theme.background_type === 'image' && theme.background_value) {
        hostEl.style.setProperty('--hvue-bg', `url(${theme.background_value}) center/cover no-repeat`);
      }

      // 4.1 Custom background (Secondary / Input Area)
      if (theme.input_bg_type === 'gradient' && theme.input_bg_value) {
        hostEl.style.setProperty('--hvue-input-bg', theme.input_bg_value);
      } else if (theme.input_bg_type === 'solid' && theme.input_bg_value) {
        hostEl.style.setProperty('--hvue-input-bg', theme.input_bg_value);
      } else if (theme.input_bg_type === 'image' && theme.input_bg_value) {
        hostEl.style.setProperty('--hvue-input-bg', `url(${theme.input_bg_value}) center/cover no-repeat`);
      }

      // 5. Custom icon — update via shadow DOM
      if (theme.chatbot_icon_url) {
        const shadow = hostEl.shadowRoot;
        if (shadow) {
          const toggleBtn = shadow.getElementById('chatToggleBtn');
          if (toggleBtn) {
            const img = toggleBtn.querySelector('img');
            if (img) {
              img.src = theme.chatbot_icon_url;
              img.style.filter = 'none';
            }
          }
        }
      }

      // 6. Widget Position
      if (theme.widget_position) {
        const shadow = hostEl.shadowRoot;
        // There is already applyWidgetPosition in chatbot.dev.js running in same window? 
        // No, variables are inside hostEl! We can just call it if available on window, but it's not exported.
        // Copy the logic:
        const pos = theme.widget_position;
        if (pos === "bottom-right") {
          hostEl.style.setProperty("--hvue-widget-bottom", "20px");
          hostEl.style.setProperty("--hvue-widget-right", "20px");
          hostEl.style.setProperty("--hvue-widget-top", "auto");
          hostEl.style.setProperty("--hvue-widget-left", "auto");
          hostEl.style.setProperty("--hvue-toggle-bottom", "90px");
          hostEl.style.setProperty("--hvue-toggle-right", "20px");
          hostEl.style.setProperty("--hvue-toggle-top", "auto");
          hostEl.style.setProperty("--hvue-toggle-left", "auto");
          hostEl.style.setProperty("--hvue-tooltip-bottom", "140px");
          hostEl.style.setProperty("--hvue-tooltip-right", "70px");
          hostEl.style.setProperty("--hvue-tooltip-top", "auto");
          hostEl.style.setProperty("--hvue-tooltip-left", "auto");
        } else if (pos === "bottom-left") {
          hostEl.style.setProperty("--hvue-widget-bottom", "20px");
          hostEl.style.setProperty("--hvue-widget-right", "auto");
          hostEl.style.setProperty("--hvue-widget-top", "auto");
          hostEl.style.setProperty("--hvue-widget-left", "20px");
          hostEl.style.setProperty("--hvue-toggle-bottom", "90px");
          hostEl.style.setProperty("--hvue-toggle-right", "auto");
          hostEl.style.setProperty("--hvue-toggle-top", "auto");
          hostEl.style.setProperty("--hvue-toggle-left", "20px");
          hostEl.style.setProperty("--hvue-tooltip-bottom", "140px");
          hostEl.style.setProperty("--hvue-tooltip-right", "auto");
          hostEl.style.setProperty("--hvue-tooltip-top", "auto");
          hostEl.style.setProperty("--hvue-tooltip-left", "70px");
        } else if (pos === "top-right") {
          hostEl.style.setProperty("--hvue-widget-bottom", "auto");
          hostEl.style.setProperty("--hvue-widget-right", "20px");
          hostEl.style.setProperty("--hvue-widget-top", "20px");
          hostEl.style.setProperty("--hvue-widget-left", "auto");
          hostEl.style.setProperty("--hvue-toggle-bottom", "auto");
          hostEl.style.setProperty("--hvue-toggle-right", "20px");
          hostEl.style.setProperty("--hvue-toggle-top", "20px");
          hostEl.style.setProperty("--hvue-toggle-left", "auto");
          hostEl.style.setProperty("--hvue-tooltip-bottom", "auto");
          hostEl.style.setProperty("--hvue-tooltip-right", "70px");
          hostEl.style.setProperty("--hvue-tooltip-top", "30px");
          hostEl.style.setProperty("--hvue-tooltip-left", "auto");
        } else if (pos === "top-left") {
          hostEl.style.setProperty("--hvue-widget-bottom", "auto");
          hostEl.style.setProperty("--hvue-widget-right", "auto");
          hostEl.style.setProperty("--hvue-widget-top", "20px");
          hostEl.style.setProperty("--hvue-widget-left", "20px");
          hostEl.style.setProperty("--hvue-toggle-bottom", "auto");
          hostEl.style.setProperty("--hvue-toggle-right", "auto");
          hostEl.style.setProperty("--hvue-toggle-top", "20px");
          hostEl.style.setProperty("--hvue-toggle-left", "20px");
          hostEl.style.setProperty("--hvue-tooltip-bottom", "auto");
          hostEl.style.setProperty("--hvue-tooltip-right", "auto");
          hostEl.style.setProperty("--hvue-tooltip-top", "30px");
          hostEl.style.setProperty("--hvue-tooltip-left", "70px");
        }
      }

      // 6. Custom palette overrides
      if (theme.custom_color_palette) {
        Object.entries(theme.custom_color_palette).forEach(([cssVar, value]) => {
          if (cssVar.startsWith('--hvue-')) {
            hostEl.style.setProperty(cssVar, value);
          }
        });
      }
    }, 200);

    return () => clearTimeout(syncTimer);
  }, [theme]);

  return (
    <div className="page-container">
      {/* Header */}
      <header className="page-header">
        <div className="page-header-row">
          <div className="page-brand">
            <div className="page-brand-icon">🎨</div>
            <div>
              <h1>Chatbot Customizer</h1>
              <p className="page-brand-subtitle">Customize your chatbot&apos;s appearance — changes reflect on the floating widget instantly</p>
            </div>
          </div>
          <div className="page-header-actions">
            <input
              type="text"
              className="chatbot-id-input"
              placeholder="Enter Chatbot ID (UUID)..."
              value={chatbotId}
              onChange={(e) => setChatbotId(e.target.value)}
            />
            <button className="btn btn-secondary" onClick={loadTheme} disabled={loading || !chatbotId.trim()}>
              {loading ? '⏳' : '📥'} Load
            </button>
            <button className="btn btn-primary" onClick={saveTheme} disabled={saving || !chatbotId.trim()}>
              {saving ? '⏳ Saving...' : '💾 Save Theme'}
            </button>
          </div>
        </div>
      </header>

      {/* Floating widget hint */}
      <div className="widget-hint">
        <span className="widget-hint-dot" />
        The chatbot widget is floating on this page → Try clicking it to preview your styles live
      </div>

      {/* Main Two-Panel Layout */}
      <main className="page-main">
        {/* Left: Controls */}
        <div className="controls-panel">
          {/* Theme Mode */}
          <SectionCard title="Theme Mode" icon="🌗" defaultOpen={true}>
            <div className="theme-mode-group">
              <button
                className={`theme-mode-btn ${theme.theme_mode === 'dark' ? 'theme-mode-btn--active' : ''}`}
                onClick={() => dispatch({ type: 'SET_THEME_MODE', mode: 'dark' })}
              >
                🌙 Dark
              </button>
              <button
                className={`theme-mode-btn ${theme.theme_mode === 'light' ? 'theme-mode-btn--active' : ''}`}
                onClick={() => dispatch({ type: 'SET_THEME_MODE', mode: 'light' })}
              >
                ☀️ Light
              </button>
            </div>
          </SectionCard>

          {/* Primary Colors */}
          <SectionCard title="Color Palette" icon="🎨" defaultOpen={true}>
            <div className="color-grid">
              <ColorPicker
                label="Primary"
                id="primary"
                value={theme.primary_color}
                onChange={(v) => setField('primary_color', v)}
              />
              <ColorPicker
                label="Secondary"
                id="secondary"
                value={theme.secondary_color}
                onChange={(v) => setField('secondary_color', v)}
              />
              <ColorPicker
                label="Accent"
                id="accent"
                value={theme.accent_color}
                onChange={(v) => setField('accent_color', v)}
              />
              <ColorPicker
                label="Tertiary (Header & Input)"
                id="tertiary"
                value={theme.header_bg_color}
                onChange={(v) => {
                  setField('header_bg_color', v);
                  setField('footer_bg_color', v);
                  setField('input_bg_color', v);
                }}
              />
              <ColorPicker
                label="Text"
                id="text"
                value={theme.text_color}
                onChange={(v) => setField('text_color', v)}
              />
            </div>
          </SectionCard>

          {/* Header & Footer */}
          <SectionCard title="Header & Footer" icon="📐">
            <div className="color-grid">
              <ColorPicker
                label="Header BG"
                id="header-bg"
                value={theme.header_bg_color}
                onChange={(v) => setField('header_bg_color', v)}
              />
              <ColorPicker
                label="Header Text"
                id="header-text"
                value={theme.header_text_color}
                onChange={(v) => setField('header_text_color', v)}
              />
              <ColorPicker
                label="Footer BG"
                id="footer-bg"
                value={theme.footer_bg_color}
                onChange={(v) => setField('footer_bg_color', v)}
              />
              <ColorPicker
                label="Footer Text"
                id="footer-text"
                value={theme.footer_text_color}
                onChange={(v) => setField('footer_text_color', v)}
              />
            </div>
          </SectionCard>

          {/* Message Colors */}
          <SectionCard title="Message Bubbles" icon="💬">
            <div className="color-grid">
              <ColorPicker
                label="Bot Message BG"
                id="bot-msg-bg"
                value={theme.bot_message_bg_color}
                onChange={(v) => setField('bot_message_bg_color', v)}
              />
              <ColorPicker
                label="User Message BG"
                id="user-msg-bg"
                value={theme.user_message_bg_color}
                onChange={(v) => setField('user_message_bg_color', v)}
              />
              <ColorPicker
                label="Input BG"
                id="input-bg"
                value={theme.input_bg_color}
                onChange={(v) => setField('input_bg_color', v)}
              />
              <ColorPicker
                label="Border"
                id="border"
                value={theme.border_color}
                onChange={(v) => setField('border_color', v)}
              />
            </div>
          </SectionCard>

          {/* Font */}
          <SectionCard title="Typography" icon="🔤">
            <div className="control-row">
              <span className="control-label">Font Family</span>
              <select
                className="control-select"
                value={theme.font_family}
                onChange={(e) => setField('font_family', e.target.value)}
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </SectionCard>

          {/* Icons */}
          <SectionCard title="Custom Icons" icon="🖼️">
            <div className="icon-upload-area">
              <div className="control-row">
                <span className="control-label">Chatbot Icon URL</span>
              </div>
              <div className="icon-upload-preview">
                <div className="icon-upload-thumb">
                  {theme.chatbot_icon_url ? (
                    <img src={theme.chatbot_icon_url} alt="Chatbot Icon" />
                  ) : (
                    <span className="icon-upload-placeholder">🤖</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setField('chatbot_icon_url', reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ fontSize: '13px', color: 'var(--page-text-muted)' }}
                  />
                  <input
                    type="text"
                    className="control-url-input"
                    placeholder="https://example.com/icon.png"
                    value={theme.chatbot_icon_url || ''}
                    onChange={(e) => setField('chatbot_icon_url', e.target.value)}
                  />
                </div>
              </div>
            </div>
            <hr className="section-divider" />
            <div className="icon-upload-area">
              <div className="control-row">
                <span className="control-label">History Icon URL</span>
              </div>
              <div className="icon-upload-preview">
                <div className="icon-upload-thumb">
                  {theme.history_icon_url ? (
                    <img src={theme.history_icon_url} alt="History Icon" />
                  ) : (
                    <span className="icon-upload-placeholder">🕐</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setField('history_icon_url', reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ fontSize: '13px', color: 'var(--page-text-muted)' }}
                  />
                  <input
                    type="text"
                    className="control-url-input"
                    placeholder="https://example.com/history-icon.png"
                    value={theme.history_icon_url || ''}
                    onChange={(e) => setField('history_icon_url', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Widget Position */}
          <SectionCard title="Widget Position" icon="📍">
            <div className="control-row">
              <span className="control-label">Position</span>
              <select
                className="control-select"
                value={theme.widget_position}
                onChange={(e) => setField('widget_position', e.target.value)}
              >
                {POSITION_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <div className="control-row">
              <span className="control-label">Allow Drag to Move</span>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={theme.widget_draggable}
                  onChange={(e) => setField('widget_draggable', e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          </SectionCard>

          {/* Glass Effect */}
          <SectionCard title="Glass Effect" icon="✨">
            <div className="control-row">
              <span className="control-label">Enable Glass Effect</span>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={theme.glass_effect}
                  onChange={(e) => setField('glass_effect', e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
            {theme.glass_effect && (
              <div className="control-row">
                <span className="control-label">Opacity</span>
                <div className="slider-group">
                  <input
                    type="range"
                    className="control-slider"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={theme.glass_opacity}
                    onChange={(e) => setField('glass_opacity', parseFloat(e.target.value))}
                  />
                  <span className="slider-value">{theme.glass_opacity.toFixed(2)}</span>
                </div>
              </div>
            )}
          </SectionCard>

          {/* Background */}
          <SectionCard title="Custom Background" icon="🖼️">

            {/* Primary Background */}
            <div style={{ marginBottom: '24px' }}>
              <div className="control-row" style={{ marginBottom: '12px' }}>
                <span className="control-label" style={{ fontWeight: 600 }}>Chat Area Background (Primary)</span>
              </div>
              <div className="bg-type-group">
                {(['solid', 'gradient', 'image'] as const).map((t) => (
                  <button
                    key={t}
                    className={`bg-type-btn ${theme.background_type === t ? 'bg-type-btn--active' : ''}`}
                    onClick={() => setField('background_type', t)}
                  >
                    {t === 'solid' ? '⬛' : t === 'gradient' ? '🌈' : '🏞️'} {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              {theme.background_type === 'solid' && (
                <ColorPicker
                  label="Color"
                  id="bg-solid"
                  value={theme.background_value || '#000000'}
                  onChange={(v) => setField('background_value', v)}
                />
              )}
              {theme.background_type === 'gradient' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {PRESET_GRADIENTS.map(g => (
                      <button
                        key={g.name}
                        title={g.name}
                        className={`gradient-swatch ${theme.background_value === g.value ? 'gradient-swatch--active' : ''}`}
                        style={{ background: g.value, width: '32px', height: '32px', borderRadius: '4px', border: theme.background_value === g.value ? '2px solid var(--page-accent)' : '1px solid var(--page-border)', cursor: 'pointer' }}
                        onClick={() => setField('background_value', g.value)}
                      />
                    ))}
                  </div>
                  <input
                    type="text"
                    className="control-gradient-input"
                    placeholder="CSS Gradient (e.g. linear-gradient(...))"
                    value={theme.background_value || ''}
                    onChange={(e) => setField('background_value', e.target.value)}
                  />
                </div>
              )}
              {theme.background_type === 'image' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setField('background_value', reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ fontSize: '13px', color: 'var(--page-text-muted)' }}
                  />
                  <div style={{ fontSize: '12px', color: 'var(--page-text-dim)', textAlign: 'center' }}>OR</div>
                  <input
                    type="text"
                    className="control-url-input"
                    style={{ width: '100%' }}
                    placeholder="https://example.com/background.jpg"
                    value={theme.background_value || ''}
                    onChange={(e) => setField('background_value', e.target.value)}
                  />
                </div>
              )}
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--page-border-subtle)', margin: '20px 0' }} />

            {/* Secondary Background */}
            <div>
              <div className="control-row" style={{ marginBottom: '12px' }}>
                <span className="control-label" style={{ fontWeight: 600 }}>Input Area Background (Secondary)</span>
              </div>
              <div className="bg-type-group">
                {(['solid', 'gradient', 'image'] as const).map((t) => (
                  <button
                    key={t}
                    className={`bg-type-btn ${theme.input_bg_type === t ? 'bg-type-btn--active' : ''}`}
                    onClick={() => setField('input_bg_type', t)}
                  >
                    {t === 'solid' ? '⬛' : t === 'gradient' ? '🌈' : '🏞️'} {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              {theme.input_bg_type === 'solid' && (
                <ColorPicker
                  label="Color"
                  id="bg-input-solid"
                  value={theme.input_bg_value || '#000000'}
                  onChange={(v) => setField('input_bg_value', v)}
                />
              )}
              {theme.input_bg_type === 'gradient' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {PRESET_GRADIENTS.map(g => (
                      <button
                        key={g.name}
                        title={g.name}
                        className={`gradient-swatch ${theme.input_bg_value === g.value ? 'gradient-swatch--active' : ''}`}
                        style={{ background: g.value, width: '32px', height: '32px', borderRadius: '4px', border: theme.input_bg_value === g.value ? '2px solid var(--page-accent)' : '1px solid var(--page-border)', cursor: 'pointer' }}
                        onClick={() => setField('input_bg_value', g.value)}
                      />
                    ))}
                  </div>
                  <input
                    type="text"
                    className="control-gradient-input"
                    placeholder="CSS Gradient (e.g. linear-gradient(...))"
                    value={theme.input_bg_value || ''}
                    onChange={(e) => setField('input_bg_value', e.target.value)}
                  />
                </div>
              )}
              {theme.input_bg_type === 'image' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setField('input_bg_value', reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ fontSize: '13px', color: 'var(--page-text-muted)' }}
                  />
                  <div style={{ fontSize: '12px', color: 'var(--page-text-dim)', textAlign: 'center' }}>OR</div>
                  <input
                    type="text"
                    className="control-url-input"
                    style={{ width: '100%' }}
                    placeholder="https://example.com/background.jpg"
                    value={theme.input_bg_value || ''}
                    onChange={(e) => setField('input_bg_value', e.target.value)}
                  />
                </div>
              )}
            </div>

          </SectionCard>
        </div>
      </main>

      {/* Toast */}
      <div className={`toast ${toast ? 'toast--visible' : ''} ${toast?.type === 'success' ? 'toast--success' : 'toast--error'}`}>
        {toast?.type === 'success' ? '✅' : '❌'} {toast?.message}
      </div>
    </div>
  );
}
