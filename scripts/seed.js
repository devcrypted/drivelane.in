import { readFile } from 'node:fs/promises';

/**
 * Local seed helper when running `wrangler dev` with D1 local persistence.
 * To seed in production, use `wrangler d1 execute` or dashboard import.
 */
const cars = [
  {
    name: 'Maruti Suzuki Swift 2019',
    description: 'Well maintained, single owner, city driven. Excellent mileage.',
    features: ['Airbags', 'ABS', 'Bluetooth', 'Rear Parking Sensors'],
    price: 520000,
    seller_name: 'Rohit Sharma',
    seller_contact: '+91-9000000001',
    image_refs: ['swift-2019-1.jpg', 'swift-2019-2.jpg']
  },
  {
    name: 'Hyundai Creta 2020',
    description: 'Top model with sunroof, full service history.',
    features: ['Sunroof', 'Cruise Control', 'LED Headlamps'],
    price: 1350000,
    seller_name: 'Anita Kumar',
    seller_contact: '+91-9000000002',
    image_refs: ['creta-2020-1.jpg', 'creta-2020-2.jpg']
  }
];

function sqlInsertCar(c) {
  return `INSERT INTO cars (name, description, features, price, seller_name, seller_contact, image_refs) VALUES (
    ${q(c.name)}, ${q(c.description)}, ${q(JSON.stringify(c.features))}, ${c.price}, ${q(c.seller_name)}, ${q(c.seller_contact)}, ${q(JSON.stringify(c.image_refs))}
  );`;
}
function q(v) { return `'${String(v).replaceAll("'", "''")}'`; }

const sql = `BEGIN TRANSACTION;\n${cars.map(sqlInsertCar).join('\n')}\nCOMMIT;`;

console.log('-- Save this SQL to a file and apply via wrangler d1 execute --');
console.log(sql);
