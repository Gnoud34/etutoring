# eTutoring

## 🚀 Overview
eTutoring is an online learning management system designed to manage students and tutors. It provides real-time communication, course management, and scheduling functionalities.

## 📌 Features
- **User Roles:**
  - Admin
  - Tutor (Teacher)
  - Student

- **Core Functionalities:**
  - Tutors and Students management
  - Student attendance tracking
  - Homework assignments and submissions
  - Real-time chat between students and tutors (using Getstream.io)
  - Email notifications for tutor updates (using Nodemailer)
  - Online meeting integration (using Daily.co)

## 🛠 Tech Stack
- **Frontend:** Next.js 15.2.4 (App Router), React 18.2, Tailwind CSS, ShadCN UI
- **Backend:** Next.js API routes, Supabase, Prisma
- **Database & Object Storage:** Supabase
- **Messaging:** GetStream
- **Email Service:** Nodemailer & Larksuite (SMTP)
- **Meeting & Scheduling:** @react-big-calendar, Daily.co
- **Deployment:** Coolify (CI/CD from GitHub)

## 🚀 Getting Started

### 1️⃣ Prerequisites
- **Node.js** (v18+)
- **npm**
- **Supabase Account**
- **Resend API Key**

### 2️⃣ Installation
Clone the repository:
```
git clone https://github.com/Nabi188/etutoring.git
cd etutoring
```
Install dependencies
```
npm install
```
### 3️⃣ Configuration
Create a `.env` file in the root directory and add the required environment variables:
```
DATABASE_URL=your-supabase-url
RESEND_API_KEY=your-resend-api-key
```
### 4️⃣ Running the Project
Start the development server
```
npm run dev
```
The app will be available at `http://localhost:3000`

### 5️⃣ Database Setup
Run the following command to apply database migrations:
```
npx prisma migrate dev
```

### 6️⃣ Deployment with Coolify
This project is automatically deployed using Coolify with CI/CD from Github.

If you want to deploy this app on Vercel, add `prisma generate && prisma migrate deploy && next build` to the `vercel-build` script of the app
```
//package.json
{
  ...
  "scripts" {
    "vercel-build": "prisma generate && prisma migrate deploy && next build",
  }
  ...
}
```
or Overide Build command at Vercel Build & Developments Settings with `prisma generate && prisma migrate deploy && next build`

# 👨‍💻 Contributors
- [NGUYEN THAI BINH](https://github.com/Nabi188)
- [LO MINH TUAN](#)