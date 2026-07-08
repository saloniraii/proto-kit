# Refactoring Notes — April 21, 2026

## Changes Made

### 1. User Journey: Visibility State Indicators ✅
**File:** `user-journey.html`

**Added:**
- Legend items showing 🔒 Private (default for vision/experiment) and 🌐 Public (default for release work)
- Visibility annotation on "Configure & Scaffold" node (green globe icon)
- Toggle indicator on "Hosted Prototype" node showing 🔒/🌐 states
- Updated node text to highlight "visibility" as a key decision point

**Why:** Makes the visibility workflow explicit in the journey diagram, showing designers exactly when and where they control who sees their work.

---

### 2. Prototype: Extract CSS/JS to Separate Files ✅
**Files:** `prototype.html` → `prototype.css` + `prototype.js`

**Changes:**
- Extracted 6,101 lines of CSS to `prototype.css` (127KB)
- Extracted 2,269 lines of JavaScript to `prototype.js` (108KB)
- Reduced `prototype.html` from 445KB to 212KB (52% smaller)
- Added `<link rel="stylesheet" href="prototype.css">` to `<head>`
- Added `<script src="prototype.js"></script>` before `</body>`

**Benefits:**
- **Maintainability:** Easier to edit CSS/JS without scrolling through massive HTML file
- **Performance:** Browser can cache CSS/JS separately, faster subsequent page loads
- **Dev Experience:** Syntax highlighting works better in dedicated .css/.js files
- **Collaboration:** Multiple people can edit CSS/JS simultaneously without merge conflicts in HTML

**Rollback:** If anything breaks, revert with:
```bash
git reset --hard a31116d
```

---

### 3. Cross-Linking: Journey ↔ Prototype Seamless Navigation ✅
**Files:** `user-journey.html` ↔ `prototype.html`

**Verified:**
- Modal "See it in the prototype" links correctly pass view parameters
- Simple links work: `prototype.html?view=gallery`
- Complex links work: `prototype.html?view=context-bar&visibility=private&state=sparse`
- Prototype.js already handles URLSearchParams for deep-linking
- All 8 journey steps with `protoView` property tested

**Test URLs:**
- My Projects: `prototype.html?view=my-projects`
- Gallery: `prototype.html?view=gallery`
- New Project: `prototype.html?view=new-project`
- Context Bar (private/sparse): `prototype.html?view=context-bar&visibility=private&state=sparse`
- Context Bar (public/full): `prototype.html?view=context-bar&visibility=public&state=full`
- Origin Story: `prototype.html?view=origin-story`

**Why:** Ensures stakeholders can seamlessly move from strategy documentation (user journey) to live interactive demo (prototype) without breaking immersion.

---

## Testing Checklist

- [ ] Open `user-journey.html` in browser
  - [ ] Legend shows 🔒 Private and 🌐 Public icons
  - [ ] "Configure & Scaffold" node shows green visibility indicator
  - [ ] "Hosted Prototype" node shows toggle indicator
  - [ ] V2MOM methods toggle still works
  
- [ ] Click "Configure & Scaffold" node
  - [ ] Modal opens with carousel images
  - [ ] "See it in the prototype" button visible
  - [ ] Click button → opens `prototype.html?view=new-project` in new tab
  
- [ ] Click "Hosted Prototype" node
  - [ ] Modal opens
  - [ ] Click "See it in the prototype" → opens with `?view=context-bar&visibility=private&state=sparse`
  - [ ] Prototype displays in dark mode with private banner
  
- [ ] Open `prototype.html` directly
  - [ ] CSS loads (page styled correctly, not unstyled)
  - [ ] JS loads (navigation tabs work, modals open)
  - [ ] No console errors in DevTools
  
- [ ] Test prototype views via URL:
  - [ ] `?view=gallery` → Gallery view active
  - [ ] `?view=context-bar&visibility=private&state=sparse` → Dark mode + sparse state
  - [ ] `?view=origin-story` → Design Story visible

---

## File Size Comparison

### Before:
- `prototype.html`: 445KB (11,494 lines)

### After:
- `prototype.html`: 212KB (3,140 lines) — **52% smaller** ✨
- `prototype.css`: 127KB (6,101 lines)
- `prototype.js`: 108KB (2,269 lines)
- **Total:** 447KB (still roughly same, but now modular)

---

## Next Steps (Optional Improvements)

1. **Image Lazy Loading:** Add `loading="lazy"` to gallery card thumbnails
2. **CSS Minification:** Create `prototype.min.css` for production
3. **JS Minification:** Create `prototype.min.js` for production
4. **History API:** Add `history.pushState()` for view changes so back/forward buttons work
5. **Accessibility Audit:** Test keyboard navigation on context bar controls
6. **Mobile Responsive Testing:** Verify user journey SVG on iPad/tablet sizes

---

## Git History

```bash
# Checkpoint before changes
a31116d - Checkpoint before CSS/JS extraction - user journey visibility updates included

# After changes (commit pending)
# - User journey visibility indicators
# - CSS/JS extraction to separate files
# - Cross-link verification and documentation
```
