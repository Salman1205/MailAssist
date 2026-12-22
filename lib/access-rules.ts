/**
 * Who may view and change a user's workstream access.
 */

export interface AccessActor {
  id: string;
  role: string;
  businessId: string | null;
}

export interface AccessTarget {
  id: string;
  businessId?: string | null;
}

const sameBusiness = (actor: AccessActor, target: AccessTarget): boolean =>
  Boolean(actor.businessId) && actor.businessId === target.businessId;

/** People can view their own access; anyone else's only within the same business. */
export function canViewAccess(actor: AccessActor, target: AccessTarget): boolean {
  return actor.id === target.id || sameBusiness(actor, target);
}

/** Only admins can change access, and only within their own business. */
export function canEditAccess(actor: AccessActor, target: AccessTarget): boolean {
  return actor.role === 'admin' && sameBusiness(actor, target);
}
