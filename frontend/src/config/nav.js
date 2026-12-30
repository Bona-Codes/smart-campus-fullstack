
import {
    Home,
    Users,
    Building2,
    BookOpen,
    ClipboardList,
    Award,
    CheckSquare,
    MessageSquare,
    Megaphone,
    Bell
} from 'lucide-react'

const all = ['student', 'lecturer', 'admin', 'management']
const academic = ['student', 'lecturer', 'admin']

const n = (path, label, icon, roles = all) => ({
    path,
    label,
    icon,
    roles
})

export const nav = [
    n('/', 'Dashboard', Home, ['student', 'lecturer', 'admin', 'management']),

    // Applicant navigation
    n('/', 'Admission Portal', Home, ['applicant']),

    n('/users', 'Users', Users, ['admin']),
    n('/departments', 'Departments', Building2),
    n('/courses', 'Courses', BookOpen),
    n('/enrollments', 'Enrollments', ClipboardList, academic),
    n('/grades', 'Grades', Award, academic),
    n('/attendance', 'Attendance', CheckSquare, academic),
    n('/requests', 'Requests', MessageSquare, academic),
    n('/announcements', 'Announcements', Megaphone),
    n('/notifications', 'Notifications', Bell),
    n('/admissions', 'Admissions', ClipboardList, ['admin']),
]
