// Sample data (QF-115). Fills a fresh install with clearly fictional businesses, deals, tasks and saved jobs so a new user
// can see every screen working before running a real search. Every record is marked as sample data and removed in one
// step; nothing here contacts the network or touches records the user created.
import * as db from './db';
import * as crm from './crm';
import { rescore } from './jobs';
import { current } from './scope';

export const SAMPLE_SOURCE = 'sample';
export const SAMPLE_TAG = 'Sample data';
const JOB_PREFIX = 'sample-';

type Biz = [name: string, category: string, city: string, country: string, lat: number, lon: number, rating: number, reviews: number, needs: string, https: boolean, status: string];

// Fictional names on the reserved .example domain, and 555 phone numbers, so no real business is shown.
const BUSINESSES: Biz[] = [
  ['Lakeside Dental Studio', 'Dentists', 'Austin', 'US', 30.2672, -97.7431, 4.1, 86, 'faster website, online booking', false, 'interested'],
  ['Bluebonnet Family Dentistry', 'Dentists', 'Austin', 'US', 30.2849, -97.7341, 4.6, 212, 'footer refresh', true, 'contacted'],
  ['Riverbend Smiles', 'Dentists', 'Austin', 'US', 30.2500, -97.7500, 3.9, 41, 'HTTPS, faster website', false, 'new'],
  ['Congress Avenue Orthodontics', 'Dentists', 'Austin', 'US', 30.2711, -97.7437, 4.8, 390, 'contact form', true, 'won'],
  ['South Lamar Coffee Roasters', 'Cafes', 'Austin', 'US', 30.2465, -97.7792, 4.4, 158, 'online ordering', true, 'replied'],
  ['Eastside Brew Bar', 'Cafes', 'Austin', 'US', 30.2620, -97.7210, 4.0, 63, 'mobile-ready site', false, 'new'],
  ['Hill Country Fitness Club', 'Gyms', 'Austin', 'US', 30.3072, -97.7560, 4.3, 120, 'faster website', true, 'contacted'],
  ['Barton Creek Physio', 'Physiotherapists', 'Austin', 'US', 30.2600, -97.8000, 4.7, 98, 'online booking', true, 'interested'],
  ['Camden Lock Bakery', 'Bakeries', 'London', 'GB', 51.5413, -0.1466, 4.5, 301, 'online ordering', true, 'new'],
  ['Shoreditch Legal Partners', 'Law firms', 'London', 'GB', 51.5255, -0.0786, 4.2, 54, 'footer refresh, faster website', true, 'contacted'],
  ['Greenwich Pilates House', 'Gyms', 'London', 'GB', 51.4826, -0.0077, 4.9, 175, 'online booking', true, 'won'],
  ['Brixton Bike Repair', 'Bicycle shops', 'London', 'GB', 51.4613, -0.1156, 4.6, 88, 'contact form', false, 'new'],
  ['Kensington Skin Clinic', 'Dermatologists', 'London', 'GB', 51.4991, -0.1938, 4.0, 47, 'faster website', true, 'replied'],
  ['Queen West Design Co.', 'Interior designers', 'Toronto', 'CA', 43.6465, -79.4111, 4.7, 66, 'mobile-ready site', false, 'interested'],
  ['Harbourfront Vet Clinic', 'Veterinarians', 'Toronto', 'CA', 43.6387, -79.3817, 4.5, 140, 'online booking', true, 'new'],
  ['Leslieville Yoga Loft', 'Gyms', 'Toronto', 'CA', 43.6626, -79.3305, 4.8, 92, 'footer refresh', true, 'contacted'],
  ['Annex Tutoring Centre', 'Tutors', 'Toronto', 'CA', 43.6684, -79.4045, 4.3, 37, 'HTTPS', false, 'new'],
  ['Marina Bay Florist', 'Florists', 'Dubai', 'AE', 25.0805, 55.1403, 4.4, 73, 'online ordering', true, 'new'],
  ['Jumeirah Home Services', 'Cleaning services', 'Dubai', 'AE', 25.2048, 55.2708, 3.8, 29, 'faster website, contact form', false, 'lost'],
  ['Gulberg Print House', 'Printing services', 'Lahore', 'PK', 31.5204, 74.3587, 4.2, 58, 'mobile-ready site', false, 'new'],
  ['F-7 Smile Dental', 'Dentists', 'Islamabad', 'PK', 33.7215, 73.0560, 4.6, 104, 'online booking', true, 'contacted'],
  ['Clifton Seaside Cafe', 'Cafes', 'Karachi', 'PK', 24.8138, 67.0300, 4.1, 211, 'online ordering', true, 'new'],
];

const JOBS = [
  { title: 'Frontend Developer', company: 'Northwind Labs', location: 'Remote', workplace: 'remote', type: 'Full-time', level: 'Mid', salary: '$95,000 – $120,000', status: 'Interview', match: 86 },
  { title: 'Product Designer', company: 'Brightline Studio', location: 'London, UK', workplace: 'hybrid', type: 'Full-time', level: 'Senior', salary: '£65,000 – £80,000', status: 'Applied', match: 78 },
  { title: 'Data Analyst', company: 'Maple Analytics', location: 'Toronto, Canada', workplace: 'onsite', type: 'Full-time', level: 'Junior', salary: 'CA$70,000 – CA$82,000', status: 'Applied', match: 71 },
  { title: 'Customer Success Manager', company: 'Cobalt Software', location: 'Remote', workplace: 'remote', type: 'Full-time', level: 'Mid', salary: '$70,000 – $85,000', status: 'Offer', match: 82 },
  { title: 'SEO Specialist', company: 'Harbor Digital', location: 'Dubai, UAE', workplace: 'hybrid', type: 'Contract', level: 'Mid', salary: 'AED 18,000 / month', status: 'Saved', match: 74 },
  { title: 'React Native Developer', company: 'Pinecone Apps', location: 'Remote', workplace: 'remote', type: 'Full-time', level: 'Senior', salary: '$110,000 – $140,000', status: 'Saved', match: 69 },
];

// Fictional contact people, one for every other business.
const CONTACTS: [string, string][] = [['Maya Lin', 'Practice manager'], ['Daniel Ortiz', 'Owner'], ['Priya Shah', 'Office manager'], ['Tom Becker', 'Owner'], ['Sara Haddad', 'Marketing lead'], ['Omar Khan', 'Managing partner'], ['Lena Fischer', 'Owner'], ['Ali Raza', 'Director'], ['Grace Wu', 'Studio manager'], ['Hamza Iqbal', 'Owner'], ['Nadia Aziz', 'Clinic manager']];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const daysAgo = (d: number, h = 10) => new Date(Date.now() - d * 864e5 - h * 36e5).toISOString();
const daysAhead = (d: number) => new Date(Date.now() + d * 864e5).toISOString();

export function hasSample() {
  const n = (db.raw().prepare('SELECT COUNT(*) n FROM leads WHERE source = ?').get(SAMPLE_SOURCE) as { n: number }).n;
  const j = (db.raw().prepare('SELECT COUNT(*) n FROM saved_jobs WHERE id LIKE ?').get(`${JOB_PREFIX}%`) as { n: number }).n;
  return n + j > 0;
}

/** Adds the sample records to the current client workspace. Returns the counts added. */
export function loadSample() {
  if (hasSample()) throw new Error('Sample data is already loaded. Remove it first to load it again.');
  const client = current();
  const ids: number[] = [];
  db.raw().transaction(() => {
    BUSINESSES.forEach(([name, category, city, country, lat, lon, rating, reviews, needs, https, status], i) => {
      const domain = `${slug(name)}.example`;
      const email = `hello@${domain}`;
      const findings = [!https && 'No HTTPS: browsers mark the site "Not secure".', needs.includes('faster') && 'Slow website: the home page takes over 4 seconds.', needs.includes('mobile') && 'Not mobile-ready: no viewport tag.', needs.includes('footer') && 'Outdated footer year.', needs.includes('contact form') && 'No contact form found.'].filter(Boolean);
      const [id] = db.upsertLead({
        name, category, city, country, lat, lon, rating, reviews, client, status,
        address: `${100 + i * 7} Sample Street`, phone: `+1 555 01${String(i).padStart(2, '0')}`,
        website: `https://${domain}`, domain, email, emails: JSON.stringify([email]),
        socials: JSON.stringify({ instagram: `https://instagram.com/${slug(name)}` }),
        email_status: i % 3 === 0 ? 'verified' : 'mx-ok', email_checked_at: daysAgo(i % 9),
        source: SAMPLE_SOURCE, source_ref: `sample-${i}`, tags: SAMPLE_TAG, needs,
        ...(i % 2 === 0 ? { contact_name: CONTACTS[i / 2][0], contact_role: CONTACTS[i / 2][1] } : {}),
        fit: Math.max(35, Math.min(95, Math.round(55 + (5 - rating) * 18 + findings.length * 6))),
        audit: JSON.stringify({ facts: { https, mobile: !needs.includes('mobile'), contactForm: !needs.includes('contact form') }, findings }),
        provenance: JSON.stringify({ listing: { source: SAMPLE_TAG, at: daysAgo(i % 28) }, emails: { [email]: `https://${domain}/contact` } }),
        summary: `${category.replace(/s$/, '')} in ${city}. Sample record for trying Quarrix.`,
        checked_at: daysAgo(i % 12), enriched_at: daysAgo(i % 12),
      } as never);
      // Spread creation dates over the last four weeks so the dashboard chart has a real shape.
      db.raw().prepare('UPDATE leads SET created_at = ?, updated_at = ? WHERE id = ?').run(daysAgo((i * 5) % 27, i % 8), daysAgo(i % 5), id);
      rescore(id);
      ids.push(id);
    });
    const deal = (i: number, title: string, value: number, currency: string, stage: string, close: number) =>
      crm.saveDeal({ lead_id: ids[i], title, value, currency, stage, expected_close: daysAhead(close).slice(0, 10), notes: SAMPLE_TAG });
    const deals = [
      deal(0, 'Website rebuild and online booking', 4800, 'USD', 'proposal', 14),
      deal(3, 'SEO retainer, 6 months', 7200, 'USD', 'won', -3),
      deal(4, 'Online ordering setup', 2600, 'USD', 'talking', 21),
      deal(7, 'Booking widget and Google profile', 1900, 'USD', 'negotiation', 7),
      deal(9, 'Site speed and security fixes', 3100, 'GBP', 'proposal', 18),
      deal(10, 'New website with class schedule', 5400, 'GBP', 'won', -10),
      deal(13, 'Mobile-friendly redesign', 6200, 'CAD', 'lead', 30),
      deal(18, 'Contact form and HTTPS', 900, 'AED', 'lost', -6),
      deal(20, 'Appointment booking', 150000, 'PKR', 'talking', 25),
    ];
    const task = (lead: number, dealId: number | null, title: string, kind: string, due: number) =>
      crm.saveTask({ lead_id: ids[lead], deal_id: dealId, title, kind, due_at: daysAhead(due), notes: SAMPLE_TAG });
    task(0, deals[0], 'Follow up on the proposal', 'email', 1);
    task(7, deals[3], 'Call to agree the final price', 'call', 2);
    task(4, deals[2], 'Send online ordering demo', 'email', 3);
    task(13, deals[6], 'Book a discovery call', 'call', 5);
    task(9, deals[4], 'Share the speed report', 'email', 0.2);
    task(20, deals[8], 'Prepare quotation in PKR', 'todo', 4);
    JOBS.forEach((j, i) => {
      const id = `${JOB_PREFIX}${i}`;
      db.saveJob({ id, source: SAMPLE_TAG, url: '', posted: daysAgo(i + 1).slice(0, 10), tags: [SAMPLE_TAG], snippet: 'Sample job for trying the career tools.', why: 'Sample match', ...j } as never);
      if (j.status !== 'Saved') db.raw().prepare("INSERT INTO events (lead_id, at, type, detail) VALUES (NULL, ?, 'job_status', ?)").run(daysAgo(i * 3 + 1), `Applied: ${j.title} at ${j.company} (${SAMPLE_TAG})`);
    });
  })();
  return { leads: ids.length, deals: 9, tasks: 6, jobs: JOBS.length };
}

/** Removes every sample record and nothing else. */
export function removeSample() {
  let leads = 0;
  db.raw().transaction(() => {
    const ids = (db.raw().prepare('SELECT id FROM leads WHERE source = ?').all(SAMPLE_SOURCE) as { id: number }[]).map((r) => r.id);
    if (ids.length) {
      const q = ids.map(() => '?').join(',');
      db.raw().prepare(`DELETE FROM tasks WHERE lead_id IN (${q}) OR deal_id IN (SELECT id FROM deals WHERE lead_id IN (${q}))`).run(...ids, ...ids);
      db.raw().prepare(`DELETE FROM deals WHERE lead_id IN (${q})`).run(...ids);
      leads = db.deleteLeads(ids);
    }
    db.raw().prepare('DELETE FROM saved_jobs WHERE id LIKE ?').run(`${JOB_PREFIX}%`);
    db.raw().prepare("DELETE FROM events WHERE type = 'job_status' AND lead_id IS NULL AND detail LIKE ?").run(`%(${SAMPLE_TAG})`);
  })();
  return { removed: true, leads };
}
