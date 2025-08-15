'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

// Type definitions
type TaskStatus = 'New' | 'Ongoing' | 'Done';

interface Task {
    id: number;
    title: string;
    description: string;
    status: TaskStatus;
}

interface Column {
    id: TaskStatus;
    title: string;
    color: string;
    labelColor: string;
}

interface ContextMenu {
    x: number;
    y: number;
    task: Task;
}

interface NewTask {
    title: string;
    description: string;
}

export default function KanbanBoard() {
    const [tasks, setTasks] = useState<Task[]>([
        {
            id: 1,
            title: 'Sample Task',
            description: 'This is a sample task to demonstrate the kanban board',
            status: 'New'
        }
    ]);

    const [showAddModal, setShowAddModal] = useState<boolean>(false);
    const [newTask, setNewTask] = useState<NewTask>({ title: '', description: '' });
    const [draggedTask, setDraggedTask] = useState<Task | null>(null);
    const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);

    const columns: Column[] = [
        { id: 'New', title: 'New', color: 'bg-blue-100 border-blue-300', labelColor: 'bg-blue-500' },
        { id: 'Ongoing', title: 'Ongoing', color: 'bg-orange-100 border-orange-300', labelColor: 'bg-orange-500' },
        { id: 'Done', title: 'Done', color: 'bg-green-100 border-green-300', labelColor: 'bg-green-500' }
    ];

    const getStatusColor = (status: TaskStatus): string => {
        switch (status) {
            case 'New': return 'bg-blue-500';
            case 'Ongoing': return 'bg-orange-500';
            case 'Done': return 'bg-green-500';
            default: return 'bg-gray-500';
        }
    };

    const addTask = (): void => {
        if (newTask.title.trim() && newTask.description.trim()) {
            const task: Task = {
                id: Date.now(),
                title: newTask.title.trim(),
                description: newTask.description.trim(),
                status: 'New'
            };
            setTasks([...tasks, task]);
            setNewTask({ title: '', description: '' });
            setShowAddModal(false);
        }
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, task: Task): void => {
        setDraggedTask(task);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: TaskStatus): void => {
        e.preventDefault();
        if (draggedTask && draggedTask.status !== newStatus) {
            setTasks(tasks.map(task =>
                task.id === draggedTask.id
                    ? { ...task, status: newStatus }
                    : task
            ));
        }
        setDraggedTask(null);
    };

    const deleteTask = (taskId: number): void => {
        setTasks(tasks.filter(task => task.id !== taskId));
    };

    const handleRightClick = (e: React.MouseEvent<HTMLDivElement>, task: Task): void => {
        e.preventDefault();
        setContextMenu({
            x: e.pageX,
            y: e.pageY,
            task: task
        });
    };

    const moveTaskFromContext = (taskId: number, newStatus: TaskStatus): void => {
        setTasks(tasks.map(task =>
            task.id === taskId
                ? { ...task, status: newStatus }
                : task
        ));
        setContextMenu(null);
    };

    const getAvailableColumns = (currentStatus: TaskStatus): Column[] => {
        return columns.filter(col => col.id !== currentStatus);
    };

    // Close context menu when clicking anywhere
    const handleClickOutside = (): void => {
        setContextMenu(null);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6" onClick={handleClickOutside}>
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Project Kanban Board</h1>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus size={20} />
                        Add Task
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {columns.map((column: Column) => (
                        <div
                            key={column.id}
                            className={`${column.color} rounded-lg border-2 border-dashed min-h-96 p-4`}
                            onDragOver={handleDragOver}
                            onDrop={(e: React.DragEvent<HTMLDivElement>) => handleDrop(e, column.id)}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-gray-800">{column.title}</h2>
                                <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded-full">
                  {tasks.filter((task: Task) => task.status === column.id).length}
                </span>
                            </div>

                            <div className="space-y-3">
                                {tasks
                                    .filter((task: Task) => task.status === column.id)
                                    .map((task: Task) => (
                                        <div
                                            key={task.id}
                                            draggable
                                            onDragStart={(e: React.DragEvent<HTMLDivElement>) => handleDragStart(e, task)}
                                            onContextMenu={(e: React.MouseEvent<HTMLDivElement>) => handleRightClick(e, task)}
                                            className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 cursor-move hover:shadow-md transition-shadow group"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-medium text-gray-900 flex-1">{task.title}</h3>
                                                <button
                                                    onClick={() => deleteTask(task.id)}
                                                    className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity ml-2"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-3 leading-relaxed">{task.description}</p>
                                            <div className="flex justify-between items-center">
                        <span className={`${getStatusColor(task.status)} text-white text-xs px-2 py-1 rounded-full font-medium`}>
                          {task.status}
                        </span>
                                                <span className="text-xs text-gray-400">#{task.id}</span>
                                            </div>
                                        </div>
                                    ))}
                            </div>

                            {column.id === 'New' && (
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="w-full mt-4 border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Plus size={20} />
                                    Add new task
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Context Menu */}
            {contextMenu && (
                <div
                    className="fixed bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50 min-w-32"
                    style={{ left: contextMenu.x, top: contextMenu.y }}
                    onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}
                >
                    <div className="px-3 py-1 text-xs text-gray-500 border-b border-gray-100 mb-1">
                        Move to:
                    </div>
                    {getAvailableColumns(contextMenu.task.status).map((column: Column) => (
                        <button
                            key={column.id}
                            onClick={() => moveTaskFromContext(contextMenu.task.id, column.id)}
                            className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm flex items-center gap-2 transition-colors"
                        >
                            <span className={`w-3 h-3 rounded-full ${column.labelColor}`}></span>
                            {column.title}
                        </button>
                    ))}
                </div>
            )}

            {/* Add Task Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Add New Task</h3>
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    setNewTask({ title: '', description: '' });
                                }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Task Title *
                                </label>
                                <input
                                    type="text"
                                    value={newTask.title}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                        setNewTask({ ...newTask, title: e.target.value })
                                    }
                                    placeholder="Enter task title..."
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Task Description *
                                </label>
                                <textarea
                                    value={newTask.description}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                                        setNewTask({ ...newTask, description: e.target.value })
                                    }
                                    placeholder="Enter detailed task description..."
                                    rows={4}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">Status:</span>
                                <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                  New
                </span>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    setNewTask({ title: '', description: '' });
                                }}
                                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={addTask}
                                disabled={!newTask.title.trim() || !newTask.description.trim()}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                            >
                                Add Task
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}