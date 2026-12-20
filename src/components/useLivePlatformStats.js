import { useState, useEffect, useCallback } from 'react'

export function useLivePlatformStats(supabase, userId) {
  const [stats, setStats] = useState({
    opportunitiesCount: 0,
    associationsCount: 0,
    requestsCount: 0,
    membersCount: 0,
    unreadNotifications: 0,
    unreadMessages: 0,
    loading: true
  })

  const fetchExactCount = useCallback(async (tableName, filters = []) => {
    if (!supabase || typeof supabase.from !== 'function') return 0
    try {
      let query = supabase.from(tableName).select('*', { count: 'exact', head: true })
      for (const filter of filters) {
        if (filter.type === 'eq') query = query.eq(filter.col, filter.val)
        if (filter.type === 'neq') query = query.neq(filter.col, filter.val)
        if (filter.type === 'is') query = query.is(filter.col, filter.val)
      }
      const { count, error } = await query
      if (error) {
        console.warn(`[platform-stats] ${tableName}:`, error.message)
        return 0
      }
      return typeof count === 'number' ? count : 0
    } catch (error) {
      console.warn(`[platform-stats] ${tableName}:`, error?.message || error)
      return 0
    }
  }, [supabase])

  const refreshStats = useCallback(async () => {
    if (!supabase) {
      setStats((prev) => ({ ...prev, loading: false }))
      return
    }

    const [opportunities, applications, members, associations, notifications, messages] = await Promise.all([
      fetchExactCount('opportunities', [{ type: 'eq', col: 'status', val: 'open' }]),
      fetchExactCount('applications'),
      fetchExactCount('profiles'),
      fetchExactCount('profiles', [
        { type: 'eq', col: 'account_type', val: 'association' },
        { type: 'eq', col: 'approval_status', val: 'approved' }
      ]),
      userId
        ? fetchExactCount('notifications', [
            { type: 'eq', col: 'user_id', val: userId },
            { type: 'eq', col: 'is_read', val: false }
          ])
        : Promise.resolve(0),
      userId
        ? fetchExactCount('direct_messages', [
            { type: 'eq', col: 'receiver_id', val: userId },
            { type: 'is', col: 'read_at', val: null }
          ])
        : Promise.resolve(0)
    ])

    setStats({
      opportunitiesCount: opportunities,
      associationsCount: associations,
      requestsCount: applications,
      membersCount: members,
      unreadNotifications: notifications,
      unreadMessages: messages,
      loading: false
    })
  }, [supabase, fetchExactCount, userId])

  useEffect(() => {
    refreshStats()
    if (!supabase || typeof supabase.channel !== 'function') return undefined

    const channel = supabase
      .channel(`dz-live-stats-sync-${userId || 'public'}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'opportunities' }, refreshStats)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, refreshStats)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, refreshStats)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, refreshStats)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'direct_messages' }, refreshStats)
      .subscribe()

    return () => {
      try {
        supabase.removeChannel(channel)
      } catch { /* ignored */ }
    }
  }, [supabase, refreshStats, userId])

  return { ...stats, refreshStats }
}
