// Saiba Hair Salon & Spa — services grid, category subview, and Products brand grid
//
// SECURITY NOTE: this file renders `categoryData` into the page. Since the
// admin CMS (see /admin/) can now override parts of this data at runtime
// (via assets/js/cms-loader.js), every value that ends up here must be
// treated as untrusted text, not as trusted markup. All rendering below
// therefore builds real DOM nodes and sets `.textContent` (which the browser
// never parses as HTML) instead of concatenating strings into `.innerHTML`.
// Only `src`/`href` attributes take a URL, and those are passed through
// `safeUrl()` first, which rejects anything except http(s) and site-relative
// paths (so a value like `javascript:...` or `data:text/html...` cannot end
// up wired to a click).

// ── SERVICES: category tiles ⇄ sub-service list ──
(function () {
  // Brand logo assets for the Products detail section.
  const LOGO_SCHWARZKOPF = "assets/images/brand-schwarzkopf.png";
  const LOGO_EUFORA = "assets/images/brand-eufora.png";
  const LOGO_K18 = "assets/images/brand-k18.png";
  const LOGO_EMINENCE = "assets/images/brand-eminence.png";

  const categoryData = {
    'haircuts-styling': {
      title: 'Haircuts & Styling',
      icon: '<circle cx="9" cy="9" r="4"/><circle cx="9" cy="27" r="4"/><path d="M30 6L12 24"/><path d="M21 21L30 30"/><path d="M12 12L17 17"/>',
      items: [
        {"name": "Signature Haircut", "price": "$90+", "description": "A personalized cut with consultation, shampoo and a polished blowout."},
        {"name": "Signature Blowout", "price": "$65+", "description": "A professional wash and blow-dry for smooth, beautifully styled hair."},
        {"name": "Precision Clipper Cut", "price": "$55", "description": "A clean, tailored clipper cut with precise shaping and finishing."},
        {"name": "Children’s Haircut", "price": "$60+", "description": "A comfortable, age-appropriate haircut tailored to your child’s style."},
        {"name": "Bang Trim", "price": "$20", "description": "A quick fringe refresh to maintain your desired shape."},
        {"name": "Formal & Bridal Styling", "price": "$120+", "description": "Elegant, customized hairstyles for weddings and special occasions."}
      ],
      notes: ["Signature haircuts and blowouts are available by hair length.", "+ indicates starting prices; final price depends on hair length and density."]
    },
    facials: {
      title: 'Facials',
      // face outline with sparkles
      icon: '<circle cx="18" cy="19" r="9"/><path d="M14 17.5c.5-.8 1.4-1.3 2.3-1.3M20 17.5c.5-.8 1.4-1.3 2.3-1.3"/><path d="M14 23c1.2 1 2.5 1.5 4 1.5s2.8-.5 4-1.5"/><path d="M9 8.5L9.7 10.5L11.7 11.2L9.7 11.9L9 13.9L8.3 11.9L6.3 11.2L8.3 10.5Z"/><path d="M27 6.5L27.5 8L29 8.5L27.5 9L27 10.5L26.5 9L25 8.5L26.5 8Z"/>',
      items: [
        {"name": "SAIBA Signature Facial", "price": "$165", "description": "A personalized facial combining cleansing, exfoliation, hydration and relaxation.", "group": "Skin Care & Grooming"},
        {"name": "SAIBA Teen Facial", "price": "$95", "description": "A gentle, age-appropriate facial for fresh, balanced and hydrated skin.", "group": "Skin Care & Grooming"},
        {"name": "SAIBA Gentlemen’s Facial", "price": "$120", "description": "A refreshing facial tailored to dry or congested skin and shaving-related concerns.", "group": "Skin Care & Grooming"},
        {"name": "SAIBA Gentlemen’s Retreat", "price": "$175", "description": "A customized gentlemen’s facial paired with a precision clipper haircut.", "group": "Skin Care & Grooming", "promo_price": "$150", "promo_start": "", "promo_end": "", "promo_note": "Gentlemen’s Retreat: January promotional price $150 (regular value $175)."}
      ]
    },
    'hair-color': {
      title: 'Hair Color',
      // angled color brush
      icon: '<path d="M24 8L14 18"/><path d="M24 8c1.8-1.8 4-1.8 4 0s-2.2 5.8-4 4L24 8Z"/><path d="M14 18l-3 7 4-1z"/>',
      items: [
        {"name": "Root Retouch", "price": "$90+", "description": "Refreshes new growth to maintain a seamless, even hair color.", "group": "Hair Color & Dimension"},
        {"name": "Single-Process Color", "price": "$100+", "description": "A single color application for an even, refreshed look from roots to ends.", "group": "Hair Color & Dimension"},
        {"name": "Partial Highlights", "price": "$175+", "description": "Strategically placed highlights to brighten and add dimension.", "group": "Hair Color & Dimension"},
        {"name": "Full Highlights", "price": "$225+", "description": "Highlights throughout the hair for an overall brighter, dimensional finish.", "group": "Hair Color & Dimension"},
        {"name": "Partial Balayage", "price": "$180+", "description": "Hand-painted lightening in selected areas for a softly blended look.", "group": "Hair Color & Dimension"},
        {"name": "Full Balayage", "price": "$250+", "description": "Hand-painted highlights throughout the hair for natural-looking dimension.", "group": "Hair Color & Dimension"},
        {"name": "Toner & Gloss Add-On", "price": "$45", "description": "Refines your hair tone and enhances shine for a polished finish.", "group": "Hair Color & Dimension"},
        {"name": "Lowlights", "price": "$50", "description": "Adds deeper tones for richness, contrast and dimension.", "group": "Hair Color & Dimension"},
        {"name": "Natural Henna Color", "price": "$90", "description": "Plant-based hair color that creates warm tones and natural-looking depth.", "group": "Hair Color & Dimension"},
        {"name": "Color Correction", "price": "Upon Consultation", "description": "A customized color service to address unwanted tones or uneven results.", "group": "Hair Color & Dimension"},
        {"name": "Bleach Retouch", "price": "Upon Consultation", "description": "Lightens new growth to refresh an existing blonde or pre-lightened look.", "group": "Hair Color & Dimension"},
        {"name": "Root Retouch & Haircut", "price": "$180+", "description": "Root color refresh paired with a personalized haircut and blowout.", "group": "Color & Haircut"},
        {"name": "Single-Process Color & Haircut", "price": "$190+", "description": "Even, refreshed color paired with a customized haircut and blowout.", "group": "Color & Haircut"},
        {"name": "Partial Highlights & Haircut", "price": "$265+", "description": "Targeted brightness and dimension paired with a tailored haircut and blowout.", "group": "Color & Haircut"},
        {"name": "Full Highlights & Haircut", "price": "$315+", "description": "All-over highlighting paired with a personalized haircut and blowout.", "group": "Color & Haircut"},
        {"name": "Partial Balayage & Haircut", "price": "$270+", "description": "Soft, hand-painted highlights paired with a haircut and blowout.", "group": "Color & Haircut"},
        {"name": "Full Balayage & Haircut", "price": "$340+", "description": "Customized, hand-painted dimension paired with a haircut and blowout.", "group": "Color & Haircut"},
        {"name": "Root Retouch & Blow-Dry", "price": "$155+", "description": "A root color refresh finished with a polished blowout.", "group": "Color & Blow-Dry"},
        {"name": "Single-Process Color & Blow-Dry", "price": "$165+", "description": "A complete color refresh finished with a professional blowout.", "group": "Color & Blow-Dry"},
        {"name": "Partial Highlights & Blow-Dry", "price": "$240+", "description": "Strategically placed highlights finished with a beautifully styled blowout.", "group": "Color & Blow-Dry"},
        {"name": "Full Highlights & Blow-Dry", "price": "$290+", "description": "Highlights throughout the hair, followed by a polished blowout.", "group": "Color & Blow-Dry"},
        {"name": "Partial Balayage & Blow-Dry", "price": "$245+", "description": "Soft, hand-painted brightness finished with a professional blowout.", "group": "Color & Blow-Dry"},
        {"name": "Full Balayage & Blow-Dry", "price": "$315+", "description": "Hand-painted dimension throughout the hair, finished with a polished blowout.", "group": "Color & Blow-Dry"},
        {"name": "Color + Highlights + Cut / Blowout", "price": "Upon Consultation", "description": "Customized color and highlights with your choice of haircut or blowout.", "group": "Color & Blow-Dry"}
      ],
      notes: ["Color and styling combinations are available by hair length: short, medium, long and extra-long / thick.", "+ indicates starting prices. Final pricing is confirmed before service."]
    },
    brows: {
      title: 'Brows',
      // arched brow with lashes
      icon: '<path d="M8 16c3-4 8-6 12-6s7 2 8 4"/><path d="M9 22c3 2 7 3 10 3s7-1 9-3"/><path d="M9 22l-2 2M12 24l-1.5 2.5M16 25l-1 3M20 25l1 3M24 24l1.5 2.5"/>',
      items: [
        {"name": "Eyebrow Threading", "price": "$30", "description": "Precise thread hair removal for beautifully shaped eyebrows.", "group": "Threading"},
        {"name": "Eyebrow + Upper Lip Threading", "price": "$35", "description": "Eyebrow shaping and upper lip hair removal with thread.", "group": "Threading"},
        {"name": "Upper Lip Threading", "price": "$15", "description": "Targeted thread hair removal for a clean, smooth upper lip.", "group": "Threading"},
        {"name": "Chin Threading", "price": "$20", "description": "Precise removal of unwanted chin hair using thread.", "group": "Threading"},
        {"name": "Full Face Threading", "price": "$80", "description": "Thread hair removal across the face for a smooth, refined finish.", "group": "Threading"},
        {"name": "Brow Tint + Shape", "price": "$60", "description": "Customized brow color and shaping for definition and balance.", "group": "Brow Services"},
        {"name": "Brow Lamination", "price": "$85", "description": "Sets brow hairs into a fuller, more defined and groomed shape.", "group": "Brow Services"}
      ]
    },
    waxing: {
      title: 'Waxing',
      // wax bowl with applicator
      icon: '<ellipse cx="14" cy="26" rx="7" ry="3"/><path d="M7 26v-3a7 3 0 0114 0v3"/><path d="M25 8l4 4-9 9-3-1 1-3z"/>',
      items: [
        {"name": "Eyebrow Wax", "price": "$25", "description": "Professional waxing to define and shape the eyebrows."},
        {"name": "Upper Lip Wax", "price": "$15", "description": "Targeted waxing to remove unwanted upper lip hair."},
        {"name": "Chin Wax", "price": "$20", "description": "Waxing to remove unwanted hair from the chin."},
        {"name": "Full Face Wax", "price": "$60", "description": "Facial waxing for smooth skin and a refined finish."},
        {"name": "Full Arm Wax", "price": "$70", "description": "Hair removal from shoulders to wrists for smooth arms."},
        {"name": "Half Arm Wax", "price": "$45", "description": "Hair removal from either the upper or lower arms."},
        {"name": "Full Leg Wax", "price": "$100", "description": "Hair removal from thighs to ankles for smooth legs."},
        {"name": "Half Leg Wax", "price": "$50", "description": "Hair removal from either the upper or lower legs."},
        {"name": "Bikini Wax", "price": "$80", "description": "Hair removal along the bikini line for a clean finish."},
        {"name": "Underarm Wax", "price": "$45", "description": "Waxing to remove unwanted underarm hair."},
        {"name": "Men’s Back Wax", "price": "$95+", "description": "Professional hair removal from the upper and lower back for smooth, clean skin."}
      ]
    },
    'hair-treatments': {
      title: 'Hair Treatments',
      // wavy strands
      icon: '<path d="M10 8c2 3-2 5 0 8s-2 5 0 8"/><path d="M18 6c2 3-2 5 0 8s-2 5 0 8"/><path d="M26 8c2 3-2 5 0 8s-2 5 0 8"/>',
      items: [
        {"name": "Keratin Smoothing Treatment", "price": "$400", "description": "A smoothing service for softer, more manageable hair and reduced frizz.", "group": "Texture & Hair Treatments"},
        {"name": "Keratin Blowout Treatment", "price": "$250", "description": "A quick smoothing service designed to enhance shine and reduce frizz.", "group": "Texture & Hair Treatments"},
        {"name": "Permanent Wave (Perm)", "price": "$150", "description": "Creates customized curls or waves for lasting texture and volume.", "group": "Texture & Hair Treatments"},
        {"name": "Deep Conditioning Treatment", "price": "$45", "description": "Intensive conditioning to replenish moisture and softness.", "group": "Texture & Hair Treatments"},
        {"name": "Bond Repair Treatment", "price": "$50", "description": "Helps strengthen and improve the feel of chemically treated or damaged hair.", "group": "Texture & Hair Treatments"},
        {"name": "Signature Hair Oil Treatment", "price": "$120", "description": "A nourishing hair and scalp oil ritual for softness, shine and relaxation.", "group": "Texture & Hair Treatments"}
      ]
    },
    'spa-rituals': {
      title: 'Scalp Wellness',
      // stacked stones with a blossom
      icon: '<ellipse cx="18" cy="27" rx="8" ry="2.2"/><ellipse cx="18" cy="22" rx="6" ry="1.8"/><ellipse cx="18" cy="18" rx="4" ry="1.5"/><path d="M18 14c-2-1-3-3-3-5c2 .3 3.3 1.5 3.7 3c.6-1.7 2-3 4-3.3c0 2.3-1.7 4.6-4.7 5.3z"/>',
      items: [
        {"name": "Signature Herbal Oil Massage"}
      ]
    },
    makeup: {
      title: 'Makeup',
      // makeup brush with a sparkle
      icon: '<path d="M11 27L20.5 17.5"/><path d="M20.5 17.5c1.3-2 3.6-3.9 5.6-4.1c1.8-0.2 3 1.1 2.8 2.9c-0.2 2-2.1 4.3-4.1 5.6L20.5 17.5Z"/><path d="M29 6.5L29.7 8.5L31.7 9.2L29.7 9.9L29 11.9L28.3 9.9L26.3 9.2L28.3 8.5Z"/>',
      items: [
        {"name": "Natural Makeup"},
        {"name": "Special Occasion Makeup"},
        {"name": "Bridal Makeup"}
      ]
    },
    'monthly-specials': {
      title: 'Monthly Specials',
      // gift box with ribbon
      icon: '<rect x="8" y="16" width="20" height="13" rx="1.5"/><rect x="6.5" y="11" width="23" height="5" rx="1"/><path d="M18 11v18"/><path d="M18 11c-2-5-8-5-7-2c.6 1.700 4 2 7 2c3 0 6.400-.3 7-2c1-3-5-3-7 2"/>',
      items: [],
      placeholder: "Monthly specials are coming soon."
    },
    products: {
      title: 'Products',
      // pump bottle — retail hair & skin care line
      icon: '<rect x="13" y="13" width="10" height="17" rx="2"/><rect x="15.5" y="7" width="5" height="6" rx="1"/><path d="M15.5 7c0-1.5 1-3 2.5-3s2.5 1.5 2.5 3"/>',
      // Four professional brands carried at Saiba, replacing the generic category list.
      brands: [
        {
          logo: LOGO_SCHWARZKOPF,
          alt: 'Schwarzkopf Professional logo',
          chip: false,
          category: 'Hair Color',
          desc: 'Advanced professional color technology for rich, dimensional and beautiful long-lasting color.',
          url: 'https://www.schwarzkopf-professional.com/us/en.html'
        },
        {
          logo: LOGO_EUFORA,
          alt: 'Eufora logo',
          chip: true,
          category: 'Hair Care',
          desc: 'Professional hair care selected to support healthy, manageable and beautifully styled hair.',
          url: 'https://eufora.net/'
        },
        {
          logo: LOGO_K18,
          alt: 'K18 logo',
          chip: true,
          category: 'Hair Repair',
          desc: 'Advanced molecular hair-repair technology designed to restore strength, softness and healthy-looking hair.',
          url: 'https://www.k18hair.com/'
        },
        {
          logo: LOGO_EMINENCE,
          alt: 'Eminence Organic Skin Care logo',
          chip: true,
          category: 'Facials & Skin Care',
          desc: 'Professional botanical skincare thoughtfully selected for radiant, balanced and healthy-looking skin.',
          url: 'https://eminenceorganics.com/us/'
        }
      ]
    }
  };

  // Expose the SAME object (not a copy) so cms-loader.js can patch titles,
  // tile images, item lists, and brand fields in place once real CMS content
  // loads. Because showCategory() below always reads through this reference
  // at click time (never a snapshot taken earlier), later in-place edits are
  // picked up automatically with no extra wiring.
  window.SaibaCategoryData = categoryData;

  // Only allow http(s) URLs or same-site relative paths. Blocks
  // `javascript:`, `data:`, `vbscript:` and similar schemes from ever being
  // written into an href/src, even if CMS content is compromised or a field
  // is filled in carelessly.
  function safeUrl(u, fallback) {
    if (typeof u !== 'string' || !u.trim()) return fallback || '#';
    const trimmed = u.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^(mailto:|tel:)/i.test(trimmed)) return trimmed;
    // relative path (no scheme, no leading //) — e.g. "assets/images/x.jpg"
    if (!/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !trimmed.startsWith('//')) return trimmed;
    return fallback || '#';
  }

  const stage = document.getElementById('servicesStage');
  const grid = document.getElementById('servicesCategories');
  const subview = document.getElementById('servicesSubview');
  const subviewIcon = document.getElementById('subviewIcon');
  const subviewTitle = document.getElementById('subviewTitle');
  const subserviceList = document.getElementById('subserviceList');
  const backBtn = document.getElementById('backToServices');
  const menuNotes = document.getElementById('menuNotes');

  if (!stage || !grid || !subview) return;

  // Both the tile grid and the sub-service list live permanently inside
  // #servicesStage (stacked via CSS grid) so the container never resizes
  // or scrolls when switching — only opacity/transform + inert toggle.
  let lastTile = null;
  const FADE_MS = 450; // keep in sync with the CSS transition duration

  function renderBrandItem(b) {
    const li = document.createElement('li');
    li.className = 'subservice-item subservice-item--brand';

    const logoWrap = document.createElement('span');
    logoWrap.className = 'brand-logo-wrap' + (b.chip ? ' brand-logo-wrap--chip' : '');
    const img = document.createElement('img');
    img.className = 'brand-logo';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = safeUrl(b.logo, '');
    img.alt = typeof b.alt === 'string' ? b.alt : '';
    logoWrap.appendChild(img);

    const cat = document.createElement('span');
    cat.className = 'brand-category';
    cat.textContent = typeof b.category === 'string' ? b.category : '';

    const desc = document.createElement('p');
    desc.className = 'brand-desc';
    desc.textContent = typeof b.desc === 'string' ? b.desc : '';

    const link = document.createElement('a');
    link.className = 'brand-learn-more';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.href = safeUrl(b.url, '#');
    link.textContent = 'Learn More ';
    const arrow = document.createElement('span');
    arrow.className = 'brand-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    link.appendChild(arrow);

    li.appendChild(logoWrap);
    li.appendChild(cat);
    li.appendChild(desc);
    li.appendChild(link);
    return li;
  }

  function text(v) { return typeof v === 'string' ? v.trim() : ''; }

  function el(tag, className, content) {
    const node = document.createElement(tag);
    node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  // A promotion is live only when both dates are filled in (YYYY-MM-DD) and
  // today, in the salon's time zone, falls between them (inclusive).
  function promoState(item) {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
    const start = text(item.promo_start);
    const end = text(item.promo_end);
    return {
      live: !!(text(item.promo_price) && start && end && today >= start && today <= end),
      over: !!(end && today > end)
    };
  }

  // One entry of the service menu: name + price, then the description.
  // A missing price or description leaves its element out altogether.
  function renderMenuItem(item) {
    const data = typeof item === 'string' ? { name: item } : (item || {});
    const promo = promoState(data);
    const li = el('li', 'menu-item');
    const head = el('div', 'menu-head');
    head.appendChild(el('h4', 'menu-name', text(data.name)));
    const price = promo.live ? text(data.promo_price) : text(data.price);
    if (price) head.appendChild(el('span', 'menu-price', price));
    li.appendChild(head);
    if (text(data.description)) li.appendChild(el('p', 'menu-desc', text(data.description)));
    if (text(data.promo_note) && !promo.over) li.appendChild(el('p', 'menu-promo', text(data.promo_note)));
    return li;
  }

  function renderMenu(data) {
    let group = '';
    (data.items || []).forEach(item => {
      const next = text(item && item.group);
      if (next && next !== group) subserviceList.appendChild(el('li', 'menu-group', next));
      group = next;
      subserviceList.appendChild(renderMenuItem(item));
    });
    if (!subserviceList.children.length && text(data.placeholder)) {
      subserviceList.appendChild(el('li', 'menu-placeholder', text(data.placeholder)));
    }
  }

  function showCategory(key, originTile) {
    const data = window.SaibaCategoryData[key];
    if (!data) return;
    lastTile = originTile || null;

    // The icon is code-owned, never CMS-controlled — see security note above.
    subviewIcon.innerHTML = data.icon;
    subviewTitle.textContent = data.title;

    subserviceList.innerHTML = '';
    if (Array.isArray(data.brands)) {
      subserviceList.classList.add('subservice-list--brands');
      data.brands.forEach(b => subserviceList.appendChild(renderBrandItem(b)));
    } else {
      subserviceList.classList.remove('subservice-list--brands');
      renderMenu(data);
    }

    menuNotes.innerHTML = '';
    (data.notes || []).forEach(note => { if (text(note)) menuNotes.appendChild(el('p', 'menu-note', text(note))); });

    stage.classList.add('is-detail');
    grid.inert = true;
    subview.inert = false;

    // Move focus once the subview has finished fading in.
    window.setTimeout(() => {
      backBtn.focus({ preventScroll: true });
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, FADE_MS);
  }

  function showGrid() {
    stage.classList.remove('is-detail');
    subview.inert = true;
    grid.inert = false;

    if (lastTile) {
      window.setTimeout(() => lastTile.focus(), FADE_MS);
    }
  }

  grid.querySelectorAll('.category-tile').forEach(tile => {
    tile.addEventListener('click', () => showCategory(tile.dataset.category, tile));
  });

  backBtn.addEventListener('click', showGrid);

  // Expose for cms-loader.js to refresh tile titles/photos without
  // duplicating the tile-lookup logic in two files.
  window.SaibaRefreshTile = function (key, title, photoSrc) {
    const tile = grid.querySelector('[data-category="' + key + '"]');
    if (!tile) return;
    if (typeof title === 'string' && title.trim()) {
      const titleEl = tile.querySelector('.tile-title');
      if (titleEl) titleEl.textContent = title;
    }
    if (typeof photoSrc === 'string' && photoSrc.trim()) {
      const img = tile.querySelector('.tile-photo');
      if (img) img.src = safeUrl(photoSrc, img.src);
    }
  };
})();
