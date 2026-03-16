# Buck or Two Plus Caledonia - PRD

## Problem Statement
Build a modern, mobile-first website for a retail store called "Buck or Two Plus Caledonia" specializing in online balloon ordering with in-store pickup and optional local delivery. Brand colors: Red, White, Royal Blue.

## Architecture
- **Backend**: FastAPI + MongoDB (Motor) on port 8001
- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI + Framer Motion on port 3000
- **Database**: MongoDB with collections: balloons, bundles, weights, ribbons, cart_items, orders, payment_transactions, gallery_images, contact_messages
- **Payment**: Stripe via emergentintegrations library
- **State**: Cart context with localStorage session + backend sync

## User Personas
1. **Local Parent** - Ordering balloons for a child's birthday
2. **Event Planner** - Bulk ordering for celebrations
3. **Walk-in Customer** - Browsing online before visiting store
4. **Store Owner** - Managing orders and gallery

## Core Requirements (Implemented)
- [x] Home page with animated floating balloons hero, "Why Order From Us", Store Highlights
- [x] Balloon catalog with 200 products, pagination, search, category filter
- [x] Each product: color selection, helium toggle, height info, add to cart
- [x] 4 Balloon bundles with customization (color, ribbon, number)
- [x] 20 Weights and 20 Ribbons selection grids
- [x] Cart with quantity controls, remove, clear
- [x] Checkout with customer info, pickup/delivery, date/time, Stripe payment
- [x] Payment success page with polling
- [x] Gallery page with category filters and image upload
- [x] Store Products page showcasing in-store items
- [x] Contact page with store info, hours, Google Maps, contact form
- [x] Responsive design for mobile/tablet/desktop
- [x] Professional Red/Blue/White brand styling

## What's Been Implemented (March 2026)
- Full-stack e-commerce site with 8 pages
- 200 balloon products seeded in database
- Cart system with session-based management
- Stripe payment integration (test mode)
- Balloon gallery with upload functionality
- Contact form with database storage
- All CRUD endpoints for balloons, bundles, weights, ribbons, cart, orders

## Prioritized Backlog
### P0 (Next)
- Connect real email service (SendGrid/Resend) for order confirmations
- PayPal integration as secondary payment option

### P1
- Admin panel for managing products (add/edit/delete balloons, update prices/images)
- Order management dashboard for store staff
- Real balloon product data (replace placeholders with actual products)

### P2
- Customer account system (order history, saved carts)
- SEO meta tags and Open Graph
- Google Analytics integration
- SMS order notifications
- Inventory management
