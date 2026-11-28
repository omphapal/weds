# Design notes

Direction: a handcrafted Maharashtrian wedding card rendered on screen — ivory paper, antique-gold foil linework, maroon ink, Paithani-style border bands, temple arch and lotus motifs, all in Marathi calligraphic type.

- **One memorable moment:** the opening screen. The temple arch draws itself, the Ganpati fades in, and tapping *आमंत्रण उघडा* starts the music and opens the invitation. Everything after it is deliberately quiet.
- **Two event cards, two moods:** Haldi in turmeric yellow with a marigold garland; the wedding in maroon with a gold Paithani border. Same structure, different atmosphere.
- **Mobile first:** the invitation is mostly opened from WhatsApp. Layout verified at 360, 375, 390 and 430 px; no horizontal scroll; 44–52 px touch targets; the music button respects the iPhone safe area.
- **Light on devices:** CSS transforms/opacity only, seven petals, one SVG stroke animation, no animation or scroll libraries, ~80 KB gzipped JavaScript. `prefers-reduced-motion` turns all motion off.
- **Typography:** no letter-spacing, no faux bold on the single-weight display face, generous line-height for Devanagari.
