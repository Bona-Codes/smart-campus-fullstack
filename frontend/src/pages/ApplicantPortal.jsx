
import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import api from '../services/api'
import PageHeader from '../components/ui/PageHeader'
import { Bell, CheckCheck } from 'lucide-react'

const initialForm = {
    phone: '',
    dateOfBirth: '',
    address: '',
    previousSchool: '',
    qualification: '',
    graduationYear: '',
    department: '',
    program: '',
    academicYear: ''
}

const statusColors = {
    Pending: 'bg-amber-100 text-amber-700',
    'Under Review': 'bg-blue-100 text-blue-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700'
}

export default function ApplicantPortal() {
    const { notify, fail, logout } = useApp()

    const [departments, setDepartments] = useState([])
    const [application, setApplication] = useState(null)
    const [notifications, setNotifications] = useState([])
    const [form, setForm] = useState(initialForm)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    async function loadData() {
        try {
            const [
                departmentRes,
                applicationRes,
                notificationRes
            ] = await Promise.all([
                api.get('/departments'),
                api.get('/admissions/my-application'),
                api.get('/notifications')
            ])

            setDepartments(departmentRes.data)
            setApplication(applicationRes.data.application)
            setNotifications(notificationRes.data)
        } catch (error) {
            fail(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setSaving(true)

        try {
            const response = await api.post('/admissions', form)

            setApplication(response.data.application)
            notify('Admission application submitted successfully')
        } catch (error) {
            fail(error)
        } finally {
            setSaving(false)
        }
    }

    async function markNotificationsRead() {
        try {
            await api.patch('/notifications/read-all')

            setNotifications(previous =>
                previous.map(item => ({
                    ...item,
                    read: true
                }))
            )

            notify('Notifications marked as read')
        } catch (error) {
            fail(error)
        }
    }

    if (loading) {
        return <p className="p-6">Loading admission portal...</p>
    }

    const unreadCount = notifications.filter(item => !item.read).length

    return (
        <div className="space-y-6">
            <PageHeader title="Admission Portal">
                <button className="btn" onClick={logout}>
                    Sign out
                </button>
            </PageHeader>

            <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-cyan-600 p-7 text-white">
                <h2 className="text-2xl font-bold">
                    Welcome to the University Admission Portal
                </h2>
                <p className="mt-2 text-blue-100">
                    Complete your application and follow your admission progress here.
                </p>
            </div>

            {/* Application information */}
            {application ? (
                <div className="card space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-bold">Your Application</h2>

                        <span className={`rounded-full px-4 py-2 text-sm font-semibold ${statusColors[application.status] || 'bg-slate-100 text-slate-700'
                            }`}>
                            {application.status}
                        </span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <p className="text-sm text-slate-500">Department</p>
                            <p className="font-semibold">
                                {application.department?.name || 'Not available'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">Program</p>
                            <p className="font-semibold">{application.program}</p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">Academic Year</p>
                            <p className="font-semibold">{application.academicYear}</p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">Submitted</p>
                            <p className="font-semibold">
                                {new Date(application.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </div>

                    {application.status === 'Approved' && (
                        <div className="rounded-xl bg-green-50 p-4 text-green-800">
                            <h3 className="font-bold">Congratulations!</h3>
                            <p className="mt-1 text-sm">
                                Your admission has been approved. Check your notifications
                                for your student ID.
                            </p>
                        </div>
                    )}

                    {application.status === 'Rejected' && (
                        <div className="rounded-xl bg-red-50 p-4 text-red-800">
                            <h3 className="font-bold">Application decision</h3>
                            <p className="mt-1 text-sm">
                                Your application was not accepted.
                            </p>
                        </div>
                    )}

                    {application.decisionNote && (
                        <div className="rounded-xl bg-slate-50 p-4">
                            <p className="font-semibold">Administrator's Note</p>
                            <p className="mt-1 text-slate-600">
                                {application.decisionNote}
                            </p>
                        </div>
                    )}

                    <p className="text-sm text-slate-500">
                        Your application is saved. Refresh this page to see the latest updates.
                    </p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="card space-y-5">
                    <div>
                        <h2 className="text-xl font-bold">
                            Admission Application Form
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Complete the information below to apply for admission.
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} />
                        <Field label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />
                        <Field label="Address" name="address" value={form.address} onChange={handleChange} />
                        <Field label="Previous School" name="previousSchool" value={form.previousSchool} onChange={handleChange} />
                        <Field label="Qualification" name="qualification" value={form.qualification} onChange={handleChange} />
                        <Field label="Graduation Year" name="graduationYear" type="number" value={form.graduationYear} onChange={handleChange} />

                        <label className="block">
                            <span className="mb-1 block text-sm font-medium">
                                Department
                            </span>

                            <select
                                name="department"
                                value={form.department}
                                onChange={handleChange}
                                required
                                className="input"
                            >
                                <option value="">Select department</option>

                                {departments.map(department => (
                                    <option key={department._id} value={department._id}>
                                        {department.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <Field label="Program" name="program" value={form.program} onChange={handleChange} />
                        <Field label="Academic Year" name="academicYear" value={form.academicYear} onChange={handleChange} />
                    </div>

                    <button disabled={saving || !departments.length} className="btn">
                        {saving ? 'Submitting...' : 'Submit Application'}
                    </button>

                    {!departments.length && (
                        <p className="text-sm text-red-600">
                            No departments are currently available. Please contact the university.
                        </p>
                    )}
                </form>
            )}

            {/* Applicant notifications */}
            <section className="card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Bell className="text-blue-600" size={22} />

                        <h2 className="text-xl font-bold">
                            Notifications
                        </h2>

                        {unreadCount > 0 && (
                            <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                                {unreadCount} new
                            </span>
                        )}
                    </div>

                    {unreadCount > 0 && (
                        <button
                            onClick={markNotificationsRead}
                            className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                            <CheckCheck size={17} />
                            Mark all as read
                        </button>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
                        You don't have any notifications yet.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {notifications.map(notification => (
                            <div
                                key={notification._id}
                                className={`rounded-xl border p-4 ${notification.read
                                    ? 'border-slate-200 bg-white'
                                    : 'border-blue-200 bg-blue-50'
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <p className="text-sm text-slate-700">
                                        {notification.message}
                                    </p>

                                    {!notification.read && (
                                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                                    )}
                                </div>

                                <p className="mt-2 text-xs text-slate-400">
                                    {new Date(notification.createdAt).toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}

function Field({ label, name, type = 'text', value, onChange }) {
    return (
        <label className="block">
            <span className="mb-1 block text-sm font-medium">{label}</span>

            <input
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                required
                className="input"
            />
        </label>
    )
}
