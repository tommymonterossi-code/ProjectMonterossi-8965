# T-ScoutID AI Chat Design

## Goal
Add an always-available AI assistant for scouting/contact requests. It must feel like a premium FM-inspired control panel, not a generic chatbot.

## Tone
- Friendly
- Bilingual Italian + English
- Concise, helpful, confident
- Brand voice: T-ScoutID

## Visual direction
- Dark base: #0a0a0f / #07070e
- Lime accent: #a3e635
- Cyan secondary: #06b6d4
- Use subtle glow, thin borders, glassy surfaces
- Avoid rounded generic chat bubbles
- Prefer compact terminal/scouting-card styling

## UI behavior
- Fixed widget bottom-right on landing and dashboard
- Collapsible panel with:
  - assistant header
  - messages
  - prompt input
  - urgent flag when needed
- On urgent requests, show confirmation and trigger email notification

## Content behavior
- AI answers FAQs about scouting, reports, account access, and contact
- If message is urgent, route it to email
- Can classify intent into: FAQ, scouting request, partnership, support, urgent

## Motion
- Smooth panel expand/collapse
- Staggered message reveal
- Subtle pulse on the launcher button

## Notes
- Keep it lightweight and responsive
- Reuse existing landing/dashboard styling
- No audio
- No clutter
