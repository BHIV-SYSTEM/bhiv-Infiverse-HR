import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { AuroraBackground, BrandMark, Icon, PageHero, StatTile, ThemeMenu } from '../../components/ui'
import {
  fetchAdminTenants,
  fetchAdminClients,
  createAdminTenant,
  updateAdminTenant,
  linkTenantClient,
  createAdminTenantInvite,
  fetchAdminTenantInvites,
  revokeAdminTenantInvite,
  type AdminTenantsResponse,
  type AdminClientAccount,
  type TenantClientAccount,
  type TenantNode,
  type TenantInvite,
} from '../../services/api'

/**
 * Platform admin: tenant hierarchy management.
 *
 * platform (BHIV/Sampada) -> key accounts (e.g. SVA) -> accounts (SVA's
 * clients). Every action here is platform-scoped; key accounts manage their
 * own subset from the client portal (Sub-Clients page).
 */
export default function AdminTenantsPage() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<AdminTenantsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Create key-account form
  const [newName, setNewName] = useState('')
  const [newTenantId, setNewTenantId] = useState('')
  const [provisionMode, setProvisionMode] = useState<'none' | 'link' | 'new'>('none')
  const [newClientId, setNewClientId] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newCompany, setNewCompany] = useState('')

  // Inline "add client under key account" state: key account tenant_id -> form fields
  const [addUnder, setAddUnder] = useState<string | null>(null)
  const [childName, setChildName] = useState('')
  const [childEmail, setChildEmail] = useState('')
  const [childPassword, setChildPassword] = useState('')
  const [childCompany, setChildCompany] = useState('')

  // Inline "link existing CP account" state
  const [linkFor, setLinkFor] = useState<string | null>(null)
  const [linkClientId, setLinkClientId] = useState('')
  const [linkPicked, setLinkPicked] = useState(false)
  const [linkFocused, setLinkFocused] = useState(false)

  // All Client-Portal accounts — discovery panel so the owner never opens MongoDB
  const [clients, setClients] = useState<AdminClientAccount[]>([])

  // Tenanted invite links (share access; single-use, 7-day expiry)
  const [inviteFor, setInviteFor] = useState<string | null>(null)
  const [inviteList, setInviteList] = useState<Record<string, TenantInvite[]>>({})
  const [creatingInvite, setCreatingInvite] = useState(false)

  const load = useCallback(async () => {
    try {
      const result = await fetchAdminTenants()
      setData(result)
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to load tenants')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadClients = useCallback(async () => {
    try {
      const result = await fetchAdminClients()
      setClients(result.clients || [])
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to load client accounts')
    }
  }, [])

  useEffect(() => {
    load()
    loadClients()
  }, [load, loadClients])

  const refreshAll = useCallback(async () => {
    await Promise.all([load(), loadClients()])
  }, [load, loadClients])

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`Copied ${text}`)
    } catch {
      toast.error('Could not copy to clipboard')
    }
  }

  const errorMessage = (err: any, fallback: string) =>
    err?.response?.data?.detail || err?.response?.data?.error || err?.message || fallback

  const refreshInvites = useCallback(async (tenantId: string) => {
    try {
      const result = await fetchAdminTenantInvites(tenantId)
      setInviteList((prev) => ({ ...prev, [tenantId]: result.invites || [] }))
    } catch (err: any) {
      toast.error(errorMessage(err, 'Failed to load invite links'))
    }
  }, [])

  const handleOpenInvites = useCallback(
    async (tenantId: string) => {
      if (inviteFor === tenantId) {
        setInviteFor(null)
        return
      }
      setInviteFor(tenantId)
      setAddUnder(null)
      setLinkFor(null)
      await refreshInvites(tenantId)
    },
    [inviteFor, refreshInvites]
  )

  const handleCreateInvite = async (tenantId: string) => {
    setCreatingInvite(true)
    try {
      const result = await createAdminTenantInvite(tenantId)
      const url = `${window.location.origin}${result.invite.invite_path}`
      try {
        await navigator.clipboard.writeText(url)
        toast.success('Invite link created and copied')
      } catch {
        toast.success('Invite link created')
      }
      await refreshInvites(tenantId)
    } catch (err: any) {
      toast.error(errorMessage(err, 'Failed to create invite link'))
    } finally {
      setCreatingInvite(false)
    }
  }

  const handleRevokeInvite = async (tenantId: string, token: string) => {
    try {
      await revokeAdminTenantInvite(tenantId, token)
      toast.success('Invite link revoked')
      await refreshInvites(tenantId)
    } catch (err: any) {
      toast.error(errorMessage(err, 'Failed to revoke invite link'))
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) {
      toast.error('Name is required')
      return
    }
    setSubmitting(true)
    try {
      const payload: Parameters<typeof createAdminTenant>[0] = {
        name: newName.trim(),
        level: 'key_account',
      }
      if (newTenantId.trim()) payload.tenant_id = newTenantId.trim().toLowerCase()
      if (provisionMode === 'link' && newClientId.trim()) {
        payload.client_id = newClientId.trim()
      } else if (provisionMode === 'new' && newEmail.trim()) {
        payload.provision_client = {
          email: newEmail.trim(),
          company_name: newCompany.trim() || newName.trim(),
        }
        if (newPassword) payload.provision_client.password = newPassword
      }
      const result = await createAdminTenant(payload)
      toast.success(`Key account "${result.tenant?.name}" created`)
      setShowCreate(false)
      setNewName('')
      setNewTenantId('')
      setNewClientId('')
      setNewEmail('')
      setNewPassword('')
      setNewCompany('')
      setProvisionMode('none')
      await refreshAll()
    } catch (err: any) {
      toast.error(errorMessage(err, 'Failed to create key account'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleAddClient = async (e: React.FormEvent, keyAccountId: string) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const result = await createAdminTenant({
        name: childName.trim(),
        level: 'account',
        parent_tenant_id: keyAccountId,
        ...(childEmail.trim()
          ? {
              provision_client: {
                email: childEmail.trim(),
                company_name: childCompany.trim() || childName.trim(),
                ...(childPassword ? { password: childPassword } : {}),
              },
            }
          : {}),
      })
      toast.success(`Client "${result.tenant?.name}" created under ${keyAccountId}`)
      setAddUnder(null)
      setChildName('')
      setChildEmail('')
      setChildPassword('')
      setChildCompany('')
      await refreshAll()
    } catch (err: any) {
      toast.error(errorMessage(err, 'Failed to create client'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleLinkClient = async (e: React.FormEvent, tenantId: string) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await linkTenantClient(tenantId, linkClientId.trim())
      toast.success(`Client account linked to ${tenantId}`)
      setLinkFor(null)
      setLinkClientId('')
      setLinkPicked(false)
      await refreshAll()
    } catch (err: any) {
      toast.error(errorMessage(err, 'Failed to link client account'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = async (node: TenantNode) => {
    const next = node.status === 'active' ? 'suspended' : 'active'
    try {
      await updateAdminTenant(node.tenant_id, { status: next })
      toast.success(`${node.tenant_id} ${next === 'active' ? 'activated' : 'suspended'}`)
      await refreshAll()
    } catch (err: any) {
      toast.error(errorMessage(err, 'Failed to update status'))
    }
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  const inputCls = 'input-field !py-2.5 !text-sm'

  const statusPill = (status: string) =>
    `text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide ${
      status === 'active'
        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
    }`

  const renderClientAccounts = (node: TenantNode) => {
    if (!node.client_accounts?.length && !node.client_ids.length) {
      return <p className="text-xs text-[hsl(var(--muted-foreground))]">No Client-Portal account linked</p>
    }
    const accounts: TenantClientAccount[] = node.client_accounts?.length
      ? node.client_accounts
      : node.client_ids.map((id) => ({ client_id: id }))
    return (
      <div className="space-y-1.5">
        {accounts.map((acc) => (
          <div
            key={acc.client_id}
            className="flex items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border)/0.7)] bg-[hsl(var(--muted)/0.4)] px-3 py-2 text-xs"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-[hsl(var(--foreground))]">
                {acc.company_name || acc.client_id}
              </p>
              <p className="truncate text-[hsl(var(--muted-foreground))]">{acc.email || `id: ${acc.client_id}`}</p>
            </div>
            <span className="shrink-0 font-mono text-[hsl(var(--muted-foreground))]">{acc.client_id}</span>
          </div>
        ))}
      </div>
    )
  }

  const renderAccount = (node: TenantNode) => (
    <div
      key={node.tenant_id}
      className="flex items-start gap-3 rounded-xl border border-[hsl(var(--border)/0.8)] bg-[hsl(var(--surface)/0.55)] px-4 py-3 transition-colors hover:border-[hsl(var(--primary)/0.25)]"
    >
      <span
        className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
          node.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500'
        }`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-semibold text-[hsl(var(--foreground))]">{node.name}</p>
          <span className="rounded-full bg-[hsl(var(--muted))] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
            {node.level}
          </span>
          <span className={statusPill(node.status)}>{node.status}</span>
          <span className="font-mono text-[11px] text-[hsl(var(--muted-foreground))]">{node.tenant_id}</span>
        </div>
        <div className="mt-2">{renderClientAccounts(node)}</div>
      </div>
      <div className="flex shrink-0 flex-col gap-1.5">
        <button
          onClick={() => handleToggleStatus(node)}
          className="rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-2.5 py-1 text-[11px] font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))]"
        >
          {node.status === 'active' ? 'Suspend' : 'Activate'}
        </button>
        <button
          onClick={() => {
            setLinkFor(linkFor === node.tenant_id ? null : node.tenant_id)
            setLinkClientId('')
            setLinkPicked(false)
            setAddUnder(null)
          }}
          className="rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-2.5 py-1 text-[11px] font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))]"
        >
          Link CP account
        </button>
      </div>
    </div>
  )

  const renderKeyAccount = (node: TenantNode) => (
    <div key={node.tenant_id} className="card">
      <div className="relative z-[1] flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-heading text-lg font-bold text-[hsl(var(--foreground))]">{node.name}</h3>
            <span className="rounded-full bg-[hsl(var(--primary)/0.15)] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[hsl(var(--primary))]">
              key account
            </span>
            <span className={statusPill(node.status)}>{node.status}</span>
            <span className="font-mono text-xs text-[hsl(var(--muted-foreground))]">{node.tenant_id}</span>
          </div>
          <p className="mt-1 font-mono text-xs text-[hsl(var(--muted-foreground))]">{node.path}</p>
          <div className="mt-3 max-w-xl">{renderClientAccounts(node)}</div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            onClick={() => handleToggleStatus(node)}
            className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-3 py-1.5 text-xs font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))]"
          >
            {node.status === 'active' ? 'Suspend' : 'Activate'}
          </button>
          <button
            onClick={() => {
              setLinkFor(linkFor === node.tenant_id ? null : node.tenant_id)
              setLinkClientId('')
              setLinkPicked(false)
              setAddUnder(null)
            }}
            className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-3 py-1.5 text-xs font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--muted))]"
          >
            Link CP account
          </button>
          <button
            onClick={() => {
              setAddUnder(addUnder === node.tenant_id ? null : node.tenant_id)
              setLinkFor(null)
            }}
            className="btn-primary !h-auto !px-3 !py-1.5 !text-xs"
          >
            <Icon name="plus" size={13} />
            Add client
          </button>
          <button
            onClick={() => handleOpenInvites(node.tenant_id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              inviteFor === node.tenant_id
                ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300'
            }`}
          >
            <Icon name="link" size={13} />
            Share link
          </button>
        </div>
      </div>

      {inviteFor === node.tenant_id && (
        <div className="relative z-[1] mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Share invite link — single use, valid 7 days
              </p>
              <p className="text-[11px] text-[hsl(var(--muted-foreground))]">
                The recipient creates their own company account through this link; no credentials are handled here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInviteFor(null)}
              className="grid h-7 w-7 place-items-center rounded-md text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
              aria-label="Close invite links"
            >
              <Icon name="x" size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleCreateInvite(node.tenant_id)}
            disabled={creatingInvite}
            className="mb-3 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Icon name="plus" size={13} />
            {creatingInvite ? 'Creating…' : 'New invite link'}
          </button>

          {(inviteList[node.tenant_id] || []).length === 0 ? (
            <p className="text-xs text-[hsl(var(--muted-foreground))]">No invite links yet.</p>
          ) : (
            <div className="space-y-2">
              {(inviteList[node.tenant_id] || []).map((invite) => {
                const badge =
                  invite.status === 'active'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : invite.status === 'expired'
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      : invite.status === 'revoked'
                        ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                        : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
                const url = `${window.location.origin}${invite.invite_path}`
                return (
                  <div
                    key={invite.token}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border)/0.7)] bg-[hsl(var(--surface)/0.6)] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(url)}
                        title="Copy invite link"
                        className="block max-w-full truncate font-mono text-[11px] text-emerald-600 hover:underline dark:text-emerald-300"
                      >
                        {url}
                      </button>
                      <p className="mt-0.5 text-[10px] text-[hsl(var(--muted-foreground))]">
                        {invite.expires_at
                          ? `expires ${new Date(invite.expires_at).toLocaleString()}`
                          : 'no expiry'}
                        {invite.used_at ? ' · redeemed' : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide ${badge}`}>
                        {invite.status}
                      </span>
                      {invite.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleRevokeInvite(node.tenant_id, invite.token)}
                          className="rounded-md border border-red-500/40 bg-red-500/10 px-2 py-1 text-[11px] font-medium text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-300"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {linkFor === node.tenant_id &&
        (() => {
          const q = linkClientId.trim().toLowerCase()
          const pickerAccounts = clients.filter(
            (c) =>
              !c.linked_tenant_id &&
              (!q || `${c.client_id} ${c.company_name} ${c.email}`.toLowerCase().includes(q))
          )
          const showPicker = linkFocused && !linkPicked
          return (
            <form
              onSubmit={(e) => handleLinkClient(e, node.tenant_id)}
              className="relative z-[1] mt-4 flex flex-col gap-2 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--surface)/0.6)] p-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <input
                  value={linkClientId}
                  onChange={(e) => {
                    setLinkClientId(e.target.value)
                    setLinkPicked(false)
                  }}
                  onFocus={() => setLinkFocused(true)}
                  onBlur={() => setLinkFocused(false)}
                  placeholder="Search CP accounts, or type an existing client_id *"
                  className={inputCls}
                  required
                />
                {linkPicked && (
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[hsl(var(--primary)/0.15)] px-2 py-0.5 text-[10px] text-[hsl(var(--primary))]">
                    selected
                  </span>
                )}
                {showPicker && (
                  <div className="absolute left-0 right-0 z-20 mt-1 max-h-60 overflow-auto rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--popover))] shadow-lg">
                    {pickerAccounts.length === 0 ? (
                      <p className="px-3 py-2.5 text-xs text-[hsl(var(--muted-foreground))]">
                        {clients.filter((c) => !c.linked_tenant_id).length === 0
                          ? 'All CP accounts are already linked.'
                          : 'No unlinked account matches — keep typing to enter a client_id manually.'}
                      </p>
                    ) : (
                      pickerAccounts.map((acc) => (
                        <button
                          key={acc.client_id}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setLinkClientId(acc.client_id)
                            setLinkPicked(true)
                          }}
                          className="w-full border-b border-[hsl(var(--border)/0.6)] px-3 py-2 text-left transition-colors last:border-b-0 hover:bg-[hsl(var(--muted))]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-[hsl(var(--foreground))]">
                                {acc.company_name || acc.client_id}
                              </p>
                              <p className="truncate text-[11px] text-[hsl(var(--muted-foreground))]">
                                {acc.email || 'no email'}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] text-[hsl(var(--primary))]">
                              {acc.client_id}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary shrink-0 !h-auto !px-4 !py-2.5 !text-sm"
              >
                Link
              </button>
            </form>
          )
        })()}

      {addUnder === node.tenant_id && (
        <form
          onSubmit={(e) => handleAddClient(e, node.tenant_id)}
          className="relative z-[1] mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--surface)/0.6)] p-4 sm:grid-cols-2"
        >
          <input
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder="Client company name *"
            className={inputCls}
            required
          />
          <input
            value={childCompany}
            onChange={(e) => setChildCompany(e.target.value)}
            placeholder="Display company (optional)"
            className={inputCls}
          />
          <input
            type="email"
            value={childEmail}
            onChange={(e) => setChildEmail(e.target.value)}
            placeholder="Client login email (provisions CP account)"
            className={inputCls}
          />
          <input
            type="password"
            value={childPassword}
            onChange={(e) => setChildPassword(e.target.value)}
            placeholder="Password (auto-generated if empty)"
            className={inputCls}
          />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setAddUnder(null)} className="btn-outline !h-auto !px-4 !py-2 !text-sm">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary !h-auto !px-4 !py-2 !text-sm">
              {submitting ? 'Creating…' : 'Create client'}
            </button>
          </div>
        </form>
      )}

      {node.children && node.children.length > 0 && (
        <div className="relative z-[1] mt-4 space-y-3">
          <p className="text-xs uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
            Clients inside {node.name}'s subset ({node.children.length})
          </p>
          <div className="space-y-3">{node.children.map(renderAccount)}</div>
        </div>
      )}
    </div>
  )

  return (
    <div className="relative min-h-screen text-[hsl(var(--foreground))]">
      <AuroraBackground variant="admin" intensity={2} iconCount={6} />
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[hsl(var(--border)/0.75)] bg-[hsl(var(--surface)/0.82)] backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark size={38} />
            <div>
              <h1 className="font-heading text-lg font-bold leading-none tracking-tight text-[hsl(var(--foreground))]">
                Tenant Hierarchy
              </h1>
              <p className="mt-1 text-[11px] text-[hsl(var(--muted-foreground))]">
                platform → key accounts → clients · account isolation enforced per subset
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <ThemeMenu compact />
            <button onClick={() => refreshAll()} className="btn-outline !h-auto !px-3 !py-2 !text-xs">
              <Icon name="refresh" size={14} />
              Refresh
            </button>
            <button onClick={() => navigate('/control')} className="btn-outline !h-auto !px-3 !py-2 !text-xs">
              <Icon name="sliders" size={14} />
              Control Center
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[hsl(var(--destructive)/0.3)] bg-[hsl(var(--destructive)/0.08)] px-3 text-xs font-semibold text-[hsl(var(--destructive))] transition-colors hover:bg-[hsl(var(--destructive))] hover:text-[hsl(var(--destructive-foreground))]"
            >
              <Icon name="logout" size={14} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PageHero
          eyebrow="Platform admin"
          icon="building"
          title={
            <>
              Tenant <span className="text-gradient">hierarchy</span>
            </>
          }
          subtitle="Create key accounts, provision client logins and share secure invite links — all without touching the database."
          meta={
            <>
              <span className="chip">
                <Icon name="shield" size={12} /> Platform scope
              </span>
              <span className="chip">
                <Icon name="link" size={12} /> Single-use invites
              </span>
            </>
          }
          actions={
            <button onClick={() => setShowCreate(true)} className="btn-primary w-full sm:w-auto">
              <Icon name="plus" size={16} />
              New key account
            </button>
          }
        />

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatTile label="Key accounts" value={data?.counts.key_accounts ?? '—'} icon="building" tone="primary" hint="Top-level tenants" />
          <StatTile label="Clients (accounts)" value={data?.counts.accounts ?? '—'} icon="users" tone="info" hint="Sub-accounts" />
          <StatTile label="Linked CP logins" value={data?.counts.linked_clients ?? '—'} icon="link" tone="success" hint="Portal accounts" />
          <StatTile label="Scope" value="Platform" icon="shield" tone="accent" hint="Full hierarchy" />
        </div>

        {/* Create key account */}
        <div className="mt-6">
          {showCreate && (
            <form onSubmit={handleCreate} className="card space-y-4">
              <div className="relative z-[1] flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-heading text-base font-bold">
                  <span className="icon-tile-soft h-8 w-8 rounded-lg">
                    <Icon name="plus" size={15} />
                  </span>
                  New key account
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="grid h-7 w-7 place-items-center rounded-md text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
                  aria-label="Close"
                >
                  <Icon name="x" size={15} />
                </button>
              </div>
              <div className="relative z-[1] grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Company name (e.g. SVA) *"
                  className={inputCls}
                  required
                />
                <input
                  value={newTenantId}
                  onChange={(e) => setNewTenantId(e.target.value)}
                  placeholder="tenant_id (auto-generated if empty)"
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div className="relative z-[1] flex flex-wrap gap-3 text-sm">
                {[
                  { id: 'none' as const, label: 'No CP login yet' },
                  { id: 'link' as const, label: 'Link existing CP account' },
                  { id: 'new' as const, label: 'Provision new CP login' },
                ].map((option) => (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] transition-colors ${
                      provisionMode === option.id
                        ? 'border-[hsl(var(--primary)/0.45)] bg-[hsl(var(--primary)/0.08)] text-[hsl(var(--primary))]'
                        : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary)/0.3)]'
                    }`}
                  >
                    <input
                      type="radio"
                      className="accent-[hsl(var(--primary))]"
                      checked={provisionMode === option.id}
                      onChange={() => setProvisionMode(option.id)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              {provisionMode === 'link' && (
                <input
                  value={newClientId}
                  onChange={(e) => setNewClientId(e.target.value)}
                  placeholder="Existing client_id from their shared CP details *"
                  className={`${inputCls} relative z-[1] font-mono`}
                  required
                />
              )}
              {provisionMode === 'new' && (
                <div className="relative z-[1] grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Login email *"
                    className={inputCls}
                    required
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Password (auto if empty)"
                    className={inputCls}
                  />
                  <input
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="Company display name"
                    className={inputCls}
                  />
                </div>
              )}
              <div className="relative z-[1] flex justify-end gap-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-outline !h-auto !px-4 !py-2 !text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary !h-auto !px-4 !py-2 !text-sm">
                  {submitting ? 'Creating…' : 'Create key account'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Client Accounts discovery panel — every CP login + client_id, no MongoDB needed */}
        <div className="card mt-6">
          <div className="relative z-[1] mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 font-heading text-base font-bold">
                <span className="icon-tile-soft h-8 w-8 rounded-lg">
                  <Icon name="database" size={15} />
                </span>
                Client Accounts ({clients.length})
              </h3>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                Every Client-Portal login and its unique client_id — copy to link, no database access
              </p>
            </div>
            <button onClick={() => loadClients()} className="btn-outline !h-auto !px-3 !py-1.5 !text-xs">
              <Icon name="refresh" size={13} />
              Refresh
            </button>
          </div>
          {clients.length === 0 ? (
            <p className="relative z-[1] py-2 text-xs text-[hsl(var(--muted-foreground))]">
              No Client-Portal accounts yet — use “Provision new CP login” when creating a tenant.
            </p>
          ) : (
            <div className="relative z-[1] space-y-1.5">
              {clients.map((acc) => (
                <div
                  key={acc.client_id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border)/0.7)] bg-[hsl(var(--muted)/0.4)] px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[hsl(var(--foreground))]">
                      {acc.company_name || acc.client_id}
                    </p>
                    <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">
                      {acc.email || '—'}
                      {acc.status && acc.status !== 'active' ? ` · ${acc.status}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        acc.linked_tenant_id
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                      title={
                        acc.linked_tenant_id
                          ? `Linked to tenant ${acc.linked_tenant_id}`
                          : 'Not linked to any tenant'
                      }
                    >
                      {acc.linked_tenant_id ? `Linked → ${acc.linked_tenant_id}` : 'Unlinked'}
                    </span>
                    <button
                      onClick={() => copyToClipboard(acc.client_id)}
                      className="flex items-center gap-1.5 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-2 py-1 font-mono text-[11px] text-[hsl(var(--primary))] transition-colors hover:bg-[hsl(var(--muted))]"
                      title="Copy client_id"
                    >
                      {acc.client_id}
                      <Icon name="copy" size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tree */}
        <div className="mt-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-[hsl(var(--primary))] border-t-transparent" />
            </div>
          ) : !data || data.tree.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--surface)/0.5)] p-10 text-center">
              <span className="empty-state-icon mx-auto">
                <Icon name="building" size={26} />
              </span>
              <p className="mt-3 text-sm font-medium text-[hsl(var(--foreground))]">No tenants yet.</p>
              <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                Create your first key account (e.g. SVA) to start the hierarchy.
              </p>
            </div>
          ) : (
            <div className="space-y-6">{data.tree.map(renderKeyAccount)}</div>
          )}
        </div>
      </main>
    </div>
  )
}
