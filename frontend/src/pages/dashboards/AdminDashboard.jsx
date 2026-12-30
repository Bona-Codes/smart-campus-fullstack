
import { Link } from 'react-router-dom'

import {
    Users,
    GraduationCap,
    BookOpen,
    Building2,
    MessageSquare,
    Megaphone,
    Clock,
    UserPlus,
    BookPlus,
    Building,
    ClipboardList
} from 'lucide-react'

import { useApp } from '../../context/AppContext'
import { useFetch } from '../../hooks'

// Reusable statistics card
function StatCard({ title, value, icon: Icon, color, description }) {
    return (
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500">
                        {title}
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-slate-800">
                        {value ?? '—'}
                    </h2>

                    <p className="mt-2 text-xs text-slate-400">
                        {description}
                    </p>
                </div>

                <div className={`shrink-0 rounded-xl p-3 ${color}`}>
                    <Icon size={25} />
                </div>
            </div>
        </div>
    )
}

// Safely format dates
const formatDate = date => {
    if (!date) return 'Date unavailable'

    const parsed = new Date(date)

    return Number.isNaN(parsed.getTime())
        ? 'Date unavailable'
        : parsed.toLocaleDateString()
}

// Reusable Quick Action card
function ActionCard({ to, title, description, icon: Icon, color }) {
    return (
        <Link
            to={to}
            className={`flex min-w-0 items-center gap-4 rounded-xl p-4 transition duration-200 hover:shadow-sm ${color}`}
        >
            <div className="shrink-0 rounded-xl bg-white/80 p-3">
                <Icon size={23} />
            </div>

            <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-800">
                    {title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                    {description}
                </p>
            </div>
        </Link>
    )
}

export default function AdminDashboard() {
    const { user } = useApp()

    // University statistics
    const {
        data: users,
        error: usersError
    } = useFetch('/users')

    const {
        data: courses,
        error: coursesError
    } = useFetch('/courses')

    const {
        data: departments,
        error: departmentsError
    } = useFetch('/departments')

    // Requests and announcements
    const {
        data: requestsData,
        error: requestsError
    } = useFetch('/requests')

    const {
        data: announcementsData,
        error: announcementsError
    } = useFetch('/announcements')

    // Safely handle API responses
    const requests = Array.isArray(requestsData)
        ? requestsData
        : requestsData?.data || []

    const announcements = Array.isArray(announcementsData)
        ? announcementsData
        : announcementsData?.data || []

    // University statistics
    const students = Array.isArray(users)
        ? users.filter(item => item.role === 'student').length
        : null

    const lecturers = Array.isArray(users)
        ? users.filter(item => item.role === 'lecturer').length
        : null

    const totalCourses = Array.isArray(courses)
        ? courses.length
        : null

    const totalDepartments = Array.isArray(departments)
        ? departments.length
        : null

    // Recent records
    const recentRequests = requests.slice(0, 4)
    const latestAnnouncements = announcements.slice(0, 4)

    // Request analytics
    const requestStatuses = [
        'Pending',
        'In Progress',
        'Resolved',
        'Closed'
    ]

    const statusCounts = requestStatuses.map(status => ({
        status,
        count: requests.filter(
            request => request.status?.toLowerCase() === status.toLowerCase()
        ).length
    }))

    const totalRequests = requests.length

    // Department course distribution
    const departmentPerformance = Array.isArray(departments)
        ? departments.map(department => {
            const courseCount = Array.isArray(courses)
                ? courses.filter(course => {
                    const departmentId =
                        course.department?._id || course.department

                    return String(departmentId) === String(department._id)
                }).length
                : 0

            return {
                id: department._id,
                name: department.name,
                courses: courseCount
            }
        })
        : []

    const maxCourses = Math.max(
        ...departmentPerformance.map(item => item.courses),
        1
    )

    const loadingStatistics =
        users === undefined ||
        courses === undefined ||
        departments === undefined

    return (
        <div className="space-y-6">

            {/* Welcome Banner */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-7 text-white shadow-lg">

                <div className="relative z-10 max-w-xl">
                    <p className="text-sm font-medium text-blue-100">
                        UNIVERSITY ADMINISTRATION
                    </p>

                    <h1 className="mt-3 text-3xl font-bold">
                        Welcome back, {user?.name || 'Admin'}!
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-blue-100">
                        Manage your university efficiently and keep
                        your campus community connected.
                    </p>
                </div>

                <GraduationCap
                    size={150}
                    className="absolute -bottom-8 right-8 text-white/15"
                />
            </section>

            {/* University Overview */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                        University Overview
                    </h2>

                    <p className="text-sm text-slate-500">
                        A summary of your university information.
                    </p>
                </div>

                {loadingStatistics ? (
                    <p className="text-sm text-slate-500">
                        Loading university statistics...
                    </p>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <StatCard
                            title="Total Students"
                            value={students}
                            icon={Users}
                            color="bg-blue-100 text-blue-600"
                            description="Registered students"
                        />

                        <StatCard
                            title="Total Lecturers"
                            value={lecturers}
                            icon={GraduationCap}
                            color="bg-emerald-100 text-emerald-600"
                            description="Academic staff"
                        />

                        <StatCard
                            title="Total Courses"
                            value={totalCourses}
                            icon={BookOpen}
                            color="bg-violet-100 text-violet-600"
                            description="Available courses"
                        />

                        <StatCard
                            title="Departments"
                            value={totalDepartments}
                            icon={Building2}
                            color="bg-amber-100 text-amber-600"
                            description="Academic departments"
                        />

                    </div>
                )}

                {(usersError || coursesError || departmentsError) && (
                    <p className="mt-3 text-sm text-red-600">
                        Some university statistics could not be loaded.
                    </p>
                )}
            </section>

            {/* Recent Requests and Announcements */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                {/* Recent Requests */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-slate-800">
                                Recent Requests
                            </h2>

                            <p className="text-sm text-slate-500">
                                Latest requests from students
                            </p>
                        </div>

                        <MessageSquare className="text-blue-500" />
                    </div>

                    {requestsError ? (
                        <p className="py-6 text-center text-sm text-red-500">
                            Could not load requests.
                        </p>
                    ) : requestsData === undefined ? (
                        <p className="py-6 text-center text-sm text-slate-400">
                            Loading requests...
                        </p>
                    ) : recentRequests.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-400">
                            No requests available.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {recentRequests.map(request => (
                                <div
                                    key={request._id}
                                    className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 last:border-0"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-700">
                                            {request.title ||
                                                request.subject ||
                                                'Student request'}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            {request.submittedBy?.fullName ||
                                                request.submittedBy?.name ||
                                                'Student'}
                                            {' · '}
                                            {formatDate(request.createdAt)}
                                        </p>
                                    </div>

                                    <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                        {request.status || 'Pending'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Latest Announcements */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-slate-800">
                                Latest Announcements
                            </h2>

                            <p className="text-sm text-slate-500">
                                Important university updates
                            </p>
                        </div>

                        <Megaphone className="text-violet-500" />
                    </div>

                    {announcementsError ? (
                        <p className="py-6 text-center text-sm text-red-500">
                            Could not load announcements.
                        </p>
                    ) : announcementsData === undefined ? (
                        <p className="py-6 text-center text-sm text-slate-400">
                            Loading announcements...
                        </p>
                    ) : latestAnnouncements.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-400">
                            No announcements published yet.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {latestAnnouncements.map(announcement => (
                                <div
                                    key={announcement._id}
                                    className="flex gap-3 border-b border-slate-100 pb-4 last:border-0"
                                >
                                    <div className="shrink-0 rounded-xl bg-violet-50 p-3 text-violet-600">
                                        <Megaphone size={19} />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="text-sm font-semibold text-slate-700">
                                            {announcement.title}
                                        </h3>

                                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                            {announcement.body}
                                        </p>

                                        <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                                            <Clock size={12} />
                                            {formatDate(announcement.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Request Analytics */}
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

                    <div className="mb-6 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Request Analytics
                            </h2>

                            <p className="text-sm text-slate-500">
                                Overview of student request statuses
                            </p>
                        </div>

                        <div className="shrink-0 rounded-xl bg-blue-50 px-4 py-2">
                            <p className="text-xs text-blue-500">
                                Total Requests
                            </p>

                            <p className="text-xl font-bold text-blue-700">
                                {totalRequests}
                            </p>
                        </div>
                    </div>

                    {requestsError ? (
                        <p className="py-6 text-center text-sm text-red-500">
                            Request analytics could not be loaded.
                        </p>
                    ) : requestsData === undefined ? (
                        <p className="py-6 text-center text-sm text-slate-400">
                            Loading analytics...
                        </p>
                    ) : (
                        <div className="space-y-5">
                            {statusCounts.map(item => {
                                const percentage = totalRequests
                                    ? (item.count / totalRequests) * 100
                                    : 0

                                const barColors = {
                                    Pending: 'bg-amber-400',
                                    'In Progress': 'bg-blue-500',
                                    Resolved: 'bg-emerald-500',
                                    Closed: 'bg-slate-400'
                                }

                                return (
                                    <div key={item.status}>
                                        <div className="mb-2 flex justify-between text-sm">
                                            <span className="font-medium text-slate-700">
                                                {item.status}
                                            </span>

                                            <span className="text-slate-500">
                                                {item.count} ({Math.round(percentage)}%)
                                            </span>
                                        </div>

                                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${barColors[item.status]}`}
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </section>

                {/* Department Performance */}
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-slate-800">
                            Department Performance
                        </h2>

                        <p className="text-sm text-slate-500">
                            Course distribution across university departments
                        </p>
                    </div>

                    {loadingStatistics ? (
                        <p className="py-8 text-center text-sm text-slate-400">
                            Loading departments...
                        </p>
                    ) : departmentsError || coursesError ? (
                        <p className="py-8 text-center text-sm text-red-500">
                            Department information could not be loaded.
                        </p>
                    ) : departmentPerformance.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-400">
                            No departments available yet.
                        </p>
                    ) : (
                        <div className="space-y-5">
                            {departmentPerformance.map((department, index) => {
                                const colors = [
                                    'bg-blue-500',
                                    'bg-emerald-500',
                                    'bg-violet-500',
                                    'bg-amber-500',
                                    'bg-pink-500'
                                ]

                                const percentage =
                                    (department.courses / maxCourses) * 100

                                return (
                                    <div key={department.id}>
                                        <div className="mb-2 flex justify-between gap-3">
                                            <span className="text-sm font-medium text-slate-700">
                                                {department.name}
                                            </span>

                                            <span className="text-sm font-semibold text-slate-600">
                                                {department.courses} courses
                                            </span>
                                        </div>

                                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${colors[index % colors.length]}`}
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </section>

                {/* Quick Actions - Full Width */}
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">

                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-slate-800">
                            Quick Actions
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Quickly access important administration tasks.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <ActionCard
                            to="/users"
                            title="Manage Users"
                            description="Manage student and staff accounts."
                            icon={UserPlus}
                            color="bg-blue-50 text-blue-600"
                        />

                        <ActionCard
                            to="/courses"
                            title="Manage Courses"
                            description="Create and organize university courses."
                            icon={BookPlus}
                            color="bg-violet-50 text-violet-600"
                        />

                        <ActionCard
                            to="/departments"
                            title="Manage Departments"
                            description="Organize academic departments."
                            icon={Building}
                            color="bg-emerald-50 text-emerald-600"
                        />

                        <ActionCard
                            to="/requests"
                            title="View Requests"
                            description="Review and manage student requests."
                            icon={ClipboardList}
                            color="bg-amber-50 text-amber-600"
                        />

                    </div>
                </section>

            </section>
        </div>
    )
}
