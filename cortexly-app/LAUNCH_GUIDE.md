# 🚀 CORTEXLY — Complete Launch Guide

## What You Have

```
cortexly/
├── src/
│   └── App.jsx              ← Full React app (all 5 tools + paywall + history)
├── api/
│   └── generate.js          ← Vercel API proxy (hides your API key)
├── public/
│   ├── index.html           ← PWA-ready HTML with meta tags
│   ├── manifest.json        ← Makes app installable on phones
│   └── sw.js                ← Service worker (offline support)
├── package.json
└── vercel.json              ← Vercel deployment config
```

---

## STEP 1 — Run Locally (5 min)

```bash
# 1. Create the project
npx create-react-app cortexly
cd cortexly

# 2. Replace src/App.js with App.jsx content
# 3. Copy all other files into their folders

# 4. Start dev server
npm start
```

Open http://localhost:3000 ✅

---

## STEP 2 — Deploy to Vercel (10 min)

### 2a. Push to GitHub
```bash
git init
git add .
git commit -m "🚀 Launch CORTEXLY"
git remote add origin https://github.com/YOURUSERNAME/cortexly.git
git push -u origin main
```

### 2b. Deploy on Vercel
1. Go to https://vercel.com → Sign up free
2. Click "Add New Project" → Import your GitHub repo
3. Vercel auto-detects Create React App
4. Click **Deploy** → Get your URL: `cortexly.vercel.app`

### 2c. Add Your API Key (IMPORTANT)
1. In Vercel dashboard → Your project → Settings → Environment Variables
2. Add: `ANTHROPIC_API_KEY` = `your-key-here`
3. Add: `ALLOWED_ORIGIN` = `https://cortexly.vercel.app`
4. Redeploy

Get your Anthropic API key at: https://console.anthropic.com

---

## STEP 3 — Add Your Custom Domain (Optional, $10/yr)

1. Buy domain at Namecheap or GoDaddy (e.g. `cortexly.app`)
2. In Vercel → Settings → Domains → Add domain
3. Point your DNS to Vercel — takes 5 minutes

---

## STEP 4 — Set Up Payments with Stripe

### Quick Setup
```bash
npm install @stripe/stripe-js
```

Replace the `handleUnlock` function in App.jsx:
```javascript
import { loadStripe } from "@stripe/stripe-js";

const handleUnlock = async (plan) => {
  const stripe = await loadStripe("pk_live_YOUR_KEY");
  const priceId = plan === "lifetime"
    ? "price_LIFETIME_ID"      // create in Stripe dashboard
    : "price_MONTHLY_ID";
  
  // Create checkout session via your backend
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ priceId }),
  });
  const { sessionId } = await res.json();
  stripe.redirectToCheckout({ sessionId });
};
```

### Stripe Products to Create
| Product | Price | Type |
|---------|-------|------|
| CORTEXLY Lifetime | $17 | One-time |
| CORTEXLY Monthly | $7 | Recurring |

### After Payment — Unlock Pro
Create `api/checkout-success.js` to:
1. Verify Stripe webhook
2. Store `isPro=true` in your DB (Supabase free tier)
3. Return JWT token to frontend

---

## STEP 5 — Make It Installable on Phones

### For Users (No app store needed!)
Share your URL and tell users:

**iPhone:** Safari → Share button → "Add to Home Screen"
**Android:** Chrome → 3-dot menu → "Add to Home Screen"

The app will install like a native app with your icon.

### For App Stores (Optional)
Use **Capacitor** to wrap for App Store / Play Store:
```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/ios @capacitor/android
npx cap init CORTEXLY com.cortexly.app
npx cap add ios
npx cap add android
npm run build && npx cap copy
npx cap open ios    # Opens in Xcode
npx cap open android # Opens in Android Studio
```

---

## STEP 6 — Get Your First 100 Users

### TikTok/Instagram (Free, fastest)
Post a screen recording of the app. Caption:
> "I built an AI app that generates business ideas in 10 seconds 🤯 Link in bio"

### Reddit Posts (Free)
- r/SideProject — "I built CORTEXLY, an AI app with 5 entrepreneur tools"
- r/entrepreneur — "Free tool: AI generates your next business idea"
- r/ChatGPT — "Made an app that writes better AI prompts for you"

### Product Hunt Launch
1. Go to producthunt.com → Submit product
2. Launch on a Tuesday or Wednesday
3. Ask friends/community to upvote on launch day

### Sell on Gumroad (Fastest revenue)
List CORTEXLY as a digital product for $17 lifetime access.
Gumroad handles payments, you just share the link.

---

## STEP 7 — Scale Revenue

| Stage | Action | Revenue |
|-------|--------|---------|
| Week 1 | Launch on Gumroad | $17/sale |
| Week 2 | Add Stripe paywall | $7-17/user |
| Month 2 | Email list + affiliates | $500+/mo |
| Month 3 | AppSumo lifetime deal | $5k+ spike |
| Month 6 | Add more AI tools | $1k-5k/mo |

---

## Environment Variables Cheatsheet

```env
# Vercel Environment Variables
ANTHROPIC_API_KEY=sk-ant-...
ALLOWED_ORIGIN=https://cortexly.vercel.app
STRIPE_SECRET_KEY=sk_live_...        # when you add Stripe
STRIPE_WEBHOOK_SECRET=whsec_...      # for payment verification
NEXT_PUBLIC_STRIPE_KEY=pk_live_...   # frontend publishable key
```

---

## Support & Resources

- Anthropic API docs: https://docs.anthropic.com
- Vercel docs: https://vercel.com/docs
- Stripe docs: https://stripe.com/docs
- Capacitor (mobile): https://capacitorjs.com
- Supabase (database): https://supabase.com

---

Built with ❤️ using Claude AI · CORTEXLY v1.0
