import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import './AdminDashboard.css'
import RewardsStore from './components/RewardsStore'

const PERMISSIONS = [
  { key: 'users.manage', ar: 'Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù…ÙŠÙ†', en: 'Manage users', group: 'users' },
  { key: 'associations.review', ar: 'Ù…Ø±Ø§Ø¬Ø¹Ø© ÙˆØ§Ø¹ØªÙ…Ø§Ø¯ Ø§Ù„Ø¬Ù…Ø¹ÙŠØ§Øª', en: 'Review associations', group: 'associations' },
  { key: 'opportunities.manage', ar: 'Ø¥Ø¯Ø§Ø±Ø© ÙØ±Øµ Ø§Ù„ØªØ·ÙˆØ¹', en: 'Manage opportunities', group: 'volunteering' },
  { key: 'community.moderate', ar: 'Ù…Ø±Ø§Ø¬Ø¹Ø© Ù…Ù†Ø´ÙˆØ±Ø§Øª Ø§Ù„Ù…Ø¬ØªÙ…Ø¹', en: 'Moderate community', group: 'community' },
  { key: 'memory.moderate', ar: 'Ù…Ø±Ø§Ø¬Ø¹Ø© Ø°Ø§ÙƒØ±Ø© Ø§Ù„ØªØ·ÙˆØ¹', en: 'Moderate volunteer memories', group: 'memory' },
  { key: 'reports.manage', ar: 'Ù…Ø¹Ø§Ù„Ø¬Ø© Ø§Ù„Ø¨Ù„Ø§ØºØ§Øª', en: 'Manage reports', group: 'reports' },
  { key: 'subscriptions.manage', ar: 'Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ø§Ø´ØªØ±Ø§ÙƒØ§Øª', en: 'Manage subscriptions', group: 'finance' },
  { key: 'financial.view', ar: 'Ø¹Ø±Ø¶ Ø§Ù„ØªÙ‚Ø§Ø±ÙŠØ± Ø§Ù„Ù…Ø§Ù„ÙŠØ©', en: 'View financial reports', group: 'finance' },
  { key: 'analytics.view', ar: 'Ø¹Ø±Ø¶ Ø§Ù„Ø¥Ø­ØµØ§Ø¦ÙŠØ§Øª', en: 'View analytics', group: 'analytics' },
  { key: 'notifications.manage', ar: 'Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ø¥Ø´Ø¹Ø§Ø±Ø§Øª', en: 'Manage notifications', group: 'settings' },
  { key: 'settings.manage', ar: 'Ø¥Ø¯Ø§Ø±Ø© Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„Ù…Ù†ØµØ©', en: 'Manage platform settings', group: 'settings' }
]

const STAT_LABELS = {
  ar: {
    total_profiles: 'Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø­Ø³Ø§Ø¨Ø§Øª',
    volunteers_count: 'Ø¹Ø¯Ø¯ Ø§Ù„Ù…ØªØ·ÙˆØ¹ÙŠÙ†',
    associations_total: 'Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø¬Ù…Ø¹ÙŠØ§Øª',
    associations_approved: 'Ø§Ù„Ø¬Ù…Ø¹ÙŠØ§Øª Ø§Ù„Ù…Ø¹ØªÙ…Ø¯Ø©',
    associations_pending: 'Ø§Ù„Ø¬Ù…Ø¹ÙŠØ§Øª Ù‚ÙŠØ¯ Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©',
    opportunities_total: 'Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„ÙØ±Øµ Ø§Ù„ØªØ·ÙˆØ¹ÙŠØ©',
    opportunities_open: 'Ø§Ù„ÙØ±Øµ Ø§Ù„Ù…ÙØªÙˆØ­Ø©',
    opportunities_closed: 'Ø§Ù„ÙØ±Øµ Ø§Ù„Ù…ØºÙ„Ù‚Ø©',
    applications_total: 'Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø·Ù„Ø¨Ø§Øª Ø§Ù„ØªØ·ÙˆØ¹',
    applications_accepted: 'Ø§Ù„Ø·Ù„Ø¨Ø§Øª Ø§Ù„Ù…Ù‚Ø¨ÙˆÙ„Ø©',
    applications_pending: 'Ø§Ù„Ø·Ù„Ø¨Ø§Øª Ù‚ÙŠØ¯ Ø§Ù„Ø§Ù†ØªØ¸Ø§Ø±',
    posts_total: 'Ù…Ù†Ø´ÙˆØ±Ø§Øª Ø§Ù„Ù…Ø¬ØªÙ…Ø¹',
    comments_total: 'ØªØ¹Ù„ÙŠÙ‚Ø§Øª Ø§Ù„Ù…Ø¬ØªÙ…Ø¹',
    likes_total: 'Ø¥Ø¹Ø¬Ø§Ø¨Ø§Øª Ø§Ù„Ù…Ù†Ø´ÙˆØ±Ø§Øª',
    memory_albums_total: 'Ø£Ù„Ø¨ÙˆÙ…Ø§Øª Ø°Ø§ÙƒØ±Ø© Ø§Ù„ØªØ·ÙˆØ¹',
    memory_media_total: 'ÙˆØ³Ø§Ø¦Ø· Ø°Ø§ÙƒØ±Ø© Ø§Ù„ØªØ·ÙˆØ¹',
    reports_pending: 'Ø§Ù„Ø¨Ù„Ø§ØºØ§Øª Ø§Ù„Ù…ÙØªÙˆØ­Ø©',
    subscriptions_active: 'Ø§Ù„Ø§Ø´ØªØ±Ø§ÙƒØ§Øª Ø§Ù„Ù†Ø´Ø·Ø©',
    revenue_active_dzd: 'Ø¥ÙŠØ±Ø§Ø¯Ø§Øª Ø§Ù„Ø§Ø´ØªØ±Ø§ÙƒØ§Øª Ø§Ù„Ù†Ø´Ø·Ø© (Ø¯.Ø¬)',
    audit_logs_total: 'Ø³Ø¬Ù„Ø§Øª Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„Ø¥Ø¯Ø§Ø±ÙŠØ©',
    generated_at: 'ÙˆÙ‚Øª Ø§Ù„ØªÙˆÙ„ÙŠØ¯'
  },
  en: {
    total_profiles: 'Total profiles',
    volunteers_count: 'Volunteers',
    associations_total: 'Total associations',
    associations_approved: 'Approved associations',
    associations_pending: 'Pending associations',
    opportunities_total: 'Total opportunities',
    opportunities_open: 'Open opportunities',
    opportunities_closed: 'Closed opportunities',
    applications_total: 'Total applications',
    applications_accepted: 'Accepted applications',
    applications_pending: 'Pending applications',
    posts_total: 'Community posts',
    comments_total: 'Post comments',
    likes_total: 'Post likes',
    memory_albums_total: 'Memory albums',
    memory_media_total: 'Memory media items',
    reports_pending: 'Open reports',
    subscriptions_active: 'Active subscriptions',
    revenue_active_dzd: 'Active revenue (DZD)',
    audit_logs_total: 'Audit log entries',
    generated_at: 'Generated at'
  }
}

const LABELS = {
  ar: {
    title: 'Ù„ÙˆØ­Ø© Ø§Ù„Ù…Ø¯ÙŠØ± Ø§Ù„Ø¹Ø§Ù…', subtitle: 'Ù…Ø±ÙƒØ² Ø§Ù„ØªØ­ÙƒÙ… ÙÙŠ Ù…Ù†ØµØ© Ù…ØªØ·ÙˆØ¹ DZ',
    overview: 'Ù†Ø¸Ø±Ø© Ø¹Ø§Ù…Ø©', managers: 'Ø§Ù„Ù…Ø¯ÙŠØ±ÙˆÙ† ÙˆØ§Ù„ØµÙ„Ø§Ø­ÙŠØ§Øª', audit: 'Ø³Ø¬Ù„ Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª',
    back: 'Ø§Ù„Ø¹ÙˆØ¯Ø© Ø¥Ù„Ù‰ Ø§Ù„ØªØ·Ø¨ÙŠÙ‚', refresh: 'ØªØ­Ø¯ÙŠØ« Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª', loading: 'Ø¬Ø§Ø±Ù ØªØ­Ù…ÙŠÙ„ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø¥Ø¯Ø§Ø±Ø©...',
    loadError: 'ØªØ¹Ø°Ø± ØªØ­Ù…ÙŠÙ„ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø¥Ø¯Ø§Ø±Ø©: ', noData: 'Ù„Ø§ ØªÙˆØ¬Ø¯ Ø¨ÙŠØ§Ù†Ø§Øª Ù„Ù„Ø¹Ø±Ø¶ Ø­Ø§Ù„ÙŠØ§Ù‹.',
    activeAdmins: 'Ø§Ù„Ù…Ø¯ÙŠØ±ÙˆÙ† Ø§Ù„Ù†Ø´Ø·ÙˆÙ†', auditCount: 'Ø§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„Ù…Ø³Ø¬Ù„Ø©',
    searchUsers: 'Ø§Ù„Ø¨Ø­Ø« Ø¹Ù† Ø­Ø³Ø§Ø¨ Ù„Ø¥Ø¶Ø§ÙØªÙ‡ Ù…Ø¯ÙŠØ±Ø§Ù‹ Ù…Ø³Ø§Ø¹Ø¯Ø§Ù‹', searchPlaceholder: 'Ø§ÙƒØªØ¨ Ø§Ù„Ø§Ø³Ù… Ø£Ùˆ Ø§Ù„ÙˆÙ„Ø§ÙŠØ©...',
    search: 'Ø¨Ø­Ø«', searching: 'Ø¬Ø§Ø±Ù Ø§Ù„Ø¨Ø­Ø«...', choose: 'Ø§Ø®ØªÙŠØ§Ø±', selected: 'Ø§Ù„Ø­Ø³Ø§Ø¨ Ø§Ù„Ù…Ø®ØªØ§Ø±',
    permissions: 'Ø§Ù„ØµÙ„Ø§Ø­ÙŠØ§Øª Ø§Ù„Ù…Ù…Ù†ÙˆØ­Ø©', save: 'Ø­ÙØ¸ ØµÙ„Ø§Ø­ÙŠØ§Øª Ø§Ù„Ù…Ø¯ÙŠØ±', saving: 'Ø¬Ø§Ø±Ù Ø§Ù„Ø­ÙØ¸...',
    adminsList: 'Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ù…Ø¯ÙŠØ±ÙŠÙ†', superAdmin: 'Ù…Ø¯ÙŠØ± Ø¹Ø§Ù…', admin: 'Ù…Ø¯ÙŠØ± Ù…Ø³Ø§Ø¹Ø¯', active: 'Ù†Ø´Ø·', inactive: 'Ù…ÙˆÙ‚ÙˆÙ',
    suspend: 'Ø¥ÙŠÙ‚Ø§Ù', activate: 'Ø¥Ø¹Ø§Ø¯Ø© Ø§Ù„ØªÙØ¹ÙŠÙ„', cannotChangeSuper: 'Ù„Ø§ ÙŠÙ…ÙƒÙ† ØªØ¹Ø¯ÙŠÙ„ Ø­Ø³Ø§Ø¨ Ø§Ù„Ù…Ø¯ÙŠØ± Ø§Ù„Ø¹Ø§Ù… Ù…Ù† Ù‡Ù†Ø§.',
    noAdmins: 'Ù„Ø§ ÙŠÙˆØ¬Ø¯ Ù…Ø¯ÙŠØ±ÙˆÙ† Ù…Ø³Ø§Ø¹Ø¯ÙŠÙ† Ø¨Ø¹Ø¯.', confirmSuspend: 'Ù‡Ù„ ØªØ±ÙŠØ¯ Ø¥ÙŠÙ‚Ø§Ù Ù‡Ø°Ø§ Ø§Ù„Ù…Ø¯ÙŠØ± Ø§Ù„Ù…Ø³Ø§Ø¹Ø¯ØŸ',
    saved: 'ØªÙ… Ø­ÙØ¸ ØµÙ„Ø§Ø­ÙŠØ§Øª Ø§Ù„Ù…Ø¯ÙŠØ± Ø¨Ù†Ø¬Ø§Ø­.', statusSaved: 'ØªÙ… ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø§Ù„Ù…Ø¯ÙŠØ±.',
    auditEmpty: 'Ù„Ø§ ØªÙˆØ¬Ø¯ Ø¹Ù…Ù„ÙŠØ§Øª Ù…Ø³Ø¬Ù„Ø© Ø¨Ø¹Ø¯.', action: 'Ø§Ù„Ø¹Ù…Ù„ÙŠØ©', target: 'Ø§Ù„Ø¹Ù†ØµØ± Ø§Ù„Ù…Ø³ØªÙ‡Ø¯Ù', date: 'Ø§Ù„ØªØ§Ø±ÙŠØ®',
    actor: 'Ù…Ù†ÙØ° Ø§Ù„Ø¹Ù…Ù„ÙŠØ©', details: 'Ø§Ù„ØªÙØ§ØµÙŠÙ„', users: 'Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù…ÙˆÙ†', associations: 'Ø§Ù„Ø¬Ù…Ø¹ÙŠØ§Øª',
    volunteering: 'Ø§Ù„ØªØ·ÙˆØ¹ ÙˆØ§Ù„ÙØ±Øµ', community: 'Ø§Ù„Ù…Ø¬ØªÙ…Ø¹', memory: 'Ø°Ø§ÙƒØ±Ø© Ø§Ù„ØªØ·ÙˆØ¹', reports: 'Ø§Ù„Ø¨Ù„Ø§ØºØ§Øª',
    finance: 'Ø§Ù„Ø§Ø´ØªØ±Ø§ÙƒØ§Øª ÙˆØ§Ù„Ù…Ø§Ù„ÙŠØ©', analytics: 'Ø§Ù„Ø¥Ø­ØµØ§Ø¦ÙŠØ§Øª', settings: 'Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª',
    chooseHint: 'Ø§Ø®ØªØ± Ø­Ø³Ø§Ø¨Ø§Ù‹ Ù…ÙˆØ¬ÙˆØ¯Ø§Ù‹ ÙÙŠ Ø§Ù„Ù…Ù†ØµØ©ØŒ Ø«Ù… Ø­Ø¯Ø¯ Ø§Ù„ØµÙ„Ø§Ø­ÙŠØ§Øª Ø§Ù„ØªÙŠ ØªØ±ÙŠØ¯ Ù…Ù†Ø­Ù‡Ø§ Ù„Ù‡.',
    noMatches: 'Ù„Ù… Ù†Ø¹Ø«Ø± Ø¹Ù„Ù‰ Ø­Ø³Ø§Ø¨ Ù…Ø·Ø§Ø¨Ù‚.', accountType: 'Ù†ÙˆØ¹ Ø§Ù„Ø­Ø³Ø§Ø¨', wilaya: 'Ø§Ù„ÙˆÙ„Ø§ÙŠØ©',
    volunteer: 'Ù…ØªØ·ÙˆØ¹', association: 'Ø¬Ù…Ø¹ÙŠØ©', unknown: 'ØºÙŠØ± Ù…Ø­Ø¯Ø¯', saveError: 'ØªØ¹Ø°Ø± Ø­ÙØ¸ Ø§Ù„ØµÙ„Ø§Ø­ÙŠØ§Øª: ',
    actionError: 'ØªØ¹Ø°Ø± ØªÙ†ÙÙŠØ° Ø§Ù„Ø¹Ù…Ù„ÙŠØ©: ', onlyExisting: 'ÙŠÙ…ÙƒÙ† Ø¥Ø¶Ø§ÙØ© Ø­Ø³Ø§Ø¨ Ù…ÙˆØ¬ÙˆØ¯ ÙˆÙ…ÙÙ†Ø´Ø£ Ù…Ø³Ø¨Ù‚Ø§Ù‹ ÙÙŠ Ø§Ù„Ù…Ù†ØµØ©.',
    notAdmin: 'Ù„Ø§ ØªÙ…Ù„Ùƒ ØµÙ„Ø§Ø­ÙŠØ© Ø§Ù„ÙˆØµÙˆÙ„ Ø¥Ù„Ù‰ Ù„ÙˆØ­Ø© Ø§Ù„Ø¥Ø¯Ø§Ø±Ø©.',
    modulesTitle: 'Ø£Ù‚Ø³Ø§Ù… Ø§Ù„Ù…Ù†ØµØ©', modulesHint: 'Ø§Ø¶ØºØ· Ø¹Ù„Ù‰ Ø£ÙŠ Ù‚Ø³Ù… Ù…ÙØ¹Ù‘Ù„ Ù„Ù„ØªØ­ÙƒÙ… Ø§Ù„Ù…Ø¨Ø§Ø´Ø± ÙÙŠ Ø³Ø¬Ù„Ø§Øª Ø§Ù„Ù…Ù†ØµØ© ÙˆØ¥Ø¬Ø±Ø§Ø¡Ø§ØªÙ‡Ø§.',
    ready: 'Ù†Ø¸Ø§Ù… Ø§Ù„ØµÙ„Ø§Ø­ÙŠØ§Øª ÙˆØ³Ø¬Ù„ Ø§Ù„ØªØ¯Ù‚ÙŠÙ‚ Ø¬Ø§Ù‡Ø²Ø§Ù†', pending: 'Ù‚ÙŠØ¯ Ø§Ù„Ø±Ø¨Ø·', activeModule: 'Ù…ÙØ¹Ù‘Ù„',
    exportReport: 'ØªÙˆÙ„ÙŠØ¯ ÙˆØªØµØ¯ÙŠØ± ØªÙ‚Ø±ÙŠØ± JSON'
  },
  en: {
    title: 'Super Admin Dashboard', subtitle: 'Motatawi DZ platform control center',
    overview: 'Overview', managers: 'Admins & permissions', audit: 'Audit log',
    back: 'Back to app', refresh: 'Refresh', loading: 'Loading administration data...',
    loadError: 'Could not load administration data: ', noData: 'No data to display.',
    activeAdmins: 'Active administrators', auditCount: 'Recorded operations',
    searchUsers: 'Find an account to make an assistant admin', searchPlaceholder: 'Enter name or wilaya...',
    search: 'Search', searching: 'Searching...', choose: 'Select', selected: 'Selected account',
    permissions: 'Granted permissions', save: 'Save admin permissions', saving: 'Saving...',
    adminsList: 'Administrators', superAdmin: 'Super admin', admin: 'Assistant admin', active: 'Active', inactive: 'Inactive',
    suspend: 'Suspend', activate: 'Reactivate', cannotChangeSuper: 'The super admin account cannot be changed here.',
    noAdmins: 'No assistant administrators yet.', confirmSuspend: 'Suspend this assistant administrator?',
    saved: 'Administrator permissions saved.', statusSaved: 'Administrator status updated.',
    auditEmpty: 'No operations recorded yet.', action: 'Action', target: 'Target', date: 'Date',
    actor: 'Performed by', details: 'Details', users: 'Users', associations: 'Associations',
    volunteering: 'Volunteering & opportunities', community: 'Community', memory: 'Volunteer memories', reports: 'Reports',
    finance: 'Subscriptions & finance', analytics: 'Analytics', settings: 'Settings',
    chooseHint: 'Select an existing platform account, then choose the permissions to grant.',
    noMatches: 'No matching accounts found.', accountType: 'Account type', wilaya: 'Wilaya',
    volunteer: 'Volunteer', association: 'Association', unknown: 'Unknown', saveError: 'Could not save permissions: ',
    actionError: 'Could not complete action: ', onlyExisting: 'Only an existing platform account can be added.',
    notAdmin: 'You do not have permission to access administration.',
    modulesTitle: 'Platform sections', modulesHint: 'Click any active section to manage records and protected actions directly.',
    ready: 'Permission system and audit log are ready', pending: 'Integration pending', activeModule: 'Active',
    exportReport: 'Generate & export JSON report'
  }
}

const MODULES = [
  { key: 'users', icon: 'ðŸ‘¥', permission: 'users.manage', enabled: true },
  { key: 'associations', icon: 'ðŸ¢', permission: 'associations.review', enabled: true },
  { key: 'volunteering', icon: 'ðŸ¤', permission: 'opportunities.manage', enabled: true },
  { key: 'community', icon: 'ðŸ’¬', permission: 'community.moderate', enabled: true },
  { key: 'memory', icon: 'ðŸ–¼ï¸', permission: 'memory.moderate', enabled: true },
  { key: 'reports', icon: 'ðŸš©', permission: 'reports.manage', enabled: true },
  { key: 'finance', icon: 'ðŸ’³', permission: 'subscriptions.manage', enabled: true },
  { key: 'analytics', icon: 'ðŸ“Š', permission: 'analytics.view', enabled: true },
  { key: 'settings', icon: 'âš™ï¸', permission: 'settings.manage', enabled: true }
]

export default function AdminDashboard({ user, profile, isSuperAdmin = false, ar = true, onBack }) {
  const t = ar ? LABELS.ar : LABELS.en
  const statDict = ar ? STAT_LABELS.ar : STAT_LABELS.en
  const [section, setSection] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [admins, setAdmins] = useState([])
  const [adminPermissions, setAdminPermissions] = useState([])
  const [auditLogs, setAuditLogs] = useState([])

  const [usersList, setUsersList] = useState([])
  const [userFilterType, setUserFilterType] = useState('all')
  const [userQuery, setUserQuery] = useState('')

  const [associationsList, setAssociationsList] = useState([])
  const [opportunitiesList, setOpportunitiesList] = useState([])
  const [postsList, setPostsList] = useState([])
  const [albumsList, setAlbumsList] = useState([])
  const [reportsList, setReportsList] = useState([])
  const [subscriptionsList, setSubscriptionsList] = useState([])
  const [settingsList, setSettingsList] = useState([])
  const [platformStats, setPlatformStats] = useState(null)

  const [editingSettingKey, setEditingSettingKey] = useState('')
  const [editingSettingText, setEditingSettingText] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [selectedPermissions, setSelectedPermissions] = useState([])

  const permissionLabels = useMemo(() => new Map(PERMISSIONS.map(p => [p.key, ar ? p.ar : p.en])), [ar])

  const currentUserPermissions = useMemo(() => {
    if (!user?.id) return new Set()
    return new Set(
      adminPermissions
        .filter(row => row.user_id === user.id)
        .map(row => row.permission_key)
    )
  }, [adminPermissions, user?.id])

  const hasPerm = useCallback((permKey) => {
    if (isSuperAdmin) return true
    if (!permKey) return true
    return currentUserPermissions.has(permKey)
  }, [isSuperAdmin, currentUserPermissions])

  const loadModuleResources = useCallback(async () => {
    const [
      usersRes,
      assocsRes,
      oppsRes,
      postsRes,
      albumsRes,
      reportsRes,
      subsRes,
      settingsRes,
      statsRes
    ] = await Promise.allSettled([
      supabase
        .from('public_profiles')
        .select('id, full_name, account_type, wilaya, verification_status')
        .limit(60),
      supabase
        .from('profiles')
        .select('id, full_name, wilaya, accreditation_number, approval_status, created_at')
        .eq('account_type', 'association')
        .order('created_at', { ascending: false }),
      supabase
        .from('opportunities')
        .select('id, title, wilaya, activity_date, status, association_id, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('posts')
        .select('id, author_id, content, created_at')
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('memory_albums')
        .select('id, title, created_by, created_at')
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('reports')
        .select('id, reporter_id, target_type, target_id, reason, details, status, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('subscriptions')
        .select('id, profile_id, plan_name, amount_dzd, currency, status, payment_method, starts_at, expires_at, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('platform_settings')
        .select('key, value, description, updated_at')
        .order('key', { ascending: true }),
      supabase.rpc('get_public_platform_stats')
    ])

    if (usersRes.status === 'fulfilled' && !usersRes.value.error) {
      setUsersList(usersRes.value.data || [])
    }
    if (assocsRes.status === 'fulfilled' && !assocsRes.value.error) {
      setAssociationsList(assocsRes.value.data || [])
    }
    if (oppsRes.status === 'fulfilled' && !oppsRes.value.error) {
      setOpportunitiesList(oppsRes.value.data || [])
    }
    if (postsRes.status === 'fulfilled' && !postsRes.value.error) {
      setPostsList(postsRes.value.data || [])
    }
    if (albumsRes.status === 'fulfilled' && !albumsRes.value.error) {
      setAlbumsList(albumsRes.value.data || [])
    }
    if (reportsRes.status === 'fulfilled' && !reportsRes.value.error) {
      setReportsList(reportsRes.value.data || [])
    }
    if (subsRes.status === 'fulfilled' && !subsRes.value.error) {
      setSubscriptionsList(subsRes.value.data || [])
    }
    if (settingsRes.status === 'fulfilled' && !settingsRes.value.error) {
      setSettingsList(settingsRes.value.data || [])
    }
    if (statsRes.status === 'fulfilled' && !statsRes.value.error) {
      setPlatformStats(statsRes.value.data || null)
    }
  }, [])

  const loadAdminData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [adminsResult, permissionsResult, logsResult] = await Promise.all([
        supabase.from('platform_admins').select('user_id, role, is_active, created_at, created_by').order('created_at', { ascending: false }),
        supabase.from('platform_admin_permissions').select('user_id, permission_key'),
        supabase.from('admin_audit_logs').select('id, actor_id, action, target_type, target_id, details, created_at').order('created_at', { ascending: false }).limit(50)
      ])
      if (adminsResult.error) throw adminsResult.error
      if (permissionsResult.error) throw permissionsResult.error
      if (logsResult.error) throw logsResult.error

      const adminRows = adminsResult.data || []
      const ids = adminRows.map(row => row.user_id)
      let profileRows = []
      if (ids.length) {
        const { data, error: profilesError } = await supabase
          .from('public_profiles')
          .select('id, full_name, account_type, wilaya')
          .in('id', ids)
        if (profilesError) throw profilesError
        profileRows = data || []
      }
      const profileMap = new Map(profileRows.map(row => [row.id, row]))
      setAdmins(adminRows.map(row => ({ ...row, profile: profileMap.get(row.user_id) || null })))
      setAdminPermissions(permissionsResult.data || [])
      setAuditLogs(logsResult.data || [])

      await loadModuleResources()
    } catch (err) {
      setError(t.loadError + (err?.message || String(err)))
    } finally {
      setLoading(false)
    }
  }, [t.loadError, loadModuleResources])

  useEffect(() => {
    let active = true
    const run = async () => {
      await loadAdminData()
      if (!active) return
    }
    run()
    return () => { active = false }
  }, [loadAdminData])

  const searchAccounts = async (event) => {
    event?.preventDefault()
    const term = searchTerm.trim()
    if (term.length < 2) {
      setError(ar ? 'Ø£Ø¯Ø®Ù„ Ø­Ø±ÙÙŠÙ† Ø¹Ù„Ù‰ Ø§Ù„Ø£Ù‚Ù„ Ù„Ù„Ø¨Ø­Ø«.' : 'Enter at least two characters to search.')
      return
    }
    setSearching(true)
    setError('')
    setNotice('')
    try {
      const { data, error: searchError } = await supabase
        .from('public_profiles')
        .select('id, full_name, account_type, wilaya')
        .ilike('full_name', `%${term}%`)
        .limit(20)
      if (searchError) throw searchError
      setSearchResults(data || [])
      if (!data?.length) setNotice(t.noMatches)
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setSearching(false)
    }
  }

  const selectAccount = (account) => {
    setSelectedUser(account)
    const current = adminPermissions.filter(row => row.user_id === account.id).map(row => row.permission_key)
    setSelectedPermissions(current)
    setError('')
    setNotice('')
  }

  const togglePermission = (key) => {
    setSelectedPermissions(current => current.includes(key)
      ? current.filter(item => item !== key)
      : [...current, key])
  }

  const saveAdmin = async () => {
    if (!selectedUser?.id) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: saveError } = await supabase.rpc('save_platform_admin', {
        p_user_id: selectedUser.id,
        p_permissions: selectedPermissions
      })
      if (saveError) throw saveError
      setNotice(t.saved)
      setSelectedUser(null)
      setSelectedPermissions([])
      await loadAdminData()
    } catch (err) {
      setError(t.saveError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const changeAdminStatus = async (admin) => {
    if (admin.role === 'super_admin') return
    if (admin.is_active && !window.confirm(t.confirmSuspend)) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: statusError } = await supabase.rpc('set_platform_admin_active', {
        p_user_id: admin.user_id,
        p_is_active: !admin.is_active
      })
      if (statusError) throw statusError
      setNotice(t.statusSaved)
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const updateAssociationStatus = async (assoc, nextStatus) => {
    if (!hasPerm('associations.review')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_review_association', {
        p_association_id: assoc.id,
        p_status: nextStatus
      })
      if (rpcErr) throw rpcErr

      setNotice(
        nextStatus === 'approved'
          ? (ar ? 'ØªÙ… Ø§Ø¹ØªÙ…Ø§Ø¯ Ø§Ù„Ø¬Ù…Ø¹ÙŠØ© Ø¨Ù†Ø¬Ø§Ø­.' : 'Association approved successfully.')
          : (ar ? 'ØªÙ… ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø§Ù„Ø¬Ù…Ø¹ÙŠØ© Ø¥Ù„Ù‰ Ù…Ø±ÙÙˆØ¶Ø©.' : 'Association marked as rejected.')
      )
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const toggleOpportunityStatus = async (opp) => {
    if (!hasPerm('opportunities.manage')) return
    const nextStatus = opp.status === 'open' ? 'closed' : 'open'
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_set_opportunity_status', {
        p_opportunity_id: opp.id,
        p_status: nextStatus
      })
      if (rpcErr) throw rpcErr

      setNotice(ar ? 'ØªÙ… ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø§Ù„ÙØ±ØµØ©.' : 'Opportunity status updated.')
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const deleteOpportunity = async (opp) => {
    if (!hasPerm('opportunities.manage')) return
    if (!window.confirm(ar ? `Ù‡Ù„ ØªØ±ÙŠØ¯ Ø­Ø°Ù Ø§Ù„ÙØ±ØµØ© "${opp.title}"ØŸ` : `Delete opportunity "${opp.title}"?`)) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_delete_opportunity', {
        p_opportunity_id: opp.id
      })
      if (rpcErr) throw rpcErr

      setNotice(ar ? 'ØªÙ… Ø­Ø°Ù Ø§Ù„ÙØ±ØµØ©.' : 'Opportunity deleted.')
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const deletePostAdmin = async (post) => {
    if (!hasPerm('community.moderate')) return
    if (!window.confirm(ar ? 'Ù‡Ù„ ØªØ±ÙŠØ¯ Ø­Ø°Ù Ù‡Ø°Ø§ Ø§Ù„Ù…Ù†Ø´ÙˆØ±ØŸ' : 'Delete this post?')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_delete_post', { p_post_id: post.id })
      if (rpcErr) throw rpcErr
      setNotice(ar ? 'ØªÙ… Ø­Ø°Ù Ø§Ù„Ù…Ù†Ø´ÙˆØ±.' : 'Post deleted.')
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const deleteAlbumAdmin = async (album) => {
    if (!hasPerm('memory.moderate')) return
    if (!window.confirm(ar ? `Ù‡Ù„ ØªØ±ÙŠØ¯ Ø­Ø°Ù Ø§Ù„Ø£Ù„Ø¨ÙˆÙ… "${album.title || ''}"ØŸ` : 'Delete this album?')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_delete_memory_album', { p_album_id: album.id })
      if (rpcErr) throw rpcErr
      setNotice(ar ? 'ØªÙ… Ø­Ø°Ù Ø§Ù„Ø£Ù„Ø¨ÙˆÙ….' : 'Album deleted.')
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const updateReportStatus = async (report, nextStatus) => {
    if (!hasPerm('reports.manage')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_update_report_status', {
        p_report_id: report.id,
        p_status: nextStatus,
        p_admin_notes: null
      })
      if (rpcErr) throw rpcErr

      setNotice(ar ? 'ØªÙ… ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø§Ù„Ø¨Ù„Ø§Øº.' : 'Report status updated.')
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const updateSubscriptionStatus = async (sub, nextStatus) => {
    if (!hasPerm('subscriptions.manage')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_update_subscription_status', {
        p_subscription_id: sub.id,
        p_status: nextStatus
      })
      if (rpcErr) throw rpcErr

      setNotice(ar ? 'ØªÙ… ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø§Ù„Ø§Ø´ØªØ±Ø§Ùƒ.' : 'Subscription status updated.')
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const toggleSettingFlag = async (settingItem, flagKey) => {
    if (!hasPerm('settings.manage')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_toggle_setting_flag', {
        p_key: settingItem.key,
        p_flag_key: flagKey
      })
      if (rpcErr) throw rpcErr

      setNotice(ar ? 'ØªÙ… Ø­ÙØ¸ Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯ Ø¨Ù†Ø¬Ø§Ø­.' : 'Setting saved.')
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const startEditingSetting = (item) => {
    setEditingSettingKey(item.key)
    setEditingSettingText(JSON.stringify(item.value || {}, null, 2))
    setError('')
    setNotice('')
  }

  const saveSettingObject = async (item) => {
    if (!hasPerm('settings.manage')) return
    let parsed
    try {
      parsed = JSON.parse(editingSettingText)
    } catch {
      setError(ar ? 'ØµÙŠØºØ© JSON ØºÙŠØ± ØµØ­ÙŠØ­Ø©ØŒ ÙŠØ±Ø¬Ù‰ Ø§Ù„ØªØ­Ù‚Ù‚ Ù…Ù† Ø§Ù„Ø£Ù‚ÙˆØ§Ø³ ÙˆØ§Ù„ÙÙˆØ§ØµÙ„.' : 'Invalid JSON syntax. Please check braces and commas.')
      return
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setError(ar ? 'ÙŠØ¬Ø¨ Ø£Ù† ØªÙƒÙˆÙ† Ø§Ù„Ù‚ÙŠÙ…Ø© ÙƒØ§Ø¦Ù† JSON ØµØ§Ù„Ø­Ø§Ù‹ { ... }.' : 'Setting value must be a valid JSON object.')
      return
    }

    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: rpcErr } = await supabase.rpc('admin_update_setting_value', {
        p_key: item.key,
        p_value: parsed
      })
      if (rpcErr) throw rpcErr

      setEditingSettingKey('')
      setEditingSettingText('')
      setNotice(ar ? 'ØªÙ… ØªØ­Ø¯ÙŠØ« Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„Ù‚Ø³Ù… Ø¨Ù†Ø¬Ø§Ø­.' : 'Setting value updated successfully.')
      await loadAdminData()
    } catch (err) {
      setError(t.actionError + (err?.message || String(err)))
    } finally {
      setBusy(false)
    }
  }

  const exportStatsReport = () => {
    if (!platformStats) return
    const payload = {
      platform: 'VOLUNTEER DZ',
      exported_by: user?.id || null,
      stats: platformStats,
      distribution_by_wilaya: usersList.reduce((acc, row) => {
        const w = row.wilaya || (ar ? 'ØºÙŠØ± Ù…Ø­Ø¯Ø¯' : 'Unknown')
        acc[w] = (acc[w] || 0) + 1
        return acc
      }, {})
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `motatawi-dz-stats-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase()
    return usersList.filter(u => {
      const matchesType = userFilterType === 'all' || u.account_type === userFilterType
      const matchesQuery =
        !q ||
        u.full_name?.toLowerCase().includes(q) ||
        u.wilaya?.toLowerCase().includes(q) ||
        u.municipality?.toLowerCase().includes(q)
      return matchesType && matchesQuery
    })
  }, [usersList, userFilterType, userQuery])

  const totalRevenueDzd = useMemo(
    () => subscriptionsList
      .filter(s => s.status === 'active')
      .reduce((sum, s) => sum + Number(s.amount_dzd || 0), 0),
    [subscriptionsList]
  )

  const activeAdmins = admins.filter(item => item.is_active).length

  if (!user?.id) return <div className="admin-shell"><p>{t.notAdmin}</p></div>

  const sectionTitle =
    section === 'overview' ? t.overview :
    section === 'managers' ? t.managers :
    section === 'audit' ? t.audit :
    t[section] || t.overview

  return (
    <div className="admin-shell" dir={ar ? 'rtl' : 'ltr'}>
      <header className="admin-header">
        <div className="admin-brand-mark" aria-hidden="true">âœ¦</div>
        <div className="admin-heading">
          <p className="admin-eyebrow">MOTATAWI DZ Â· CONTROL CENTER</p>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
        <div className="admin-header-actions">
          <span className="admin-role-pill">{isSuperAdmin ? t.superAdmin : t.admin}</span>
          <button type="button" className="admin-ghost-button" onClick={onBack}>{t.back}</button>
        </div>
      </header>

      <div className="admin-body">
        <nav className="admin-nav" aria-label={ar ? 'Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø¥Ø¯Ø§Ø±Ø©' : 'Administration navigation'}>
          <button className={section === 'overview' ? 'active' : ''} onClick={() => setSection('overview')} type="button">â–¦ {t.overview}</button>
          {isSuperAdmin && <button className={section === 'managers' ? 'active' : ''} onClick={() => setSection('managers')} type="button">â™™ {t.managers}</button>}
          {hasPerm('users.manage') && <button className={section === 'users' ? 'active' : ''} onClick={() => setSection('users')} type="button">ðŸ‘¥ {t.users}</button>}
          {hasPerm('associations.review') && <button className={section === 'associations' ? 'active' : ''} onClick={() => setSection('associations')} type="button">ðŸ¢ {t.associations}</button>}
          {hasPerm('opportunities.manage') && <button className={section === 'volunteering' ? 'active' : ''} onClick={() => setSection('volunteering')} type="button">ðŸ¤ {t.volunteering}</button>}
          {hasPerm('community.moderate') && <button className={section === 'community' ? 'active' : ''} onClick={() => setSection('community')} type="button">ðŸ’¬ {t.community}</button>}
          {hasPerm('memory.moderate') && <button className={section === 'memory' ? 'active' : ''} onClick={() => setSection('memory')} type="button">ðŸ–¼ï¸ {t.memory}</button>}
          {hasPerm('reports.manage') && <button className={section === 'reports' ? 'active' : ''} onClick={() => setSection('reports')} type="button">ðŸš© {t.reports}</button>}
          {(hasPerm('subscriptions.manage') || hasPerm('financial.view')) && <button className={section === 'finance' ? 'active' : ''} onClick={() => setSection('finance')} type="button">ðŸ’³ {t.finance}</button>}
          {hasPerm('analytics.view') && <button className={section === 'analytics' ? 'active' : ''} onClick={() => setSection('analytics')} type="button">ðŸ“Š {t.analytics}</button>}
          {hasPerm('settings.manage') && <button className={section === 'settings' ? 'active' : ''} onClick={() => setSection('settings')} type="button">âš™ï¸ {t.settings}</button>}
          {isSuperAdmin && <button className={section === 'rewards' ? 'active' : ''} onClick={() => setSection('rewards')} type="button">🎁 إدارة المكافآت والاستبدالات</button>}
          <button className={section === 'audit' ? 'active' : ''} onClick={() => setSection('audit')} type="button">â—· {t.audit}</button>
        </nav>

        <main className="admin-content">
          <div className="admin-toolbar">
            <div>
              <h2>{sectionTitle}</h2>
              <p>{profile?.full_name || user.email || user.id}</p>
            </div>
            <button type="button" className="admin-primary-button" onClick={loadAdminData} disabled={loading || busy}>{t.refresh}</button>
          </div>

          {error && <div className="admin-alert error" role="alert">{error}</div>}
          {notice && <div className="admin-alert success" role="status">{notice}</div>}

          {loading ? <div className="admin-empty">{t.loading}</div> : (
            <>
              {section === 'overview' && (
                <>
                  <div className="admin-stat-grid">
                    <article className="admin-stat-card"><span>â™™</span><div><strong>{activeAdmins}</strong><small>{t.activeAdmins}</small></div></article>
                    <article className="admin-stat-card"><span>â—·</span><div><strong>{auditLogs.length}</strong><small>{t.auditCount}</small></div></article>
                    <article className="admin-stat-card"><span>âœ¦</span><div><strong>{isSuperAdmin ? t.superAdmin : t.admin}</strong><small>{profile?.full_name || user.email || ''}</small></div></article>
                  </div>
                  <section className="admin-panel">
                    <div className="admin-panel-heading"><div><h3>{t.modulesTitle}</h3><p>{t.modulesHint}</p></div></div>
                    <div className="admin-module-grid">
                      {MODULES.map(module => {
                        const allowed = module.enabled && hasPerm(module.permission)
                        return (
                          <article
                            className="admin-module-card"
                            key={module.key}
                            onClick={() => allowed && setSection(module.key)}
                            style={{ cursor: allowed ? 'pointer' : 'default', opacity: allowed ? 1 : 0.75 }}
                          >
                            <span className="admin-module-icon">{module.icon}</span>
                            <strong>{t[module.key]}</strong>
                            <small>{allowed ? t.activeModule : t.pending}</small>
                          </article>
                        )
                      })}
                    </div>
                  </section>
                  <div className="admin-ready-note">âœ“ {t.ready}</div>
                </>
              )}

              {section === 'managers' && isSuperAdmin && (
                <div className="admin-manager-layout">
                  <section className="admin-panel">
                    <h3>{t.searchUsers}</h3>
                    <p>{t.chooseHint}</p>
                    <form className="admin-search-form" onSubmit={searchAccounts}>
                      <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder={t.searchPlaceholder} />
                      <button type="submit" className="admin-primary-button" disabled={searching}>{searching ? t.searching : t.search}</button>
                    </form>
                    {searchResults.length > 0 && (
                      <div className="admin-search-results">
                        {searchResults.map(account => (
                          <article className="admin-user-result" key={account.id}>
                            <div><strong>{account.full_name || t.unknown}</strong><small>{account.account_type === 'association' ? t.association : t.volunteer} Â· {account.wilaya || t.unknown}</small></div>
                            <button type="button" className="admin-outline-button" onClick={() => selectAccount(account)}>{t.choose}</button>
                          </article>
                        ))}
                      </div>
                    )}
                    {selectedUser && (
                      <div className="admin-permission-editor">
                        <h4>{t.selected}: {selectedUser.full_name}</h4>
                        <p>{selectedUser.wilaya || t.unknown} Â· {selectedUser.account_type === 'association' ? t.association : t.volunteer}</p>
                        <h4>{t.permissions}</h4>
                        <div className="admin-permission-grid">
                          {PERMISSIONS.map(permission => (
                            <label key={permission.key} className="admin-permission-option">
                              <input type="checkbox" checked={selectedPermissions.includes(permission.key)} onChange={() => togglePermission(permission.key)} />
                              <span>{ar ? permission.ar : permission.en}</span>
                            </label>
                          ))}
                        </div>
                        <button type="button" className="admin-primary-button full" onClick={saveAdmin} disabled={busy}>{busy ? t.saving : t.save}</button>
                      </div>
                    )}
                  </section>

                  <section className="admin-panel">
                    <h3>{t.adminsList}</h3>
                    {admins.length === 0 ? <p>{t.noAdmins}</p> : (
                      <div className="admin-list">
                        {admins.map(admin => {
                          const granted = adminPermissions.filter(row => row.user_id === admin.user_id).map(row => permissionLabels.get(row.permission_key) || row.permission_key)
                          return (
                            <article className="admin-list-item" key={admin.user_id}>
                              <div className="admin-list-top">
                                <div><strong>{admin.profile?.full_name || admin.user_id.slice(0, 8)}</strong><small>{admin.role === 'super_admin' ? t.superAdmin : t.admin} Â· {admin.profile?.wilaya || ''}</small></div>
                                <span className={admin.is_active ? 'admin-status active' : 'admin-status inactive'}>{admin.is_active ? t.active : t.inactive}</span>
                              </div>
                              {admin.role === 'admin' && <p className="admin-grants">{granted.length ? granted.join('ØŒ ') : t.unknown}</p>}
                              {admin.role === 'admin' && <button type="button" className="admin-outline-button" onClick={() => changeAdminStatus(admin)} disabled={busy}>{admin.is_active ? t.suspend : t.activate}</button>}
                            </article>
                          )
                        })}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {section === 'users' && hasPerm('users.manage') && (
                <section className="admin-panel">
                  <h3>{t.users} ({filteredUsers.length})</h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <input
                      value={userQuery}
                      onChange={e => setUserQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                    />
                    <select value={userFilterType} onChange={e => setUserFilterType(e.target.value)}>
                      <option value="all">{ar ? 'Ø§Ù„ÙƒÙ„' : 'All'}</option>
                      <option value="volunteer">{t.volunteer}</option>
                      <option value="association">{t.association}</option>
                    </select>
                  </div>
                  {filteredUsers.length === 0 ? <p>{t.noData}</p> : (
                    <div className="admin-list">
                      {filteredUsers.map(u => (
                        <article className="admin-list-item" key={u.id}>
                          <div className="admin-list-top">
                            <div>
                              <strong>{u.full_name || t.unknown}</strong>
                              <small>
                                {u.account_type === 'association' ? t.association : t.volunteer} Â· {u.wilaya || t.unknown}
                                {u.municipality ? ` Â· ${u.municipality}` : ''}
                              </small>
                            </div>
                            <span className="admin-status active">{u.verification_status || 'standard'}</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {section === 'associations' && hasPerm('associations.review') && (
                <section className="admin-panel">
                  <h3>{t.associations} ({associationsList.length})</h3>
                  {associationsList.length === 0 ? <p>{t.noData}</p> : (
                    <div className="admin-list">
                      {associationsList.map(assoc => (
                        <article className="admin-list-item" key={assoc.id}>
                          <div className="admin-list-top">
                            <div>
                              <strong>{assoc.full_name || t.unknown}</strong>
                              <small>{assoc.wilaya || t.unknown} Â· {assoc.accreditation_number || 'â€”'}</small>
                            </div>
                            <span className="admin-status active">{assoc.approval_status || 'pending'}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                            <button type="button" className="admin-primary-button" disabled={busy} onClick={() => updateAssociationStatus(assoc, 'approved')}>
                              {ar ? 'Ø§Ø¹ØªÙ…Ø§Ø¯' : 'Approve'}
                            </button>
                            <button type="button" className="admin-outline-button" disabled={busy} onClick={() => updateAssociationStatus(assoc, 'rejected')}>
                              {ar ? 'Ø±ÙØ¶' : 'Reject'}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {section === 'volunteering' && hasPerm('opportunities.manage') && (
                <section className="admin-panel">
                  <h3>{t.volunteering} ({opportunitiesList.length})</h3>
                  {opportunitiesList.length === 0 ? <p>{t.noData}</p> : (
                    <div className="admin-list">
                      {opportunitiesList.map(opp => (
                        <article className="admin-list-item" key={opp.id}>
                          <div className="admin-list-top">
                            <div>
                              <strong>{opp.title}</strong>
                              <small>{opp.wilaya || ''} Â· {opp.activity_date || ''}</small>
                            </div>
                            <span className="admin-status active">{opp.status}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                            <button type="button" className="admin-outline-button" disabled={busy} onClick={() => toggleOpportunityStatus(opp)}>
                              {opp.status === 'open' ? (ar ? 'Ø¥ØºÙ„Ø§Ù‚' : 'Close') : (ar ? 'ÙØªØ­' : 'Open')}
                            </button>
                            <button type="button" className="admin-outline-button" disabled={busy} onClick={() => deleteOpportunity(opp)}>
                              {ar ? 'Ø­Ø°Ù' : 'Delete'}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {section === 'community' && hasPerm('community.moderate') && (
                <section className="admin-panel">
                  <h3>{t.community} ({postsList.length})</h3>
                  {postsList.length === 0 ? <p>{t.noData}</p> : (
                    <div className="admin-list">
                      {postsList.map(post => (
                        <article className="admin-list-item" key={post.id}>
                          <div className="admin-list-top">
                            <div>
                              <strong>{post.content?.slice(0, 120) || 'â€”'}</strong>
                              <small>{new Date(post.created_at).toLocaleString(ar ? 'ar-DZ' : 'en-GB')}</small>
                            </div>
                            <button type="button" className="admin-outline-button" disabled={busy} onClick={() => deletePostAdmin(post)}>
                              {ar ? 'Ø­Ø°Ù' : 'Delete'}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {section === 'memory' && hasPerm('memory.moderate') && (
                <section className="admin-panel">
                  <h3>{t.memory} ({albumsList.length})</h3>
                  {albumsList.length === 0 ? <p>{t.noData}</p> : (
                    <div className="admin-list">
                      {albumsList.map(album => (
                        <article className="admin-list-item" key={album.id}>
                          <div className="admin-list-top">
                            <div>
                              <strong>{album.title || `#${album.id}`}</strong>
                              <small>{new Date(album.created_at).toLocaleString(ar ? 'ar-DZ' : 'en-GB')}</small>
                            </div>
                            <button type="button" className="admin-outline-button" disabled={busy} onClick={() => deleteAlbumAdmin(album)}>
                              {ar ? 'Ø­Ø°Ù' : 'Delete'}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {section === 'reports' && hasPerm('reports.manage') && (
                <section className="admin-panel">
                  <h3>{t.reports} ({reportsList.length})</h3>
                  {reportsList.length === 0 ? <p>{t.noData}</p> : (
                    <div className="admin-list">
                      {reportsList.map(rep => (
                        <article className="admin-list-item" key={rep.id}>
                          <div className="admin-list-top">
                            <div>
                              <strong>{rep.reason}</strong>
                              <small>{rep.target_type} Â· #{String(rep.target_id || '').slice(0, 8)}</small>
                              {rep.details && <p style={{ margin: '4px 0 0' }}>{rep.details}</p>}
                            </div>
                            <span className="admin-status active">{rep.status}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                            <button type="button" className="admin-outline-button" disabled={busy} onClick={() => updateReportStatus(rep, 'reviewing')}>
                              {ar ? 'Ù‚ÙŠØ¯ Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©' : 'Reviewing'}
                            </button>
                            <button type="button" className="admin-primary-button" disabled={busy} onClick={() => updateReportStatus(rep, 'resolved')}>
                              {ar ? 'Ù…Ø¹Ø§Ù„Ø¬Ø©' : 'Resolve'}
                            </button>
                            <button type="button" className="admin-outline-button" disabled={busy} onClick={() => updateReportStatus(rep, 'dismissed')}>
                              {ar ? 'Ø±ÙØ¶ Ø§Ù„Ø¨Ù„Ø§Øº' : 'Dismiss'}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {section === 'finance' && (hasPerm('subscriptions.manage') || hasPerm('financial.view')) && (
                <section className="admin-panel">
                  <h3>{t.finance} ({subscriptionsList.length})</h3>
                  <div className="admin-stat-grid" style={{ marginBottom: '12px' }}>
                    <article className="admin-stat-card">
                      <div>
                        <strong>{totalRevenueDzd.toLocaleString(ar ? 'ar-DZ' : 'en-US')} DZD</strong>
                        <small>{ar ? 'Ø§Ù„Ø§Ø´ØªØ±Ø§ÙƒØ§Øª Ø§Ù„Ù†Ø´Ø·Ø©' : 'Active subscriptions total'}</small>
                      </div>
                    </article>
                  </div>
                  {subscriptionsList.length === 0 ? <p>{t.noData}</p> : (
                    <div className="admin-list">
                      {subscriptionsList.map(sub => (
                        <article className="admin-list-item" key={sub.id}>
                          <div className="admin-list-top">
                            <div>
                              <strong>{sub.plan_name} â€” {Number(sub.amount_dzd || 0)} {sub.currency || 'DZD'}</strong>
                              <small>{sub.payment_method || 'â€”'} Â· {new Date(sub.created_at).toLocaleDateString(ar ? 'ar-DZ' : 'en-GB')}</small>
                            </div>
                            <span className="admin-status active">{sub.status}</span>
                          </div>
                          {hasPerm('subscriptions.manage') && (
                            <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                              <button type="button" className="admin-primary-button" disabled={busy} onClick={() => updateSubscriptionStatus(sub, 'active')}>
                                {ar ? 'ØªÙØ¹ÙŠÙ„' : 'Activate'}
                              </button>
                              <button type="button" className="admin-outline-button" disabled={busy} onClick={() => updateSubscriptionStatus(sub, 'cancelled')}>
                                {ar ? 'Ø¥Ù„ØºØ§Ø¡' : 'Cancel'}
                              </button>
                              <button type="button" className="admin-outline-button" disabled={busy} onClick={() => updateSubscriptionStatus(sub, 'refunded')}>
                                {ar ? 'Ø§Ø³ØªØ±Ø¯Ø§Ø¯' : 'Refund'}
                              </button>
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {section === 'analytics' && hasPerm('analytics.view') && (
                <section className="admin-panel">
                  <div className="admin-panel-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <div>
                      <h3>{t.analytics}</h3>
                    </div>
                    {platformStats && (
                      <button type="button" className="admin-primary-button" onClick={exportStatsReport}>
                        {t.exportReport}
                      </button>
                    )}
                  </div>
                  {!platformStats ? (
                    <p>{t.noData}</p>
                  ) : typeof platformStats === 'object' && !Array.isArray(platformStats) ? (
                    <div className="admin-stat-grid">
                      {Object.entries(platformStats).map(([k, v]) => {
                        const formattedVal =
                          k === 'generated_at' && v
                            ? new Date(v).toLocaleString(ar ? 'ar-DZ' : 'en-GB')
                            : String(v)
                        return (
                          <article className="admin-stat-card" key={k}>
                            <div>
                              <strong>{formattedVal}</strong>
                              <small>{statDict[k] || k}</small>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  ) : (
                    <pre dir="ltr" style={{ overflowX: 'auto' }}>
                      {JSON.stringify(platformStats, null, 2)}
                    </pre>
                  )}
                </section>
              )}

              {section === 'settings' && hasPerm('settings.manage') && (
                <section className="admin-panel">
                  <h3>{t.settings} ({settingsList.length})</h3>
                  {settingsList.length === 0 ? <p>{t.noData}</p> : (
                    <div className="admin-list">
                      {settingsList.map(item => {
                        const valObj = item.value && typeof item.value === 'object' ? item.value : {}
                        const boolEntries = Object.entries(valObj).filter(([, v]) => typeof v === 'boolean')
                        const isEditing = editingSettingKey === item.key

                        return (
                          <article className="admin-list-item" key={item.key}>
                            <div className="admin-list-top">
                              <div>
                                <strong><code>{item.key}</code></strong>
                                {item.description && <small style={{ display: 'block' }}>{item.description}</small>}
                              </div>
                              <button
                                type="button"
                                className="admin-outline-button"
                                disabled={busy}
                                onClick={() => isEditing ? setEditingSettingKey('') : startEditingSetting(item)}
                              >
                                {isEditing ? (ar ? 'Ø¥Ù„ØºØ§Ø¡' : 'Cancel') : (ar ? 'ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„Ù‚ÙŠÙ…' : 'Edit values')}
                              </button>
                            </div>

                            {boolEntries.length > 0 && (
                              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                                {boolEntries.map(([flagKey, flagVal]) => (
                                  <button
                                    key={flagKey}
                                    type="button"
                                    className={flagVal ? 'admin-primary-button' : 'admin-outline-button'}
                                    disabled={busy}
                                    onClick={() => toggleSettingFlag(item, flagKey)}
                                  >
                                    {flagKey}: {flagVal ? (ar ? 'Ù…ÙØ¹Ù‘Ù„' : 'ON') : (ar ? 'Ù…Ø¹Ø·Ù‘Ù„' : 'OFF')}
                                  </button>
                                ))}
                              </div>
                            )}

                            {isEditing ? (
                              <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <textarea
                                  rows={6}
                                  dir="ltr"
                                  value={editingSettingText}
                                  onChange={e => setEditingSettingText(e.target.value)}
                                  style={{ width: '100%', fontFamily: 'monospace' }}
                                />
                                <div>
                                  <button
                                    type="button"
                                    className="admin-primary-button"
                                    disabled={busy}
                                    onClick={() => saveSettingObject(item)}
                                  >
                                    {ar ? 'Ø­ÙØ¸ Ø§Ù„ØªØ¹Ø¯ÙŠÙ„Ø§Øª' : 'Save changes'}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <pre dir="ltr" style={{ overflowX: 'auto', marginTop: '8px' }}>
                                {JSON.stringify(valObj, null, 2)}
                              </pre>
                            )}
                          </article>
                        )
                      })}
                    </div>
                  )}
                </section>
              )}

              {section === 'rewards' && isSuperAdmin && (
                <section className="admin-panel">
                  <h3>🎁 إدارة طلبات استبدال المكافآت</h3>
                  <RewardsStore userId={user.id} showAdminManagement={true} />
                </section>
              )}
              {section === 'audit' && (
                <section className="admin-panel">
                  <h3>{t.audit}</h3>
                  {auditLogs.length === 0 ? <p>{t.auditEmpty}</p> : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>{t.action}</th><th>{t.target}</th><th>{t.details}</th><th>{t.date}</th></tr></thead>
                        <tbody>
                          {auditLogs.map(log => (
                            <tr key={log.id}>
                              <td><code>{log.action}</code></td>
                              <td>{log.target_type || 'â€”'} {log.target_id ? `#${String(log.target_id).slice(0, 8)}` : ''}</td>
                              <td><code>{JSON.stringify(log.details || {})}</code></td>
                              <td>{new Date(log.created_at).toLocaleString(ar ? 'ar-DZ' : 'en-GB')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

