const admin = ['admin'], teach = ['admin','lecturer'], enrollment = { from: 'enrollments' }
export const resources = {
  users: { columns: ['name','email','role','active'], write: admin, form: { name: {}, email: { type: 'email' }, password: { type: 'password' }, role: { options: ['student','lecturer','admin','management'] }, active: { options: ['true','false'] } } },
  departments: { columns: ['name'], write: admin, form: { name: {} } },
  courses: { columns: ['code','title','department','lecturer'], write: admin, form: { code: {}, title: {}, department: { from: 'departments' }, lecturer: { from: 'users', role: 'lecturer' } } },
  enrollments: { columns: ['student','course','semester'], write: admin, form: { student: { from: 'users', role: 'student' }, course: { from: 'courses' }, semester: {} } },
  grades: { columns: ['enrollment','score'], write: teach, form: { enrollment, score: { type: 'number' } } },
  attendance: { columns: ['enrollment','date','status'], write: teach, form: { enrollment, date: { type: 'date' }, status: { options: ['present','absent'] } } },
  announcements: { columns: ['title','body'], write: admin, form: { title: {}, body: {} } }
}
