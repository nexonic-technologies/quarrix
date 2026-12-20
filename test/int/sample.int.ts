import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import * as db from '../../src/main/db';
import * as crm from '../../src/main/crm';
import * as demo from '../../src/main/demo';
import { sourceInfo } from '../../src/main/sources/catalog';

before(() => { db.openDb(join(process.env.QUARRIX_TEST_DIR!, 'sample.db')); crm.migrate(); });

test('sample data fills every main screen and is graded like real leads', () => {
  const own = db.upsertLead({ name: 'My Real Client', category: 'Dentists', city: 'Austin', country: 'US', source: 'manual' })[0];
  db.saveJob({ id: 'my-job', title: 'Mine', company: 'Me', status: 'Applied' } as any);
  assert.equal(demo.hasSample(), false);
  const r = demo.loadSample();
  assert.equal(r.leads, 22);
  assert.equal(demo.hasSample(), true);
  const leads = db.raw().prepare('SELECT * FROM leads WHERE source = ?').all(demo.SAMPLE_SOURCE) as any[];
  assert.equal(leads.length, 22);
  assert.ok(leads.every((l) => l.grade && l.domain.endsWith('.example') && l.tags === demo.SAMPLE_TAG), 'graded, fictional and tagged');
  assert.ok(new Set(leads.map((l) => l.created_at.slice(0, 10))).size > 5, 'dates spread for the dashboard');
  assert.equal((crm.listDeals() as any[]).length, 9);
  assert.equal((crm.listTasks({ open: true }) as any[]).length, 6);
  assert.equal(db.savedJobs().filter((j: any) => j.id.startsWith('sample-')).length, 6);
  assert.throws(() => demo.loadSample(), /already loaded/);
  // Sample records are never contacted, exported or checked online.
  assert.equal(sourceInfo('sample')?.contact, false);
  assert.equal(sourceInfo('sample')?.export, false);
  assert.match(db.blockOf(leads[0]), /terms of the source/);
  assert.equal((db.raw().prepare("SELECT COUNT(*) n FROM leads WHERE source = 'sample' AND enriched_at IS NULL").get() as any).n, 0);

  demo.removeSample();
  assert.equal(demo.hasSample(), false);
  assert.equal((db.raw().prepare('SELECT COUNT(*) n FROM leads').get() as any).n, 1, 'only the user lead is left');
  assert.ok(db.getLead(own));
  assert.equal((crm.listDeals() as any[]).length, 0);
  assert.equal((crm.listTasks({}) as any[]).length, 0);
  assert.deepEqual(db.savedJobs().map((j: any) => j.id), ['my-job']);
  assert.equal((db.raw().prepare("SELECT COUNT(*) n FROM events WHERE type = 'job_status' AND detail LIKE '%Sample data%'").get() as any).n, 0);
});
