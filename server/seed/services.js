const Service = require('../models/Service');

const DEFAULT_SERVICES = [
  { title: 'Plumbing', slug: 'plumbing', description: 'Fix leaks, pipes, taps', priceMin: 500, priceMax: 2000, icon: '🔧' },
  { title: 'Electrical', slug: 'electrical', description: 'Wiring, switches, sockets', priceMin: 600, priceMax: 3000, icon: '💡' },
  { title: 'AC Repair', slug: 'ac-repair', description: 'AC servicing and repair', priceMin: 1000, priceMax: 5000, icon: '❄️' },
  { title: 'Cleaning', slug: 'cleaning', description: 'Home cleaning services', priceMin: 800, priceMax: 3000, icon: '🧼' },
  // Subscription-style recurring checks (monthly plan)
  { title: 'Monthly Plumbing Check', slug: 'monthly-plumbing-check', description: 'Subscription: monthly preventive plumbing inspection', priceMin: 199, priceMax: 499, icon: '🗓️' },
  { title: 'Monthly Electrical Check', slug: 'monthly-electrical-check', description: 'Subscription: monthly safety inspection for electrical points', priceMin: 199, priceMax: 499, icon: '🗓️' },
  { title: 'Monthly Cleaning', slug: 'monthly-cleaning', description: 'Subscription: scheduled monthly home cleaning', priceMin: 299, priceMax: 899, icon: '🗓️' },
  { title: 'Water Tank Cleaning', slug: 'water-tank-cleaning', description: 'Tank cleaning & sanitization', priceMin: 1200, priceMax: 4000, icon: '🪣' },
  { title: 'Gas Inspection', slug: 'gas-inspection', description: 'Safety checks for gas systems', priceMin: 700, priceMax: 2500, icon: '🔥' },
  { title: 'Carpentry', slug: 'carpentry', description: 'Doors, cupboards, furniture repair', priceMin: 700, priceMax: 3500, icon: '🪚' },
  { title: 'Painting', slug: 'painting', description: 'Wall painting and touch-ups', priceMin: 1500, priceMax: 12000, icon: '🎨' },
  { title: 'Pest Control', slug: 'pest-control', description: 'Safe, verified pest treatment', priceMin: 1200, priceMax: 6000, icon: '🪳' },
  { title: 'Appliance Repair', slug: 'appliance-repair', description: 'Fridge, washing machine, microwave', priceMin: 800, priceMax: 5000, icon: '🧰' },
  { title: 'TV Repair', slug: 'tv-repair', description: 'LED/LCD/Smart TV diagnosis and repair', priceMin: 700, priceMax: 6000, icon: '📺' },
  { title: 'RO/Water Purifier Service', slug: 'ro-service', description: 'Filter change, servicing, installation', priceMin: 600, priceMax: 2500, icon: '🚰' },
  { title: 'Bathroom Deep Clean', slug: 'bathroom-deep-clean', description: 'Stain removal and sanitization', priceMin: 900, priceMax: 3500, icon: '🧽' },
  { title: 'Home Sanitization', slug: 'home-sanitization', description: 'Disinfection for a safer home', priceMin: 1000, priceMax: 4000, icon: '🧴' }
];

async function seedServicesIfEmpty() {
  const count = await Service.countDocuments();
  if (count > 0) return { seeded: false, count };

  const ops = DEFAULT_SERVICES.map((s) => ({
    updateOne: {
      filter: { slug: s.slug },
      update: { $set: s },
      upsert: true
    }
  }));
  await Service.bulkWrite(ops, { ordered: false });
  const after = await Service.countDocuments();
  return { seeded: true, count: after };
}

module.exports = { seedServicesIfEmpty, DEFAULT_SERVICES };
