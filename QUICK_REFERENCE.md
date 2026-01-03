# Trinity Attend - Quick Reference Card

## 🚀 Quick Commands

```bash
# Development
npm run dev              # Start dev server at http://localhost:3000
npm run build            # Build for production
npm run start            # Run production build

# Database
npm run db:push          # Push schema to database
npm run db:seed          # Seed database with sample data
npm run db:studio        # Open Prisma Studio

# Code Quality
npm run lint             # Run ESLint
```

---

## 🔑 Environment Variables - Quick Setup

### Step 1: Generate Secrets

```bash
# AUTH_SECRET (copy output)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# QR_CODE_SECRET (copy output)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 2: Get DATABASE_URL

1. Go to [neon.tech](https://neon.tech)
2. Sign up / Log in
3. Create new project
4. Copy connection string
5. Ensure it has `?sslmode=require` at the end

### Step 3: Create .env.local

```env
DATABASE_URL="postgresql://[user]:[pass]@[host]/[db]?sslmode=require"
AUTH_SECRET="[paste generated secret]"
BETTER_AUTH_SECRET="[paste generated secret]"
QR_CODE_SECRET="[paste generated secret]"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Trinity Attend"
NEXT_PUBLIC_ENABLE_GEOLOCATION="true"
NEXT_PUBLIC_MAX_DISTANCE_METERS="100"
```

---

## 📊 Demo Credentials

After running `npm run db:seed`:

### Teacher
- **Email**: `teacher@demo.com`
- **Password**: `Demo@1234`
- **Name**: Dr. Obabueki (HOD)
- **Department**: Computer Science

### Student
- **Matric Number**: `2022/1/12345`
- **Email**: `student@demo.com`
- **Password**: `Demo@1234`
- **Name**: Jane Smith
- **Session**: 2022/2026 (200L First Semester)

---

## 🎨 Install Shadcn UI Components

```bash
# Initialize (if needed)
npx shadcn@latest init

# Install all required components
npx shadcn@latest add button card input label form select dialog
npx shadcn@latest add dropdown-menu table tabs switch progress
npx shadcn@latest add avatar badge separator skeleton checkbox
```

---

## 📁 Project Structure

```
trinity-attend/
├── src/
│   ├── app/
│   │   ├   ├── (auth)/          # Login/Signup pages
│   │   ├── (dashboard)/     # Student/Teacher dashboards
│   │   ├── api/             # API routes
│   │   └── page.tsx         # Landing page
│   ├── components/
│   │   └── ui/              # Shadcn components
│   ├── lib/
│   │   ├── auth.ts          # Better Auth config
│   │   ├── db.ts            # Prisma client
│   │   ├── utils.ts         # Utilities
│   │   └── validations/     # Zod schemas
│   └── actions/             # Server actions
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── seed.ts              # Seed script
└── .env.local               # Environment variables
```

---

## 🔐 How QR Code System Works

### Teacher Side (Generate QR):
1. Select course and week
2. System gets teacher's location (lat/lng)
3. Generate QR code with:
   - Course ID
   - Week number
   - Teacher's location
   - Expiry time (10 min)
   - HMAC signature
4. Display QR code

### Student Side (Scan QR):
1. Request location permission
2. Scan QR code
3. System validates:
   - ✅ QR not expired
   - ✅ Valid signature
   - ✅ Student enrolled
   - ✅ Within 100m of teacher
4. Mark attendance

---

## 🗄️ Database Schema Overview

```
User
├── StudentProfile
│   ├── Faculty
│   ├── Department
│   └── Enrollment[]
│       └── AttendanceRecord[]
│
└── TeacherProfile
    ├── Faculty
    ├── Department
    └── CourseOffering[]
        ├── Course
        └── Enrollment[]
```

---

## 📝 Academic Logic

### Session Progression:

```
2022/2026 Programme Session
├── 100L First (2022/2023)
├── 100L Second (2022/2023)
├── 200L First (2023/2024)  ← Current
├── 200L Second (2023/2024)
├── 300L First (2024/2025)
├── 300L Second (2024/2025)
├── 400L First (2025/2026)
└── 400L Second (2025/2026) → Graduate
```

### Semester End:
- Teacher clicks "End Semester"
- All enrolled students auto-progress
- First → Second Semester (same level)
- Second → First Semester (next level)

---

## 🎯 Key Features to Implement

### Authentication ✅
- Student signup (matric number)
- Teacher signup (email)
- OAuth (Google, Apple)
- Email verification
- Password reset

### Student Dashboard 📝
- Course enrollment
- QR scanner
- Attendance viewing
- History & analytics
- Profile management

### Teacher Dashboard 📝
- Course creation
- QR generation
- Attendance marking
- Student management
- Analytics & reports

### Advanced Features 📝
- Excel/PDF export
- Email notifications
- Profile pictures
- Session transitions
- Geolocation validation

---

## 🐛 Troubleshooting

### Can't connect to database
```bash
# Check DATABASE_URL in .env.local
# Ensure Neon database is running
# Verify SSL mode
```

### Prisma errors
```bash
npx prisma generate
npm run db:push
```

### Module not found
```bash
rm -rf node_modules
npm install
```

### Type errors
- Restart TypeScript server (VS Code: Ctrl+Shift+P → "Restart TS Server")
- Run `npx prisma generate`

---

## 🚀 Deployment Checklist

### Before Deployment:
- [ ] All environment variables set
- [ ] Database migrated
- [ ] OAuth configured for production URLs
- [ ] Test build: `npm run build`
- [ ] Run on production: `npm start`

### Deployment:
- [ ] Push to GitHub
- [ ] Deploy to Vercel
- [ ] Add environment variables in Vercel
- [ ] Test production site

---

## 📞 API Endpoints

```
POST /api/auth/register    # Register user
POST /api/auth/login       # Login user
GET  /api/student/courses  # Get enrolled courses
POST /api/student/scan-qr  # Scan QR code
GET  /api/teacher/courses  # Get teaching courses
POST /api/teacher/qr       # Generate QR code
POST /api/teacher/attendance # Mark attendance
```

---

## 📱 Responsive Design

- Mobile first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Test on: Mobile, Tablet, Desktop
- Use Tailwind responsive classes: `md:`, `lg:`, etc.

---

## ✅ Definition of Done

Your app is complete when:
- ✅ Teachers can create courses and mark attendance
- ✅ Students can enroll and track attendance
- ✅ QR codes work with location validation
- ✅ Analytics show trends
- ✅ Data exports to Excel/PDF
- ✅ Email notifications sent
- ✅ Session transitions work
- ✅ Graduation workflow complete
- ✅ Responsive on all devices
- ✅ Deployed to production

---

**Keep this document handy as your quick reference!** 📌
