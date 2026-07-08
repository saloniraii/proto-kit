#!/bin/bash

# Test script to verify refactoring changes
# Run from the docs/ directory

echo "🧪 Testing XF Refactoring Changes..."
echo ""

# Test 1: Check files exist
echo "✓ Checking files exist..."
for file in prototype.html prototype.css prototype.js user-journey.html; do
  if [ -f "$file" ]; then
    echo "  ✓ $file exists"
  else
    echo "  ✗ $file MISSING!"
    exit 1
  fi
done
echo ""

# Test 2: Check file sizes
echo "✓ Checking file sizes..."
html_size=$(wc -c < prototype.html)
css_size=$(wc -c < prototype.css)
js_size=$(wc -c < prototype.js)

if [ $html_size -lt 300000 ]; then
  echo "  ✓ prototype.html is smaller than before: $(numfmt --to=iec $html_size)"
else
  echo "  ⚠ prototype.html is larger than expected: $(numfmt --to=iec $html_size)"
fi

echo "  ℹ prototype.css: $(numfmt --to=iec $css_size)"
echo "  ℹ prototype.js: $(numfmt --to=iec $js_size)"
echo ""

# Test 3: Check HTML references external files
echo "✓ Checking HTML links to CSS/JS..."
if grep -q '<link rel="stylesheet" href="prototype.css">' prototype.html; then
  echo "  ✓ CSS link found"
else
  echo "  ✗ CSS link MISSING!"
  exit 1
fi

if grep -q '<script src="prototype.js"></script>' prototype.html; then
  echo "  ✓ JS link found"
else
  echo "  ✗ JS link MISSING!"
  exit 1
fi
echo ""

# Test 4: Check user journey has visibility indicators
echo "✓ Checking user journey visibility indicators..."
if grep -q "Private (default for vision/experiment)" user-journey.html; then
  echo "  ✓ Private visibility legend found"
else
  echo "  ✗ Private visibility legend MISSING!"
  exit 1
fi

if grep -q "Public (default for release work)" user-journey.html; then
  echo "  ✓ Public visibility legend found"
else
  echo "  ✗ Public visibility legend MISSING!"
  exit 1
fi
echo ""

# Test 5: Check cross-linking (dynamically generated in JS)
echo "✓ Checking cross-linking..."
if grep -q "prototype.html" user-journey.html && grep -q "protoView:" user-journey.html; then
  echo "  ✓ Prototype link generation code found"

  # Count how many protoView entries (= number of links)
  link_count=$(grep -c 'protoView:' user-journey.html)
  echo "  ℹ Found $link_count journey steps with prototype links"
else
  echo "  ✗ Prototype link code MISSING!"
  exit 1
fi
echo ""

# Test 6: Check prototype handles URL parameters
echo "✓ Checking prototype URL parameter handling..."
if grep -q "URLSearchParams" prototype.js; then
  echo "  ✓ URLSearchParams found in JS"
else
  echo "  ✗ URLSearchParams MISSING!"
  exit 1
fi

if grep -q "params.get('view')" prototype.js; then
  echo "  ✓ View parameter handling found"
else
  echo "  ✗ View parameter handling MISSING!"
  exit 1
fi
echo ""

echo "✅ All automated checks passed!"
echo ""
echo "📋 Manual Testing Checklist:"
echo "   1. Open user-journey.html in browser"
echo "   2. Check legend shows 🔒 and 🌐 icons"
echo "   3. Click 'Configure & Scaffold' node → verify modal opens"
echo "   4. Click 'See it in the prototype' → verify new tab opens"
echo "   5. Open prototype.html directly → verify styling works"
echo "   6. Open prototype.html?view=gallery → verify gallery view"
echo "   7. Test prototype navigation tabs → verify JS works"
echo ""
echo "🚀 To open files in browser:"
echo "   open user-journey.html"
echo "   open prototype.html"
