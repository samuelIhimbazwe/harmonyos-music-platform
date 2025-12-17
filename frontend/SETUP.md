# Frontend Setup Guide

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

   The app will open at `http://localhost:3000`

## Tailwind CSS Configuration

Tailwind CSS is fully configured with:

- **Custom colors**: Primary (blue) and Secondary (purple) palettes
- **Custom animations**: fade-in, slide-up, pulse-slow
- **Utility classes**: Pre-built components like `.btn-primary`, `.card`, `.input-field`
- **Custom shadows**: Soft shadows and glow effects
- **Form styling**: Enhanced form inputs via `@tailwindcss/forms`

## Available Utility Classes

### Buttons
- `.btn-primary` - Primary gradient button (blue to purple)
- `.btn-secondary` - Secondary button with border

### Cards
- `.card` - Standard card with shadow and hover effect
- `.card-gradient` - Gradient card background

### Forms
- `.input-field` - Styled input with focus ring

### Badges
- `.badge` - Base badge style
- `.badge-success` - Green badge
- `.badge-warning` - Yellow badge
- `.badge-info` - Blue badge

### Other
- `.text-gradient` - Gradient text effect
- `.transition-smooth` - Smooth transitions
- `.glass` - Glass morphism effect
- `.scrollbar-thin` - Custom thin scrollbar

## Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:4000
```

## Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Demo Accounts

Use these accounts to test different roles:

- **Artist**: `luna@harmonyos.com` / `password123`
- **Producer**: `producer@harmonyos.com` / `password123`
- **Label**: `label@harmonyos.com` / `password123`
- **Admin**: `admin@harmonyos.com` / `password123`

