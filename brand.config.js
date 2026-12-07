/* NAME PENDING — the one place the app's identity is set.
   Change name / latin / slug here, run `node build.mjs`, push.
   build.mjs regenerates: app.js (in-app strings), manifest.json,
   the <title> and apple title in index.html, and every icon size.
   brand.js reads the same file at runtime for the splash and header. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BRAND = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    name: 'سَكينة',
    latin: 'SAKINA',
    slug: 'sakina',
    /* two lines, exactly as dictated - never reworded */
    dedication: [
      'صدقة جارية على روح المرحوم بإذن ربه',
      'محمود أبو رحاب'
    ],
    description: 'المصحف والأذكار ومواقيت الصلاة',
    themeColor: '#0d2b4e',
    backgroundColor: '#081627',
    icon: {
      field: '#0b0b0d',
      gold: '#a8863c',
      scale: 0.30,
      maskableScale: 0.62
    },
    palette: [
      { id: '1', title: 'نهار أزرق', swatch: '#1f6fb2' },
      { id: '2', title: 'ليل أزرق', swatch: '#ffd84a' },
      { id: '3', title: 'أزرق قوي', swatch: '#0f4c81' }
    ]
  };
});
