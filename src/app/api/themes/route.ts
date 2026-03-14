import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: NextRequest) {
    const chatbotId = request.nextUrl.searchParams.get('chatbot_id');

    if (!chatbotId) {
        return NextResponse.json({ error: 'chatbot_id is required' }, { status: 400 });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM chatbot_themes WHERE chatbot_id = $1',
            [chatbotId]
        );

        if (result.rows.length === 0) {
            return NextResponse.json({ theme: null });
        }

        const row = result.rows[0];
        return NextResponse.json({
            theme: {
                id: row.id,
                chatbot_id: row.chatbot_id,
                theme_mode: row.theme_mode || 'dark',
                primary_color: row.primary_color || '#0066FF',
                secondary_color: row.secondary_color || '#FFFFFF',
                text_color: row.text_color || '#000000',
                accent_color: row.accent_color || '#40E0D0',
                font_family: row.font_family || 'Inter',
                widget_position: row.widget_position || 'bottom-right',
                widget_draggable: row.widget_draggable || false,
                header_bg_color: row.header_bg_color || '#000000',
                header_text_color: row.header_text_color || '#FFFFFF',
                footer_bg_color: row.footer_bg_color || '#000000',
                footer_text_color: row.footer_text_color || '#555555',
                chatbot_icon_url: row.chatbot_icon_url || '',
                history_icon_url: row.history_icon_url || '',
                glass_effect: row.glass_effect || false,
                glass_opacity: parseFloat(row.glass_opacity) || 0.85,
                background_type: row.background_type || 'solid',
                background_value: row.background_value || '',
                message_bg_color: row.message_bg_color || '#1A1A1A',
                bot_message_bg_color: row.bot_message_bg_color || '#1A1A1A',
                user_message_bg_color: row.user_message_bg_color || '#252525',
                input_bg_color: row.input_bg_color || '#1A1A1A',
                border_color: row.border_color || '#333333',
                custom_color_palette: row.custom_color_palette || null,
            },
        });
    } catch (error) {
        console.error('DB GET error:', error);
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            chatbot_id,
            theme_mode,
            primary_color,
            secondary_color,
            text_color,
            accent_color,
            font_family,
            widget_position,
            widget_draggable,
            header_bg_color,
            header_text_color,
            footer_bg_color,
            footer_text_color,
            chatbot_icon_url,
            history_icon_url,
            glass_effect,
            glass_opacity,
            background_type,
            background_value,
            message_bg_color,
            bot_message_bg_color,
            user_message_bg_color,
            input_bg_color,
            border_color,
            custom_color_palette,
        } = body;

        if (!chatbot_id) {
            return NextResponse.json({ error: 'chatbot_id is required' }, { status: 400 });
        }

        const query = `
      INSERT INTO chatbot_themes (
        chatbot_id, theme_mode, primary_color, secondary_color, text_color,
        accent_color, font_family, widget_position, widget_draggable,
        header_bg_color, header_text_color, footer_bg_color, footer_text_color,
        chatbot_icon_url, history_icon_url, glass_effect, glass_opacity,
        background_type, background_value, message_bg_color,
        bot_message_bg_color, user_message_bg_color, input_bg_color,
        border_color, custom_color_palette, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9,
        $10, $11, $12, $13,
        $14, $15, $16, $17,
        $18, $19, $20,
        $21, $22, $23,
        $24, $25, NOW()
      )
      ON CONFLICT (chatbot_id)
      DO UPDATE SET
        theme_mode = EXCLUDED.theme_mode,
        primary_color = EXCLUDED.primary_color,
        secondary_color = EXCLUDED.secondary_color,
        text_color = EXCLUDED.text_color,
        accent_color = EXCLUDED.accent_color,
        font_family = EXCLUDED.font_family,
        widget_position = EXCLUDED.widget_position,
        widget_draggable = EXCLUDED.widget_draggable,
        header_bg_color = EXCLUDED.header_bg_color,
        header_text_color = EXCLUDED.header_text_color,
        footer_bg_color = EXCLUDED.footer_bg_color,
        footer_text_color = EXCLUDED.footer_text_color,
        chatbot_icon_url = EXCLUDED.chatbot_icon_url,
        history_icon_url = EXCLUDED.history_icon_url,
        glass_effect = EXCLUDED.glass_effect,
        glass_opacity = EXCLUDED.glass_opacity,
        background_type = EXCLUDED.background_type,
        background_value = EXCLUDED.background_value,
        message_bg_color = EXCLUDED.message_bg_color,
        bot_message_bg_color = EXCLUDED.bot_message_bg_color,
        user_message_bg_color = EXCLUDED.user_message_bg_color,
        input_bg_color = EXCLUDED.input_bg_color,
        border_color = EXCLUDED.border_color,
        custom_color_palette = EXCLUDED.custom_color_palette,
        updated_at = NOW()
      RETURNING id;
    `;

        const values = [
            chatbot_id, theme_mode, primary_color, secondary_color, text_color,
            accent_color, font_family, widget_position, widget_draggable,
            header_bg_color, header_text_color, footer_bg_color, footer_text_color,
            chatbot_icon_url || null, history_icon_url || null, glass_effect, glass_opacity,
            background_type, background_value || null, message_bg_color,
            bot_message_bg_color, user_message_bg_color, input_bg_color,
            border_color, custom_color_palette ? JSON.stringify(custom_color_palette) : null,
        ];

        const result = await pool.query(query, values);
        return NextResponse.json({ success: true, id: result.rows[0].id });
    } catch (error) {
        console.error('DB PUT error:', error);
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
}
