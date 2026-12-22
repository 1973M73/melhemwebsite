'use strict';

async function loadResearchLibrary() {

  const host = document.getElementById('research-library');
  if (!host) return;

  try {

    const res = await fetch('./research-data.json');
    if (!res.ok) throw Error('HTTP ' + res.status);

    const items = await res.json();

    const search = document.getElementById('publication-search');
    const filter = document.getElementById('publication-filter');
    const sort = document.getElementById('publication-sort');
    const count = document.getElementById('publication-count');

    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

    const categoryAr = {
      'GRC & Risk': 'الحوكمة والمخاطر والامتثال',
      'EGIA™': 'هندسة ذكاء الحوكمة',
      'Governance Psychology™': 'علم نفس الحوكمة',
      'MENTALITY': 'العقلية — فكّر مرتين',
      'AI Governance & Ethics': 'حوكمة الذكاء الاصطناعي والأخلاقيات',
      'AI Governance': 'حوكمة الذكاء الاصطناعي'
    };

    const sortLabels = {
      newest: ['الأحدث أولاً', 'Newest first'],
      oldest: ['الأقدم أولاً', 'Oldest first'],
      title: ['العنوان أبجدياً', 'Title A–Z']
    };

    // Populate publication categories
    [...new Set(items.map(x => x.category).filter(Boolean))]
      .sort()
      .forEach(c => {

        const option = document.createElement('option');
        option.value = c;
        option.textContent = c;
        filter.append(option);

      });


    function updateControls() {

      const ar = window.MS_LANG?.() === 'ar';

      [...filter.options].forEach(option => {

        if (option.value) {
          option.textContent = ar
            ? (categoryAr[option.value] || option.value)
            : option.value;
        } else {
          option.textContent = ar
            ? 'جميع فئات الأبحاث'
            : 'All research categories';
        }

      });

      [...sort.options].forEach(option => {

        const label = sortLabels[option.value];

        if (label) {
          option.textContent = label[ar ? 0 : 1];
        }

      });

    }


    // Active framework filter
    let activeFramework = '';


    function matchesFramework(x) {

      if (!activeFramework) return true;

      const searchable = [
        x.title,
        x.titleAr,
        x.summary,
        x.category,
        x.doi,
        x.pubType,
        x.repository,
        ...(x.tags || [])
      ].join(' ').toLowerCase();

      const frameworkRules = {

        'egia': () =>
          x.category === 'EGIA™' ||
          searchable.includes('egia'),

        'governance-psychology': () =>
          x.category === 'Governance Psychology™' ||
          searchable.includes('governance psychology') ||
          searchable.includes('behavioral-structural') ||
          searchable.includes('science of trust') ||
          searchable.includes('insurance sales excellence'),

        'grca': () =>
          searchable.includes('grca') ||
          searchable.includes('governance risk control architecture'),

        'science-of-trust': () =>
          searchable.includes('science of trust'),

        'institutional-memory': () =>
          searchable.includes('institutional memory'),

        'iacm': () =>
          searchable.includes('iacm') ||
          searchable.includes('anti-corruption'),

        'digital-ownership': () =>
          searchable.includes('digital ownership'),

        'fintech': () =>
          searchable.includes('fintech')

      };

      return frameworkRules[activeFramework]
        ? frameworkRules[activeFramework]()
        : false;

    }


    function render() {

      const ar = window.MS_LANG?.() === 'ar';

      const q = search.value.trim().toLowerCase();
      const cat = filter.value;

      let arr = items.filter(x => {

        const searchable = [
          x.title,
          x.titleAr,
          x.summary,
          x.category,
          x.doi,
          x.pubType,
          x.repository,
          ...(x.tags || [])
        ].join(' ').toLowerCase();

        return (
          searchable.includes(q) &&
          (!cat || x.category === cat) &&
          matchesFramework(x)
        );

      });


      // Sorting
      arr.sort((a, b) => {

        if (sort.value === 'title') {
          return (a.title || '').localeCompare(b.title || '');
        }

        if (sort.value === 'oldest') {
          return (a.date || '9999').localeCompare(b.date || '9999');
        }

        return (b.date || '').localeCompare(a.date || '');

      });


      // Results counter
      count.textContent = ar
        ? `عرض ${arr.length} من أصل ${items.length} سجلاً بحثياً ومنشوراً`
        : `Showing ${arr.length} of ${items.length} research and publication records`;


      // Render publication cards
      host.innerHTML = arr.map(x => {

        const date = x.date
          ? new Date(x.date + 'T12:00:00').toLocaleDateString(
              ar ? 'ar-LB' : 'en-GB',
              {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              }
            )
          : (x.year || '');

        const tags = (x.tags || [])
          .map(t => `<span>${esc(t)}</span>`)
          .join('');

        const href = x.url ||
          (x.doi ? 'https://doi.org/' + encodeURIComponent(x.doi) : '');

        const category = ar
          ? (categoryAr[x.category] || x.category)
          : (x.category || 'Publication');

        const note = x.verificationNote
          ? `<p class="verification-note">${ar ? 'ملاحظة تحقق: ' : 'Metadata note: '}${esc(x.verificationNote)}</p>`
          : '';

        return `
          <article class="library-card"${ar ? ' dir="rtl"' : ''}>

            <div class="library-meta">
              ${esc(category)} ·
              ${esc(x.pubType || '')} ·
              ${esc(date || (ar ? 'التاريخ غير محدد' : 'Date not supplied'))}
            </div>

            <h3>
              ${esc(ar && x.titleAr ? x.titleAr : x.title)}
            </h3>

            ${ar && !x.titleAr
              ? '<p class="translation-note">العنوان الأصلي باللغة الإنجليزية</p>'
              : ''}

            ${!ar && x.titleAr
              ? `<p class="arabic-title" lang="ar" dir="rtl">${esc(x.titleAr)}</p>`
              : ''}

            <p class="library-summary">
              ${esc(x.summary || (
                ar
                  ? 'لا يتوفر ملخص ضمن البيانات الحالية. يرجى الرجوع إلى سجل المستودع الأصلي.'
                  : 'Publication record. Consult the original repository record for details.'
              ))}
            </p>

            ${ar
              ? '<small class="translation-note">الملخص متاح باللغة الإنجليزية؛ لم تُضف ترجمة عربية غير موثقة.</small>'
              : ''}

            <small class="doi">
              ${x.doi
                ? 'DOI: ' + esc(x.doi)
                : (ar ? 'لم يُسجّل DOI' : 'DOI not supplied')}
            </small>

            <div class="library-tags">
              ${tags}
            </div>

            ${note}

            ${href
              ? `<a class="text-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${ar ? 'فتح السجل الأصلي' : 'Open original record'} ↗</a>`
              : ''}

          </article>
        `;

      }).join('') || (
        ar
          ? '<p class="empty-library">لا توجد سجلات تطابق البحث.</p>'
          : '<p class="empty-library">No records match your search.</p>'
      );

    }


    // Reset framework selection
    function resetFrameworkFilter() {

      activeFramework = '';

      search.value = '';
      filter.value = '';

      render();

    }


    // Search and sorting
    search.addEventListener('input', render);

    filter.addEventListener('change', () => {

      // Selecting all categories restores all publications
      if (!filter.value) {
        activeFramework = '';
      }

      render();

    });

    sort.addEventListener('change', render);


    // Framework-specific research links
    document.querySelectorAll('[data-framework]').forEach(link => {

      link.addEventListener('click', () => {

        activeFramework = link.dataset.framework;

        search.value = '';
        filter.value = '';

        render();

      });

    });


    // General Publications navigation resets framework filtering
document.addEventListener('click', event => {

  const link = event.target.closest?.(
    'a[href="#publications"]:not([data-framework])'
  );

  if (!link) return;

  resetFrameworkFilter();

}, true);


    // Language switching
    document.addEventListener('ms-language-change', () => {

      updateControls();
      render();

    });


    updateControls();
    render();


  } catch (e) {

    host.innerHTML =
      '<p class="empty-library">Research records could not be loaded. Preview this site through a local web server.</p>';

    console.error(e);

  }

}


document.addEventListener('DOMContentLoaded', loadResearchLibrary);
