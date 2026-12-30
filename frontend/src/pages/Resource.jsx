
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { useFetch } from '../hooks'
import api from '../services/api'
import PageHeader from '../components/ui/PageHeader'
import { resources } from '../config/resources'

const label = x =>
  !x
    ? ''
    : typeof x !== 'object'
      ? String(x)
      : x.name ||
      x.code ||
      (x.student
        ? `${x.student.name}, ${x.course?.code}`
        : '')

function Field({ name, spec, value, editing }) {
  const { data } = useFetch(
    spec.from ? `/${spec.from}` : null
  )

  const options =
    spec.options?.map(o => [o, o]) ||
    data
      ?.filter(x => !spec.role || x.role === spec.role)
      .map(x => [x._id, label(x)])

  const initialValue =
    value && typeof value === 'object'
      ? value._id
      : value ?? ''

  const required = !(editing && name === 'password')

  return (
    <label className="block space-y-1 capitalize">
      <span>{name}</span>

      {spec.from || spec.options ? (
        <select
          name={name}
          defaultValue={
            spec.options && typeof initialValue === 'boolean'
              ? String(initialValue)
              : initialValue
          }
          required={required}
          className="input"
        >
          <option value="">Choose</option>

          {options?.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          type={spec.type || 'text'}
          defaultValue={name === 'password' ? '' : initialValue}
          required={required}
          placeholder={
            editing && name === 'password'
              ? 'Leave empty to keep current password'
              : ''
          }
          className="input"
        />
      )}
    </label>
  )
}

export default function Resource({ name }) {
  const { role, notify, fail } = useApp()
  const { data, error, reload } = useFetch(`/${name}`)
  const c = resources[name]

  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const canWrite = c.write.includes(role)

  const rows = (data || []).filter(r =>
    c.columns
      .map(k => label(r[k]))
      .join(' ')
      .toLowerCase()
      .includes(q.toLowerCase())
  )

  const closeForm = () => {
    setAdding(false)
    setEditing(null)
  }

  const save = async e => {
    e.preventDefault()

    const form = e.currentTarget
    const formData = Object.fromEntries(
      new FormData(form)
    )

    try {
      setSaving(true)

      if (editing) {
        await api.patch(
          `/${name}/${editing._id}`,
          formData
        )
        notify('Record updated successfully')
      } else {
        await api.post(`/${name}`, formData)
        notify('Record created successfully')
      }

      closeForm()
      reload()
    } catch (err) {
      fail(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title={name}>
        {canWrite && (
          <button
            className="btn"
            onClick={() => {
              setEditing(null)
              setAdding(!adding)
            }}
          >
            {adding ? 'Cancel' : 'Add record'}
          </button>
        )}
      </PageHeader>

      {(adding || editing) && (
        <form
          key={editing?._id || 'new-record'}
          onSubmit={save}
          className="card mb-4 grid gap-3 md:grid-cols-2"
        >
          <h2 className="text-lg font-semibold md:col-span-2">
            {editing ? `Edit ${name}` : `Add ${name}`}
          </h2>

          {Object.entries(c.form).map(([k, spec]) => (
            <Field
              key={k}
              name={k}
              spec={spec}
              value={editing?.[k]}
              editing={Boolean(editing)}
            />
          ))}

          <div className="flex gap-2 md:col-span-2">
            <button
              className="btn"
              type="submit"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editing
                  ? 'Save changes'
                  : 'Save record'}
            </button>

            <button
              type="button"
              className="btn"
              onClick={closeForm}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <input
          className="input mb-3"
          placeholder="Search"
          value={q}
          onChange={e => {
            setQ(e.target.value)
            setPage(0)
          }}
        />

        {error ? (
          <p role="alert">{error}</p>
        ) : !data ? (
          <p>Loading...</p>
        ) : !rows.length ? (
          <p>No records found.</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr>
                {c.columns.map(k => (
                  <th
                    key={k}
                    className="p-2 capitalize"
                  >
                    {k}
                  </th>
                ))}

                {canWrite && (
                  <th className="p-2">Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {rows
                .slice(page * 8, page * 8 + 8)
                .map(r => (
                  <tr
                    key={r._id}
                    className="border-t border-slate-200 dark:border-slate-700"
                  >
                    {c.columns.map(k => (
                      <td key={k} className="p-2">
                        {label(r[k])}
                      </td>
                    ))}

                    {canWrite && (
                      <td className="p-2">
                        <button
                          className="text-blue-600 hover:underline"
                          onClick={() => {
                            setAdding(false)
                            setEditing(r)
                          }}
                        >
                          Edit
                        </button>

                        {name === 'users' && !r.active && (
                          <button
                            className="ml-3 text-green-600 hover:underline"
                            onClick={() =>
                              api
                                .patch(`/users/${r._id}/approve`)
                                .then(() => {
                                  reload()
                                  notify('User approved')
                                })
                                .catch(fail)
                            }
                          >
                            Approve
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        <div className="mt-3 flex justify-end gap-3">
          <button
            disabled={!page}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>

          <button
            disabled={(page + 1) * 8 >= rows.length}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </>
  )
}
