# Testing Dependencies
npm install --save-dev @testing-library/react @testing-library/jest-dom jest jest-environment-jsdom
npm install --save-dev cypress @cypress/react18

# Unit Tests
- Component testing with React Testing Library
- Hook testing for useAuth, useCart
- Utility function testing

# Integration Tests  
- API route testing
- Database integration tests
- Authentication flow tests

# E2E Tests with Cypress
- User registration/login flow
- Product browsing and cart functionality
- Checkout process
- Admin product management
# Staging checkout acceptance checks

- Sign in as a customer, place a test order, and verify that the receipt and order history match Paystack and the admin order. Confirm the cart clears only after verification.
- Close Paystack without paying: verify the cart is unchanged and the pending order can resume. Retry the same checkout and confirm it reuses that order.
- Replay a genuine staging webhook using Paystack's dashboard: confirm that the order remains paid and stock is deducted once. Also confirm a successful webhook works without a browser return.
- Change a product price after adding it to the cart, and try to order more than is in stock. Verify no payment session is opened. For the last unit, complete two independent test payments and confirm one order is held for staff review rather than allowing negative stock.
- Verify quote-only items and delivery outside Greater Accra use the enquiry path. Test saving an address, reloading the profile, and checking out with the saved address.
- Verify signed-out users and customers cannot see admin screens or perform admin operations. Verify another customer's orders are never visible.
- Mark the paid order shipped with a tracking number and confirm it appears in the buyer's account. Process a test full refund in Paystack, verify its reference in admin, and confirm the customer's order shows refunded.
