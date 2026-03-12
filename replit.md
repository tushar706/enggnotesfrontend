# EnggNotesHub

A React + Vite frontend application for engineering students to browse and study notes across multiple engineering branches.

## Tech Stack

- **Frontend**: React 18 + Vite 7
- **Styling**: Custom CSS (component-level)
- **State**: React useState/useEffect hooks
- **Image hosting**: Cloudinary (configured via browser localStorage in Admin panel)

## Architecture

Pure frontend SPA. Designed to connect to a Spring Boot backend API at `http://localhost:8080/api`, but falls back gracefully to local sample data (`src/data/database.js`) when the API is unavailable.

### Data Flow
- On load, `App.jsx` tries to fetch from the Spring Boot API (`/api/branches`)
- If the API fails, it falls back to `src/data/database.js` (normalized to match API shape)
- Admin panel operations (create/edit/delete) require the live Spring Boot API

## Project Structure

```
src/
  App.jsx                  # Root component, data loading & fallback logic
  main.jsx                 # React entry point
  index.css                # Global styles
  components/
    ReaderPage.jsx/.css    # Main reading view
    AdminPanel.jsx/.css    # Content management UI
    Header.jsx/.css        # Top navigation bar
    Sidebar.jsx/.css       # Topic sidebar
    TableOfContents.jsx/.css  # Right-side TOC
    Footer.jsx/.css        # Page footer
  context/
    ThemeContext.jsx       # Light/dark theme
  data/
    database.js            # Local sample data (fallback)
  hooks/
    useReadingProgress.js  # Scroll-based reading progress
  services/
    api.js                 # API client (Spring Boot at port 8080)
```

## Running Locally

The app runs on port 5000 via `npm run dev`. The Vite config is set to:
- Host: `0.0.0.0` (required for Replit preview)
- Port: `5000`
- `allowedHosts: true` (required for Replit proxy)

## Deployment

Configured as a **static** deployment:
- Build: `npm run build`
- Public dir: `dist`

## Admin Panel

Access via the "Admin" button in the header. Requires authentication against the Spring Boot backend. Features:
- Manage branches, chapters, topics, notes
- Cloudinary image upload integration
- JSON export of content
