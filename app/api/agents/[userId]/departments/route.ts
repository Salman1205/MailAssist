/**
 * GET /api/agents/[userId]/departments
 * Get departments assigned to a user
 * 
 * PATCH /api/agents/[userId]/departments
 * Update user's department assignments
 * Only admins can modify assignments, and only within their own business
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-client';
import { validateBusinessSession } from '@/lib/session';
import { getAllDepartments, getUserDepartments, updateUserDepartments } from '@/lib/departments';
import { getUserById } from '@/lib/users';
import { canEditAccess, canViewAccess } from '@/lib/access-rules';

const deny = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    try {
        const { userId } = await params;

        const currentUser = await validateBusinessSession();
        if (!currentUser) return deny('Unauthorized', 401);

        const target = await getUserById(userId);
        if (!target || !canViewAccess(currentUser, target)) return deny('User not found', 404);

        // Get user's departments
        const departments = await getUserDepartments(userId);

        return NextResponse.json({ departments });
    } catch (error) {
        console.error('[GetUserDepartments] Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch user departments' },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    try {
        const { userId } = await params;
        const currentUser = await validateBusinessSession();
        if (!currentUser) return deny('Unauthorized', 401);
        if (currentUser.role !== 'admin') return deny('Only admins can change access.', 403);

        const target = await getUserById(userId);
        if (!target || !canEditAccess(currentUser, target)) return deny('User not found', 404);

        const body = await request.json();
        const { departmentIds = [], hasFullAccess } = body;

        if (!Array.isArray(departmentIds)) return deny('departmentIds must be an array', 400);
        if (departmentIds.length > 0) {
            const own = new Set((await getAllDepartments(null, currentUser.businessId)).map(d => d.id));
            if (!departmentIds.every(id => own.has(id))) return deny('Unknown workstream', 400);
        }

        const supabase = createServerClient();

        // 1. Update Full Access Flag if provided
        if (typeof hasFullAccess === 'boolean') {
            const { error } = await supabase
                .from('users')
                .update({ has_full_access: hasFullAccess })
                .eq('id', userId);

            if (error) {
                console.error('[UpdateUserFullAccess] Error:', error);
                // Continue though, as departments might still need updating
            }
        }

        // 2. Update user's departments
        const success = await updateUserDepartments(userId, departmentIds);

        if (!success) return deny('Failed to update user departments', 500);

        // Fetch updated departments
        const departments = await getUserDepartments(userId);

        return NextResponse.json({
            success: true,
            departments,
        });
    } catch (error) {
        console.error('[UpdateUserDepartments] Error:', error);
        return NextResponse.json(
            { error: 'Failed to update user departments' },
            { status: 500 }
        );
    }
}
