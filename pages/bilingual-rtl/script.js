// Urdu / English switch. Every translatable node has data-i18n="key" (text),
// data-i18n-aria-label="key" (accessible name) or is handled below. The
// choice is saved, and ?lang=en or ?lang=ur in the URL also works.
(function () {
  var STRINGS = {
    ur: {
      pageTitle: 'سائن ان | Urdu and English RTL login',
      skip: 'فارم پر جائیں',
      back: 'تمام ڈیزائن',
      dark: 'گہرا تھیم',
      brand: 'قلم',
      title: 'خوش آمدید',
      lead: 'اپنے اکاؤنٹ میں سائن ان کریں۔',
      email: 'ای میل',
      password: 'پاس ورڈ',
      forgot: 'پاس ورڈ بھول گئے؟',
      show: 'پاس ورڈ دکھائیں',
      remember: 'مجھے یاد رکھیں',
      submit: 'سائن ان کریں',
      new: 'نئے ہیں؟',
      create: 'اکاؤنٹ بنائیں',
      emailLabel: 'ای میل',
      passwordLabel: 'پاس ورڈ',
      switchTo: 'English',
      switchLang: 'en',
    },
    en: {
      pageTitle: 'Sign in | Urdu and English RTL login',
      skip: 'Skip to sign-in form',
      back: 'All designs',
      dark: 'Dark theme',
      brand: 'Qalam',
      title: 'Welcome back',
      lead: 'Sign in to your account.',
      email: 'Email',
      password: 'Password',
      forgot: 'Forgot password?',
      show: 'Show password',
      remember: 'Remember me',
      submit: 'Sign in',
      new: 'New here?',
      create: 'Create an account',
      emailLabel: 'email address',
      passwordLabel: 'password',
      switchTo: 'اردو',
      switchLang: 'ur',
    },
  };

  var MESSAGES = {
    ur: {
      required: 'براہ کرم اپنا {label} درج کریں۔',
      email: 'درست ای میل لکھیں، مثلاً name@example.com',
      minLength: 'کم از کم {min} حروف استعمال کریں۔',
      summaryOne: 'براہ کرم نشان زدہ خانہ درست کریں۔',
      summaryMany: 'براہ کرم {count} نشان زدہ خانے درست کریں۔',
      success: 'صرف ڈیمو: تفصیلات درست ہیں، مگر کچھ بھی بھیجا نہیں گیا۔',
    },
    en: {
      success: 'Demo only: the details look valid, but nothing was sent.',
    },
  };

  var html = document.documentElement;
  var toggle = document.getElementById('lang-toggle');
  var current = html.lang === 'en' ? 'en' : 'ur';
  var forms = AuthKit.boot({ form: { messages: MESSAGES[current] } });

  function apply(lang) {
    var t = STRINGS[lang];
    html.lang = lang;
    html.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.title = t.pageTitle;

    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (node) {
      node.textContent = t[node.getAttribute('data-i18n')];
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria-label]'), function (node) {
      node.setAttribute('aria-label', t[node.getAttribute('data-i18n-aria-label')]);
    });
    document.getElementById('email').setAttribute('data-label', t.emailLabel);
    document.getElementById('password').setAttribute('data-label', t.passwordLabel);

    toggle.textContent = t.switchTo;
    toggle.lang = t.switchLang;
    toggle.setAttribute('aria-label', lang === 'ur' ? 'Switch to English' : 'اردو میں دیکھیں');

    forms.forEach(function (form) { form.setMessages(MESSAGES[lang]); });
    current = lang;
    try { localStorage.setItem('lpc-lang', lang); } catch (e) { /* private mode */ }
  }

  toggle.addEventListener('click', function () {
    apply(current === 'ur' ? 'en' : 'ur');
  });

  apply(current);
})();
