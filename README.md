# EnggNotesHub ⚙️

Algomaster-style engineering notes — 3-column reader, dark/light mode, admin panel.

## ▶ Run locally

```bash
npm install
npm run dev
```
Then open: http://localhost:5173

## 🚀 Deploy to Vercel

```bash
npm run build
npx vercel --prod
```
Or drag the `dist/` folder to vercel.com

## 📁 File Structure

```
src/
├── main.jsx                      ← Vite entry
├── App.jsx                       ← Root (reader / admin switch)
├── index.css                     ← CSS variables (dark + light)
├── data/database.js              ← All notes content
├── context/ThemeContext.jsx      ← Dark/light state
├── hooks/useReadingProgress.js   ← Scroll % tracker
└── components/
    ├── Header.jsx / .css         ← Navbar + progress bar + theme toggle
    ├── Sidebar.jsx / .css        ← Left nav + completion tracker
    ├── TableOfContents.jsx / .css← Right "On this page" panel
    ├── ReaderPage.jsx / .css     ← 3-column layout
    └── AdminPanel.jsx / .css     ← Content management (password: admin123)
```

## ✏️ Formula syntax in notes

Inline:  `<span class="formula">ΔU = Q − W</span>`
Block:   `<div class="formula-block"><span class="formula">M = wL²/8</span></div>`
Tip box: `<div class="note-box">...</div>`
Example: `<div class="example-block"><div class="example-label">📝 Example</div>...</div>`

## ⚙️ Admin Panel
- Click "Admin" in header → Password: `admin123`
- Add/Edit/Delete branches, chapters, topics, notes
- Live preview of formulas while typing
- Export JSON for your backend

## 🎨 Change branch color
In `src/data/database.js` edit the `color` field per branch.
