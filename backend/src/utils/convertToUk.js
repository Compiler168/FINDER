import { connectDB, disconnectDB } from '../config/db.js';
import { Company } from '../models/Company.js';
import { User } from '../models/User.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { Notification } from '../models/Notification.js';

const PKR_PER_GBP = 357.5;

const CITY_MAP = {
  'Lahore, Pakistan': 'Wolverhampton, United Kingdom',
  'Karachi, Pakistan': 'London, United Kingdom',
  'Islamabad, Pakistan': 'Manchester, United Kingdom',
  Pakistan: 'United Kingdom',
};

const PHONE_MAP = {
  '+92 301 4829104': '+44 7700 900123',
  '+92 321 9045122': '+44 7700 900456',
  '+92 333 7710293': '+44 7700 900789',
  '+92 345 6120987': '+44 7700 900321',
};

async function run() {
  await connectDB();

  // 1. Update Muzamil Tech Ltd (formerly NovaPulse Labs) + remaining companies
  const companies = await Company.find();
  for (const comp of companies) {
    let changed = false;
    if (comp.name === 'NovaPulse Labs' || comp.name === 'Muzamil Tech Ltd') {
      comp.name = 'Muzamil Tech Ltd';
      comp.companyNumber = '17617102';
      comp.initials = 'MT';
      comp.location = 'Office 2506, 85 Dunstall Hill, Wolverhampton, WV6 0SR, United Kingdom';
      comp.website = 'https://muzamiltech.co.uk';
      comp.about =
        'Muzamil Tech Ltd (Company No. 17617102) is registered at Office 2506, 85 Dunstall Hill, Wolverhampton, WV6 0SR, United Kingdom. We build developer-first observability and distributed AI workflow tools with a focus on engineering craft and continuous mentorship.';
      changed = true;
    } else if (CITY_MAP[comp.location]) {
      comp.location = CITY_MAP[comp.location];
      changed = true;
    }
    if (comp.website && comp.website.includes('crescentcommerce.pk')) {
      comp.website = comp.website.replace('crescentcommerce.pk', 'crescentcommerce.co.uk');
      changed = true;
    }
    if (changed) await comp.save();
  }

  // 2. Update user locations, phones, and employer headline referencing NovaPulse Labs
  const users = await User.find();
  for (const user of users) {
    let changed = false;
    if (CITY_MAP[user.location]) {
      user.location = CITY_MAP[user.location];
      changed = true;
    }
    if (PHONE_MAP[user.phone]) {
      user.phone = PHONE_MAP[user.phone];
      changed = true;
    }
    if (user.headline && user.headline.includes('NovaPulse Labs')) {
      user.headline = user.headline.replace(/NovaPulse Labs/g, 'Muzamil Tech Ltd');
      changed = true;
    }
    if (changed) await user.save();
  }

  // 3. Convert PKR jobs to GBP using mid-market rate (1 GBP = 357.5 PKR) and UK cities
  const jobs = await Job.find();
  for (const job of jobs) {
    let changed = false;
    if (job.currency === 'PKR') {
      job.salaryMin = Math.round((job.salaryMin || 0) / PKR_PER_GBP);
      job.salaryMax = Math.round((job.salaryMax || 0) / PKR_PER_GBP);
      job.currency = 'GBP';
      changed = true;
    }
    if (CITY_MAP[job.location]) {
      job.location = CITY_MAP[job.location];
      changed = true;
    }
    if (job.description && job.description.includes('NovaPulse')) {
      job.description = job.description.replace(/NovaPulse Labs/g, 'Muzamil Tech Ltd').replace(/NovaPulse/g, 'Muzamil Tech Ltd');
      changed = true;
    }
    if (changed) await job.save();
  }

  // 4. Update application notes & notifications referencing NovaPulse / PKT
  await Application.updateMany(
    { interviewNote: /PKT/ },
    [{ $set: { interviewNote: { $replaceAll: { input: '$interviewNote', find: 'PKT', replacement: 'GMT' } } } }]
  );

  const notifs = await Notification.find({
    $or: [{ title: /NovaPulse/ }, { message: /NovaPulse/ }],
  });
  for (const n of notifs) {
    n.title = n.title.replace(/NovaPulse Labs/g, 'Muzamil Tech Ltd').replace(/NovaPulse/g, 'Muzamil Tech Ltd');
    n.message = n.message.replace(/NovaPulse Labs/g, 'Muzamil Tech Ltd').replace(/NovaPulse/g, 'Muzamil Tech Ltd');
    await n.save();
  }

  console.log('[ConvertToUK] MongoDB Atlas records updated cleanly.');
  await disconnectDB();
}

run().catch((err) => {
  console.error('[ConvertToUK] Error:', err);
  process.exit(1);
});
