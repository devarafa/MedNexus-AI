# التشغيل على VS Code
افتحي الفولدر اللي فيه `package.json` وبعدين من Terminal:

    npm install
    copy .env.example .env        (على ماك: cp .env.example .env)

افتحي `.env` واكتبي `ADMIN_EMAIL` و `ADMIN_PASSWORD` (10 حروف على الأقل)، ثم:

    npm run dev

الموقع: http://localhost:5173  — ادخلي بإيميل الأدمن.

لو الذكاء الاصطناعي بطيء أو ظهرت رسالة "took too long": شغّلي `npm run check` — بيختبر الـ AI وNCBI ويقولك أيهم بيفشل وليه.
للسرعة: في `.env` خلّي `AI_PROVIDER=gemini` وحطي `GEMINI_API_KEY` (مزوّد pollinations المجاني بيسمح بطلب كل دقيقة تقريبًا).

# الرفع على Vercel
1. اعملي قاعدة بيانات على turso.tech وخدي الـ URL والـ token.
2. ارفعي المشروع على GitHub (من غير `.env`) واربطيه بـ Vercel.
3. في Settings ثم Environment Variables ضيفي: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PAYMENT_INFO`,
   `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `SOURCE_SIGNING_SECRET` (أي نص عشوائي طويل) وإعدادات الذكاء الاصطناعي من `.env.example`.
4. سيبي `CLIENT_ORIGIN` و `VITE_API_URL` فاضيين، ثم Deploy.
