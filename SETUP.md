# Boat Mech - Environment Setup Guide

## Firebase Configuration

### Step 1: Create Firebase Project
1. Go to https://console.firebase.google.com/
2. Create a new project called "boat-mech"
3. Enable Authentication (Email/Password)
4. Create Firestore database
5. Set up Firebase Storage (for product images)

### Step 2: Get Configuration Values
1. Go to Project Settings > General
2. Scroll down to "Your apps" section
3. Click "Web app" and register your app
4. Copy the configuration values

### Step 3: Create .env.local file
Copy the .env.local.example file and fill in your actual values:

```bash
cp .env.local.example .env.local
```

### Step 4: Set up Firebase Admin SDK
1. Go to Project Settings > Service Accounts
2. Click "Generate new private key"
3. Download the JSON file
4. Extract the values for .env.local

### Step 5: Deploy Firestore Rules
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Deploy the repository rules to the intended project: `firebase deploy --only firestore:rules --project <project-id>`

Deploy the rules and the corresponding application version together before enabling payments.

## Staging checkout and launch

1. Use a staging Firebase project and a Paystack **test** secret. Set server-only `PAYSTACK_SECRET_KEY` and `CHECKOUT_ORIGIN` (the staging site's HTTPS origin). The legacy public Paystack key is not used. Leave `PAYSTACK_ENABLE_LIVE` unset in staging.
2. Point the Paystack test webhook at `https://<staging-host>/api/paystack/webhook`. The application verifies signed `charge.success` events and independently checks the transaction with Paystack.
3. Set the initial admin claim using the existing admin script and sign in again to establish a server session. Add a fixed-price in-stock item and a quote-only item. Check real catalog pricing and stock before production; mark freight or installation items quote-only in product admin.
4. Confirm the published Greater Accra delivery rate, pickup process, returns, warranty, and privacy wording with Boatmech. Other destinations and special equipment go through the enquiry flow.
5. Run the staging checkout checks in [TESTING_PLAN.md](./TESTING_PLAN.md). Do not enable live checkout until the team has confirmed a test purchase, webhook, fulfillment, and refund. Production additionally needs the approved live secret and explicit `PAYSTACK_ENABLE_LIVE=true` on the production deployment.

In order admin, a paid order with insufficient stock is held for review. Replenish and move it to Processing to allocate the stock, or process a full refund in Paystack and verify its refund reference in the order details. A refund never puts stock back automatically: adjust inventory only after verifying that items are available to sell.

## Required Environment Variables

```env
# Firebase Client (Required)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin (Required for server operations)
FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY=

# Optional
NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=
```
