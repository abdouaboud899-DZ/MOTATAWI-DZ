# متطوع DZ — نسخة المرحلة الثانية

هذه نسخة تطوير مستقلة مبنية على نسخة المرحلة الأولى. لا تحتوي على ملف `.env` أو مجلد `node_modules` أو مجلد `dist` القديم.

## التشغيل على Windows / PowerShell

1. فك ضغط `MOTATAWI-DZ-SOURCE-STEP2.zip` داخل `D:\New folder (6)`.
2. انسخ ملف `.env` من مجلد المرحلة الأولى إلى جذر مجلد المرحلة الثانية، مع عدم مشاركة محتواه:

```powershell
Copy-Item "D:\New folder (6)\MOTATAWI-DZ-SOURCE-STEP1\MOTATAWI-DZ-ORIGINAL-RECOVERED\.env" "D:\New folder (6)\MOTATAWI-DZ-SOURCE-STEP2\.env"
```

3. انتقل إلى المشروع:

```powershell
cd "D:\New folder (6)\MOTATAWI-DZ-SOURCE-STEP2"
```

4. ثبّت الاعتماديات:

```powershell
npm ci
```

5. شغّل النسخة محلياً:

```powershell
npm run dev
```

6. بعد المعاينة، اختبر البناء:

```powershell
npm run build
```

## ملاحظات مهمة

- لا تنفذ نشر Cloudflare قبل نجاح `npm run build` ومراجعة الواجهة.
- لم يتم تعديل Supabase أو RLS أو Storage أو البيانات.
- أزرار لوحة المدير العام تظهر بعد نجاح التحقق من `is_super_admin`.
- إصلاح توقيعات دوال RPC في Supabase ما زال يحتاج دفعة مستقلة وموافقة صريحة؛ لذلك بعض عمليات الحذف/تغيير حالة الفرص في لوحة المدير قد تظل متأثرة بتعارض أنواع المعرّفات الموثق في سجل المشروع.
- تفاصيل التعديلات موجودة في `CHANGELOG-STEP2-AR.md`.
