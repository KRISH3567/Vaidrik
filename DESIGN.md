---
version: 4.0
name: Vaidrik-BD-India-Civic-Medical
description: Medical verification portal modeled after BD India (https://www.bd.com/en-in) — crisp white canvas (#FFFFFF), soft neutral gray breaks (#F8F7F7), midnight navy capsule panels (#060A3D), vibrant BD Blue links/CTAs (#044ED7), signature BD Orange (#FF6E00), cornflower periwinkle search band (#9199D8), sharp 4px buttons, 0px top-accented cards, and Grade 3 minimal English.

colors:
  bd-navy: "#060A3D"
  bd-deep-navy: "#02052B"
  bd-blue: "#044ED7"
  bd-blue-hover: "#043BAB"
  bd-orange: "#FF6E00"
  bd-periwinkle: "#9199D8"
  canvas: "#FFFFFF"
  surface: "#FFFFFF"
  subtle: "#F8F7F7"
  inset: "#ECEEF2"
  ink-primary: "#060A3D"
  ink-secondary: "#2A3B4C"
  ink-muted: "#495B67"
  status-safe: "#007F3B"
  status-safe-bg: "#EEF8F2"
  status-safe-border: "#A8DBBE"
  status-caution: "#9A5409"
  status-caution-bg: "#FDF5E9"
  status-caution-border: "#ECCB96"
  status-flagged: "#D5281B"
  status-flagged-bg: "#FDF0EF"
  status-flagged-border: "#F3BEB9"
  border-hairline: "#D8D8D7"
  border-strong: "#AEB7BD"

typography:
  display:
    fontFamily: "'Newsreader Variable', Georgia, 'Times New Roman', serif"
    fontSize: 44px
    fontWeight: 500
    lineHeight: 1.08
    italicAccent: true
  body:
    fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  code-batch-price:
    fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif"
    fontVariantNumeric: "tabular-nums"

rules:
  do:
    - "Use minimal Grade 3 English across every heading, card, form label, and footer line."
    - "Mirror BD India curved #060A3D half-capsule hero paired with #FF6E00 sweep and bright aqua healthcare portrait."
    - "Anchor crisp #9199D8 centered search band immediately below hero, followed by sharp 4px top-accented cards."
  dont:
    - "Zero circular dot motifs (·, rounded-full), zero long paragraphs, zero horizontal overflow down to 320px."
