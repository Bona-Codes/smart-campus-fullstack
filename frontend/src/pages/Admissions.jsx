
import { useEffect, useState } from 'react'
import api from '../services/api'

const statusStyles = {
    Pending: 'bg-amber-100 text-amber-700',
    'Under Review': 'bg-blue-100 text-blue-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700'
}

export default function Admissions() {
    const [applications, setApplications] = useState([])
    const [notes, setNotes] = useState({})
    const [loading, setLoading] = useState(true)
    const [processing, setProcessing] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    async function loadApplications() {
        try {
            setError('')
            const response = await api.get('/admissions')
            setApplications(response.data.applications || [])
        } catch (err) {
            setError(err.response?.data?.message || 'Could not load applications.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadApplications()
    }, [])

    async function reviewApplication(id, status) {
        try {
            setProcessing(id)
            setError('')
            setMessage('')

            await api.patch(`/admissions/${id}/review`, {
                status,
                decisionNote: notes[id] || ''
            })

            setMessage(`Application ${status.toLowerCase()} successfully.`)
            await loadApplications()
        } catch (err) {
            setError(err.response?.data?.message || 'Could not update application.')
        } finally {
            setProcessing('')
        }
    }

    if (loading) {
        return <p className="p-6 text-slate-500">Loading applications...</p>
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Admission Applications
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Review and manage university admission applications.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-slate-500">Total Applications</p>
                    <p className="mt-2 text-2xl font-bold">{applications.length}</p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-slate-500">Pending</p>
                    <p className="mt-2 text-2xl font-bold text-amber-600">
                        {applications.filter(a => a.status === 'Pending').length}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-slate-500">Approved</p>
                    <p className="mt-2 text-2xl font-bold text-green-600">
                        {applications.filter(a => a.status === 'Approved').length}
                    </p>
                </div>
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {message && (
                <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {message}
                </div>
            )}

            {applications.length === 0 ? (
                <div className="rounded-xl border bg-white p-10 text-center">
                    <h2 className="font-semibold text-slate-800">
                        No applications yet
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Submitted admission applications will appear here.
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    {applications.map(application => {
                        const applicant = application.applicant || {}
                        const finalDecision = ['Approved', 'Rejected'].includes(
                            application.status
                        )

                        return (
                            <div
                                key={application._id}
                                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">
                                            {applicant.name || 'Unknown applicant'}
                                        </h2>
                                        <p className="text-sm text-slate-500">
                                            {applicant.email || 'No email available'}
                                        </p>
                                    </div>

                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status] || 'bg-slate-100 text-slate-700'
                                        }`}>
                                        {application.status}
                                    </span>
                                </div>

                                <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                                    <div>
                                        <p className="text-slate-500">Department</p>
                                        <p className="font-medium text-slate-800">
                                            {application.department?.name || 'Not available'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-slate-500">Program</p>
                                        <p className="font-medium text-slate-800">
                                            {application.program}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-slate-500">Academic Year</p>
                                        <p className="font-medium text-slate-800">
                                            {application.academicYear}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-slate-500">Phone</p>
                                        <p className="font-medium text-slate-800">
                                            {application.phone}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-slate-500">Previous School</p>
                                        <p className="font-medium text-slate-800">
                                            {application.previousSchool}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-slate-500">Qualification</p>
                                        <p className="font-medium text-slate-800">
                                            {application.qualification}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-slate-500">Graduation Year</p>
                                        <p className="font-medium text-slate-800">
                                            {application.graduationYear}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-slate-500">Date Submitted</p>
                                        <p className="font-medium text-slate-800">
                                            {new Date(application.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                {application.decisionNote && (
                                    <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
                                        <p className="font-medium text-slate-700">
                                            Previous decision note
                                        </p>
                                        <p className="mt-1 text-slate-600">
                                            {application.decisionNote}
                                        </p>
                                    </div>
                                )}

                                {!finalDecision && (
                                    <div className="mt-5 border-t border-slate-100 pt-5">
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Decision note
                                        </label>

                                        <textarea
                                            rows="2"
                                            value={notes[application._id] || ''}
                                            onChange={e =>
                                                setNotes(previous => ({
                                                    ...previous,
                                                    [application._id]: e.target.value
                                                }))
                                            }
                                            placeholder="Write a note for the applicant..."
                                            className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500"
                                        />

                                        <div className="mt-3 flex flex-wrap gap-2">
                                            <button
                                                disabled={processing === application._id}
                                                onClick={() => reviewApplication(application._id, 'Under Review')}
                                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                                            >
                                                Mark Under Review
                                            </button>

                                            <button
                                                disabled={processing === application._id}
                                                onClick={() => reviewApplication(application._id, 'Approved')}
                                                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                            >
                                                Approve
                                            </button>

                                            <button
                                                disabled={processing === application._id}
                                                onClick={() => reviewApplication(application._id, 'Rejected')}
                                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
