import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { buildDemoData } from '../mock/demoData'
import { buildAttendanceRecord, makeSessionPayload, validateScan } from '../services/attendanceService'
import { uid, todayISO } from '../utils/helpers'

const demo = buildDemoData()
const toast = (set, item) => set((s) => ({ toasts: [...s.toasts, { id: uid('toast'), at: Date.now(), ...item }].slice(-5) }))

export const useAppStore = create(persist((set, get) => ({
  role: 'Admin', offline: false, syncProgress: 0, syncing: false, toasts: [], ...demo,
  setRole: (role) => set({ role }),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  seedDemoData: () => { set({ ...buildDemoData(), role: get().role, offline: false, syncProgress: 0, syncing: false, toasts: [] }); toast(set, { type: 'success', title: 'Demo data loaded', message: '100 students, 10 teachers, classes, subjects, and history are ready.' }) },
  resetAll: () => { set({ students: [], teachers: [], classes: [], sections: [], subjects: [], records: [], sessions: [], alerts: [], duplicateAttempts: [], failedSyncs: [], selectedStudentId: '', selectedTeacherId: '', syncQueue: [], toasts: [] }); toast(set, { type: 'info', title: 'Database reset', message: 'Local mock database was cleared.' }) },
  addStudent: (student) => set((s) => ({ students: [{ id: uid('stu'), credentials: `${student.email?.split('@')[0] || 'student'}/demo123`, attendancePct: 100, deviceId: student.deviceId || `DEV-${uid().slice(-6)}`, ...student }, ...s.students] })),
  updateStudent: (id, patch) => set((s) => ({ students: s.students.map((x) => x.id === id ? { ...x, ...patch } : x) })),
  deleteStudent: (id) => set((s) => ({ students: s.students.filter((x) => x.id !== id), records: s.records.filter((r) => r.studentId !== id) })),
  addTeacher: (teacher) => set((s) => ({ teachers: [{ id: uid('tch'), credentials: `${teacher.email?.split('@')[0] || 'teacher'}/demo123`, ...teacher }, ...s.teachers] })),
  updateTeacher: (id, patch) => set((s) => ({ teachers: s.teachers.map((x) => x.id === id ? { ...x, ...patch } : x) })),
  deleteTeacher: (id) => set((s) => ({ teachers: s.teachers.filter((x) => x.id !== id) })),
  addClass: (name) => set((s) => ({ classes: s.classes.includes(name) ? s.classes : [...s.classes, name] })),
  addSubject: (name) => set((s) => ({ subjects: s.subjects.includes(name) ? s.subjects : [...s.subjects, name] })),
  setSelectedStudent: (id) => set({ selectedStudentId: id }),
  setSelectedTeacher: (id) => set({ selectedTeacherId: id }),
  toggleOffline: () => { const next = !get().offline; set({ offline: next }); toast(set, { type: next ? 'warning' : 'success', title: next ? 'Offline mode enabled' : 'Back online', message: next ? 'New scans will enter the sync queue.' : 'Queued scans will auto-sync.' }); if (!next) get().simulateSync() },
  createSession: async ({ className, subject, section }) => {
    const teacher = get().teachers.find((t) => t.id === get().selectedTeacherId) || get().teachers[0]
    const createdAt = new Date().toISOString(); const expiresAt = new Date(Date.now() + 30_000).toISOString()
    const session = { id: uid('sess'), className, subject, section, teacherId: teacher?.id, teacherName: teacher?.name || 'Demo Teacher', createdAt, expiresAt, status: 'active', qrPayload: null }
    session.qrPayload = await makeSessionPayload(session)
    set((s) => ({ sessions: [session, ...s.sessions] })); toast(set, { type: 'success', title: 'QR session generated', message: `${className} ${section} • ${subject} expires in 30 seconds.` }); return session
  },
  regenerateQr: async (sessionId) => {
    const createdAt = new Date().toISOString(); const expiresAt = new Date(Date.now() + 30_000).toISOString(); let updated
    set((s) => ({ sessions: s.sessions.map((x) => { if (x.id !== sessionId) return x; updated = { ...x, createdAt, expiresAt, status: 'active' }; return updated }) }))
    const payload = await makeSessionPayload(updated)
    set((s) => ({ sessions: s.sessions.map((x) => x.id === sessionId ? { ...x, qrPayload: payload } : x) })); toast(set, { type: 'info', title: 'QR regenerated', message: 'A fresh secure token is now available.' })
  },
  endSession: (id) => { set((s) => ({ sessions: s.sessions.map((x) => x.id === id ? { ...x, status: 'ended' } : x) })); toast(set, { type: 'info', title: 'Session ended', message: 'Attendance is locked for this session.' }) },
  scanQr: async ({ qrText, studentId, deviceId }) => {
    const student = get().students.find((st) => st.id === studentId)
    let validation
    try { validation = await validateScan({ qrText, student, deviceId, state: get() }) } catch { validation = { ok: false, type: 'parse', message: 'Invalid QR payload.' } }
    if (!validation.ok) {
      const event = { id: uid('sec'), at: new Date().toISOString(), studentName: student?.name || 'Unknown', type: validation.type, message: validation.message }
      if (validation.type === 'duplicate') set((s) => ({ duplicateAttempts: [event, ...s.duplicateAttempts] })); else set((s) => ({ alerts: [event, ...s.alerts] }))
      toast(set, { type: 'error', title: 'Scan rejected', message: validation.message }); return validation
    }
    const record = buildAttendanceRecord({ session: validation.session, student, source: get().offline ? 'offline-qr-scan' : 'qr-scan', synced: !get().offline })
    if (get().offline) set((s) => ({ records: [record, ...s.records], syncQueue: [record, ...(s.syncQueue || [])] })); else set((s) => ({ records: [record, ...s.records] }))
    toast(set, { type: 'success', title: get().offline ? 'Saved offline' : 'Attendance marked', message: `${student.name} marked present for ${validation.session.subject}.` }); return { ok: true, record }
  },
  manualMark: ({ sessionId, studentId, status = 'present' }) => {
    const session = get().sessions.find((x) => x.id === sessionId); const student = get().students.find((x) => x.id === studentId); if (!session || !student) return
    const exists = get().records.some((r) => r.sessionId === sessionId && r.studentId === studentId)
    if (exists) return toast(set, { type: 'warning', title: 'Already recorded', message: 'Manual duplicate prevented.' })
    const record = { ...buildAttendanceRecord({ session, student, source: 'teacher-manual', synced: !get().offline }), status }
    set((s) => ({ records: [record, ...s.records], syncQueue: get().offline ? [record, ...(s.syncQueue || [])] : (s.syncQueue || []) })); toast(set, { type: 'success', title: 'Manual attendance saved', message: `${student.name} marked ${status}.` })
  },
  simulateSync: async () => {
    if (get().syncing) return
    const queue = get().syncQueue || []; if (!queue.length) return toast(set, { type: 'info', title: 'Sync queue empty', message: 'No offline records are waiting.' })
    set({ syncing: true, syncProgress: 10 })
    for (const p of [35, 65, 90]) { await new Promise((r) => setTimeout(r, 250)); set({ syncProgress: p }) }
    set((s) => ({ records: s.records.map((r) => queue.some((q) => q.id === r.id) ? { ...r, synced: true } : r), syncQueue: [], syncProgress: 100, syncing: false }))
    toast(set, { type: 'success', title: 'Offline queue synced', message: `${queue.length} records pushed to mock Firestore.` })
  },
  generateFakeAttendance: () => {
    const active = get().sessions.find((s) => s.status === 'active') || get().sessions[0]; if (!active) return toast(set, { type: 'warning', title: 'Create a session first', message: 'Teacher panel can generate the QR session.' })
    const candidates = get().students.filter((s) => s.className === active.className && s.section === active.section).slice(0, 12)
    const newRecords = candidates.filter((st) => !get().records.some((r) => r.sessionId === active.id && r.studentId === st.id)).map((student) => buildAttendanceRecord({ session: active, student, source: 'demo-generator', synced: !get().offline }))
    set((s) => ({ records: [...newRecords, ...s.records], syncQueue: get().offline ? [...newRecords, ...(s.syncQueue || [])] : (s.syncQueue || []) })); toast(set, { type: 'success', title: 'Fake attendance generated', message: `${newRecords.length} student scans simulated.` })
  },
  triggerLowAttendanceAlerts: () => {
    const low = get().students.filter((s) => s.attendancePct < 75).slice(0, 8).map((student) => ({ id: uid('alert'), at: new Date().toISOString(), studentName: student.name, type: 'low-attendance', message: `${student.name} is below 75% (${student.attendancePct}%).` }))
    set((s) => ({ alerts: [...low, ...s.alerts] })); toast(set, { type: 'warning', title: 'Low attendance alerts triggered', message: `${low.length} alerts created for judges to inspect.` })
  },
}), { name: 'presently-demo-db', partialize: (s) => Object.fromEntries(Object.entries(s).filter(([_, v]) => typeof v !== 'function' && _ !== 'toasts')) }))
