import { useState, useEffect } from 'react';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';
import EvidenceUpload, { EvidenceList } from './EvidenceUpload';

const client = generateClient<Schema>();

type Task = Schema['Task']['type'];

function TaskDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('ALL');

  useEffect(() => {
    fetchTasks();

    const subscription = client.models.Task.observeQuery().subscribe({
      next: ({ items }) => {
        setTasks(items);
        setLoading(false);
      },
      error: (error) => console.error('Subscription error:', error),
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchTasks() {
    try {
      const { data } = await client.models.Task.list();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  }

  async function createTask() {
    const title = prompt('Task title:');
    if (!title) return;

    try {
      await client.models.Task.create({
        title,
        status: 'NOT_STARTED',
        priority: 'MEDIUM',
        framework: 'SOC2',
      });
    } catch (error) {
      console.error('Error creating task:', error);
    }
  }

  async function updateTaskStatus(task: Task, newStatus: string) {
    try {
      await client.models.Task.update({
        id: task.id,
        status: newStatus as Task['status'],
      });
    } catch (error) {
      console.error('Error updating task:', error);
    }
  }

  async function deleteTask(id: string) {
    if (!confirm('Delete this task?')) return;

    try {
      await client.models.Task.delete({ id });
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  }

  const filteredTasks =
    filter === 'ALL' ? tasks : tasks.filter((t) => t.framework === filter);

  if (loading) return <div className="loading">Loading tasks...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Compliance Tasks</h2>
        <div className="controls">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All Frameworks</option>
            <option value="SOC2">SOC 2</option>
            <option value="GDPR">GDPR</option>
            <option value="HIPAA">HIPAA</option>
            <option value="ISO27001">ISO 27001</option>
          </select>
          <button onClick={createTask} className="btn-primary">
            + New Task
          </button>
        </div>
      </div>

      <div className="task-board">
        {['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED'].map(
          (status) => (
            <div key={status} className="task-column">
              <h3>{status.replace('_', ' ')}</h3>
              <div className="task-list">
                {filteredTasks
                  .filter((t) => t.status === status)
                  .map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={updateTaskStatus}
                      onDelete={deleteTask}
                    />
                  ))}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

function TaskCard({
  task,
  onStatusChange,
  onDelete,
}: {
  task: Task;
  onStatusChange: (task: Task, status: string) => void;
  onDelete: (id: string) => void;
}) {
  const [showEvidence, setShowEvidence] = useState(false);

  const priorityColors: Record<string, string> = {
    LOW: '#4caf50',
    MEDIUM: '#ff9800',
    HIGH: '#f44336',
    CRITICAL: '#9c27b0',
  };

  return (
    <div className="task-card">
      <div className="task-header">
        <span
          className="priority-badge"
          style={{ backgroundColor: priorityColors[task.priority || 'MEDIUM'] }}
        >
          {task.priority}
        </span>
        <span className="framework-badge">{task.framework}</span>
      </div>
      <h4>{task.title}</h4>
      {task.description && <p>{task.description}</p>}
      {task.dueDate && (
        <p className="due-date">
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </p>
      )}
      <div className="task-actions">
        <select
          value={task.status || 'NOT_STARTED'}
          onChange={(e) => onStatusChange(task, e.target.value)}
        >
          <option value="NOT_STARTED">Not Started</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="BLOCKED">Blocked</option>
        </select>
        <button onClick={() => onDelete(task.id)} className="btn-delete">
          Delete
        </button>
      </div>
      <div className="evidence-section">
        <button
          className="btn-toggle-evidence"
          onClick={() => setShowEvidence(!showEvidence)}
        >
          {showEvidence ? 'Hide Evidence' : 'Show Evidence'}
        </button>
        {showEvidence && (
          <>
            <EvidenceUpload
              taskId={task.id}
              onUploadComplete={() => {}}
            />
            <EvidenceList taskId={task.id} />
          </>
        )}
      </div>
    </div>
  );
}

export default TaskDashboard;
