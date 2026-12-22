import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canEditAccess, canViewAccess } from '../lib/access-rules';

const actor = (role: string, businessId: string | null = 'b1') => ({ id: 'me', role, businessId });
const teammate = { id: 'other', businessId: 'b1' };
const outsider = { id: 'other', businessId: 'b2' };

test('only admins can edit access', () => {
  assert.equal(canEditAccess(actor('admin'), teammate), true);
  assert.equal(canEditAccess(actor('manager'), teammate), false);
  assert.equal(canEditAccess(actor('agent'), { id: 'me', businessId: 'b1' }), false);
});

test('admins cannot edit another business, or users with no business', () => {
  assert.equal(canEditAccess(actor('admin'), outsider), false);
  assert.equal(canEditAccess(actor('admin', null), { id: 'other', businessId: null }), false);
});

test('people can view themselves and teammates only', () => {
  assert.equal(canViewAccess(actor('agent', null), { id: 'me', businessId: null }), true);
  assert.equal(canViewAccess(actor('agent'), teammate), true);
  assert.equal(canViewAccess(actor('agent'), outsider), false);
});
