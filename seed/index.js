const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Crawl = require('../models/Crawl');
const Venue = require('../models/Venue');
const { venues, crawls } = require('./starter.json');

// Fills a brand new database with starter crawls, so the site is not empty.
// Does nothing once anyone has an account.
module.exports = async () => {
  if (await User.countDocuments()) return;
  const hash = (password) => bcrypt.hash(password, 10);

  // Nobody can log in as the team, so visitors can't change the starter crawls.
  const team = await User.create({ username: 'Crawl team', email: 'team@crawl.invalid', password: await hash(crypto.randomBytes(24).toString('hex')) });
  // The shared account behind the "Look around with the demo account" button.
  await User.create({ username: 'Demo', email: 'demo@appacademy.com', password: await hash('howsthecodelooking?') });

  await Venue.insertMany(venues.map(venue => ({ ...venue, creator_id: team._id })));
  await Crawl.insertMany(crawls.map(crawl => ({ ...crawl, creator_id: team._id })));
  console.log('Added the starter crawls');
};
