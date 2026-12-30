import {
    BookOpen,
    Users,
    GraduationCap,
    CalendarCheck,
    ClipboardList,
    ArrowUpRight,
    Clock,
    CheckCircle2,
    AlertCircle,
    Sparkles
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useFetch } from '../../hooks'
import StatCard from '../../components/ui/StatCard'

function formatDate(date) {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    })
}

export default function LecturerDashboard() {
    const { user } = useApp()

    const { data, error } = useFetch('/lecturer/dashboard')

    if (error) {
        return (
            <div className="card">
                <p className="font-semibold text-red-600">
                    Unable to load lecturer dashboard.
                </p>
                <p className="mt-1 text-sm text-slate-500">{error}</p>
            </div>
        )
    }

    if (!data) {
        return (
            <p className="p-6 text-slate-500">
                Loading lecturer dashboard...
            </p>
        )
    }

    const {
        stats = {},
        courses = [],
        enrollments = [],
        grades = [],
        attendance = []
    } = data

    const statItems = [
        {
            label: 'Assigned Courses',
            value: stats.totalCourses ?? 0,
            icon: BookOpen,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
        },
        {
            label: 'Total Students',
            value: stats.totalStudents ?? 0,
            icon: Users,
            color: 'text-purple-600',
            bg: 'bg-purple-50'
        },
        {
            label: 'Pending Grades',
            value: stats.pendingGrades ?? 0,
            icon: GraduationCap,
            color: 'text-amber-600',
            bg: 'bg-amber-50'
        },
        {
            label: 'Attendance Rate',
            value: stats.attendanceRate == null
                ? '—'
                : `${stats.attendanceRate}%`,
            icon: CalendarCheck,
            color: 'text-green-600',
            bg: 'bg-green-50'
        }
    ]

    const recentCourses = courses.slice(0, 5)
    const recentGrades = [...grades]
        .sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5)

    const recentAttendance = [...attendance]
        .sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        )
        .slice(0, 5)

    return (
        <div className="space-y-7">

            {/* Welcome Banner */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-600 p-7 text-white shadow-lg md:p-9">
                <div className="relative z-10 max-w-xl">

                    <div className="mb-3 flex items-center gap-2 text-blue-100">
                        <Sparkles size={19} />
                        <span className="text-sm font-medium">
                            LECTURER PORTAL
                        </span>
                    </div>

                    <h1 className="text-3xl font-bold md:text-4xl">
                        Welcome back, {user.name}!
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-blue-100 md:text-base">
                        Manage your courses, monitor student progress,
                        record attendance, and support your students'
                        academic success.
                    </p>

                    <Link
                        to="/courses"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
                    >
                        View my courses
                        <ArrowUpRight size={18} />
                    </Link>

                </div>

                <GraduationCap
                    size={190}
                    className="absolute -bottom-8 right-5 text-white/10"
                />
            </section>

            {/* Dashboard Overview */}
            <section>
                <h2 className="text-xl font-bold text-slate-800">
                    Dashboard overview
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    An overview of your teaching activities and academic responsibilities.
                </p>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statItems.map(item => (
                    <StatCard
                        key={item.label}
                        label={item.label}
                        value={item.value}
                    />
                ))}
            </section>

            {/* Courses and Quick Actions */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">

                {/* My Courses */}
                <div className="card lg:col-span-2">

                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-slate-800">
                                My Courses
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Courses assigned to you.
                            </p>
                        </div>

                        <BookOpen className="text-blue-600" size={24} />
                    </div>

                    {recentCourses.length > 0 ? (
                        <div className="space-y-3">
                            {recentCourses.map(course => {
                                const studentCount = enrollments.filter(
                                    enrollment =>
                                        String(
                                            enrollment.course?._id || enrollment.course
                                        ) === String(course._id)
                                ).length

                                return (
                                    <div
                                        key={course._id}
                                        className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <h3 className="font-semibold text-slate-800">
                                                {course.code} · {course.title}
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {course.department?.name || 'Department unavailable'}
                                            </p>
                                        </div>

                                        <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                            {studentCount} Students
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-sm text-slate-500">
                            No courses have been assigned to you yet.
                        </p>
                    )}

                    <Link
                        to="/courses"
                        className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                        View all courses
                        <ArrowUpRight size={16} />
                    </Link>

                </div>

                {/* Quick Actions */}
                <div className="card">

                    <h2 className="font-bold text-slate-800">
                        Quick Actions
                    </h2>

                    <p className="mb-5 mt-1 text-sm text-slate-500">
                        Frequently used teaching tools.
                    </p>

                    <div className="space-y-3">

                        <Link
                            to="/attendance"
                            className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                        >
                            <span className="rounded-lg bg-blue-100 p-2 text-blue-700">
                                <CalendarCheck size={20} />
                            </span>

                            <span className="flex-1">
                                <span className="block font-semibold text-slate-800">
                                    Manage Attendance
                                </span>
                                <span className="text-xs text-slate-500">
                                    Record student attendance
                                </span>
                            </span>

                            <ArrowUpRight size={17} className="text-slate-400" />
                        </Link>

                        <Link
                            to="/grades"
                            className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                        >
                            <span className="rounded-lg bg-purple-100 p-2 text-purple-700">
                                <GraduationCap size={20} />
                            </span>

                            <span className="flex-1">
                                <span className="block font-semibold text-slate-800">
                                    Manage Grades
                                </span>
                                <span className="text-xs text-slate-500">
                                    Review student results
                                </span>
                            </span>

                            <ArrowUpRight size={17} className="text-slate-400" />
                        </Link>

                        <Link
                            to="/notifications"
                            className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                        >
                            <span className="rounded-lg bg-amber-100 p-2 text-amber-700">
                                <AlertCircle size={20} />
                            </span>

                            <span className="flex-1">
                                <span className="block font-semibold text-slate-800">
                                    Notifications
                                </span>
                                <span className="text-xs text-slate-500">
                                    View latest updates
                                </span>
                            </span>

                            <ArrowUpRight size={17} className="text-slate-400" />
                        </Link>

                    </div>
                </div>

            </section>

            {/* Student Overview */}
            <section className="card">

                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="font-bold text-slate-800">
                            Student Overview
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Students enrolled in your courses.
                        </p>
                    </div>

                    <Users className="text-purple-600" size={24} />
                </div>

                {enrollments.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-slate-500">
                                    <th className="px-3 py-3 font-medium">Student</th>
                                    <th className="px-3 py-3 font-medium">Student ID</th>
                                    <th className="px-3 py-3 font-medium">Course</th>
                                    <th className="px-3 py-3 font-medium">Semester</th>
                                </tr>
                            </thead>

                            <tbody>
                                {enrollments.slice(0, 8).map(enrollment => (
                                    <tr
                                        key={enrollment._id}
                                        className="border-b border-slate-50 last:border-0"
                                    >
                                        <td className="px-3 py-4 font-semibold text-slate-800">
                                            {enrollment.student?.name || 'Unknown student'}
                                        </td>

                                        <td className="px-3 py-4 text-slate-500">
                                            {enrollment.student?.studentId || '—'}
                                        </td>

                                        <td className="px-3 py-4 text-slate-600">
                                            {enrollment.course?.code || '—'}
                                        </td>

                                        <td className="px-3 py-4 text-slate-500">
                                            {enrollment.semester || '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="py-8 text-center text-sm text-slate-500">
                        No student enrollments available yet.
                    </p>
                )}

            </section>

            {/* Recent Grades and Attendance */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {/* Recent Grades */}
                <div className="card">

                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-slate-800">
                                Recent Grades
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Recently recorded student results.
                            </p>
                        </div>

                        <GraduationCap className="text-purple-600" size={24} />
                    </div>

                    {recentGrades.length > 0 ? (
                        <div className="space-y-3">
                            {recentGrades.map(grade => (
                                <div
                                    key={grade._id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                                >
                                    <div>
                                        <p className="font-semibold text-slate-800">
                                            {grade.enrollment?.student?.name || 'Student'}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {grade.enrollment?.course?.code || 'Course unavailable'}
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-bold text-green-700">
                                        {grade.score}/100
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-sm text-slate-500">
                            No grades have been recorded yet.
                        </p>
                    )}

                    <Link
                        to="/grades"
                        className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                        View all grades
                        <ArrowUpRight size={16} />
                    </Link>

                </div>

                {/* Recent Attendance */}
                <div className="card">

                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-slate-800">
                                Recent Attendance
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Latest recorded attendance activities.
                            </p>
                        </div>

                        <CalendarCheck className="text-green-600" size={24} />
                    </div>

                    {recentAttendance.length > 0 ? (
                        <div className="space-y-3">
                            {recentAttendance.map(record => {
                                const enrollment = enrollments.find(
                                    item => String(item._id) === String(record.enrollment)
                                )

                                return (
                                    <div
                                        key={record._id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-800">
                                                {enrollment?.student?.name || 'Student'}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {formatDate(record.date)}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${record.status === 'present'
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-red-50 text-red-700'
                                                }`}
                                        >
                                            {record.status}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-sm text-slate-500">
                            No attendance records available yet.
                        </p>
                    )}

                    <Link
                        to="/attendance"
                        className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                        Manage attendance
                        <ArrowUpRight size={16} />
                    </Link>

                </div>

            </section>

            {/* Bottom Banner */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 p-7 text-white shadow-lg md:p-9">

                <div className="relative z-10 max-w-xl">

                    <div className="mb-3 flex items-center gap-2 text-blue-100">
                        <Sparkles size={20} />
                        <span className="text-sm font-semibold uppercase tracking-wide">
                            Teaching Excellence
                        </span>
                    </div>

                    <h2 className="text-2xl font-bold md:text-3xl">
                        Inspire students. Shape the future.
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-blue-100">
                        Your teaching makes a difference. Continue supporting
                        your students and helping them achieve academic success.
                    </p>

                </div>

                <GraduationCap
                    size={180}
                    className="absolute -bottom-8 right-5 text-white/10"
                />

            </section>

        </div>
    )
}