"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Member {
  id: string
  name: string
  email?: string | null
  role: string
}

interface AssignUsersDialogProps {
  department: { id: string; name: string } | null
  open: boolean
  /** Only admins may change assignments; the API enforces the same rule. */
  canEdit: boolean
  onOpenChange: (open: boolean) => void
  /** Called after any change reaches the server; message is null if only part of it saved. */
  onSaved: (message: string | null) => void
}

async function readJson(response: Response, fallback: string) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || fallback)
  return data
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong")

export default function AssignUsersDialog({ department, open, canEdit, onOpenChange, onSaved }: AssignUsersDialogProps) {
  const [members, setMembers] = useState<Member[]>([])
  const [assigned, setAssigned] = useState<ReadonlySet<string>>(new Set())
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const departmentId = department?.id

  useEffect(() => {
    if (!open || !departmentId) return
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setLoaded(false)
      setError(null)
      try {
        const [team, current] = await Promise.all([
          fetch("/api/users", { cache: "no-store" }).then((r) => readJson(r, "Could not load your team")),
          fetch(`/api/departments/${departmentId}/users`, { cache: "no-store" }).then((r) =>
            readJson(r, "Could not load assigned users"),
          ),
        ])
        if (cancelled) return
        const ids = new Set<string>((current.users || []).map((u: { userId: string }) => u.userId))
        setMembers(team.users || [])
        setAssigned(ids)
        setSelected(ids)
        setLoaded(true)
      } catch (err) {
        if (!cancelled) setError(errorText(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [open, departmentId])

  const toggle = (id: string) =>
    setSelected((prev) => (prev.has(id) ? new Set([...prev].filter((x) => x !== id)) : new Set([...prev, id])))

  const added = [...selected].filter((id) => !assigned.has(id))
  const removed = [...assigned].filter((id) => !selected.has(id))
  const hasChanges = added.length > 0 || removed.length > 0

  const save = async () => {
    if (!department) return
    setSaving(true)
    setError(null)
    let changed = false
    try {
      const url = `/api/departments/${department.id}/users`
      if (added.length > 0) {
        await readJson(
          await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userIds: added }),
          }),
          "Could not assign users",
        )
        changed = true
        // Keep state accurate if a removal below fails and the user retries.
        setAssigned((prev) => new Set([...prev, ...added]))
      }
      for (const id of removed) {
        await readJson(await fetch(`${url}/${id}`, { method: "DELETE" }), "Could not remove user")
        changed = true
        setAssigned((prev) => new Set([...prev].filter((x) => x !== id)))
      }
      onSaved(`Updated users for ${department.name}`)
      onOpenChange(false)
    } catch (err) {
      setError(errorText(err))
      if (changed) onSaved(null)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="bg-slate-900/95 border-slate-800 backdrop-blur-2xl sm:max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white">Assign Users</DialogTitle>
          <DialogDescription className="text-slate-400 text-base">
            {canEdit ? `Choose who works on ${department?.name}` : `Only admins can change who works on ${department?.name}`}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-72 overflow-y-auto space-y-1 py-2">
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-slate-400" aria-label="Loading users" />
            </div>
          ) : loaded && members.length === 0 ? (
            <p className="text-slate-400 text-sm">No team members yet. Invite people from Team Management first.</p>
          ) : loaded ? (
            members.map((member) => (
              <label
                key={member.id}
                htmlFor={`assign-${member.id}`}
                className="flex items-center gap-3 rounded-xl px-3 py-2 cursor-pointer hover:bg-white/5"
              >
                <Checkbox
                  id={`assign-${member.id}`}
                  className="border-slate-500 dark:border-slate-500"
                  checked={selected.has(member.id)}
                  disabled={!canEdit || saving}
                  onCheckedChange={() => toggle(member.id)}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-white">{member.name}</span>
                  {member.email && <span className="block truncate text-xs text-slate-400">{member.email}</span>}
                </span>
                <span className="text-xs capitalize text-slate-400">{member.role}</span>
              </label>
            ))
          ) : null}
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            className="text-slate-400 hover:text-white hover:bg-white/5 rounded-xl px-6"
          >
            {canEdit ? "Cancel" : "Close"}
          </Button>
          {canEdit && (
            <Button onClick={save} disabled={!loaded || !hasChanges || saving} className="rounded-xl px-8 font-bold">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Saving" /> : "Save"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
