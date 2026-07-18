export const ROLES = { GUEST: 'guest', STATION: 'station', ENGINEER: 'engineer', ADMIN: 'admin' }
export const ROLE_NAMES = { guest: '游客', station: '服务站', engineer: '服务工程师', admin: '管理员' }
export const ROLE_HIERARCHY = { guest: 0, station: 1, engineer: 2, admin: 99 }

export function getRoleName(role) { return ROLE_NAMES[role] || '未知' }
