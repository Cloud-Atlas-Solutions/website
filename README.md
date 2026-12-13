# Cloud Atlas Solutions — website starter

Open `index.html` in a browser to preview the site. No install or build step is needed. To preview it over HTTP, run `python -m http.server 8000 --bind 127.0.0.1` from this folder and open <http://127.0.0.1:8000/>.

| What to change | Where to edit |
| --- | --- |
| Homepage copy and section order | `index.html` |
| Case Studies content | `case-studies/index.html` |
| Colors, fonts, content width, and spacing | The design controls at the top of `resources/css/styles.css` |
| Layout and responsive rules | The labeled sections in `resources/css/styles.css` |
| Mobile menu, email copy, and animated globe | `resources/js/main.js` |
| Logos, photos, and the capabilities PDF | `resources/assets/` and `resources/docs/` |

Both pages have their own header and footer markup. Update both if you change the navigation or footer. The HTML under `resources/html/` is the original reference material; edit the two pages listed above for the preview.

In `resources/assets/photos/`, `photo-1.png` is John Harris and `photo-2.png` is Justin Fanning. Their captions are in the Team section of `index.html`.

The contact form is a preview and does not send anything. The contact email link works independently. Fonts load from Google Fonts when online, with local fallbacks.
