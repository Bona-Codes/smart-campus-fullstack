import {
  ArrowUpRight,
  ClipboardList,
  Plus,
  Bell,
  GraduationCap,
  Sparkles,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Megaphone,
  ArrowRight
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useFetch } from '../../hooks'
import StatCard from '../../components/ui/StatCard'
import ChartCard from '../../components/ui/ChartCard'

function formatDate(date) {
  if (!date) return 'Date unavailable'
  return new Date(date).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}
function getMonthlyAttendance(records) {
  const months = []

  for (let i = 5; i >= 0; i--) {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - i)

    const year = date.getFullYear()
    const month = date.getMonth()

    const monthlyRecords = records.filter(item => {
      const recordDate = new Date(item.date)

      return (
        recordDate.getFullYear() === year &&
        recordDate.getMonth() === month
      )
    })

    const present = monthlyRecords.filter(
      item => item.status === 'present'
    ).length

    const percentage = monthlyRecords.length
      ? Math.round((present / monthlyRecords.length) * 100)
      : null

    months.push([
      date.toLocaleString('en', { month: 'short' }),
      percentage
    ])
  }

  return months
}
function statusStyle(status = '') {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700',
    'Under Review': 'bg-blue-50 text-blue-700',
    'In Progress': 'bg-purple-50 text-purple-700',
    Resolved: 'bg-green-50 text-green-700',
    Rejected: 'bg-red-50 text-red-700'
  }

  return styles[status] || 'bg-slate-100 text-slate-600'
}
function getCourse(enrollment, courses = []) {
  if (enrollment.course && typeof enrollment.course === 'object') {
    return enrollment.course
  }

  return courses.find(course => course._id === enrollment.course) || null
}

function getGradeCourse(grade, courses = []) {
  const enrollment = grade.enrollment

  if (enrollment && typeof enrollment === 'object') {
    return getCourse(enrollment, courses)
  }

  return null
}

export default function Dashboard() {
  const { user } = useApp()

  const { data, error } = useFetch('/dashboard')
  const { data: requests } = useFetch('/requests')
  const { data: announcements } = useFetch('/announcements')
  const { data: courses } = useFetch('/courses')
  const { data: enrollments } = useFetch('/enrollments')
  const { data: grades } = useFetch('/grades')
  const { data: attendance } = useFetch('/attendance')

  if (error) {
    return <p role="alert" className="card">{error}</p>
  }

  if (!data) {
    return <p className="p-6 text-slate-500">Loading dashboard...</p>
  }

  const recentRequests = Array.isArray(requests)
    ? requests.slice(0, 4)
    : []

  const recentAnnouncements = Array.isArray(announcements)
    ? announcements.slice(0, 3)
    : []

  const myEnrollments = Array.isArray(enrollments) ? enrollments : []
  const myGrades = Array.isArray(grades) ? grades : []
  const myAttendance = Array.isArray(attendance) ? attendance : []
  const myCourses = myEnrollments
    .map(enrollment => ({
      ...enrollment,
      courseDetails: getCourse(enrollment, courses || [])
    }))
    .filter(enrollment => enrollment.courseDetails)

  const recentGrades = myGrades.slice(0, 4)

  const averageScore = myGrades.length
    ? (myGrades.reduce((sum, grade) => sum + Number(grade.score || 0), 0) / myGrades.length).toFixed(1)
    : '—'

  const attendanceRate = myAttendance.length
    ? Math.round(
      (myAttendance.filter(item => item.status === 'present').length /
        myAttendance.length) * 100
    )
    : null
  const attendanceTrend = getMonthlyAttendance(myAttendance)
  const semester = myEnrollments[0]?.semester || 'Not available'

  return (
    <div className="space-y-7">

      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white shadow-lg md:p-9">
        <div className="relative z-10 max-w-xl">
          <div className="mb-3 flex items-center gap-2 text-blue-100">
            <Sparkles size={18} />
            <span className="text-sm font-medium">STUDENT PORTAL</span>
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            Welcome back, {user.name}!
          </h1>

          <p className="mt-3 text-sm leading-6 text-blue-100 md:text-base">
            Manage your campus activities, track your requests,
            and stay updated with university announcements.
          </p>

          <Link
            to="/requests"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            View my requests
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <GraduationCap
          className="absolute -bottom-8 right-5 text-white/10"
          size={190}
        />
      </section>

      {/* Overview */}
      <section>
        <h2 className="text-xl font-bold text-slate-800">
          Dashboard overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Here's an overview of your campus activities.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.stats.map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </section>

      {/* Chart and quick actions */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        <div className="card lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-800">
                Requests overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track the status of your submitted requests.
              </p>
            </div>
            <ClipboardList className="text-blue-600" size={24} />
          </div>

          {data.chart.length ? (
            <ChartCard title="Requests by status" data={data.chart} />
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              No request activity to display yet.
            </p>
          )}
        </div>

        <div className="card">
          <h2 className="font-bold text-slate-800">
            Quick actions
          </h2>
          <p className="mb-5 mt-1 text-sm text-slate-500">
            Frequently used campus services.
          </p>

          <div className="space-y-3">
            <Link
              to="/requests"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="rounded-lg bg-blue-100 p-2 text-blue-700">
                <Plus size={20} />
              </span>
              <span className="flex-1">
                <span className="block font-semibold text-slate-800">
                  Submit a request
                </span>
                <span className="text-xs text-slate-500">
                  Ask for campus support
                </span>
              </span>
              <ArrowUpRight size={17} className="text-slate-400" />
            </Link>

            <Link
              to="/notifications"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="rounded-lg bg-purple-100 p-2 text-purple-700">
                <Bell size={20} />
              </span>
              <span className="flex-1">
                <span className="block font-semibold text-slate-800">
                  Notifications
                </span>
                <span className="text-xs text-slate-500">
                  View your latest updates
                </span>
              </span>
              <ArrowUpRight size={17} className="text-slate-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* Academic overview */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-800">
            Academic overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your academic progress and enrollment information.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">My courses</p>
              <BookOpen className="text-blue-600" size={22} />
            </div>
            <h3 className="text-3xl font-bold text-slate-800">
              {myEnrollments.length}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Enrolled courses
            </p>
          </div>

          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">Average score</p>
              <GraduationCap className="text-purple-600" size={22} />
            </div>
            <h3 className="text-3xl font-bold text-slate-800">
              {averageScore}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Based on recorded grades
            </p>
          </div>

          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">Attendance</p>
              <CalendarCheck className="text-green-600" size={22} />
            </div>
            <h3 className="text-3xl font-bold text-slate-800">
              {attendanceRate === null ? '—' : `${attendanceRate}%`}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Recorded attendance
            </p>
          </div>

          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">Current semester</p>
              <CalendarDays className="text-amber-600" size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              {semester}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              From enrollment records
            </p>
          </div>

        </div>
      </section>
      {/* My Courses */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        <div className="card">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-800">My Courses</h2>
              <p className="mt-1 text-sm text-slate-500">
                Your currently enrolled courses.
              </p>
            </div>

            <BookOpen className="text-blue-600" size={24} />
          </div>

          {myCourses.length > 0 ? (
            <div className="space-y-3">
              {myCourses.slice(0, 5).map(enrollment => {
                const course = enrollment.courseDetails

                return (
                  <div
                    key={enrollment._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {course.code} · {course.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {course.lecturer?.name || 'Lecturer not assigned'}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {enrollment.semester || 'Semester unavailable'}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              No enrolled courses available yet.
            </p>
          )}
        </div>

        {/* Recent Grades */}
        <div className="card">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-800">Recent Grades</h2>
              <p className="mt-1 text-sm text-slate-500">
                Your latest recorded academic results.
              </p>
            </div>

            <GraduationCap className="text-purple-600" size={24} />
          </div>

          {recentGrades.length > 0 ? (
            <div className="space-y-3">
              {recentGrades.map(grade => {
                const course = getGradeCourse(grade, courses || [])

                return (
                  <div
                    key={grade._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {course?.title || 'Course information unavailable'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {course?.code || 'Recorded grade'}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-bold text-green-700">
                      {grade.score}/100
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              No grades have been recorded yet.
            </p>
          )}
        </div>

      </section>
      {/* Attendance Overview */}
      <section className="card">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">
              Attendance Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your attendance performance over the last six months.
            </p>
          </div>

          <CalendarCheck className="text-blue-600" size={24} />
        </div>

        {myAttendance.length > 0 ? (
          <ChartCard
            title="Monthly attendance (%)"
            data={attendanceTrend.filter(item => item[1] !== null)}
          />
        ) : (
          <p className="py-8 text-center text-sm text-slate-500">
            No attendance records available yet.
          </p>
        )}
      </section>
      {/* Recent requests */}
      <section className="card">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Recent requests</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your latest campus service requests.
            </p>
          </div>

          <Link
            to="/requests"
            className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {recentRequests.length > 0 ? (
          <div className="space-y-3">
            {recentRequests.map(request => (
              <div
                key={request._id}
                className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="font-semibold text-slate-800">
                    {request.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {request.category} · {formatDate(request.createdAt)}
                  </p>
                </div>

                <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(request.status)}`}>
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <ClipboardList className="mx-auto mb-3 text-slate-300" size={34} />
            <p className="font-medium text-slate-700">No requests yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Your submitted requests will appear here.
            </p>
          </div>
        )}
      </section>

      {/* Recent Announcements */}
      <section className="card">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">
              Recent Announcements
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest updates from your university.
            </p>
          </div>

          <Megaphone className="text-blue-600" size={24} />
        </div>

        {recentAnnouncements.length > 0 ? (
          <div className="space-y-4">
            {recentAnnouncements.map(item => (
              <article
                key={item._id}
                className="flex gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-blue-600" />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-800">
                      {item.title}
                    </h3>

                    <span className="text-xs text-slate-400">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {item.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-slate-500">
            No announcements available yet.
          </p>
        )}
      </section>
      {/* Student Progress Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 p-7 text-white shadow-lg md:p-9">
        <div className="relative z-10 max-w-xl">
          <div className="mb-3 flex items-center gap-2 text-blue-100">
            <Sparkles size={20} />
            <span className="text-sm font-semibold uppercase tracking-wide">
              Keep Going!
            </span>
          </div>

          <h2 className="text-2xl font-bold md:text-3xl">
            Every step brings you closer to success.
          </h2>

          <p className="mt-3 text-sm leading-6 text-blue-100">
            Keep attending your classes, following your academic progress,
            and making the most of your university journey.
          </p>

          <Link
            to="/grades"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            View my grades
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <GraduationCap
          size={180}
          className="absolute -bottom-8 right-5 text-white/10"
        />
      </section>
    </div>
  )
}
