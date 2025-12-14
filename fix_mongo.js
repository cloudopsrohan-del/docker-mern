// Connect to MongoDB
db = db.getSiblingDB('admin');
db.auth('admin', 'admin123');

// Create or switch to testdb
db = db.getSiblingDB('testdb');

// Create items collection if not exists
if (!db.getCollectionNames().includes('items')) {
  db.createCollection('items');
  print('✅ Created items collection');
}

// Insert sample data
db.items.insertMany([
  { name: 'Docker', description: 'Container platform' },
  { name: 'MongoDB', description: 'NoSQL database' },
  { name: 'Node.js', description: 'Backend runtime' },
  { name: 'React', description: 'Frontend library' }
]);

print('✅ Inserted sample data');
print('Total items:', db.items.countDocuments());
