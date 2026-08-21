<div align="center">

# 🎨 Chatbot Widget Customizer

**Theme your embeddable chatbot widget — live.**

Pick colors, preview instantly, ship a themed widget to your site.

`Next.js` · `TypeScript` · `Tailwind CSS`

</div>

---

## 📖 About

A control panel for making an embedded chatbot widget feel like *your* product instead of a generic bubble. Customize widget theming through a visual interface with real-time preview, persist themes via a themes API, and load the finished widget on any page with a single script tag (`public/chatbot.dev.js`).

## ✨ Features

- 🎨 **Visual theme editor** — color pickers for widget appearance
- 👀 **Live preview** — see changes as you make them via `ChatbotPreview`
- 💾 **Themes API** — `src/app/api/themes` route persists and serves theme configs
- 📦 **Embeddable widget script** — drop-in `chatbot.dev.js` for any site
- 🧩 **Demo page** — try the full flow at `/demo`

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS |
| UI components | Reusable component library (`components/`) |
| Data | API routes + lightweight DB layer (`lib/db.ts`) |

## 🚀 Getting Started

```sh
git clone https://github.com/tanishqsrivastavaa/chatbot-ui-widget-customization.git
cd chatbot-ui-widget-customization
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — head to `/demo` to see the widget with your custom theme applied.

## 📁 Project Structure

```
src/
├── app/
│   ├── api/themes/route.ts   # Theme persistence API
│   ├── demo/page.tsx         # Live demo page
│   └── page.tsx              # Customizer UI
├── components/
│   ├── ChatbotPreview.tsx    # Real-time widget preview
│   ├── ColorPicker.tsx       # Theme color controls
│   └── SectionCard.tsx       # Layout primitives
├── lib/db.ts                 # Data layer
└── types/theme.ts            # Theme type definitions
public/
└── chatbot.dev.js            # Embeddable widget script
```
