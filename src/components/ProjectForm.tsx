import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAppDispatch } from '../app/hooks'
import { addProject, updateProject } from '../features/projects/projectsSlice'
import { PROJECT_STATUSES } from '../types'
import type { Project, ProjectStatus } from '../types'
import Modal from './Modal'

interface ProjectFormProps {
  /** Pass a project to edit it; omit to create a new one. */
  project?: Project
  onClose: () => void
}

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-800'

export default function ProjectForm({ project, onClose }: ProjectFormProps) {
  const dispatch = useAppDispatch()
  const isEdit = Boolean(project)

  // Controlled inputs: the form values live in React state.
  const [name, setName] = useState(project?.name ?? '')
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? 'Planning')
  const [owner, setOwner] = useState(project?.owner ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()

    if (trimmed.length < 3) {
      setError('Project name must be at least 3 characters.')
      return
    }

    const data = {
      name: trimmed,
      status,
      owner: owner.trim() || undefined,
      description: description.trim() || undefined,
    }

    if (project) dispatch(updateProject({ id: project.id, ...data }))
    else dispatch(addProject(data))
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Edit project' : 'Add project'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <div>
          <label htmlFor="pf-name" className="text-sm font-medium">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            id="pf-name"
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'pf-name-error' : undefined}
            className={inputClass}
          />
          {error && (
            <p id="pf-name-error" role="alert" className="mt-1 text-xs text-red-600">
              {error}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="pf-status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="pf-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            className={inputClass}
          >
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pf-owner" className="text-sm font-medium">
            Owner
          </label>
          <input
            id="pf-owner"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="pf-desc" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="pf-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            {isEdit ? 'Save changes' : 'Add project'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
