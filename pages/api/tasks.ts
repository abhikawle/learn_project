import type { NextApiRequest, NextApiResponse } from 'next';

type Task = {
  id: string;
  title: string;
  type: 'call' | 'email' | 'review';
  due_at: string;
  status: 'pending' | 'completed';
};

type ResponseData = {
  tasks?: Task[];
  error?: string;
  success?: boolean;
};

// Store tasks in memory for demo (resets on server restart)
let demoTasks: Task[] = [
  {
    id: '1',
    title: 'Call John Smith',
    type: 'call',
    due_at: new Date().toISOString(),
    status: 'pending',
  },
  {
    id: '2',
    title: 'Send project update email',
    type: 'email',
    due_at: new Date().toISOString(),
    status: 'pending',
  },
  {
    id: '3',
    title: 'Review contract changes',
    type: 'review',
    due_at: new Date().toISOString(),
    status: 'completed',
  },
  {
    id: '4',
    title: 'Follow up with client',
    type: 'call',
    due_at: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
  },
];

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  if (req.method === 'GET') {
    res.status(200).json({ tasks: demoTasks });
  } else if (req.method === 'POST') {
    const { id, status, title, type, due_at } = req.body;

    // Update existing task
    if (id) {
      const taskIndex = demoTasks.findIndex(t => t.id === id);
      if (taskIndex !== -1) {
        demoTasks[taskIndex] = {
          ...demoTasks[taskIndex],
          status: status || demoTasks[taskIndex].status,
        };
        res.status(200).json({ success: true, tasks: [demoTasks[taskIndex]] });
      } else {
        res.status(404).json({ error: 'Task not found' });
      }
    } else {
      // Create new task
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: title || 'New Task',
        type: type || 'call',
        due_at: due_at || new Date().toISOString(),
        status: 'pending',
      };
      demoTasks.push(newTask);
      res.status(201).json({ success: true, tasks: [newTask] });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
