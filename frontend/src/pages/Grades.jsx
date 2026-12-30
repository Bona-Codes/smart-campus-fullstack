
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { useFetch } from '../hooks'
import api from '../services/api'
import PageHeader from '../components/ui/PageHeader'
import { Plus, X, GraduationCap } from 'lucide-react'

const enrollmentLabel = enrollment => {
    const student = enrollment.student?.name || 'Unknown student'
    const course = enrollment.course?.code || 'Unknown course'
    return `${student} — ${course}`
}

export default function Grades() {
    const { role, notify, fail } = useApp()

    const {
        data: grades,
        error,
        reload
    } = useFetch('/grades')

    const {
        data: enrollments
    } = useFetch('/enrollments')

    const [adding, setAdding] = useState(false)
    const [saving, setSaving] = useState(false)

    const canAdd = ['admin', 'lecturer'].includes(role)

    const saveGrade = async event => {
        event.preventDefault()
        setSaving(true)

        const form = new FormData(event.target)

        try {
            await api.post('/grades', {
                enrollment: form.get('enrollment'),
                score: Number(form.get('score'))
            })

            setAdding(false)
            event.target.reset()
            await reload()
            notify('Grade saved successfully')
        } catch (error) {
            fail(error)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="space-y-6">
            <PageHeader title="Grades Management">
                {canAdd && (
                    <button
                        className="btn flex items-center gap-2"
                        onClick={() => setAdding(!adding)}
                    >
                        {adding ? <X size={18} /> : <Plus size={18} />}
                        {adding ? 'Cancel' : 'Add Grade'}
                    </button>
                )}
            </PageHeader>

            {adding && (
                <form
                    onSubmit={saveGrade}
                    className="card grid gap-4 md:grid-cols-2"
                >
                    <label className="block">
                        <span className="mb-1 block">Student and Course</span>
                        <select
                            name="enrollment"
                            className="input"
                            required
                            defaultValue=""
                        >
                            <option value="">Select enrollment</option>
                            {enrollments?.map(item => (
                                <option key={item._id} value={item._id}>
                                    {enrollmentLabel(item)}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block">
                        <span className="mb-1 block">Score (0–100)</span>
                        <input
                            name="score"
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            required
                            className="input"
                            placeholder="Enter score"
                        />
                    </label>

                    <div className="md:col-span-2">
                        <button className="btn" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Grade'}
                        </button>
                    </div>
                </form>
            )}

            <div className="card overflow-x-auto">
                <div className="mb-4 flex items-center gap-2">
                    <GraduationCap size={22} />
                    <h2 className="font-semibold">Grade Records</h2>
                </div>

                {error ? (
                    <p role="alert">{error}</p>
                ) : !grades ? (
                    <p>Loading grades...</p>
                ) : grades.length === 0 ? (
                    <p className="py-6 text-center text-slate-500">
                        No grade records available yet.
                    </p>
                ) : (
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="p-3">Student</th>
                                <th className="p-3">Course</th>
                                <th className="p-3">Score</th>
                            </tr>
                        </thead>

                        <tbody>
                            {grades.map(grade => (
                                <tr
                                    key={grade._id}
                                    className="border-b border-slate-100"
                                >
                                    <td className="p-3">
                                        {grade.enrollment?.student?.name || 'Unknown'}
                                    </td>

                                    <td className="p-3">
                                        {grade.enrollment?.course?.code || 'Unknown'}
                                    </td>

                                    <td className="p-3 font-semibold">
                                        {grade.score}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
