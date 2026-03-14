export interface ThemeConfig {
  chatbot_id: string;
  theme_mode: 'dark' | 'light';
  primary_color: string;
  secondary_color: string;
  text_color: string;
  accent_color: string;
  font_family: string;
  widget_position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  widget_draggable: boolean;
  header_bg_color: string;
  header_text_color: string;
  footer_bg_color: string;
  footer_text_color: string;
  chatbot_icon_url: string;
  history_icon_url: string;
  glass_effect: boolean;
  glass_opacity: number;
  background_type: 'solid' | 'gradient' | 'image';
  background_value: string;
  input_bg_type: 'solid' | 'gradient' | 'image';
  input_bg_value: string;
  message_bg_color: string;
  bot_message_bg_color: string;
  user_message_bg_color: string;
  input_bg_color: string;
  border_color: string;
  custom_color_palette: Record<string, string> | null;
}

export const DEFAULT_THEME: ThemeConfig = {
  chatbot_id: '',
  theme_mode: 'dark',
  primary_color: '#0066FF',
  secondary_color: '#FFFFFF',
  text_color: '#FFFFFF',
  accent_color: '#40E0D0',
  font_family: 'Inter',
  widget_position: 'bottom-right',
  widget_draggable: false,
  header_bg_color: '#000000',
  header_text_color: '#FFFFFF',
  footer_bg_color: '#000000',
  footer_text_color: '#555555',
  chatbot_icon_url: '',
  history_icon_url: '',
  glass_effect: false,
  glass_opacity: 0.85,
  background_type: 'solid',
  background_value: '',
  input_bg_type: 'solid',
  input_bg_value: '',
  message_bg_color: '#1A1A1A',
  bot_message_bg_color: '#1A1A1A',
  user_message_bg_color: '#252525',
  input_bg_color: '#1A1A1A',
  border_color: '#333333',
  custom_color_palette: null,
};

// Partial theme states to apply when toggling modes
export const LIGHT_COLOR_PRESETS: Partial<ThemeConfig> = {
  theme_mode: 'light',
  primary_color: '#0066FF',
  secondary_color: '#ffffff',
  text_color: '#1a1a2e',
  header_bg_color: '#ffffff',
  header_text_color: '#1a1a2e',
  footer_bg_color: '#ffffff',
  footer_text_color: '#999999',
  message_bg_color: '#f0f0f2',
  bot_message_bg_color: '#f0f0f2',
  user_message_bg_color: '#0066FF',
  input_bg_color: '#f5f5f7',
  border_color: '#e0e0e0',
  background_type: 'solid',
  background_value: '#ffffff',
  input_bg_type: 'solid',
  input_bg_value: '#f5f5f7',
};

export const DARK_COLOR_PRESETS: Partial<ThemeConfig> = {
  theme_mode: 'dark',
  primary_color: '#0066FF',
  secondary_color: '#000000',
  text_color: '#ffffff',
  header_bg_color: '#000000',
  header_text_color: '#ffffff',
  footer_bg_color: '#000000',
  footer_text_color: '#555555',
  message_bg_color: '#1A1A1A',
  bot_message_bg_color: '#1A1A1A',
  user_message_bg_color: '#252525',
  input_bg_color: '#1A1A1A',
  border_color: '#333333',
  background_type: 'solid',
  background_value: '#000000',
  input_bg_type: 'solid',
  input_bg_value: '#1A1A1A',
};

export type ThemeAction =
  | { type: 'SET_FIELD'; field: keyof ThemeConfig; value: string | boolean | number | Record<string, string> | null }
  | { type: 'SET_ALL'; payload: ThemeConfig }
  | { type: 'SET_THEME_MODE'; mode: 'light' | 'dark' }
  | { type: 'RESET' };

export function themeReducer(state: ThemeConfig, action: ThemeAction): ThemeConfig {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_ALL':
      return { ...action.payload };
    case 'SET_THEME_MODE': {
      const presets = action.mode === 'light' ? LIGHT_COLOR_PRESETS : DARK_COLOR_PRESETS;
      return { ...state, ...presets };
    }
    case 'RESET':
      return { ...DEFAULT_THEME, chatbot_id: state.chatbot_id };
    default:
      return state;
  }
}
