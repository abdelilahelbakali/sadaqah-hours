# Sadaqah Hours Web App

Professional service matching platform connecting helpers with those in need.

## Setup

1. **Install dependencies:**
   ```bash
   cd apps/web
   npm install
   ```

2. **Environment variables:**
   Create `.env.local` with:
   ```
   NEXT_PUBLIC_API_BASE=http://localhost:3001
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   ```

3. **Development:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## Dev Authentication

For development testing, use browser console:
```javascript
// Beneficiary user
localStorage.setItem('devUserId', 'u_beneficiary_1')

// Professional users
localStorage.setItem('devUserId', 'u_pro_1')
localStorage.setItem('devUserId', 'u_pro_2')
```

## Key Features

- **Public Pages:** Landing page with CTAs, Help/FAQ with safeguarding info
- **Onboarding:** Role-based flow collecting preferences and offer details
- **Request Wizard:** Multi-step form with matching suggestions
- **Invites Management:** Accept/decline system for professionals
- **Booking System:** Timer interface with start/stop/complete flows
- **Credits Tracking:** Ledger and summary views
- **i18n Support:** English and Dutch translations
- **Responsive Design:** Mobile-first with Tailwind CSS

## Architecture

- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** + **shadcn/ui** for styling
- **Clerk** for authentication
- **React Query** for API state management
- **Sonner** for notifications

## File Structure

```
apps/web/
├── app/
│   ├── (public)/          # Public routes (landing, help)
│   ├── (auth)/            # Authenticated routes
│   └── layout.tsx         # Root layout with providers
├── components/
│   ├── ui/               # Reusable UI components (shadcn)
│   └── layout/           # Layout components (navbar)
├── lib/
│   ├── api.ts            # API client with typed endpoints
│   ├── i18n.ts           # Internationalization utilities
│   └── utils.ts          # Utility functions
├── i18n/
│   ├── en.json           # English translations
│   └── nl.json           # Dutch translations
└── styles/
    └── globals.css       # Global styles and design system
```

## Design System

Custom design tokens defined in `globals.css`:
- **Primary:** Deep ocean blue for trust and professionalism
- **Trust:** Green for positive actions and success
- **Ocean:** Bright blue for interactive elements
- **Gold:** Warm accent for highlights

Semantic color usage ensures consistent theming across light/dark modes.

## Deployment

```bash
npm run build
npm start
```

Built for Vercel deployment with automatic preview environments.