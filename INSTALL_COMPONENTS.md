# Trinity Attend - Component Installation Script

## ✅ Step 1: Install Dependencies
Run this command first to get all packages including the new QR scanner:

```bash
npm install --legacy-peer-deps
```

## ✅ Step 2: Install Shadcn Components
Run this to add all UI components to your project:

```bash
npx shadcn@latest add dialog dropdown-menu table tabs switch progress avatar badge separator skeleton checkbox popover toast
```

## ✅ Step 3: Start Development Server
This will start your Next.js 16 + React 19 app with Tailwind v4:

```bash
npm run dev
```

---

**Note**: We switched to `@yudiel/react-qr-scanner` for better React 19 compatibility.
