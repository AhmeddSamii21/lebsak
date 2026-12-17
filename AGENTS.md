# لبسك (Lebsak) — Project Instructions

Arabic clothing online shop demo for Egypt. Browse, pick size/color,
cart, then the order is sent ready-made on WhatsApp. No online payment
and no backend in the demo phase. Demo brand and demo prices.

Repo: https://github.com/AhmeddSamii21/lebsak (public)
Local folder: C:\Users\Dell\Desktop\lebsak

## Status (2026-12-17)
- Step 1 (header, side menu, home, filtering, footer) plus its
  8-fix round is APPROVED after visual review of screenshots
  (mobile + desktop): announcement bar visible, count grammar,
  menu scroll-to-grid, pinned compact drawer, desktop
  hero/banner, mobile hero 380px, bigger card art, footer.
  Do not revert any of those fix values in later phases.
- Step 2 (product page + color/size + weight size helper +
  add-to-bag) is DONE and APPROVED visually 2026-12-17
  (screenshots in screenshots/step-2/: mobile, desktop, helper,
  added toast/badge). Untested edges: helper boundaries, cart
  merge duplicates, qty cap 9, women product page.
- No commit/push reported yet for Step 1/2; nothing deployed.
  Next is Step 3: cart page + delivery form + WhatsApp order.

## Stack
- React + Vite + TypeScript, plain CSS. No UI libraries, no backend.
- RTL: dir="rtl", lang="ar". Mobile first 390px; desktop max width 1100px.
- Fonts: "El Messiri" 700 for headings/logo, "Tajawal" for body (Google Fonts).
- SVG icons only. No emoji anywhere in the UI.

## Design values (exact — do not guess a different look)
- Square corners everywhere (border-radius 0), except the bag badge.
  This is a real clothing-shop look, NOT soft rounded cards.
- Colors: ink #141414, white #FFFFFF, terracotta accent #8A3B22,
  muted text #66605A, menu item text #4A453F, hairline border #ECE9E4,
  hero background #D9CBB8, hero circle #CDBBA3, product image area #F1EEE9.
- Announcement bar: black #141414, white 12px centered text
  "تصميم تجريبي · الأسعار للعرض فقط", padding 7px 12px,
  min-height 33px, box-sizing border-box, display block,
  position static directly above the header. It must visibly
  render at ALL widths — present in the DOM is not enough.
- Header: white, padding 6px 8px, bottom border 1px #ECE9E4.
  Hamburger 44x44 (three lines, third shorter), logo "لبسك"
  El Messiri 700 30px centered, bag icon 23px with terracotta badge.
- Side menu: drawer 290px from the right, white, padding 14px 20px,
  overlay rgba(0,0,0,.45). Title "الأقسام" El Messiri 700 24px.
  Groups: رجالي (الكل، جواكت، هوديز، تيشيرتات، بناطيل),
  حريمي (الكل، فساتين، هوديز، تيشيرتات، بناطيل),
  أطفال (الكل، هوديز، تيشيرتات، بناطيل).
  Group label 17px bold, margin 14px 0 6px; items 15px #4A453F,
  min-height 38px; hairline #ECE9E4 between groups. The drawer
  header (title + X) stays pinned sticky at the top. On short
  screens (~628px tall) a small drawer scroll is accepted —
  do NOT shrink item rows below 38px to force a fit.
- Choosing any side-menu item closes the drawer AND smooth-scrolls
  to the product grid, every time. Lock body scroll while the
  drawer is open; overscroll-behavior: contain on the drawer.
- Hero: background #D9CBB8, circle #CDBBA3, heading "تشكيلة الشتا"
  El Messiri 700, black square "تسوّق دلوقتي" button scrolling to
  the grid. Mobile height 380px. Desktop (>=768px): height 480px,
  inner content max-width 1100px centered, heading one line 48px,
  illustrations ~1.6x mobile size and vertically centered — it
  must not look stretched/empty.
- Budget banner: full-width terracotta #8A3B22, "معاك كام؟"
  El Messiri 700 20px + "قول ميزانيتك ونركّبلك طقم كامل" 13px,
  right aligned; desktop inner max-width 1100px centered with a
  white-outlined square 44x44 (border 1px white, radius 0) holding
  a white left-arrow SVG on the left side. Does nothing until Step 4.
- Product count grammar: 1 "منتج واحد", 2 "منتجين",
  3-10 "N منتجات", 11+ "N منتج". Never "1 منتجات".
- Footer: background #141414, padding 36px 20px 28px, centered.
  Logo "لبسك" El Messiri 700 28px white; 13px #CFC9C0
  "متجر ملابس تجريبي · الأسعار للعرض فقط"; text buttons
  رجالي / حريمي / أطفال (white 14px, gap 24px) filter to that
  gender (الكل) and scroll to the grid; bottom 12px #8A857C
  "© 2026 لبسك".
- NO men/women/kids tab strip on the home page, ever.
  Categories come from the side menu only.
- Product grid: 2 columns mobile, 4 desktop, gap 22px vertical /
  8px horizontal, side padding 8px. Card image area height 240px,
  background #F1EEE9, centered inline SVG clothing shape filled with
  the product color, thin white detail lines at 55% opacity.
  Discount badge only when oldPrice exists. Name, then "N ج.م",
  old price crossed out when present. Clothing art scaled to
  ~74% of card width so cards do not look empty.

## Data
- Products live in src/data/products.ts:
  id, name, gender (men/women/kids), type
  (jackets/hoodies/tees/jeans/dress), price, oldPrice optional, fill.
- Exactly these 11 products; do not invent names or prices:
  jacket جاكيت شتوي men jackets 950 old 1200 fill #5A4632
  mjeans بنطلون جينز men jeans 550 fill #2E3F57
  mhoodie هودي تقيل men hoodies 650 fill #3F4A3A
  mtee تيشيرت قطن men tees 250 old 320 fill #1F1F1F
  dress فستان شتوي women dress 780 fill #8A3B22
  whoodie هودي أوفر سايز women hoodies 620 old 750 fill #9C6B73
  wjeans جينز واسع women jeans 590 fill #4F6785
  wtee تيشيرت حريمي women tees 230 fill #7A6A52
  kjeans جينز أطفال kids jeans 300 fill #3D5C7E
  ktee تيشيرت أطفال kids tees 180 fill #B4742A
  khoodie هودي أطفال kids hoodies 390 old 450 fill #2F6B68
- Default home view on load: رجالي, all types.

## Step 2 facts (do not revert)
- Clicking a card opens the product page (state-based, no router);
  back button returns home keeping the previous filter.
- Each product has 3 colors in products.ts as colors {name, hex}[]:
  its fill first (Arabic name), plus أسود #1F1F1F and أبيض #FFFFFF
  (بيج #C9B79C instead of black when fill is already black).
  Selecting a color recolors the art immediately. Swatches are
  40x40 squares; selected gets 2px solid #141414 outline offset 2px.
- Sizes: adults S M L XL; kids «4 سنين» «6 سنين» «8 سنين»
  «10 سنين». Size buttons min-width 52px, height 48px, square;
  selected bg #141414 white bold. No size selected by default.
- Quantity 1-9. Add button «ضيف للشنطة» full width 54px bg
  #141414. No size chosen: do not add, show «اختار المقاس الأول»
  in #B3261E under sizes and outline size buttons #B3261E.
- Cart state persists in localStorage key lebsak-cart as items
  {productId, colorName, size, qty}, merging same
  product+color+size. Header badge shows total qty and survives
  reload. Toast «اتضافت للشنطة» auto-hides after 2.5s.
- Size helper (adults only): «مش عارف مقاسك؟» expands panel
  bg #F7F3EC; weight input+slider 40-120 synced, default 70;
  <60 S, 60-74 M, 75-89 L, 90+ XL; note that it is approximate;
  «اختار المقاس ده» selects the size and closes the panel.
- Related products «ممكن يعجبك كمان»: same-gender grid under
  the details, clicking opens that product.

## Roadmap (one phase at a time, in order)
1. Header + side menu + home page + category filtering.
   (DONE and approved 2026-12-17)
2. Product page: color/size choice + weight-based size helper
   ("مش عارف مقاسك؟", adults only, approximate recommendation)
   + add-to-bag count persisted in localStorage.
   (DONE and approved 2026-12-17)
3. Cart + delivery form; order sent ready-made on WhatsApp.
   (next)
4. "معاك كام؟" budget outfit builder: top + pants within budget.
5. Final polish, publish, portfolio card.
Do not build a later phase early, even if its button already exists;
unbuilt buttons do nothing.

## Working rules
- One phase per session. Fixes for that phase stay in the same
  session; the next phase starts in a fresh session.
- This folder is a clone of the GitHub repo: preserve .git and
  reference/, never create a nested project subfolder.
- reference/ and screenshots/ are in .gitignore. Never commit them.
- No commit, push, or deploy unless Ahmed explicitly says so.
- Arabic UI text must be pure Arabic script — check that no Latin or
  Hebrew fragments slip into Arabic strings.
- If something is unclear, ask instead of guessing.
- Verify every phase: run npm run build (and lint) and show the
  real result. Save clean screenshots in a NEW folder inside
  screenshots/ named for the phase (e.g. screenshots/step-2/) —
  never loose in the screenshots/ root and never overwriting
  earlier phases. Each main screen is captured at BOTH mobile
  390px and desktop in that same phase folder, named -390 /
  -desktop; detail states (toast, helper open) mobile only
  unless the desktop layout differs. Report files created /
  what works / what was not tested / local run command, in
  simple Egyptian Arabic.
- End every phase report with exactly: DONE: STEP N
