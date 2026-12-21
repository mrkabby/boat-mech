const admin = require('firebase-admin');
const fs = require('fs');

const [productsPath, serviceAccountPath] = process.argv.slice(2);

if (!productsPath || !serviceAccountPath) {
  console.error('Usage: node scripts/import-products.js <products.json> <service-account.json>');
  process.exit(1);
}

const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

function toTimestamp(value) {
  const date = new Date(value || Date.now());
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid date: ${value}`);
  return admin.firestore.Timestamp.fromDate(date);
}

async function importProducts() {
  let created = 0;
  let updated = 0;

  for (const product of products) {
    if (!product.name) throw new Error('Every product must have a name.');

    const existing = await db.collection('products').where('name', '==', product.name).limit(1).get();
    const data = {
      ...product,
      imageHint: product.imageHint || product.name.toLowerCase().split(/\s+/).slice(0, 2).join(' '),
      quoteOnly: product.quoteOnly === true,
      rating: Number(product.rating || 0),
      reviews: Number(product.reviews || 0),
      createdAt: toTimestamp(product.createdAt),
      updatedAt: toTimestamp(product.updatedAt),
    };

    if (existing.empty) {
      await db.collection('products').add(data);
      created += 1;
    } else {
      await existing.docs[0].ref.set(data, { merge: true });
      updated += 1;
    }
  }

  console.log(`Imported ${products.length} products (${created} created, ${updated} updated).`);
}

importProducts()
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => admin.app().delete());
