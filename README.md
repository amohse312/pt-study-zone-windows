# PT Study Zone — Windows

تطبيق ويندوز لمنصة [PT Study Zone](https://ptstudyzone.alwaysdata.net): نافذة تطبيق حقيقية من غير أي واجهة متصفح، بتفتح المنصة نفسها بكل محتواها (المحاضرات، الفيديوهات، عارض الملفات، خطتي، التحدي، المكتبة)، والدخول بيفضل محفوظ بعد ما تقفل التطبيق.

## التحميل

من صفحة [Releases](https://github.com/amohse312/pt-study-zone-windows/releases/latest):

- **PT-Study-Zone-1.0.0-setup.exe** — المثبّت (الاختيار الأساسي)، بيعمل اختصار على الديسك توب وقائمة ابدأ.
- **PT-Study-Zone-1.0.0-portable.exe** — ملف واحد، دبل كليك وشغّال، مش محتاج تثبيت.

أول تشغيل ويندوز هيظهر تحذير **Windows protected your PC** لأن الملف مش موقّع: دوس **More info** ثم **Run anyway**.

## ملاحظات

- ويندوز 10 وأحدث.
- مفيش قوائم ولا شريط عنوان ولا أدوات مطوّر.
- تحميل أي PDF بيروح فولدر Downloads تلقائي، وفيديوهات درايف بتفتح في نافذة جوه التطبيق.
- اختصارات: F5 تحديث، Alt+يسار/يمين رجوع وتقدّم، Ctrl + / - تصغير وتكبير، F11 ملء الشاشة.

## البناء

- Electron + electron-builder.
- GitHub Actions (windows-latest) بيبني الملفين على كل push.
