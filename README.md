# PT Study Zone — Windows

تطبيق ويندوز للمنصة: نفس المحتوى اللي على https://ptstudyzone.alwaysdata.net
بيشتغل من غير متصفح، النافذة اسمها "PT Study Zone"، والدخول بيفضل محفوظ بعد القفل.

## البناء

- Electron + electron-builder.
- GitHub Actions (windows-latest) بيطلع ملفين في dist/:
  - `PT-Study-Zone-<version>-portable.exe` — ملف واحد، دبل كليك وشغّال، مش محتاج تثبيت.
  - `PT-Study-Zone-<version>-setup.exe` — مثبّت عادي (اختصار على الديسك توب وقائمة ابدأ).
- الملفات مش موقّعة، فويندوز هيعرض SmartScreen أول مرة: More info ← Run anyway.

## تشغيل محلي

```
npm install
npm start
```
