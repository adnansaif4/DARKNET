import { uid, todayISO } from '../utils/helpers'

const firstNames = ['Aarav','Aisha','Vihaan','Diya','Kabir','Ananya','Arjun','Isha','Reyansh','Meera','Krish','Sara','Aditya','Nisha','Rohan','Tara','Dev','Zoya','Ibrahim','Priya']
const lastNames = ['Sharma','Patel','Khan','Iyer','Reddy','Gupta','Mehta','Das','Nair','Kapoor','Singh','Joshi','Menon','Bose','Rao']
export const classes = ['CSE-1','CSE-2','ECE-1','MECH-1','MBA-1']
export const sections = ['A','B','C']
export const subjects = ['Data Structures','Operating Systems','DBMS','Computer Networks','Machine Learning','Mathematics','Physics','Economics']
export const departments = ['Computer Science','Electronics','Mechanical','Management']

export function buildDemoData() {
  const students = Array.from({ length: 100 }, (_, i) => {
    const name = `${firstNames[i % firstNames.length]} ${lastNames[(i * 7) % lastNames.length]}`
    const klass = classes[i % classes.length]
    return { id: uid('stu'), name, email: `${name.toLowerCase().replaceAll(' ', '.')}@presently.demo`, rollNo: `${klass.replace('-', '')}-${String(i + 1).padStart(3, '0')}`, className: klass, section: sections[i % sections.length], department: departments[i % departments.length], deviceId: `DEV-${klass}-${String(i + 101).padStart(4, '0')}`, attendancePct: 62 + ((i * 13) % 37), credentials: `student${i + 1}/demo123` }
  })
  const teachers = Array.from({ length: 10 }, (_, i) => ({ id: uid('tch'), name: `Prof. ${lastNames[i]} ${firstNames[(i + 3) % firstNames.length]}`, email: `teacher${i + 1}@presently.demo`, subjects: [subjects[i % subjects.length], subjects[(i + 3) % subjects.length]], classes: [classes[i % classes.length], classes[(i + 2) % classes.length]], department: departments[i % departments.length], credentials: `teacher${i + 1}/demo123` }))
  const days = Array.from({ length: 28 }, (_, d) => { const date = new Date(); date.setDate(date.getDate() - (27 - d)); return date.toISOString().slice(0, 10) })
  const records = []
  days.forEach((date, d) => {
    classes.forEach((klass, c) => {
      subjects.slice(0, 4).forEach((subject, s) => {
        const sessionId = uid('hist')
        students.filter((st) => st.className === klass).forEach((st, idx) => {
          const present = ((idx + d + c + s) % 5 !== 0) && !(st.attendancePct < 70 && d % 3 === 0)
          records.push({ id: uid('rec'), sessionId, studentId: st.id, studentName: st.name, rollNo: st.rollNo, className: klass, section: st.section, subject, status: present ? 'present' : 'absent', markedAt: `${date}T09:${String((idx + s) % 60).padStart(2, '0')}:00.000Z`, source: 'demo-history', synced: true })
        })
      })
    })
  })
  return { students, teachers, classes, sections, subjects, records, sessions: [], alerts: [], duplicateAttempts: [], failedSyncs: [], selectedStudentId: students[0].id, selectedTeacherId: teachers[0].id, lastSeededAt: todayISO() }
}
