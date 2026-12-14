# Kret4zx Link Tree

เว็บรวมลิงก์ (link-in-bio) สองภาษา ไทย/อังกฤษ ของ **Kret4zx (Bowie)** พร้อมหน้าแอดมินให้เจ้าของเว็บแก้โปรไฟล์ โซเชียล ลิงก์แนะนำ และแกลเลอรีได้เอง

- 🌐 หน้าเว็บ: https://kret4zx.vercel.app
- 🔐 หน้าแอดมิน: https://kret4zx.vercel.app/admin (เฉพาะเจ้าของเว็บ)

## Features
- หน้าเว็บ `/`: รูปปก, bio, ไอคอนโซเชียล, การ์ดลิงก์แนะนำ, แกลเลอรีรูป
- สลับภาษาไทย/อังกฤษ (จำภาษาที่เลือกไว้)
- หน้าแอดมิน `/admin`: ล็อกอินบัญชีเดียว แก้ได้ทุกส่วน อัปโหลดรูป (ย่อขนาดในเบราว์เซอร์ให้อัตโนมัติ)
- กดบันทึกแล้วหน้าเว็บอัปเดตภายในไม่กี่วินาที บนคอมมีตัวอย่างหน้าเว็บจริงให้ดูข้างๆ
- หน้าเว็บโหลดเร็ว เพราะสร้างไว้ล่วงหน้าและเก็บ cache

## Tech stack
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

- **Next.js + TypeScript** — ตัวเว็บและหน้าแอดมิน
- **Tailwind CSS** — หน้าตาและการจัดวาง
- **Supabase** — ฐานข้อมูล, เก็บรูป, ล็อกอินแอดมิน
- **Vercel** — deploy

## รันในเครื่อง
1. `npm install`
2. สร้างไฟล์ `.env.local` ใส่ค่าจาก Supabase / Vercel:
   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   CRON_SECRET=
   ```
3. `npm run dev` แล้วเปิด http://localhost:3000

## วิธีพัฒนา
โปรเจกต์นี้พัฒนาแบบ **AI-assisted development** (ใช้ AI เขียนโค้ดเป็นหลัก) เพื่อความโปร่งใส:
- **kxitta**: วางแผนและแบ่งงานเป็นใบงานทีละขั้น, ตัดสินใจเรื่องดีไซน์และขอบเขตงาน, ทดสอบทุกฟีเจอร์และทดสอบความปลอดภัยของงานหลังบ้านเอง, deploy และส่งมอบ
- **Gemini**: เขียนโค้ดตามใบงาน
- **Claude**: รีวิวโค้ดเทียบกับสเปก ชี้จุดที่ต้องแก้ และเขียนใบงาน

## เครดิต
- เจ้าของเว็บ: **Kret4zx (Bowie)** · Instagram: [@kret4zx](https://instagram.com/kret4zx)
- พัฒนาโดย **kxitta** · ติดต่อ Instagram: [@kxittamet.r](https://instagram.com/kxittamet.r)
