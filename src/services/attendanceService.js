import { hashToken, uid } from '../utils/helpers'

export async function makeSessionPayload(session) {
  const raw = `${session.id}:${session.createdAt}:${session.expiresAt}:presently-demo-secret`
  return { app: 'Presently', sessionId: session.id, timestamp: session.createdAt, expiry: session.expiresAt, tokenHash: await hashToken(raw), className: session.className, subject: session.subject, section: session.section }
}

export async function validateScan({ qrText, student, deviceId, state }) {
  const parsed = typeof qrText === 'string' ? JSON.parse(qrText) : qrText
  const session = state.sessions.find((s) => s.id === parsed.sessionId)
  if (!student) return { ok: false, type: 'auth', message: 'Student is not authenticated.' }
  if (!session || session.status !== 'active') return { ok: false, type: 'inactive', message: 'This session is not active.' }
  if (Date.now() > new Date(parsed.expiry).getTime()) return { ok: false, type: 'expired', message: 'QR code expired. Ask teacher to regenerate.' }
  if (student.className !== session.className || student.section !== session.section) return { ok: false, type: 'class', message: 'Student is not assigned to this class/section.' }
  const expectedHash = await hashToken(`${session.id}:${session.createdAt}:${session.expiresAt}:presently-demo-secret`)
  if (parsed.tokenHash !== expectedHash) return { ok: false, type: 'tamper', message: 'QR signature mismatch. Suspicious scan blocked.' }
  if (deviceId !== student.deviceId) return { ok: false, type: 'device', message: `Device binding warning: expected ${student.deviceId}, received ${deviceId}.` }
  const duplicate = state.records.some((r) => r.sessionId === session.id && r.studentId === student.id && r.status === 'present')
  if (duplicate) return { ok: false, type: 'duplicate', message: 'Duplicate attempt blocked: attendance already marked.' }
  return { ok: true, session, message: 'Attendance accepted securely.' }
}

export function buildAttendanceRecord({ session, student, source = 'qr-scan', synced = true }) {
  return { id: uid('rec'), sessionId: session.id, studentId: student.id, studentName: student.name, rollNo: student.rollNo, className: session.className, section: session.section, subject: session.subject, status: 'present', markedAt: new Date().toISOString(), source, synced }
}
