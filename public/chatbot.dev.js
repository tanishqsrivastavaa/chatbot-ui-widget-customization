const style = document.createElement("style");
let widgetShadowRoot = null;

// Remove existing widget if present (prevent duplicates)
const existingHost = document.getElementById("hvue-chat-widget-host");
if (existingHost) {
  existingHost.remove();
}

const host = document.createElement("div");
host.id = "hvue-chat-widget-host";
document.body.appendChild(host);
widgetShadowRoot = host.attachShadow({ mode: "open" });

// Inject FontAwesome into Shadow DOM
const fontAwesomeLink = document.createElement("link");
fontAwesomeLink.rel = "stylesheet";
fontAwesomeLink.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css";
widgetShadowRoot.appendChild(fontAwesomeLink);
style.innerHTML = `
  :host {
    /* ========= THEME CSS CUSTOM PROPERTIES ========= */
    /* Override these via data-config JSON to customize the chatbot */

    /* Core palette */
    --hvue-primary: #0066FF;
    --hvue-secondary: #FFFFFF;
    --hvue-accent: #40e0d0;
    --hvue-text: #ffffff;
    --hvue-text-muted: #aaaaaa;
    --hvue-text-dim: #666666;

    /* Backgrounds */
    --hvue-bg: #000000;
    --hvue-bg-elevated: #1a1a1a;
    --hvue-bg-hover: #252525;
    --hvue-border: #333333;
    --hvue-border-hover: #555555;

    /* Header */
    --hvue-header-bg: #000000;
    --hvue-header-text: #ffffff;
    --hvue-header-subtitle: rgba(255, 255, 255, 0.6);

    /* Footer */
    --hvue-footer-bg: #000000;
    --hvue-footer-text: #555555;
    --hvue-footer-link: #aaaaaa;

    /* Messages */
    --hvue-bot-msg-bg: #1a1a1a;
    --hvue-bot-msg-text: #e0e0e0;
    --hvue-user-msg-bg: #252525;
    --hvue-user-msg-text: #FFFFFF;
    --hvue-msg-border: #333333;

    /* Input */
    --hvue-input-bg: #1a1a1a;
    --hvue-input-text: #ffffff;
    --hvue-input-placeholder: #666666;
    --hvue-input-focus-bg: #252525;
    --hvue-input-focus-border: #555555;
    --hvue-send-btn-bg: #ffffff;
    --hvue-send-btn-text: #000000;
    --hvue-send-btn-hover: #e0e0e0;

    /* Toggle button */
    --hvue-toggle-bg: #000000;
    --hvue-toggle-hover: #1a1a1a;
    --hvue-toggle-border: #333333;

    /* Tooltip */
    --hvue-tooltip-bg: #000000;
    --hvue-tooltip-text: #ffffff;
    --hvue-tooltip-border: #333333;

    /* Glass effect (disabled by default) */
    --hvue-glass-blur: 0px;
    --hvue-glass-opacity: 1;

    /* Custom background (overridden by applyTheme) */
    --hvue-container-bg: var(--hvue-bg);

    /* Typography */
    --hvue-font: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;

    /* ========= BASE TYPOGRAPHY ISOLATION RESET ========= */
    font-family: var(--hvue-font) !important;
    font-size: 16px !important;
    font-weight: normal !important;
    font-style: normal !important;
    font-variant: normal !important;
    line-height: 1.5 !important;
    letter-spacing: normal !important;
    word-spacing: normal !important;
    text-transform: none !important;
    text-indent: 0 !important;
    text-align: left !important;
    color: var(--hvue-text) !important;
    visibility: visible !important;
    cursor: auto !important;
    -webkit-font-smoothing: antialiased;
  }

  /* Propagate our clean baseline to all children */
  * {
    box-sizing: border-box;
    font-family: inherit;
    letter-spacing: inherit;
  }
  /* ========= END ISOLATION RESET ========= */

  #wp-chat-widget {
    font-family: var(--hvue-font);
  }

  .hvue-cb-container {
    width: min(95vw, 400px);
    background: var(--hvue-container-bg);
    backdrop-filter: blur(var(--hvue-glass-blur));
    border-radius: 24px;
    border: 1px solid var(--hvue-border);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    height: min(85vh, 600px);
    position: fixed;
    bottom: var(--hvue-widget-bottom, 20px);
    right: var(--hvue-widget-right, 20px);
    top: var(--hvue-widget-top, auto);
    left: var(--hvue-widget-left, auto);
    display: none;
    flex-direction: column;
    overflow: hidden;
    z-index: 99999;
    color: var(--hvue-text);
    overscroll-behavior: contain;
    transform-origin: bottom right;
  }

  @keyframes hvue-cb-slide-up {
    0% { opacity: 0; transform: translateY(20px) scale(0.95); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes hvue-cb-slide-down {
    0% { opacity: 1; transform: translateY(0) scale(1); }
    100% { opacity: 0; transform: translateY(20px) scale(0.95); }
  }

  .hvue-cb-container.hvue-cb-animating-in {
    animation: hvue-cb-slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  .hvue-cb-container.hvue-cb-animating-out {
    animation: hvue-cb-slide-down 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  .hvue-cb-header {
    background: var(--hvue-header-bg);
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid var(--hvue-border);
    position: relative;
  }

  .hvue-cb-header-icon {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
  }
  
  .hvue-cb-header-icon svg {
    width: 100%;
    height: 100%;
    display: block;
  }

  .hvue-cb-header-title {
    font-size: 16px;
    font-weight: 600;
    margin: 0;
    color: var(--hvue-header-text);
  }

  .hvue-cb-header-subtitle {
    font-size: 12px;
    color: var(--hvue-header-subtitle);
    margin: 2px 0 0 0;
  }

  .hvue-cb-messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background: var(--hvue-bg);
    scrollbar-width: thin;
    scrollbar-color: var(--hvue-border) var(--hvue-bg);
    display: flex;
    flex-direction: column;
    gap: 8px;
    overscroll-behavior: contain;
  }
  
  

  /* Message Layout - Detached Avatars */
  .hvue-cb-message {
    margin-bottom: 16px;
    padding: 0;
    max-width: 100%; /* Allow container to take width, but bubbles limit themselves */
    position: relative;
    display: flex;
    gap: 12px;
    align-items: flex-end; /* Align avatar to bottom */
    background: transparent; /* Remove background from container */
    border: none;
  }

  .hvue-cb-message-avatar {
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .hvue-cb-message-avatar svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  
  /* Avatar img sizing (logo) */
  .hvue-cb-message-avatar img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: contain;
  }

  /* Rotating gradient ring while bot is thinking/streaming */
  .hvue-cb-message-avatar.hvue-cb-icon-pulse {
    position: relative;
    z-index: 0;
  }

  .hvue-cb-message-avatar.hvue-cb-icon-pulse::before {
    content: '';
    position: absolute;
    inset: -4px;
    border-radius: 50%;
    background: conic-gradient(
      from 0deg,
      #4B2AD8,
      #1A0B5E,
      #33189C,
      #7056E3,
      #9582EE
    );
    animation: hvue-cb-rotate 1.5s linear infinite;
    z-index: -1;
  }

  .hvue-cb-message-avatar.hvue-cb-icon-pulse::after {
    content: '';
    position: absolute;
    inset: -2px;
    border-radius: 50%;
    background: var(--hvue-bg);
    z-index: -1;
  }
  
  .hvue-cb-header-title-container {
    display: flex;
    align-items: center;
    gap: 8px; /* Gap between title and beta tag */
  }
  
  .hvue-cb-messages::-webkit-scrollbar {
    width: 6px;
  }
  
  .hvue-cb-messages::-webkit-scrollbar-track {
    background: var(--hvue-bg);
  }
  
  .hvue-cb-messages::-webkit-scrollbar-thumb {
    background-color: var(--hvue-border);
    border-radius: 6px;
  }

  /* Product Cards Section */
  .hvue-cb-products-container {
    background: var(--hvue-bg);
    border-top: 1px solid var(--hvue-border);
    padding: 12px 16px;
    max-height: 200px;
    overflow-y: auto;
    display: none;
  }

  .hvue-cb-products-container.hvue-cb-visible {
    display: block;
  }

  .hvue-cb-products-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--hvue-text);
    margin: 0 0 10px 0;
    text-align: center;
  }

  .hvue-cb-products-grid {
    display: flex;
    gap: 10px;
    overflow-x: auto;
    padding-bottom: 8px;
    scrollbar-width: thin;
    scrollbar-color: var(--hvue-border) var(--hvue-bg);
  }

  .hvue-cb-products-grid::-webkit-scrollbar {
    height: 4px;
  }

  .hvue-cb-products-grid::-webkit-scrollbar-track {
    background: var(--hvue-bg-elevated);
    border-radius: 2px;
  }

  .hvue-cb-products-grid::-webkit-scrollbar-thumb {
    background: var(--hvue-border-hover);
    border-radius: 2px;
  }

  .hvue-cb-product-card {
    min-width: 160px;
    background: var(--hvue-bg-elevated);
    border: 1px solid var(--hvue-border);
    border-radius: 12px;
    padding: 10px;
    cursor: pointer;
    transition: all 0.3s ease;
    text-decoration: none;
    color: inherit;
  }

  .hvue-cb-product-card:hover {
    background: var(--hvue-bg-hover);
    border-color: var(--hvue-border-hover);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    transform: translateY(-2px);
  }

  .hvue-cb-product-image {
    width: 100%;
    height: 80px;
    object-fit: cover;
  }

  .hvue-cb-product-image-placeholder {
    width: 100%;
    height: 80px;
    background: #333333;
    border-radius: 8px;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    color: var(--hvue-text-muted);
  }

  /* Toggle Button */
  .hvue-cb-toggle {
    width: 60px;
    height: 60px;
    background: var(--hvue-toggle-bg);
    border-radius: 50%;
    border: 1px solid var(--hvue-toggle-border);
    position: fixed;
    bottom: var(--hvue-toggle-bottom, 90px);
    right: var(--hvue-toggle-right, 20px);
    top: var(--hvue-toggle-top, auto);
    left: var(--hvue-toggle-left, auto);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2147483647; /* Max Z-Index to ensure visibility */
    transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), background 0.2s, box-shadow 0.2s;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .hvue-cb-toggle:hover {
    background: var(--hvue-toggle-hover);
    transform: scale(1.1);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  }

  .hvue-cb-toggle-hidden {
    display: none !important;
  }

  /* Help Tooltip - Positioned top left of the toggle button */
  .hvue-cb-tooltip {
    position: fixed;
    bottom: var(--hvue-tooltip-bottom, 140px);
    right: var(--hvue-tooltip-right, 70px);
    top: var(--hvue-tooltip-top, auto);
    left: var(--hvue-tooltip-left, auto);
    background: var(--hvue-tooltip-bg);
    color: var(--hvue-tooltip-text);
    padding: 10px 16px;
    border-radius: 12px 12px 0 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    border: 1px solid var(--hvue-tooltip-border);
    font-size: 14px;
    font-weight: 500;
    z-index: 9999;
    opacity: 0;
    transform: translateY(10px) scale(0.9);
    pointer-events: none;
    transition: opacity 0.3s ease, transform 0.3s ease;
    display: none; /* Hidden by default */
  }

  .hvue-cb-tooltip.hvue-cb-visible {
    opacity: 1;
    transform: translateY(0) scale(1);
    pointer-events: auto;
    display: block;
  }

  /* Wave Animation - No Background */
  .hvue-cb-message-bubble.hvue-cb-wave-animation {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 12px 0; /* Adjust padding since background is gone */
  }

  .hvue-cb-product-name {
    font-size: 13px;
    font-weight: 600;
    color: var(--hvue-text);
    margin: 0 0 4px 0;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .hvue-cb-product-description {
    font-size: 11px;
    color: var(--hvue-text-muted);
    margin: 0 0 8px 0;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .hvue-cb-product-price {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
  }

  .hvue-cb-product-price-current {
    font-size: 13px;
    font-weight: 700;
    color: var(--hvue-text);
  }

  .hvue-cb-product-price-original {
    font-size: 11px;
    color: var(--hvue-text-dim);
    text-decoration: line-through;
  }

  .hvue-cb-product-discount {
    font-size: 10px;
    color: #4cd964;
    font-weight: 600;
  }

  .hvue-cb-product-action {
    background: var(--hvue-send-btn-bg);
    color: var(--hvue-send-btn-text);
    border: none;
    padding: 6px 10px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    width: 100%;
    cursor: pointer;
    transition: background 0.3s ease;
  }

  .hvue-cb-product-action:hover {
    background: var(--hvue-send-btn-hover);
  }

  @keyframes hvue-cb-msg-fade-up {
    0% { opacity: 0; transform: translateY(10px); }
    100% { opacity: 1; transform: translateY(0); }
  }

  /* Message Layout - Detached Avatars */
  .hvue-cb-message {
    margin-bottom: 16px;
    padding: 0;
    max-width: 100%; /* Allow container to take width, but bubbles limit themselves */
    position: relative;
    display: flex;
    gap: 12px;
    align-items: flex-end; /* Align avatar to bottom */
    background: transparent; /* Remove background from container */
    border: none;
    animation: hvue-cb-msg-fade-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  .hvue-cb-message-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  /* Bubble Styling */
  .hvue-cb-message-bubble {
    padding: 12px 16px;
    border-radius: 20px;
    font-size: 14px;
    line-height: 1.5;
    position: relative;
    max-width: 75%;
    word-wrap: break-word;
  }

  /* User Message Alignment */
  .hvue-cb-message.hvue-cb-user {
    flex-direction: row-reverse; /* Avatar on right */
    margin-left: auto;
    background: transparent;
    color: inherit;
    border: none;
  }

  .hvue-cb-message.hvue-cb-user .hvue-cb-message-bubble {
    background: var(--hvue-user-msg-bg);
    color: var(--hvue-user-msg-text);
    border: 1px solid var(--hvue-msg-border);
    border-bottom-right-radius: 4px; /* Slightly less rounded corner near avatar */
  }

  /* User Message Ticks */
  .hvue-cb-message-content-wrapper {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }

  .hvue-cb-message-content {
    width: 100%;
  }

  .hvue-cb-tick {
    display: inline-flex;
    margin-top: 2px;
    opacity: 0.8;
  }
  
  .hvue-cb-tick svg {
    width: 16px;
    height: 11px;
    display: block;
  }

  /* Bot Message Alignment */
  .hvue-cb-message.hvue-cb-bot {
    flex-direction: row; /* Avatar on left */
    margin-right: auto;
    background: transparent;
    color: inherit;
    border: none;
  }

  .hvue-cb-message.hvue-cb-bot .hvue-cb-message-bubble {
    background: var(--hvue-bot-msg-bg);
    color: var(--hvue-bot-msg-text);
    border: 1px solid var(--hvue-msg-border);
    border-bottom-left-radius: 4px; /* Slightly less rounded corner near avatar */
  }

  .hvue-cb-message.hvue-cb-bot.hvue-cb-rate-limit .hvue-cb-message-bubble {
    background: #2a1a00;
    border-color: #5a3a00;
    color: #ffaa00;
  }

  /* Suggested Questions */
  .hvue-cb-suggested-questions {
    padding: 12px 16px;
    background: var(--hvue-bg);
    display: none;
  }

  .hvue-cb-question-button {
    display: inline-block;
    margin: 4px;
    padding: 8px 16px;
    background: var(--hvue-bg-elevated);
    border: 1px solid var(--hvue-border);
    border-radius: 20px;
    color: var(--hvue-text-muted);
    font-size: 13px;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .hvue-cb-question-button:hover {
    background: var(--hvue-border);
    color: var(--hvue-text);
    border-color: var(--hvue-border-hover);
  }

  /* New Input Style - Floating Pill */
  .hvue-cb-input {
    background: transparent;
    padding: 16px;
    border-top: none; /* Removed border */
    display: flex;
    align-items: center;
    gap: 10px;
    position: relative;
  }

  .hvue-cb-input-wrapper {
    flex: 1;
    background: var(--hvue-input-bg);
    border: 1px solid var(--hvue-border);
    border-radius: 30px; /* Pill shape */
    padding: 6px 6px 6px 16px; /* Padding for input text */
    display: flex;
    align-items: center;
    gap: 8px;
    transition: border-color 0.2s;
    position: relative;
    z-index: 1;
    overflow: hidden; /* Ensure gradient doesn't spill out */
  }

  /* Neon Gradient Animation */
  .hvue-cb-input-wrapper.hvue-cb-input-thinking {
    border-color: transparent; /* Hide original border */
    background: transparent; /* Allow pseudo-element to show */
  }

  .hvue-cb-input-wrapper.hvue-cb-input-thinking::before {
    content: '';
    position: absolute;
    inset: -4px; /* Larger inset for dispersion */
    z-index: -2;
    background: conic-gradient(
      from 90deg,
      #ff0080,
      #ff8c00,
      #40e0d0,
      #00bfff,
      #8a2be2,
      #ff0080
    );
    animation: hvue-cb-rotate 4s linear infinite; /* Slower animation */
    border-radius: 32px; 
    filter: blur(8px); /* Dispersion effect */
    opacity: 0.8;
  }

  .hvue-cb-input-wrapper.hvue-cb-input-thinking::after {
    content: '';
    position: absolute;
    inset: 1px; /* Create the border thickness */
    background: var(--hvue-input-bg); /* Match the input background */
    border-radius: 29px; /* Slightly smaller radius */
    z-index: -1;
  }

  @keyframes hvue-cb-rotate {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .hvue-cb-input-wrapper:focus-within {
    border-color: var(--hvue-input-focus-border);
    background: var(--hvue-input-focus-bg);
  }
  
  .hvue-cb-input-wrapper:not(.hvue-cb-input-thinking):focus-within {
     background: var(--hvue-input-focus-bg);
  }

  .hvue-cb-input input {
    flex: 1;
    border: none;
    padding: 8px 0;
    font-size: 14px;
    background: transparent;
    color: var(--hvue-input-text);
    outline: none;
  }

  .hvue-cb-input input::placeholder {
    color: var(--hvue-input-placeholder);
  }

  .hvue-cb-input button {
    background: var(--hvue-send-btn-bg);
    color: var(--hvue-send-btn-text);
    border: none;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s, transform 0.2s;
    font-size: 14px;
    padding: 0;
  }

  .hvue-cb-input button:hover {
    background: var(--hvue-send-btn-hover);
    transform: scale(1.05);
  }
  
  .hvue-cb-input button svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
    margin-left: 2px; /* Visual optical adjustment */
  }



  .hvue-cb-close-button {
    position: absolute;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: var(--hvue-text-muted);
    font-size: 22px;
    cursor: pointer;
    transition: color 0.2s;
  }

  .hvue-cb-close-button:hover {
    color: var(--hvue-text);
  }

  .hvue-cb-wave-animation {
    display: flex;
    gap: 4px;
    padding: 0; 
  }

  .hvue-cb-wave {
    width: 5px;
    height: 5px;
    background: var(--hvue-text-muted);
    border-radius: 50%;
    opacity: 0.6;
  }

  .hvue-cb-wave:nth-child(1) {
    animation: hvue-cb-wave 1s infinite ease-in-out;
  }

  .hvue-cb-wave:nth-child(2) {
    animation: hvue-cb-wave 1s infinite ease-in-out 0.1s;
  }

  .hvue-cb-wave:nth-child(3) {
    animation: hvue-cb-wave 1s infinite ease-in-out 0.2s;
  }

  @keyframes hvue-cb-wave {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-4px);
    }
  }

  @media (max-width: 768px) {
    .hvue-cb-container {
      /* Compact mobile view */
      width: calc(100vw - 32px); /* Full width minus margins */
      right: var(--hvue-widget-right-mobile, 16px);
      bottom: var(--hvue-widget-bottom-mobile, 16px);
      left: var(--hvue-widget-left-mobile, auto);
      top: var(--hvue-widget-top-mobile, auto);
      height: min(70vh, 700px); /* Taller but not full screen */
      border-radius: 20px; /* Keep rounded corners */
      max-height: 700px;
      overscroll-behavior: contain;
    }

    .hvue-cb-tooltip {
      bottom: var(--hvue-tooltip-bottom-mobile, 120px);
      right: var(--hvue-tooltip-right-mobile, 56px);
      left: var(--hvue-tooltip-left-mobile, auto);
      top: var(--hvue-tooltip-top-mobile, auto);
    }

    .hvue-cb-product-card {
      min-width: 140px;
    }

    .hvue-cb-products-container {
      max-height: 180px;
    }
    
    .hvue-cb-toggle {
      width: 50px;
      height: 50px;
      bottom: var(--hvue-toggle-bottom-mobile, 80px);
      right: var(--hvue-toggle-right-mobile, 16px);
      left: var(--hvue-toggle-left-mobile, auto);
      top: var(--hvue-toggle-top-mobile, auto);
    }
  }

  .hvue-cb-beta-label {
    background: rgba(255, 255, 255, 0.1);
    color: var(--hvue-text-muted);
    font-size: 10px;
    padding: 2px 6px;
    border-radius: 4px;
    margin-left: 8px;
    font-weight: 500;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .hvue-cb-header-title-container {
    display: flex;
    align-items: center;
  }

  .hvue-cb-powered-by {
    text-align: center;
    padding: 8px;
    font-size: 11px;
    color: var(--hvue-footer-text);
    border-top: none;
    background: var(--hvue-footer-bg);
  }

  .hvue-cb-powered-by a {
    color: var(--hvue-footer-link);
    text-decoration: none;
    transition: color 0.2s;
  }

  .hvue-cb-powered-by a:hover {
    text-decoration: underline;
    color: var(--hvue-text);
  }

  .hvue-cb-message strong {
    font-weight: 600;
    color: var(--hvue-text);
  }

  /* Update these styles for better paragraph spacing */
  .hvue-cb-message-bubble p {
    margin: 0 0 12px 0; 
    line-height: 1.5; 
  }

  .hvue-cb-message-bubble p:last-child {
    margin-bottom: 0;
  }

  .hvue-cb-message-bubble ul,
  .hvue-cb-message-bubble ol {
    margin: 0 0 12px 0;
    padding-left: 20px;
  }

  .hvue-cb-message-bubble li {
    margin-bottom: 6px;
    line-height: 1.5;
  }

  .hvue-cb-message-bubble li:last-child {
    margin-bottom: 0;
  }

  .hvue-cb-message-bubble code {
    background: rgba(255, 255, 255, 0.1);
    padding: 2px 5px;
    border-radius: 4px;
    font-family: monospace;
    font-size: 0.85em;
    color: #ff7b72;
  }

  .hvue-cb-message-bubble pre {
    background: rgba(0, 0, 0, 0.3);
    padding: 10px;
    border-radius: 8px;
    overflow-x: auto;
    border: 1px solid var(--hvue-border);
    margin: 10px 0;
  }
  
  .hvue-cb-message-bubble pre code {
    background: transparent;
    padding: 0;
    color: var(--hvue-bot-msg-text);
    font-family: monospace;
  }

  .hvue-cb-message blockquote {
    border-left: 3px solid var(--hvue-border-hover);
    margin: 0 0 12px 0;
    padding: 4px 0 4px 12px;
    color: var(--hvue-text-muted);
    font-style: italic;
  }

  .hvue-cb-message h1,
  .hvue-cb-message h2,
  .hvue-cb-message h3,
  .hvue-cb-message h4 {
    margin: 20px 0 12px 0;
    color: var(--hvue-text);
    font-weight: 600;
  }

  .hvue-cb-message h1:first-child,
  .hvue-cb-message h2:first-child,
  .hvue-cb-message h3:first-child,
  .hvue-cb-message h4:first-child {
    margin-top: 0;
  }
  
  .hvue-cb-message h3 {
    font-size: 1.1em;
  }
  
  .hvue-cb-message h4 {
    font-size: 1em;
  }

  /* History Button Styles */
  .hvue-cb-history-button {
    position: absolute;
    right: 114px; /* Position next to theme and close buttons */
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: var(--hvue-text-muted);
    font-size: 18px;
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    transition: all 0.2s ease;
  }

  .hvue-cb-history-button:hover {
    background: rgba(255, 255, 255, 0.1);
    color: var(--hvue-text);
  }

  /* History Modal Styles */
  .hvue-cb-history-modal {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: var(--hvue-bg);
    border-radius: 16px;
    z-index: 10;
    display: none;
    flex-direction: column;
  }

  .hvue-cb-history-modal.hvue-cb-visible {
    display: flex;
  }

  .hvue-cb-history-header {
    background: var(--hvue-header-bg);
    padding: 14px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--hvue-border);
    color: var(--hvue-text);
  }

  .hvue-cb-history-title {
    font-size: 16px;
    font-weight: 600;
    margin: 0;
    color: var(--hvue-header-text);
  }

  .hvue-cb-history-back-button {
    background: none;
    border: none;
    color: var(--hvue-text-muted);
    font-size: 20px;
    cursor: pointer;
    padding: 4px;
    transition: color 0.2s;
  }
  
  .hvue-cb-history-back-button:hover {
    color: var(--hvue-text);
  }

  .hvue-cb-history-content {
    flex: 1;
    overflow-y: auto;
    padding: 0;
    position: relative;
    background: var(--hvue-bg);
    scrollbar-width: thin;
    scrollbar-color: var(--hvue-border) var(--hvue-bg);
    overscroll-behavior: contain;
  }
  
  .hvue-cb-history-content::-webkit-scrollbar {
    width: 6px;
  }
  
  .hvue-cb-history-content::-webkit-scrollbar-track {
    background: var(--hvue-bg);
  }
  
  .hvue-cb-history-content::-webkit-scrollbar-thumb {
    background-color: var(--hvue-border);
    border-radius: 6px;
  }

  .hvue-cb-history-messages-container {
    padding: 16px;
    min-height: 100%;
  }

  .hvue-cb-date-separator {
    display: flex;
    align-items: center;
    margin: 16px 0;
    text-align: center;
  }

  .hvue-cb-date-separator::before,
  .hvue-cb-date-separator::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--hvue-border);
  }

  .hvue-cb-date-separator-text {
    padding: 0 12px;
    background: var(--hvue-bg);
    color: var(--hvue-text-dim);
    font-size: 12px;
    font-weight: 500;
  }

  .hvue-cb-date-separator.hvue-cb-session-start {
    margin-top: 24px;
  }

  .hvue-cb-date-separator.hvue-cb-session-start::before,
  .hvue-cb-date-separator.hvue-cb-session-start::after {
    background: linear-gradient(to right, transparent, var(--hvue-border-hover), transparent);
    opacity: 0.6;
  }

  .hvue-cb-date-separator.hvue-cb-session-start .hvue-cb-date-separator-text {
    color: var(--hvue-text-muted);
    font-weight: 600;
  }

  .hvue-cb-history-message {
    margin-bottom: 12px;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 14px;
    line-height: 1.4;
    max-width: 85%;
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .hvue-cb-history-message.hvue-cb-user {
    background: var(--hvue-user-msg-bg);
    color: var(--hvue-user-msg-text);
    margin-left: auto;
    border-bottom-right-radius: 4px;
    border: 1px solid var(--hvue-msg-border);
  }

  .hvue-cb-history-message.hvue-cb-bot {
    background: var(--hvue-bot-msg-bg);
    color: var(--hvue-bot-msg-text);
    margin-right: auto;
    border-bottom-left-radius: 4px;
    border: 1px solid var(--hvue-msg-border);
  }

  .hvue-cb-history-message-avatar {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .hvue-cb-history-message-content {
    flex: 1;
    min-width: 0; /* Enable truncation in flex children */
  }

  .hvue-cb-history-message-time {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.4);
    margin-top: 4px;
    text-align: right;
  }

  .hvue-cb-history-message.hvue-cb-bot .hvue-cb-history-message-time {
    color: var(--hvue-text-dim);
    text-align: left;
  }

  /* History Products Styles */
  .hvue-cb-history-products-container {
    margin-top: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 100%;
  }

  .hvue-cb-history-product-card {
    background: var(--hvue-bg-elevated);
    border-radius: 8px;
    padding: 10px;
    display: flex;
    gap: 10px;
    border: 1px solid var(--hvue-border);
    transition: all 0.2s ease;
  }

  .hvue-cb-history-product-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    border-color: var(--hvue-border-hover);
    background: var(--hvue-bg-hover);
  }

  .hvue-cb-history-product-image {
    width: 60px;
    height: 60px;
    object-fit: cover;
    border-radius: 6px;
    flex-shrink: 0;
    background: var(--hvue-border);
  }

  .hvue-cb-history-product-info {
    flex: 1;
    min-width: 0;
  }

  .hvue-cb-history-product-name {
    font-size: 14px;
    font-weight: 600;
    color: var(--hvue-text);
    margin: 0 0 4px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .hvue-cb-history-product-description {
    font-size: 11px;
    color: var(--hvue-text-muted);
    margin: 0 0 6px 0;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .hvue-cb-history-product-price {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }

  .hvue-cb-history-price-current {
    font-size: 13px;
    font-weight: 700;
    color: var(--hvue-text);
  }

  .hvue-cb-history-price-original {
    font-size: 11px;
    color: var(--hvue-text-dim);
    text-decoration: line-through;
  }

  .hvue-cb-history-discount-badge {
    font-size: 10px;
    font-weight: 600;
    color: #000000;
    background: #4cd964;
    padding: 1px 5px;
    border-radius: 3px;
  }

  .hvue-cb-history-product-link {
    display: inline-block;
    font-size: 12px;
    color: var(--hvue-text);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s ease;
    border-bottom: 1px solid rgba(255,255,255,0.3);
  }

  .hvue-cb-history-product-link:hover {
    color: var(--hvue-bot-msg-text);
    border-bottom-color: var(--hvue-text);
  }

  .hvue-cb-loading-more {
    text-align: center;
    padding: 16px;
    color: var(--hvue-text-dim);
    font-size: 13px;
  }

  .hvue-cb-loading-spinner {
    width: 18px;
    height: 18px;
    border: 2px solid var(--hvue-border);
    border-top: 2px solid var(--hvue-text);
    border-radius: 50%;
    animation: hvue-cb-spin 1s linear infinite;
    margin: 8px auto;
  }

  @keyframes hvue-cb-spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .hvue-cb-end-of-history {
    text-align: center;
    padding: 16px;
    color: var(--hvue-footer-text);
    font-size: 13px;
    font-style: italic;
  }

  /* Streaming message styles */
  .hvue-cb-message.hvue-cb-streaming {
    animation: hvue-cb-fadeIn 0.3s ease-in;
  }

  @keyframes hvue-cb-fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .hvue-cb-streaming-content {
    position: relative;
  }

  .hvue-cb-message.hvue-cb-streaming .hvue-cb-streaming-content::after {
    content: '▋';
    animation: hvue-cb-blink 1s infinite;
    color: var(--hvue-text);
    margin-left: 2px;
  }

  @keyframes hvue-cb-blink {
    0%, 50% {
      opacity: 1;
    }
    51%, 100% {
      opacity: 0;
    }
  }

  .hvue-cb-no-history {
    text-align: center;
    padding: 40px 20px;
    color: var(--hvue-text-dim);
    font-size: 14px;
  }


`;
widgetShadowRoot.appendChild(style);

// FontAwesome already injected into Shadow DOM above

const div = document.createElement("div");
div.innerHTML = `
<div id="wp-chat-widget">
  <!-- Help Tooltip -->
  <div class="hvue-cb-tooltip" id="hvueChatTooltip">
    Hi! How can I help you?
  </div>

  <div class="hvue-cb-toggle" id="chatToggleBtn" onclick="toggleChat()">
    <img src="https://chatdoc.blr1.cdn.digitaloceanspaces.com/user-icons/108/PB%20Chat%20bot%20icon.svg" alt="icon" style="width:32px;height:32px;object-fit:contain; filter: brightness(0) invert(1);" />
  </div>

  <div class="hvue-cb-container" id="chatContainer">
    <div class="hvue-cb-header">

      <div>
        <div class="hvue-cb-header-title-container">
          <h1 class="hvue-cb-header-title">Chatbot Assistant</h1>
          <span class="hvue-cb-beta-label">Beta</span>
        </div>
        <p class="hvue-cb-header-subtitle">Online • Typically replies instantly</p>
      </div>
      <button class="hvue-cb-history-button" onclick="showHistory()" title="Chat History">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 .49-4.95"></path><polyline points="12 7 12 12 15 15"></polyline></svg>
      </button>
      <button class="hvue-cb-close-button" onclick="toggleChat()">×</button>
    </div>

    <!-- History Modal -->
    <div class="hvue-cb-history-modal" id="historyModal">
      <div class="hvue-cb-history-header">
        <h2 class="hvue-cb-history-title">Chat History</h2>
        <button class="hvue-cb-history-back-button" onclick="hideHistory()">←</button>
      </div>
      <div class="hvue-cb-history-content" id="historyContent">
        <div class="hvue-cb-loading-history">Loading chat history...</div>
      </div>
    </div>


    <div class="hvue-cb-messages" id="chatMessages"></div>
    
    <!-- Products Container - Added here above chat input -->
    <div class="hvue-cb-products-container" id="productsContainer">
      <div class="hvue-cb-products-title">Recommended Products</div>
      <div class="hvue-cb-products-grid" id="productsGrid">
        <!-- Products will be dynamically inserted here -->
      </div>
    </div>
    
    <div class="hvue-cb-suggested-questions">
      <div
        class="hvue-cb-question-button"
        onclick="askSuggestedQuestion('What can you help me with?')"
      >
        What can you help me with?
      </div>
      <div
        class="hvue-cb-question-button"
        onclick="askSuggestedQuestion('How do I get started?')"
      >
        How do I get started?
      </div>
    </div>
    <div class="hvue-cb-input">
      <div class="hvue-cb-input-wrapper">
        <input
          type="text"
          id="userInput"
          placeholder="Type your message..."
          onkeypress="checkEnter(event)"
          autocomplete="off"
        />
        <button onclick="sendMessage()">
          <svg viewBox="0 0 24 24">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
          </svg>
        </button>
      </div>
    </div>
    <div class="hvue-cb-powered-by">
      Powered by <a href="https://heapvue.com" target="_blank">heapvue</a>
    </div>
  </div>
</div>
`;
widgetShadowRoot.appendChild(div);

// Isolate scrolling from the parent page's custom scroll listeners
const chatContainerEl = widgetShadowRoot.getElementById("chatContainer");
if (chatContainerEl) {
  const preventScrollPropagation = (e) => {
    e.stopPropagation();
  };
  chatContainerEl.addEventListener("wheel", preventScrollPropagation, { passive: true });
  chatContainerEl.addEventListener("touchmove", preventScrollPropagation, { passive: true });
}

// Load marked.js first
const markedScript = document.createElement("script");
markedScript.src = "https://cdn.jsdelivr.net/npm/marked/marked.min.js";
markedScript.onload = function () {
  //   console.log("Marked.js loaded successfully");
};
markedScript.onerror = function () {
  console.error("Failed to load marked.js");
};
document.head.appendChild(markedScript);

// Tooltip Logic
let tooltipShown = false;
let tooltipTimeout = null;

function showTooltip() {
  if (tooltipShown) return;
  const tooltip = widgetShadowRoot.getElementById("hvueChatTooltip");
  if (tooltip) {
    tooltip.classList.add("hvue-cb-visible");
    tooltipShown = true;

    // Auto hide after 8 seconds
    setTimeout(() => {
      hideTooltip();
    }, 8000);
  }
}

function hideTooltip() {
  const tooltip = widgetShadowRoot.getElementById("hvueChatTooltip");
  if (tooltip) {
    tooltip.classList.remove("hvue-cb-visible");
  }
}

window.toggleChat = function () {
  const chatContainer = widgetShadowRoot.getElementById("chatContainer");
  const toggleButton = widgetShadowRoot.getElementById("chatToggleBtn");
  const isFirstOpen =
    chatContainer.style.display === "none" ||
    chatContainer.style.display === "";

  if (isFirstOpen) {
    chatContainer.style.display = "flex";
    chatContainer.classList.remove("hvue-cb-animating-out");
    chatContainer.classList.add("hvue-cb-animating-in");
    toggleButton.classList.add("hvue-cb-toggle-hidden");
    hideTooltip();
  } else {
    chatContainer.classList.remove("hvue-cb-animating-in");
    chatContainer.classList.add("hvue-cb-animating-out");
    setTimeout(() => {
      toggleButton.classList.remove("hvue-cb-toggle-hidden");
    }, 250);
    setTimeout(() => {
      chatContainer.style.display = "none";
    }, 300);
  }
};

// API Configuration
const API_BASE = "https://chatbot.heapvue.com";

// Helper function to generate UUID
function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Global variables to store chatbot details
let chatbotDetails = null;
let chatbotDetailsLoaded = false;
let websocket = null;
let currentWaveDiv = null;
let currentStreamingMessage = null; // Track current streaming message element
let typingQueue = []; // Queue for characters to type
let isTyping = false; // Flag to prevent multiple typing loops
const TYPING_SPEED = 15; // Milliseconds per character (adjustable for UX)

// Global variables for history pagination
let historyPage = 1;
let historyLoading = false;
let historyHasMore = true;
let allHistoryMessages = [];

// Capture script configuration during initial load
let chatbotConfig = null;
(function captureConfig() {
  const scriptTag =
    document.currentScript ||
    document.querySelector('script[src*="chatbot.dev.js"]') ||
    document.querySelector('script[src*="chatbot.js"]');

  if (scriptTag) {
    chatbotConfig = {
      apiKey: scriptTag.getAttribute("data-api-key"),
      chatbotId: scriptTag.getAttribute("data-chatbot-id"),
    };

    // Parse data-config JSON for theme overrides
    const dataConfig = scriptTag.getAttribute("data-config");
    if (dataConfig) {
      try {
        const parsed = JSON.parse(dataConfig);
        chatbotConfig.theme = parsed.theme || {};
      } catch (e) {
        console.error("Failed to parse data-config JSON:", e);
      }
    }
  } else {
    console.error("Failed to capture chatbot config - script tag not found");
  }
})();

// ========= LIGHT MODE PRESET =========
const LIGHT_MODE_VARS = {
  "--hvue-primary": "#0066FF",
  "--hvue-secondary": "#1a1a2e",
  "--hvue-accent": "#0088cc",
  "--hvue-text": "#1a1a2e",
  "--hvue-text-muted": "#555555",
  "--hvue-text-dim": "#888888",
  "--hvue-bg": "#ffffff",
  "--hvue-bg-elevated": "#f5f5f7",
  "--hvue-bg-hover": "#ebebed",
  "--hvue-border": "#e0e0e0",
  "--hvue-border-hover": "#cccccc",
  "--hvue-header-bg": "#ffffff",
  "--hvue-header-text": "#1a1a2e",
  "--hvue-header-subtitle": "rgba(0, 0, 0, 0.5)",
  "--hvue-footer-bg": "#ffffff",
  "--hvue-footer-text": "#999999",
  "--hvue-footer-link": "#666666",
  "--hvue-bot-msg-bg": "#f0f0f2",
  "--hvue-bot-msg-text": "#333333",
  "--hvue-user-msg-bg": "#0066FF",
  "--hvue-user-msg-text": "#ffffff",
  "--hvue-msg-border": "#e0e0e0",
  "--hvue-input-bg": "#f5f5f7",
  "--hvue-input-text": "#1a1a2e",
  "--hvue-input-placeholder": "#999999",
  "--hvue-input-focus-bg": "#ebebed",
  "--hvue-input-focus-border": "#cccccc",
  "--hvue-send-btn-bg": "#0066FF",
  "--hvue-send-btn-text": "#ffffff",
  "--hvue-send-btn-hover": "#0055dd",
  "--hvue-toggle-bg": "#ffffff",
  "--hvue-toggle-hover": "#f5f5f7",
  "--hvue-toggle-border": "#e0e0e0",
  "--hvue-tooltip-bg": "#ffffff",
  "--hvue-tooltip-text": "#1a1a2e",
  "--hvue-tooltip-border": "#e0e0e0",
  "--hvue-container-bg": "#ffffff",
};

// ========= THEME APPLICATION =========
function applyTheme(themeConfig) {
  if (!themeConfig || !widgetShadowRoot) return;
  const hostEl = widgetShadowRoot.host;

  // 1. Light/Dark mode — apply preset first, then user overrides on top
  const mode = (themeConfig.themeMode || "dark").toLowerCase();
  if (mode === "light") {
    Object.entries(LIGHT_MODE_VARS).forEach(([prop, val]) => {
      hostEl.style.setProperty(prop, val);
    });
  }

  // 2. Map theme config keys to CSS custom properties
  const configToCSSVar = {
    primaryColor: "--hvue-primary",
    secondaryColor: "--hvue-secondary",
    accentColor: "--hvue-accent",
    textColor: "--hvue-text",
    fontFamily: "--hvue-font",
    headerBgColor: "--hvue-header-bg",
    headerTextColor: "--hvue-header-text",
    footerBgColor: "--hvue-footer-bg",
    footerTextColor: "--hvue-footer-text",
    botMessageBgColor: "--hvue-bot-msg-bg",
    botMessageTextColor: "--hvue-bot-msg-text",
    userMessageBgColor: "--hvue-user-msg-bg",
    userMessageTextColor: "--hvue-user-msg-text",
    inputBgColor: "--hvue-input-bg",
    inputTextColor: "--hvue-input-text",
    borderColor: "--hvue-border",
    toggleBgColor: "--hvue-toggle-bg",
    toggleBorderColor: "--hvue-toggle-border",
  };

  Object.entries(configToCSSVar).forEach(([key, cssVar]) => {
    if (themeConfig[key]) {
      hostEl.style.setProperty(cssVar, themeConfig[key]);
      // Also update derived vars for consistency
      if (key === "primaryColor") {
        // If primary color is set, use it for send button and user messages
        if (!themeConfig.userMessageBgColor) {
          hostEl.style.setProperty("--hvue-user-msg-bg", themeConfig[key]);
        }
      }
      if (key === "borderColor") {
        if (!themeConfig.messageBorderColor) {
          hostEl.style.setProperty("--hvue-msg-border", themeConfig[key]);
        }
      }
    }
  });

  // 3. Custom color palette — override everything from a palette object
  if (themeConfig.customColorPalette && typeof themeConfig.customColorPalette === "object") {
    Object.entries(themeConfig.customColorPalette).forEach(([cssVar, value]) => {
      if (cssVar.startsWith("--hvue-")) {
        hostEl.style.setProperty(cssVar, value);
      }
    });
  }

  // 4. Glass effect
  if (themeConfig.glassEffect) {
    const blur = themeConfig.glassBlur || "20px";
    const opacity = themeConfig.glassOpacity ?? 0.85;
    hostEl.style.setProperty("--hvue-glass-blur", blur);
    hostEl.style.setProperty("--hvue-glass-opacity", String(opacity));

    // Make container background semi-transparent
    const baseBg = getComputedStyle(hostEl).getPropertyValue("--hvue-bg").trim() || "#000000";
    hostEl.style.setProperty("--hvue-container-bg", hexToRgba(baseBg, opacity));
  }

  // 5. Custom background (Primary / Chat Area)
  if (themeConfig.backgroundType) {
    switch (themeConfig.backgroundType) {
      case "gradient":
        if (themeConfig.backgroundValue) {
          hostEl.style.setProperty("--hvue-bg", themeConfig.backgroundValue);
        }
        break;
      case "image":
        if (themeConfig.backgroundValue) {
          hostEl.style.setProperty("--hvue-bg", `url(${themeConfig.backgroundValue}) center/cover no-repeat`);
        }
        break;
      case "solid":
      default:
        if (themeConfig.backgroundValue) {
          hostEl.style.setProperty("--hvue-bg", themeConfig.backgroundValue);
        }
        break;
    }
  }

  // 5.1 Custom background (Secondary / Input Area)
  if (themeConfig.inputBgType) {
    switch (themeConfig.inputBgType) {
      case "gradient":
        if (themeConfig.inputBgValue) {
          hostEl.style.setProperty("--hvue-input-bg", themeConfig.inputBgValue);
        }
        break;
      case "image":
        if (themeConfig.inputBgValue) {
          hostEl.style.setProperty("--hvue-input-bg", `url(${themeConfig.inputBgValue}) center/cover no-repeat`);
        }
        break;
      case "solid":
      default:
        if (themeConfig.inputBgValue) {
          hostEl.style.setProperty("--hvue-input-bg", themeConfig.inputBgValue);
        }
        break;
    }
  }

  // 6. Custom chatbot icon
  if (themeConfig.chatbotIconUrl) {
    // Update toggle button icon
    const toggleBtn = widgetShadowRoot.getElementById("chatToggleBtn");
    if (toggleBtn) {
      const img = toggleBtn.querySelector("img");
      if (img) {
        img.src = themeConfig.chatbotIconUrl;
        img.style.filter = "none"; // Remove invert filter for custom icons
      }
    }
  }

  // 7. Draggable widget
  if (themeConfig.widgetDraggable) {
    enableDraggable();
  }

  // 8. Widget Position
  if (themeConfig.widgetPosition) {
    applyWidgetPosition(hostEl, themeConfig.widgetPosition);
  }

  console.log("✓ Theme applied:", mode, "mode");
}

// ========= HELPER: Handle Widget Positioning =========
function applyWidgetPosition(hostEl, pos) {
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

    // Mobile vars
    hostEl.style.setProperty("--hvue-widget-bottom-mobile", "16px");
    hostEl.style.setProperty("--hvue-widget-right-mobile", "16px");
    hostEl.style.setProperty("--hvue-widget-left-mobile", "auto");
    hostEl.style.setProperty("--hvue-widget-top-mobile", "auto");
    hostEl.style.setProperty("--hvue-tooltip-bottom-mobile", "120px");
    hostEl.style.setProperty("--hvue-tooltip-right-mobile", "56px");
    hostEl.style.setProperty("--hvue-tooltip-left-mobile", "auto");
    hostEl.style.setProperty("--hvue-tooltip-top-mobile", "auto");
    hostEl.style.setProperty("--hvue-toggle-bottom-mobile", "80px");
    hostEl.style.setProperty("--hvue-toggle-right-mobile", "16px");
    hostEl.style.setProperty("--hvue-toggle-left-mobile", "auto");
    hostEl.style.setProperty("--hvue-toggle-top-mobile", "auto");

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

    // Mobile vars
    hostEl.style.setProperty("--hvue-widget-bottom-mobile", "16px");
    hostEl.style.setProperty("--hvue-widget-right-mobile", "auto");
    hostEl.style.setProperty("--hvue-widget-left-mobile", "16px");
    hostEl.style.setProperty("--hvue-widget-top-mobile", "auto");
    hostEl.style.setProperty("--hvue-tooltip-bottom-mobile", "120px");
    hostEl.style.setProperty("--hvue-tooltip-right-mobile", "auto");
    hostEl.style.setProperty("--hvue-tooltip-left-mobile", "56px");
    hostEl.style.setProperty("--hvue-tooltip-top-mobile", "auto");
    hostEl.style.setProperty("--hvue-toggle-bottom-mobile", "80px");
    hostEl.style.setProperty("--hvue-toggle-right-mobile", "auto");
    hostEl.style.setProperty("--hvue-toggle-left-mobile", "16px");
    hostEl.style.setProperty("--hvue-toggle-top-mobile", "auto");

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

    // Mobile vars
    hostEl.style.setProperty("--hvue-widget-bottom-mobile", "auto");
    hostEl.style.setProperty("--hvue-widget-right-mobile", "16px");
    hostEl.style.setProperty("--hvue-widget-left-mobile", "auto");
    hostEl.style.setProperty("--hvue-widget-top-mobile", "16px");
    hostEl.style.setProperty("--hvue-tooltip-bottom-mobile", "auto");
    hostEl.style.setProperty("--hvue-tooltip-right-mobile", "56px");
    hostEl.style.setProperty("--hvue-tooltip-left-mobile", "auto");
    hostEl.style.setProperty("--hvue-tooltip-top-mobile", "26px");
    hostEl.style.setProperty("--hvue-toggle-bottom-mobile", "auto");
    hostEl.style.setProperty("--hvue-toggle-right-mobile", "16px");
    hostEl.style.setProperty("--hvue-toggle-left-mobile", "auto");
    hostEl.style.setProperty("--hvue-toggle-top-mobile", "16px");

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

    // Mobile vars
    hostEl.style.setProperty("--hvue-widget-bottom-mobile", "auto");
    hostEl.style.setProperty("--hvue-widget-right-mobile", "auto");
    hostEl.style.setProperty("--hvue-widget-left-mobile", "16px");
    hostEl.style.setProperty("--hvue-widget-top-mobile", "16px");
    hostEl.style.setProperty("--hvue-tooltip-bottom-mobile", "auto");
    hostEl.style.setProperty("--hvue-tooltip-right-mobile", "auto");
    hostEl.style.setProperty("--hvue-tooltip-left-mobile", "56px");
    hostEl.style.setProperty("--hvue-tooltip-top-mobile", "26px");
    hostEl.style.setProperty("--hvue-toggle-bottom-mobile", "auto");
    hostEl.style.setProperty("--hvue-toggle-right-mobile", "auto");
    hostEl.style.setProperty("--hvue-toggle-left-mobile", "16px");
    hostEl.style.setProperty("--hvue-toggle-top-mobile", "16px");
  }
}

// ========= HELPER: Hex to RGBA =========
function hexToRgba(hex, alpha) {
  hex = hex.replace("#", "");
  if (hex.length === 3) {
    hex = hex.split("").map(c => c + c).join("");
  }
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  if (isNaN(r) || isNaN(g) || isNaN(b)) return `rgba(0, 0, 0, ${alpha})`;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ========= DRAGGABLE WIDGET =========
function enableDraggable() {
  const container = widgetShadowRoot.querySelector(".hvue-cb-container");
  if (!container) return;

  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  const header = widgetShadowRoot.querySelector(".hvue-cb-header");
  if (!header) return;

  header.style.cursor = "grab";

  header.addEventListener("mousedown", (e) => {
    // Don't drag when clicking buttons in the header
    if (e.target.closest("button")) return;
    isDragging = true;
    header.style.cursor = "grabbing";
    const rect = container.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    e.preventDefault();
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const newX = e.clientX - dragOffsetX;
    const newY = e.clientY - dragOffsetY;
    container.style.left = newX + "px";
    container.style.top = newY + "px";
    container.style.right = "auto";
    container.style.bottom = "auto";
  });

  document.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      header.style.cursor = "grab";
    }
  });

  // Touch support for mobile
  header.addEventListener("touchstart", (e) => {
    if (e.target.closest("button")) return;
    isDragging = true;
    const touch = e.touches[0];
    const rect = container.getBoundingClientRect();
    dragOffsetX = touch.clientX - rect.left;
    dragOffsetY = touch.clientY - rect.top;
  }, { passive: true });

  document.addEventListener("touchmove", (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const newX = touch.clientX - dragOffsetX;
    const newY = touch.clientY - dragOffsetY;
    container.style.left = newX + "px";
    container.style.top = newY + "px";
    container.style.right = "auto";
    container.style.bottom = "auto";
  }, { passive: true });

  document.addEventListener("touchend", () => {
    isDragging = false;
  });
}

// Function to create product card HTML
function createProductCard(product) {
  const productCard = document.createElement("div");
  productCard.className = "hvue-cb-product-card";

  // Calculate discount percentage if both prices exist
  let discountPercentage = "";
  if (product.actual_price && product.discount_price) {
    const discount = Math.round(
      ((product.actual_price - product.discount_price) / product.actual_price) *
      100,
    );
    if (discount > 0) {
      discountPercentage = `${discount}% OFF`;
    }
  }

  // Determine the link to use (prefer direct_purchase_link, fallback to purchase_link)
  const purchaseLink =
    product.direct_purchase_link || product.purchase_link || "#";

  productCard.innerHTML = `
    ${product.image
      ? `<img src="${product.image}" alt="${product.name}" class="hvue-cb-product-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
       <div class="hvue-cb-product-image-placeholder" style="display: none;">No Image</div>`
      : `<div class="hvue-cb-product-image-placeholder">No Image</div>`
    }
    <div class="hvue-cb-product-info">
      <h4 class="hvue-cb-product-name">${product.name || "Product Name"}</h4>
      ${product.description
      ? `<p class="hvue-cb-product-description">${product.description}</p>`
      : ""
    }
      ${product.discount_price || product.actual_price
      ? `
        <div class="hvue-cb-product-price">
          ${product.discount_price
        ? `<span class="hvue-cb-product-price-current">₹${product.discount_price}</span>`
        : `<span class="hvue-cb-product-price-current">₹${product.actual_price}</span>`
      }
          ${product.actual_price &&
        product.discount_price &&
        product.actual_price !== product.discount_price
        ? `<span class="hvue-cb-product-price-original">₹${product.actual_price}</span>`
        : ""
      }
        </div>
        ${discountPercentage
        ? `<div class="hvue-cb-product-discount">${discountPercentage}</div>`
        : ""
      }
      `
      : ""
    }
      <button 
        class="hvue-cb-product-action" 
        onclick="openProductLink('${purchaseLink}', '${product.product_id || ""}')">
        ${product.direct_purchase_link ? "Buy Now" : "View Product"}
      </button>
    </div>
  `;

  return productCard;
}

// Function to handle product link clicks
window.openProductLink = function (link, productId) {
  try {
    if (productId && chatbotConfig) {
      const sessionId = localStorage.getItem("session_id");
      const browserId = localStorage.getItem("browser_id");

      const trackingData = {
        product_id: productId,
      };

      fetch(`${API_BASE}/track/product-click`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": chatbotConfig.apiKey,
          "chatbot-id": chatbotConfig.chatbotId,
          "session-id": sessionId || "",
        },
        body: JSON.stringify(trackingData),
      })
        .then((response) => response.json())
        .then((data) => {
          // Tracking successful
        })
        .catch((error) => {
          console.error("❌ Tracking failed:", error);
        });
    }
  } catch (e) {
    console.error("❌ Error in openProductLink:", e);
  }

  if (link && link !== "#") {
    window.open(link, "_blank");
  }
};

// Function to display products
function displayProducts(products) {
  const productsContainer = widgetShadowRoot.getElementById("productsContainer");
  const productsGrid = widgetShadowRoot.getElementById("productsGrid");

  if (!products || products.length === 0) {
    // Hide products container if no products
    productsContainer.classList.remove("hvue-cb-visible");
    return;
  }

  // Clear existing products
  productsGrid.innerHTML = "";

  // Add new products
  products.forEach((product, index) => {
    const productCard = createProductCard(product);
    productsGrid.appendChild(productCard);
  });

  // Show products container
  productsContainer.classList.add("hvue-cb-visible");
}

// WebSocket connection management
// SVG Icon Helpers
// SVG Icon Helpers
// SVG Icon Helpers
function getBotIconSVG() {
  return `<img src="https://chatdoc.blr1.cdn.digitaloceanspaces.com/user-icons/108/PB%20Chat%20bot%20icon.svg" alt="icon" style="width:100%;height:100%;object-fit:contain;display:block; filter: brightness(0) invert(1);" />`;
}

function getUserIconSVG() {
  return `
    <svg width="100%" height="100%" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="20" fill="#333333" />
      <path d="M20 20C22.7614 20 25 17.7614 25 15C25 12.2386 22.7614 10 20 10C17.2386 10 15 12.2386 15 15C15 17.7614 17.2386 20 20 20ZM20 22C16.6863 22 10 23.6863 10 27V29H30V27C30 23.6863 23.3137 22 20 22Z" fill="#e0e0e0" />
    </svg>
  `;
}

function getDoubleTickSVG() {
  return `
    <svg width="16" height="11" viewBox="0 0 16 11" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11.5 0.5L6 6L4.5 4.5" stroke="#40e0d0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15 0.5L9.5 6L8 4.5" stroke="#40e0d0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

let cachedFingerprintData = null;

let isDomainError = false;

let domainError = "";

let heartbeatInterval = null;

const HEARTBEAT_INTERVAL_MS = 30000;

async function getBrowserFingerprint() {
  try {
    const fingerprint = {
      timestamp: Date.now(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: new Date().getTimezoneOffset(),
      language: navigator.language,
      languages: navigator.languages ? Array.from(navigator.languages) : [],
      platform: navigator.platform,
      userAgent: navigator.userAgent,
      cookieEnabled: navigator.cookieEnabled,
      doNotTrack: navigator.doNotTrack,
      hardwareConcurrency: navigator.hardwareConcurrency || null,
      deviceMemory: navigator.deviceMemory || null,
      maxTouchPoints: navigator.maxTouchPoints || 0,
      screen: await getScreenFingerprint(),
      canvas: await getCanvasFingerprint(),
      webgl: await getWebGLFingerprint(),
      plugins: navigator.plugins ? navigator.plugins.length : 0,
      mimeTypes: navigator.mimeTypes ? navigator.mimeTypes.length : 0
    };

    // Create a hash of the fingerprint for quick comparison
    const fpString = JSON.stringify(fingerprint);
    return {
      fingerprint: fingerprint,
      hash: await simpleHash(fpString)
    };
  } catch (e) {
    console.error('Error generating fingerprint:', e);
    return null;
  }
}

async function getScreenFingerprint() {
  return {
    width: screen.width,
    height: screen.height,
    availWidth: screen.availWidth,
    availHeight: screen.availHeight,
    colorDepth: screen.colorDepth,
    pixelDepth: screen.pixelDepth
  };
}

async function getCanvasFingerprint() {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 200;
    canvas.height = 50;

    // Draw text with various properties
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('Browser Fingerprint', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('Security Check', 4, 17);

    return canvas.toDataURL();
  } catch (e) {
    return null;
  }
}

async function getWebGLFingerprint() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return null;

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return null;

    return {
      vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
      renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
    };
  } catch (e) {
    return null;
  }
}

async function simpleHash(str) {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    // Fallback to simple string hash if crypto API not available
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(16);
  }
}

function startHeartbeat() {
  // Clear any existing heartbeat
  stopHeartbeat();

  // Send ping every 30 seconds to keep connection alive
  heartbeatInterval = setInterval(() => {
    if (websocket && websocket.readyState === WebSocket.OPEN) {
      try {
        websocket.send(JSON.stringify({ type: "ping" }));
        console.log("Heartbeat ping sent");
      } catch (error) {
        console.error("Error sending heartbeat:", error);
      }
    } else {
      // Connection lost, stop heartbeat and try to reconnect
      stopHeartbeat();
      if (!isDomainError) {
        console.log("Heartbeat detected closed connection, reconnecting...");
        initializeWebSocket();
      }
    }
  }, HEARTBEAT_INTERVAL_MS);

  console.log("Heartbeat started");
}

function stopHeartbeat() {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
    console.log("Heartbeat stopped");
  }
}

async function initializeWebSocket() {
  try {
    if (!chatbotConfig || !chatbotConfig.apiKey || !chatbotConfig.chatbotId) {
      throw new Error("Chatbot configuration not available");
    }

    const apiKey = chatbotConfig.apiKey;
    const chatbotId = chatbotConfig.chatbotId;

    // Get or create persistent browser_id (never changes)
    let browserId = localStorage.getItem("browser_id");
    if (!browserId) {
      browserId = generateUUID();
      localStorage.setItem("browser_id", browserId);
    }


    // Get existing session_id or create new one
    let sessionId = localStorage.getItem("session_id");
    if (!sessionId) {
      sessionId = generateUUID();
      localStorage.setItem("session_id", sessionId);
    }

    // Generate or reuse browser fingerprint for security
    // Only generate once per page load to avoid false positives on reconnection
    if (!cachedFingerprintData) {
      cachedFingerprintData = await getBrowserFingerprint();

      // Validate fingerprint consistency for security monitoring
      if (cachedFingerprintData && cachedFingerprintData.hash) {
        const storedFingerprint = localStorage.getItem("fp_hash");

        if (!storedFingerprint) {
          // First time - store the fingerprint
          localStorage.setItem("fp_hash", cachedFingerprintData.hash);
          console.log("✓ Browser fingerprint initialized");
        } else if (storedFingerprint !== cachedFingerprintData.hash) {
          // Fingerprint changed - could indicate browser change, VM switch, or spoofing
          console.warn("⚠️ Browser fingerprint mismatch detected");

          // Invalidate old session and create fresh session for security
          sessionId = generateUUID();
          localStorage.setItem("session_id", sessionId);

          // Update stored fingerprint to new value
          localStorage.setItem("fp_hash", cachedFingerprintData.hash);

          // Add flag to fingerprintData to inform backend
          cachedFingerprintData.fingerprintChanged = true;
          cachedFingerprintData.previousHash = storedFingerprint;
        } else {
          // Fingerprint matches - normal browser session
          console.log("✓ Browser fingerprint validated");
        }
      }
    }


    // Create WebSocket connection - derive WS URL from API_BASE
    const wsBase = API_BASE.replace(/^http/, "ws");
    const wsUrl = `${wsBase}/ws/chat?x-api-key=${encodeURIComponent(
      apiKey,
    )}&chatbot-id=${encodeURIComponent(
      chatbotId,
    )}&session-id=${encodeURIComponent(sessionId)}&browser-id=${encodeURIComponent(browserId)}`;

    websocket = new WebSocket(wsUrl);

    // Store fingerprint to send with first message (use cached version)
    if (cachedFingerprintData) {
      websocket.fingerprintData = cachedFingerprintData;
    }

    websocket.onopen = function (event) {
      console.log("WebSocket connection established");
      // Start heartbeat to keep connection alive
      startHeartbeat();
    };

    websocket.onmessage = function (event) {
      try {
        const data = JSON.parse(event.data);

        // Ignore heartbeat pong messages
        if (data.type === "pong") {
          return;
        }

        handleWebSocketMessage(data);
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
        handleWebSocketError("Error parsing server response");
      }
    };

    websocket.onerror = function (event) {
      console.error("WebSocket error:", event);
      // Removed handleWebSocketError ("Connection error occurred") to avoid permanent bot messages on background disconnects
    };

    websocket.onclose = function (event) {
      console.log("WebSocket connection closed:", event.code, event.reason);
      websocket = null;

      // Stop heartbeat
      stopHeartbeat();

      // Catch domain policy violation
      if (event.code === 1008) {
        const reason = event.reason || "Domain Policy Violation";
        let message = "This chatbot is not allowed on this domain.";
        if (reason.includes("Chatbot is owned by")) {
          message = reason.split(": ")[1] || reason;
        }
        domainError = message;
        handleWebSocketError(message);
        isDomainError = true;
        return; // Do not reconnect
      }

      // Remove input animation on close
      const inputWrapper = widgetShadowRoot.querySelector(".hvue-cb-input-wrapper");
      if (inputWrapper) {
        inputWrapper.classList.remove("hvue-cb-input-thinking");
      }

      // Attempt to reconnect after a delay if not closed intentionally
      if (event.code !== 1000) {
        setTimeout(() => {
          if (!websocket && !isDomainError) {
            console.log("Attempting to reconnect WebSocket...");
            initializeWebSocket();
          }
        }, 3000);
      }
    };
  } catch (error) {
    console.error("Error initializing WebSocket:", error);
    handleWebSocketError("Failed to initialize connection");
  }
}

function handleWebSocketMessage(data) {
  const chatMessages = widgetShadowRoot.getElementById("chatMessages");

  // Handle streaming chunks
  if (data.type === "stream" && data.chunk) {
    // Remove loading animation on first chunk
    if (currentWaveDiv && chatMessages.contains(currentWaveDiv)) {
      chatMessages.removeChild(currentWaveDiv);
      currentWaveDiv = null;
    }

    // Create new message element if this is the first chunk
    if (!currentStreamingMessage) {
      currentStreamingMessage = createStreamingMessageElement();
      chatMessages.appendChild(currentStreamingMessage);
    }

    // Append chunk to the streaming message
    appendChunkToMessage(currentStreamingMessage, data.chunk);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return;
  }

  // Handle completion
  if (data.type === "complete") {
    // Remove input animation
    const inputWrapper = widgetShadowRoot.querySelector(".hvue-cb-input-wrapper");
    if (inputWrapper) {
      inputWrapper.classList.remove("hvue-cb-input-thinking");
    }

    // Finalize the streaming message
    if (currentStreamingMessage) {
      finalizeStreamingMessage(currentStreamingMessage, data.answer);
      currentStreamingMessage = null;
    }

    // Handle products display
    if (data.products && data.products.length > 0) {
      console.log("Received products:", data.products);
      displayProducts(data.products);
    } else {
      displayProducts([]);
    }

    if (data.session_id) {
      localStorage.setItem("session_id", data.session_id);
    }

    chatMessages.scrollTop = chatMessages.scrollHeight;
    return;
  }

  if (data.type === "rate_limit") {
    handleRateLimitMessage(data);
    return;
  }

  if (data.type === "error") {
    // Remove input animation on error
    const inputWrapper = widgetShadowRoot.querySelector(".hvue-cb-input-wrapper");
    if (inputWrapper) {
      inputWrapper.classList.remove("hvue-cb-input-thinking");
    }
    handleWebSocketError(
      data.error || "Something went wrong. Please try again.",
    );
    return;
  }

  // Fallback: Handle non-streaming responses (backward compatibility)
  if (data.answer) {
    // Remove loading animation if present
    if (currentWaveDiv && chatMessages.contains(currentWaveDiv)) {
      chatMessages.removeChild(currentWaveDiv);
      currentWaveDiv = null;
    }

    // Remove input animation
    const inputWrapper = widgetShadowRoot.querySelector(".hvue-cb-input-wrapper");
    if (inputWrapper) {
      inputWrapper.classList.remove("hvue-cb-input-thinking");
    }

    chatMessages.appendChild(createMessageElement(data.answer, "bot"));

    // Handle products display
    if (data.products && data.products.length > 0) {
      console.log("Received products:", data.products);
      displayProducts(data.products);
    } else {
      displayProducts([]);
    }

    if (data.session_id) {
      localStorage.setItem("session_id", data.session_id);
    }

    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

function handleWebSocketError(errorMessage) {
  const chatMessages = widgetShadowRoot.getElementById("chatMessages");

  // Remove loading animation if present
  if (currentWaveDiv && chatMessages.contains(currentWaveDiv)) {
    chatMessages.removeChild(currentWaveDiv);
    currentWaveDiv = null;
  }

  // Clean up streaming message if present
  if (currentStreamingMessage) {
    if (chatMessages.contains(currentStreamingMessage)) {
      chatMessages.removeChild(currentStreamingMessage);
    }
    currentStreamingMessage = null;
  }

  // Ensure input animation is removed on error
  const inputWrapper = widgetShadowRoot.querySelector(".hvue-cb-input-wrapper");
  if (inputWrapper) {
    inputWrapper.classList.remove("hvue-cb-input-thinking");
  }

  chatMessages.appendChild(createMessageElement(errorMessage, "bot"));
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleRateLimitMessage(data) {
  const chatMessages = widgetShadowRoot.getElementById("chatMessages");
  const limit = Number(data.limit);
  const windowSeconds = Number(data.window_seconds);
  const minutes = Number.isFinite(windowSeconds)
    ? Math.ceil(windowSeconds / 60)
    : null;

  let message = "Rate limit reached. Please wait and try again.";

  if (Number.isFinite(limit) && Number.isFinite(windowSeconds)) {
    message = `Rate limit reached: ${limit} messages per ${windowSeconds >= 3600 && windowSeconds % 3600 === 0
      ? `${windowSeconds / 3600} hour`
      : `${minutes} minute(s)`
      } for this session. Please wait and try again.`;
  } else if (typeof data.error === "string" && data.error.trim()) {
    message = data.error.trim();
  }

  // Ensure input animation is removed on rate limit message
  const inputWrapper = widgetShadowRoot.querySelector(".hvue-cb-input-wrapper");
  if (inputWrapper) {
    inputWrapper.classList.remove("hvue-cb-input-thinking");
  }

  chatMessages.appendChild(createMessageElement(message, "bot", "rate-limit"));
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

window.toggleChat = function () {
  const chatContainer = widgetShadowRoot.getElementById("chatContainer");
  const chatMessages = widgetShadowRoot.getElementById("chatMessages");
  const toggleButton = widgetShadowRoot.getElementById("chatToggleBtn");
  const isFirstOpen =
    chatContainer.style.display === "none" ||
    chatContainer.style.display === "";

  if (isFirstOpen) {
    chatContainer.style.display = "flex";
    chatContainer.classList.remove("hvue-cb-animating-out");
    chatContainer.classList.add("hvue-cb-animating-in");

    if (toggleButton) {
      toggleButton.classList.add("hvue-cb-toggle-hidden");
      hideTooltip();
    }
  } else {
    chatContainer.classList.remove("hvue-cb-animating-in");
    chatContainer.classList.add("hvue-cb-animating-out");

    if (toggleButton) {
      setTimeout(() => {
        toggleButton.classList.remove("hvue-cb-toggle-hidden");
      }, 250);
    }

    setTimeout(() => {
      chatContainer.style.display = "none";
    }, 300);
  }

  if (isFirstOpen) {
    // Initialize WebSocket connection when chat is first opened
    if (!websocket) {
      initializeWebSocket();
    }

    if (chatMessages.children.length === 0) {
      // Wait for chatbot details to load before showing welcome message
      if (chatbotDetailsLoaded && chatbotDetails) {
        const welcomeMessage =
          chatbotDetails.welcome_message ||
          "Hi! I'm your assistant. Feel free to ask me anything!";
        chatMessages.appendChild(
          createMessageElement(welcomeMessage, "bot", "welcome"),
        );
      } else {
        const welcomeMessage =
          "Hi! I'm your assistant. Feel free to ask me anything!";
        chatMessages.appendChild(
          createMessageElement(welcomeMessage, "bot", "welcome"),
        );
      }
      showSuggestedQuestions();
    }
  }

  if (chatContainer.style.display === "flex") {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
};

function showSuggestedQuestions() {
  const suggestedQuestionsDiv = widgetShadowRoot.querySelector(
    ".hvue-cb-suggested-questions",
  );
  if (suggestedQuestionsDiv) {
    suggestedQuestionsDiv.style.display = "block";
  }
}

function hideSuggestedQuestions() {
  const suggestedQuestionsDiv = widgetShadowRoot.querySelector(
    ".hvue-cb-suggested-questions",
  );
  if (suggestedQuestionsDiv) {
    suggestedQuestionsDiv.style.display = "none";
  }
}

window.createMessageElement = function (content, sender, type) {
  const messageDiv = document.createElement("div");
  messageDiv.className = `hvue-cb-message hvue-cb-${sender}`;
  if (type) {
    messageDiv.classList.add(`hvue-cb-${type}`);
  }

  const avatarDiv = document.createElement("div");
  avatarDiv.className = "hvue-cb-message-avatar";
  avatarDiv.innerHTML = sender === "bot" ? getBotIconSVG() : getUserIconSVG();

  const messageBubble = document.createElement("div");
  messageBubble.className = "hvue-cb-message-bubble";

  // Check if marked is available before using it
  let parsedContent = content;
  if (typeof marked !== "undefined" && marked.parse) {
    parsedContent = marked.parse(content);
  }

  if (sender === 'user') {
    messageBubble.innerHTML = `
      <div class="hvue-cb-message-content-wrapper">
        <div class="hvue-cb-message-content">${parsedContent}</div>
        <div class="hvue-cb-tick" title="Seen">${getDoubleTickSVG()}</div>
      </div>
    `;
  } else {
    messageBubble.innerHTML = parsedContent;
  }

  if (type === "welcome") {
    messageBubble.classList.add("hvue-cb-welcome-message");
  }

  // Order depends on CSS flex-direction, but appending both ensures they exist
  messageDiv.appendChild(avatarDiv);
  messageDiv.appendChild(messageBubble);
  return messageDiv;
};

// Create a new streaming message element
function createStreamingMessageElement() {
  const messageDiv = document.createElement("div");
  messageDiv.className = "hvue-cb-message hvue-cb-bot hvue-cb-streaming";

  const avatarDiv = document.createElement("div");
  avatarDiv.className = "hvue-cb-message-avatar hvue-cb-icon-pulse"; // Add pulse animation
  avatarDiv.innerHTML = getBotIconSVG();

  const messageBubble = document.createElement("div");
  messageBubble.className = "hvue-cb-message-bubble hvue-cb-streaming-content";
  messageBubble.dataset.rawText = ""; // Store raw text for markdown parsing

  messageDiv.appendChild(avatarDiv);
  messageDiv.appendChild(messageBubble);
  return messageDiv;
}

// Append a chunk to the streaming message with typing animation
function appendChunkToMessage(messageElement, chunk) {
  const messageContent = messageElement.querySelector(
    ".hvue-cb-streaming-content",
  );
  if (!messageContent) return;

  // Add characters to typing queue
  for (let char of chunk) {
    typingQueue.push(char);
  }

  // Start typing if not already typing
  if (!isTyping) {
    typeNextCharacter(messageContent);
  }
}

// Type characters one by one with delay
async function typeNextCharacter(messageContent) {
  if (isTyping) return; // Prevent multiple loops
  isTyping = true;

  while (typingQueue.length > 0) {
    const char = typingQueue.shift();

    // Append to raw text
    messageContent.dataset.rawText =
      (messageContent.dataset.rawText || "") + char;

    // Update display with plain text
    messageContent.textContent = messageContent.dataset.rawText;

    // Scroll to bottom
    const chatMessages = widgetShadowRoot.getElementById("chatMessages");
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Wait before next character
    await new Promise((resolve) => setTimeout(resolve, TYPING_SPEED));
  }

  isTyping = false;
}

// Finalize the streaming message with markdown parsing
async function finalizeStreamingMessage(messageElement, fullText) {
  const messageContent = messageElement.querySelector(
    ".hvue-cb-streaming-content",
  );
  if (!messageContent) return;

  // Wait for any remaining characters to finish typing
  while (typingQueue.length > 0 || isTyping) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  // Remove streaming class
  messageElement.classList.remove("hvue-cb-streaming");

  // Remove icon pulse
  const avatarDiv = messageElement.querySelector(".hvue-cb-message-avatar");
  if (avatarDiv) {
    avatarDiv.classList.remove("hvue-cb-icon-pulse");
  }

  // Parse markdown for final display
  if (typeof marked !== "undefined" && marked.parse) {
    messageContent.innerHTML = marked.parse(
      fullText || messageContent.dataset.rawText,
    );
  } else {
    // Fallback to plain text
    messageContent.textContent = fullText || messageContent.dataset.rawText;
  }

  // Clean up data attribute
  delete messageContent.dataset.rawText;

  // Clear typing queue for next message
  typingQueue = [];
  isTyping = false;
}

window.askSuggestedQuestion = function (question) {
  const input = widgetShadowRoot.getElementById("userInput");
  input.value = question;
  hideSuggestedQuestions();
  window.sendMessage();
};

window.sendMessage = async function () {
  const chatMessages = widgetShadowRoot.getElementById("chatMessages");
  const input = widgetShadowRoot.getElementById("userInput");
  const message = input.value.trim();

  if (!message) return;

  // Check if WebSocket is connected
  if (!websocket || websocket.readyState !== WebSocket.OPEN) {
    // Show a temporary "Reconnecting..." message instead of a permanent error
    const tempMessageId = "hvue-cb-reconnecting-" + Date.now();
    const tempMessage = document.createElement("div");
    tempMessage.id = tempMessageId;
    tempMessage.className = "hvue-cb-message hvue-cb-bot";

    const avatarDiv = document.createElement("div");
    avatarDiv.className = "hvue-cb-message-avatar";
    avatarDiv.innerHTML = getBotIconSVG();

    const messageBubble = document.createElement("div");
    messageBubble.className = "hvue-cb-message-bubble";
    messageBubble.style.color = "#666";
    messageBubble.style.fontStyle = "italic";
    messageBubble.textContent = "Reconnecting to server... Please try again in a moment.";

    tempMessage.appendChild(avatarDiv);
    tempMessage.appendChild(messageBubble);

    chatMessages.appendChild(tempMessage);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Remove the message after 3 seconds
    setTimeout(() => {
      const msg = widgetShadowRoot.getElementById(tempMessageId);
      if (msg && chatMessages.contains(msg)) {
        chatMessages.removeChild(msg);
      }
    }, 3000);

    // Try to reconnect
    initializeWebSocket();
    return;
  }

  hideSuggestedQuestions();
  chatMessages.appendChild(createMessageElement(message, "user"));
  input.value = "";

  // Start input animation
  const inputWrapper = widgetShadowRoot.querySelector(".hvue-cb-input-wrapper");
  if (inputWrapper) {
    inputWrapper.classList.add("hvue-cb-input-thinking");
  }

  // Show loading animation
  const waveDiv = document.createElement("div");
  waveDiv.className = "hvue-cb-message hvue-cb-bot";

  const waveContent = document.createElement("div");
  waveContent.className = "hvue-cb-message-bubble hvue-cb-wave-animation";
  waveContent.innerHTML = `
      <div class="hvue-cb-wave"></div>
      <div class="hvue-cb-wave"></div>
      <div class="hvue-cb-wave"></div>
    `;

  const botAvatarDiv = document.createElement("div");
  botAvatarDiv.className = "hvue-cb-message-avatar hvue-cb-icon-pulse";
  botAvatarDiv.innerHTML = getBotIconSVG();

  waveDiv.appendChild(botAvatarDiv);
  waveDiv.appendChild(waveContent);
  chatMessages.appendChild(waveDiv);
  currentWaveDiv = waveDiv;

  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    // Send message via WebSocket
    const messageData = {
      input: message,
    };

    // Include fingerprint data with the first message for security validation
    if (websocket.fingerprintData && !websocket.fingerprintSent) {
      messageData.fingerprint = websocket.fingerprintData;
      websocket.fingerprintSent = true;
    }

    websocket.send(JSON.stringify(messageData));
  } catch (error) {
    console.error("Error sending message:", error);
    handleWebSocketError("Error sending message. Please try again.");
  }
};

window.checkEnter = function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    window.sendMessage();
  }
};

async function fetchChatbotDetails() {
  if (!chatbotConfig || !chatbotConfig.chatbotId) {
    console.error("Chatbot configuration not available");
    chatbotDetailsLoaded = true;
    return;
  }

  const chatbotId = chatbotConfig.chatbotId;

  try {
    // console.log("Fetching chatbot details for ID:", chatbotId);

    const response = await fetch(
      `${API_BASE}/chatbot-details?chatbot-id=${chatbotId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    // console.log("Chatbot details received:", data);

    chatbotDetails = data;

    // Update chatbot name
    const titleElement = widgetShadowRoot.querySelector(".hvue-cb-header-title");
    if (titleElement && data?.agent_name) {
      titleElement.textContent = data.agent_name;
      //   console.log("Updated chatbot name to:", data.agent_name);
    }

    // Update welcome message if it exists in DOM
    const welcomeElement = widgetShadowRoot.querySelector(".hvue-cb-welcome-message");
    if (welcomeElement && data?.welcome_message) {
      welcomeElement.textContent = data.welcome_message;
      //   console.log("Updated welcome message to:", data.welcome_message);
    }

    // Update sample questions
    const sampleQuestions = [
      data?.sample_question_1,
      data?.sample_question_2,
    ].filter((q) => q && q.trim());
    const questionButtons = widgetShadowRoot.querySelectorAll(
      ".hvue-cb-question-button",
    );

    questionButtons.forEach((btn, index) => {
      if (sampleQuestions[index]) {
        const question = sampleQuestions[index];
        const escapedQuestion = question.replace(/'/g, "\\'");
        btn.textContent = question;
        btn.setAttribute(
          "onclick",
          `askSuggestedQuestion('${escapedQuestion}')`,
        );
        // console.log(`Updated question ${index + 1} to:`, question);
      }
    });

    chatbotDetailsLoaded = true;
  } catch (error) {
    console.error("Failed to fetch chatbot details:", error);
    chatbotDetailsLoaded = true;
  }
}

// Initialize when DOM is ready
function initializeChatbot() {
  //   console.log("Initializing chatbot...");

  // Apply theme customization immediately on init
  if (chatbotConfig && chatbotConfig.theme) {
    applyTheme(chatbotConfig.theme);
  }

  fetchChatbotDetails();

  // Show tooltip after delay
  tooltipTimeout = setTimeout(() => {
    // Only show if chat is not open
    const chatContainer = widgetShadowRoot.getElementById("chatContainer");
    if (!chatContainer || chatContainer.style.display === "none" || chatContainer.style.display === "") {
      showTooltip();
    }
  }, 6000); // 6 seconds delay
}

// Multiple initialization approaches to ensure it runs
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeChatbot);
} else {
  // DOM is already loaded
  initializeChatbot();
}

// Also try with window load as backup
window.addEventListener("load", function () {
  if (!chatbotDetailsLoaded) {
    // console.log("Retrying chatbot initialization on window load...");
    initializeChatbot();
  }
});

// Retry mechanism - try again after 2 seconds if not loaded
setTimeout(function () {
  if (!chatbotDetailsLoaded) {
    // console.log("Retrying chatbot details fetch after timeout...");
    fetchChatbotDetails();
  }
}, 2000);

// Clean up WebSocket connection when page unloads
window.addEventListener("beforeunload", function () {
  if (websocket) {
    websocket.close(1000, "Page unloading");
  }
});

// Add history functionality functions
// ========= THEME PREVIEW PANEL =========
let themePreviewState = {
  mode: "dark",
  primary: "#0066FF",
  secondary: "#FFFFFF",
  accent: "#40e0d0",
  headerBg: "#000000",
  botMsg: "#1a1a1a",
  userMsg: "#252525",
  glass: false,
};

// Snapshot of CSS vars before opening the panel (for cancel/reset)
let themeSnapshot = {};

function captureThemeSnapshot() {
  const hostEl = widgetShadowRoot.host;
  const cs = getComputedStyle(hostEl);
  themeSnapshot = {
    primary: cs.getPropertyValue("--hvue-primary").trim() || "#0066FF",
    secondary: cs.getPropertyValue("--hvue-secondary").trim() || "#FFFFFF",
    accent: cs.getPropertyValue("--hvue-accent").trim() || "#40e0d0",
    headerBg: cs.getPropertyValue("--hvue-header-bg").trim() || "#000000",
    botMsg: cs.getPropertyValue("--hvue-bot-msg-bg").trim() || "#1a1a1a",
    userMsg: cs.getPropertyValue("--hvue-user-msg-bg").trim() || "#252525",
    bg: cs.getPropertyValue("--hvue-bg").trim() || "#000000",
    text: cs.getPropertyValue("--hvue-text").trim() || "#ffffff",
    border: cs.getPropertyValue("--hvue-border").trim() || "#333333",
    botMsgText: cs.getPropertyValue("--hvue-bot-msg-text").trim() || "#e0e0e0",
    userMsgText: cs.getPropertyValue("--hvue-user-msg-text").trim() || "#ffffff",
    headerText: cs.getPropertyValue("--hvue-header-text").trim() || "#ffffff",
    inputBg: cs.getPropertyValue("--hvue-input-bg").trim() || "#1a1a1a",
    inputText: cs.getPropertyValue("--hvue-input-text").trim() || "#ffffff",
    glassBlur: cs.getPropertyValue("--hvue-glass-blur").trim() || "0px",
  };
}

// Determine current mode from background color
function detectCurrentMode() {
  const bg = themeSnapshot.bg || "#000000";
  // Simple heuristic: if bg is light → light mode
  const r = parseInt(bg.replace("#", "").substring(0, 2), 16);
  const g = parseInt(bg.replace("#", "").substring(2, 4), 16);
  const b = parseInt(bg.replace("#", "").substring(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b);
  return lum > 128 ? "light" : "dark";
}

window.showThemePreview = function () {
  const themeModal = widgetShadowRoot.getElementById("themeModal");
  if (!themeModal) return;

  // Capture current state for cancel/reset
  captureThemeSnapshot();

  // Sync UI from snapshot
  themePreviewState.primary = themeSnapshot.primary;
  themePreviewState.secondary = themeSnapshot.secondary;
  themePreviewState.accent = themeSnapshot.accent;
  themePreviewState.headerBg = themeSnapshot.headerBg;
  themePreviewState.botMsg = themeSnapshot.botMsg;
  themePreviewState.userMsg = themeSnapshot.userMsg;
  themePreviewState.mode = detectCurrentMode();
  themePreviewState.glass = themeSnapshot.glassBlur !== "0px";

  // Update color picker values
  syncPickersFromState();

  // Update mode toggle UI
  const modeDark = widgetShadowRoot.getElementById("modeDark");
  const modeLight = widgetShadowRoot.getElementById("modeLight");
  if (themePreviewState.mode === "light") {
    modeLight.classList.add("hvue-cb-active");
    modeDark.classList.remove("hvue-cb-active");
  } else {
    modeDark.classList.add("hvue-cb-active");
    modeLight.classList.remove("hvue-cb-active");
  }

  // Glass toggle
  const glassCheckbox = widgetShadowRoot.getElementById("toggleGlass");
  if (glassCheckbox) glassCheckbox.checked = themePreviewState.glass;

  // Update mini preview
  updateMiniPreview();

  themeModal.classList.add("hvue-cb-visible");
};

window.hideThemePreview = function () {
  const themeModal = widgetShadowRoot.getElementById("themeModal");
  if (themeModal) themeModal.classList.remove("hvue-cb-visible");

  // Revert to snapshot (cancel)
  restoreThemeSnapshot();
};

function syncPickersFromState() {
  const pickers = {
    primary: themePreviewState.primary,
    secondary: themePreviewState.secondary,
    accent: themePreviewState.accent,
    headerBg: themePreviewState.headerBg,
    botMsg: themePreviewState.botMsg,
    userMsg: themePreviewState.userMsg,
  };

  Object.entries(pickers).forEach(([key, val]) => {
    const id = key.charAt(0).toUpperCase() + key.slice(1);
    const picker = widgetShadowRoot.getElementById("picker" + id);
    const hex = widgetShadowRoot.getElementById("hex" + id);
    if (picker) picker.value = normalizeHex(val);
    if (hex) hex.textContent = val.toUpperCase();
  });
}

function normalizeHex(color) {
  // Ensure color is a valid 7-char hex for the input[type=color]
  if (!color || !color.startsWith("#")) return "#000000";
  color = color.replace(/\s/g, "");
  if (color.length === 4) {
    // #ABC → #AABBCC
    return "#" + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
  }
  if (color.length === 7) return color;
  return "#000000";
}

window.onColorChange = function (colorKey, value) {
  themePreviewState[colorKey] = value;

  // Update hex label
  const id = colorKey.charAt(0).toUpperCase() + colorKey.slice(1);
  const hex = widgetShadowRoot.getElementById("hex" + id);
  if (hex) hex.textContent = value.toUpperCase();

  // Live update CSS variables on the widget
  liveUpdateTheme();

  // Update mini preview
  updateMiniPreview();
};

window.setThemeMode = function (mode) {
  themePreviewState.mode = mode;

  const modeDark = widgetShadowRoot.getElementById("modeDark");
  const modeLight = widgetShadowRoot.getElementById("modeLight");

  if (mode === "light") {
    modeLight.classList.add("hvue-cb-active");
    modeDark.classList.remove("hvue-cb-active");
  } else {
    modeDark.classList.add("hvue-cb-active");
    modeLight.classList.remove("hvue-cb-active");
  }

  // Apply mode preset, then re-apply user color overrides
  liveUpdateTheme();

  // Re-read current colors from the computed style (mode changes defaults)
  setTimeout(() => {
    const hostEl = widgetShadowRoot.host;
    const cs = getComputedStyle(hostEl);
    themePreviewState.headerBg = cs.getPropertyValue("--hvue-header-bg").trim();
    themePreviewState.botMsg = cs.getPropertyValue("--hvue-bot-msg-bg").trim();
    themePreviewState.userMsg = cs.getPropertyValue("--hvue-user-msg-bg").trim();
    syncPickersFromState();
    updateMiniPreview();
  }, 50);
};

window.onGlassToggle = function (checked) {
  themePreviewState.glass = checked;
  liveUpdateTheme();
};

function liveUpdateTheme() {
  const hostEl = widgetShadowRoot.host;

  // Apply mode preset first
  if (themePreviewState.mode === "light") {
    Object.entries(LIGHT_MODE_VARS).forEach(([prop, val]) => {
      hostEl.style.setProperty(prop, val);
    });
  } else {
    // Reset to dark defaults — clear all inline styles, let :host CSS vars take effect
    // We need to explicitly set dark defaults since inline styles from light mode persist
    const darkDefaults = {
      "--hvue-bg": "#000000",
      "--hvue-bg-elevated": "#1a1a1a",
      "--hvue-bg-hover": "#252525",
      "--hvue-border": "#333333",
      "--hvue-border-hover": "#555555",
      "--hvue-text": "#ffffff",
      "--hvue-text-muted": "#aaaaaa",
      "--hvue-text-dim": "#666666",
      "--hvue-header-bg": "#000000",
      "--hvue-header-text": "#ffffff",
      "--hvue-header-subtitle": "rgba(255, 255, 255, 0.6)",
      "--hvue-footer-bg": "#000000",
      "--hvue-footer-text": "#555555",
      "--hvue-footer-link": "#aaaaaa",
      "--hvue-bot-msg-bg": "#1a1a1a",
      "--hvue-bot-msg-text": "#e0e0e0",
      "--hvue-user-msg-bg": "#252525",
      "--hvue-user-msg-text": "#ffffff",
      "--hvue-msg-border": "#333333",
      "--hvue-input-bg": "#1a1a1a",
      "--hvue-input-text": "#ffffff",
      "--hvue-input-placeholder": "#666666",
      "--hvue-input-focus-bg": "#252525",
      "--hvue-input-focus-border": "#555555",
      "--hvue-send-btn-bg": "#ffffff",
      "--hvue-send-btn-text": "#000000",
      "--hvue-send-btn-hover": "#e0e0e0",
      "--hvue-toggle-bg": "#000000",
      "--hvue-toggle-hover": "#1a1a1a",
      "--hvue-toggle-border": "#333333",
      "--hvue-tooltip-bg": "#000000",
      "--hvue-tooltip-text": "#ffffff",
      "--hvue-tooltip-border": "#333333",
      "--hvue-container-bg": "#000000",
    };
    Object.entries(darkDefaults).forEach(([prop, val]) => {
      hostEl.style.setProperty(prop, val);
    });
  }

  // Apply user color overrides on top
  hostEl.style.setProperty("--hvue-primary", themePreviewState.primary);
  hostEl.style.setProperty("--hvue-secondary", themePreviewState.secondary);
  hostEl.style.setProperty("--hvue-accent", themePreviewState.accent);
  hostEl.style.setProperty("--hvue-header-bg", themePreviewState.headerBg);
  hostEl.style.setProperty("--hvue-bot-msg-bg", themePreviewState.botMsg);
  hostEl.style.setProperty("--hvue-user-msg-bg", themePreviewState.userMsg);

  // Glass effect
  if (themePreviewState.glass) {
    hostEl.style.setProperty("--hvue-glass-blur", "20px");
    const baseBg = getComputedStyle(hostEl).getPropertyValue("--hvue-bg").trim() || "#000000";
    hostEl.style.setProperty("--hvue-container-bg", hexToRgba(baseBg, 0.85));
  } else {
    hostEl.style.setProperty("--hvue-glass-blur", "0px");
    hostEl.style.setProperty("--hvue-container-bg", getComputedStyle(hostEl).getPropertyValue("--hvue-bg").trim());
  }
}

function updateMiniPreview() {
  const previewHeader = widgetShadowRoot.getElementById("previewHeader");
  const previewBody = widgetShadowRoot.getElementById("previewBody");
  const previewBotBubble = widgetShadowRoot.getElementById("previewBotBubble");
  const previewUserBubble = widgetShadowRoot.getElementById("previewUserBubble");
  const previewInput = widgetShadowRoot.getElementById("previewInput");
  if (!previewHeader) return;

  const hostEl = widgetShadowRoot.host;
  const cs = getComputedStyle(hostEl);

  // Header
  previewHeader.style.background = themePreviewState.headerBg;
  previewHeader.style.color = cs.getPropertyValue("--hvue-header-text").trim();

  // Body
  previewBody.style.background = cs.getPropertyValue("--hvue-bg").trim();

  // Bot bubble
  previewBotBubble.style.background = themePreviewState.botMsg;
  previewBotBubble.style.color = cs.getPropertyValue("--hvue-bot-msg-text").trim();
  previewBotBubble.style.border = "1px solid " + cs.getPropertyValue("--hvue-border").trim();

  // User bubble
  previewUserBubble.style.background = themePreviewState.userMsg;
  previewUserBubble.style.color = cs.getPropertyValue("--hvue-user-msg-text").trim();
  previewUserBubble.style.border = "1px solid " + cs.getPropertyValue("--hvue-border").trim();

  // Input
  previewInput.style.background = cs.getPropertyValue("--hvue-input-bg").trim();
  previewInput.style.color = cs.getPropertyValue("--hvue-input-placeholder").trim();
  previewInput.style.borderColor = cs.getPropertyValue("--hvue-border").trim();
}

window.applyThemePreview = function () {
  // Close the modal — changes are already live on the widget
  const themeModal = widgetShadowRoot.getElementById("themeModal");
  if (themeModal) themeModal.classList.remove("hvue-cb-visible");

  console.log("✓ Theme finalized:", JSON.stringify(themePreviewState, null, 2));
};

window.resetThemePreview = function () {
  // Restore all snapshot values and re-render
  restoreThemeSnapshot();

  // Re-sync the preview state from snapshot
  themePreviewState.primary = themeSnapshot.primary;
  themePreviewState.secondary = themeSnapshot.secondary;
  themePreviewState.accent = themeSnapshot.accent;
  themePreviewState.headerBg = themeSnapshot.headerBg;
  themePreviewState.botMsg = themeSnapshot.botMsg;
  themePreviewState.userMsg = themeSnapshot.userMsg;
  themePreviewState.mode = detectCurrentMode();
  themePreviewState.glass = themeSnapshot.glassBlur !== "0px";

  syncPickersFromState();
  updateMiniPreview();

  // Re-sync mode toggle
  const modeDark = widgetShadowRoot.getElementById("modeDark");
  const modeLight = widgetShadowRoot.getElementById("modeLight");
  if (themePreviewState.mode === "light") {
    modeLight.classList.add("hvue-cb-active");
    modeDark.classList.remove("hvue-cb-active");
  } else {
    modeDark.classList.add("hvue-cb-active");
    modeLight.classList.remove("hvue-cb-active");
  }

  // Re-sync glass toggle
  const glassCheckbox = widgetShadowRoot.getElementById("toggleGlass");
  if (glassCheckbox) glassCheckbox.checked = themePreviewState.glass;
};

function restoreThemeSnapshot() {
  const hostEl = widgetShadowRoot.host;

  // Restore all inline style properties from snapshot
  hostEl.style.setProperty("--hvue-primary", themeSnapshot.primary);
  hostEl.style.setProperty("--hvue-secondary", themeSnapshot.secondary);
  hostEl.style.setProperty("--hvue-accent", themeSnapshot.accent);
  hostEl.style.setProperty("--hvue-header-bg", themeSnapshot.headerBg);
  hostEl.style.setProperty("--hvue-bot-msg-bg", themeSnapshot.botMsg);
  hostEl.style.setProperty("--hvue-user-msg-bg", themeSnapshot.userMsg);
  hostEl.style.setProperty("--hvue-bg", themeSnapshot.bg);
  hostEl.style.setProperty("--hvue-text", themeSnapshot.text);
  hostEl.style.setProperty("--hvue-border", themeSnapshot.border);
  hostEl.style.setProperty("--hvue-bot-msg-text", themeSnapshot.botMsgText);
  hostEl.style.setProperty("--hvue-user-msg-text", themeSnapshot.userMsgText);
  hostEl.style.setProperty("--hvue-header-text", themeSnapshot.headerText);
  hostEl.style.setProperty("--hvue-input-bg", themeSnapshot.inputBg);
  hostEl.style.setProperty("--hvue-input-text", themeSnapshot.inputText);
  hostEl.style.setProperty("--hvue-glass-blur", themeSnapshot.glassBlur);
  hostEl.style.setProperty("--hvue-container-bg", themeSnapshot.bg);
}

window.showHistory = async function () {
  const historyModal = widgetShadowRoot.getElementById("historyModal");
  const historyContent = widgetShadowRoot.getElementById("historyContent");

  // Show modal
  historyModal.classList.add("hvue-cb-visible");

  // Reset pagination state
  historyPage = 1;
  historyLoading = false;
  historyHasMore = true;
  allHistoryMessages = [];

  // Create container structure
  historyContent.innerHTML = `
    <div class="hvue-cb-loading-more" id="loadingIndicator">
      <div class="hvue-cb-loading-spinner"></div>
      Loading chat history...
    </div>
    <div class="hvue-cb-history-messages-container" id="historyMessagesContainer">
    </div>
  `;

  // Add scroll listener for lazy loading
  historyContent.addEventListener("scroll", handleHistoryScroll);

  try {
    await fetchChatHistoryPage();
  } catch (error) {
    console.error("Error loading chat history:", error);
    widgetShadowRoot.getElementById("loadingIndicator").innerHTML =
      '<div class="hvue-cb-no-history">Failed to load chat history. Please try again.</div>';
  }
};

window.hideHistory = function () {
  const historyModal = widgetShadowRoot.getElementById("historyModal");
  const historyContent = widgetShadowRoot.getElementById("historyContent");

  historyModal.classList.remove("hvue-cb-visible");

  // Remove scroll listener
  historyContent.removeEventListener("scroll", handleHistoryScroll);

  // Reset state
  historyPage = 1;
  historyLoading = false;
  historyHasMore = true;
  allHistoryMessages = [];
};

function handleHistoryScroll() {
  const historyContent = widgetShadowRoot.getElementById("historyContent");

  // Check if user scrolled to top (for loading older messages)
  if (historyContent.scrollTop === 0 && historyHasMore && !historyLoading) {
    loadMoreHistory();
  }
}

async function loadMoreHistory() {
  if (historyLoading || !historyHasMore) return;

  historyLoading = true;
  historyPage++;

  // Show loading indicator at top
  const loadingIndicator = widgetShadowRoot.getElementById("loadingIndicator");
  loadingIndicator.innerHTML = `
    <div class="hvue-cb-loading-spinner"></div>
    Loading older messages...
  `;
  loadingIndicator.style.display = "block";

  try {
    await fetchChatHistoryPage();
  } catch (error) {
    console.error("Error loading more history:", error);
    loadingIndicator.innerHTML = "Failed to load older messages.";
    setTimeout(() => {
      loadingIndicator.style.display = "none";
    }, 3000);
  }

  historyLoading = false;
}

async function fetchChatHistoryPage() {
  if (!chatbotConfig || !chatbotConfig.apiKey || !chatbotConfig.chatbotId) {
    throw new Error("Chatbot configuration not available");
  }

  const apiKey = chatbotConfig.apiKey;
  const chatbotId = chatbotConfig.chatbotId;

  // Get browser_id (persistent across all sessions)
  const browserId = localStorage.getItem("browser_id");

  if (!browserId) {
    widgetShadowRoot.getElementById("historyContent").innerHTML =
      '<div class="hvue-cb-no-history">No chat history available.</div>';
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE}/chat-history?browser-id=${encodeURIComponent(
        browserId,
      )}&page=${historyPage}&limit=20`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "chatbot-id": chatbotId,
        },
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Update pagination state
    historyHasMore = data.pagination.has_more;

    // Add new messages to the beginning of array (since we fetch newest first)
    allHistoryMessages = [...data.messages, ...allHistoryMessages];

    displayChatHistory();
  } catch (error) {
    console.error("Error fetching chat history:", error);
    throw error;
  }
}

// Display chat history in the modal
function displayChatHistory() {
  const historyContainer = widgetShadowRoot.getElementById("historyMessagesContainer");
  const loadingIndicator = widgetShadowRoot.getElementById("loadingIndicator");

  if (!allHistoryMessages || allHistoryMessages.length === 0) {
    historyContainer.innerHTML =
      '<div class="hvue-cb-no-history">No chat history available for this session.</div>';
    loadingIndicator.style.display = "none";
    return;
  }

  // Store current scroll position
  const historyContent = widgetShadowRoot.getElementById("historyContent");
  const currentScrollHeight = historyContent.scrollHeight;
  const currentScrollTop = historyContent.scrollTop;

  // Sort messages chronologically (oldest first for display)
  const sortedMessages = [...allHistoryMessages].reverse();

  // Group messages by session, then by date
  const messagesBySession = {};

  sortedMessages.forEach((message) => {
    const sessionId = message.session_id || "unknown";
    if (!messagesBySession[sessionId]) {
      messagesBySession[sessionId] = [];
    }
    messagesBySession[sessionId].push(message);
  });

  // Create HTML for grouped messages
  let historyHTML = "";
  let isFirstSession = true;

  Object.keys(messagesBySession).forEach((sessionId) => {
    const sessionMessages = messagesBySession[sessionId];

    // Get session start time (first message in this session)
    const sessionStartTime = new Date(
      sessionMessages[0].created_at + "Z",
    ).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    // Group messages within this session by date
    const messagesByDate = {};

    sessionMessages.forEach((message) => {
      // Parse UTC timestamp and convert to local time
      const messageDate = new Date(message.created_at + "Z"); // Add 'Z' to ensure UTC parsing
      const dateKey = messageDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      if (!messagesByDate[dateKey]) {
        messagesByDate[dateKey] = [];
      }

      messagesByDate[dateKey].push(message);
    });

    // Show date separator with session time for first date in session
    let isFirstDateInSession = true;
    Object.keys(messagesByDate).forEach((dateKey) => {
      if (isFirstDateInSession && !isFirstSession) {
        // Add session start time to date separator
        historyHTML += `
          <div class="hvue-cb-date-separator hvue-cb-session-start">
            <span class="hvue-cb-date-separator-text">${dateKey} • ${sessionStartTime}</span>
          </div>
        `;
        isFirstDateInSession = false;
      } else {
        historyHTML += `
          <div class="hvue-cb-date-separator">
            <span class="hvue-cb-date-separator-text">${dateKey}</span>
          </div>
        `;
        if (isFirstDateInSession) isFirstDateInSession = false;
      }
      isFirstSession = false;

      messagesByDate[dateKey].forEach((message) => {
        // Parse UTC timestamp and convert to local time
        const messageDate = new Date(message.created_at + "Z"); // Add 'Z' to ensure UTC parsing
        const messageTime = messageDate.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });

        // Parse markdown for bot messages, escape HTML for user messages
        let messageContent;
        if (message.sender === "bot") {
          // Use marked.js to parse markdown for bot messages
          if (typeof marked !== "undefined" && marked.parse) {
            messageContent = marked.parse(message.message);
          } else {
            // Fallback if marked is not available
            messageContent = escapeHtml(message.message);
          }
        } else {
          // Escape HTML for user messages
          messageContent = escapeHtml(message.message);
        }

        // Create products HTML if products exist
        let productsHTML = "";
        if (
          message.products &&
          Array.isArray(message.products) &&
          message.products.length > 0
        ) {
          productsHTML = '<div class="hvue-cb-history-products-container">';
          message.products.forEach((product) => {
            const discountPercentage =
              product.actual_price && product.discount_price
                ? Math.round(
                  ((product.actual_price - product.discount_price) /
                    product.actual_price) *
                  100,
                )
                : 0;

            const purchaseLink =
              product.direct_purchase_link || product.purchase_link || "#";
            const displayPrice = product.discount_price || product.actual_price;

            productsHTML += `
            <div class="hvue-cb-history-product-card">
              ${product.image
                ? `<img src="${product.image}" alt="${product.name}" class="hvue-cb-history-product-image" onerror="this.style.display='none';" />`
                : ""
              }
              <div class="hvue-cb-history-product-info">
                <h4 class="hvue-cb-history-product-name">${product.name || "Product"}</h4>
                ${product.description
                ? `<p class="hvue-cb-history-product-description">${product.description.substring(0, 100)}${product.description.length > 100 ? "..." : ""}</p>`
                : ""
              }
                ${displayPrice
                ? `<div class="hvue-cb-history-product-price">
                      ${product.discount_price
                  ? `<span class="hvue-cb-history-price-current">₹${product.discount_price}</span>`
                  : `<span class="hvue-cb-history-price-current">₹${product.actual_price}</span>`
                }
                      ${product.actual_price &&
                  product.discount_price &&
                  product.actual_price !== product.discount_price
                  ? `<span class="hvue-cb-history-price-original">₹${product.actual_price}</span>`
                  : ""
                }
                      ${discountPercentage > 0
                  ? `<span class="hvue-cb-history-discount-badge">${discountPercentage}% OFF</span>`
                  : ""
                }
                    </div>`
                : ""
              }
                <a href="${purchaseLink}" target="_blank" class="hvue-cb-history-product-link">
                  ${product.direct_purchase_link ? "Buy Now" : "View Product"} →
                </a>
              </div>
            </div>
          `;
          });
          productsHTML += "</div>";
        }

        const avatarSVG = message.sender === "bot" ? getBotIconSVG() : getUserIconSVG();

        historyHTML += `
        <div class="hvue-cb-message hvue-cb-${message.sender}">
          <div class="hvue-cb-message-avatar">${avatarSVG}</div>
          <div class="hvue-cb-message-bubble">
            <div>${messageContent}</div>
            ${productsHTML}
            <div class="hvue-cb-history-message-time" style="font-size: 10px; color: #666; margin-top: 4px; text-align: right;">${messageTime}</div>
          </div>
        </div>
      `;
      });
    });
  });

  historyContainer.innerHTML = historyHTML;

  // Handle loading indicator
  if (historyHasMore) {
    loadingIndicator.style.display = "none";
  } else {
    loadingIndicator.innerHTML =
      '<div class="hvue-cb-end-of-history">No more messages</div>';
    loadingIndicator.style.display = "block";
  }

  // Restore scroll position (maintain position when loading older messages)
  if (historyPage > 1) {
    const newScrollHeight = historyContent.scrollHeight;
    const scrollDifference = newScrollHeight - currentScrollHeight;
    historyContent.scrollTop = currentScrollTop + scrollDifference;
  } else {
    // For first load, scroll to bottom
    historyContent.scrollTop = historyContent.scrollHeight;
  }
}

// Add visibility listeners to proactively reconnect when the user returns to the tab
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    // Check if widget is initialized and chat is currently open
    if (typeof widgetShadowRoot !== "undefined" && widgetShadowRoot) {
      const chatContainer = widgetShadowRoot.getElementById("chatContainer");
      if (chatContainer && chatContainer.style.display === "flex") {
        if (!websocket || websocket.readyState !== WebSocket.OPEN) {
          console.log("Tab became visible, reconnecting WebSocket...");
          initializeWebSocket();
        }
      }
    }
  }
});

// Reconnect on network recovery
window.addEventListener("online", () => {
  if (typeof widgetShadowRoot !== "undefined" && widgetShadowRoot) {
    const chatContainer = widgetShadowRoot.getElementById("chatContainer");
    if (chatContainer && chatContainer.style.display === "flex") {
      if (!websocket || websocket.readyState !== WebSocket.OPEN) {
        console.log("Network online, reconnecting WebSocket...");
        initializeWebSocket();
      }
    }
  }
});

// Helper function to escape HTML
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };

  return text.replace(/[&<>"']/g, function (m) {
    return map[m];
  });
}