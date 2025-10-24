import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/todos';

function App() {
    const [todos, setTodos] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [editingTodo, setEditingTodo] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');

    // вывод задач
    useEffect(() => {
        fetchTodos();
    }, []);

    const fetchTodos = async () => {
        try {
            const response = await fetch(API_URL);
            const data = await response.json();
            setTodos(data);
        } catch (error) {
            console.error('Error fetching todos:', error);
        }
    };

    // создание задачи
    const createTodo = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        try {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description }),
            });

            setTitle('');
            setDescription('');
            fetchTodos();
        } catch (error) {
            console.error('Error creating todo:', error);
        }
    };

    // переключение статуса выполнения
    const toggleTodo = async (id, currentStatus) => {
        try {
            await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_completed: !currentStatus }),
            });
            fetchTodos();
        } catch (error) {
            console.error('Error toggling todo:', error);
        }
    };

    // удаление
    const deleteTodo = async (id) => {
        try {
            await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            fetchTodos();
        } catch (error) {
            console.error('Error deleting todo:', error);
        }
    };

    // редактирование
    const startEditing = (todo) => {
        setEditingTodo(todo.id);
        setEditTitle(todo.title);
        setEditDescription(todo.description || '');
    };

    // отмена редактирования
    const cancelEditing = () => {
        setEditingTodo(null);
        setEditTitle('');
        setEditDescription('');
    };

    // сохранение редактирования
    const saveEdit = async (id) => {
        if (!editTitle.trim()) return;

        try {
            await fetch(`${API_URL}/${id}/edit`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: editTitle,
                    description: editDescription
                }),
            });

            setEditingTodo(null);
            setEditTitle('');
            setEditDescription('');
            fetchTodos();
        } catch (error) {
            console.error('Error editing todo:', error);
        }
    };

    return (
        <div className="App">
            <h1>My Todo List</h1>

            {/* Форма добавления новой задачи */}
            <form onSubmit={createTodo} className="add-form">
                <input
                    type="text"
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Description (optional)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <button type="submit">Add Todo</button>
            </form>

            {/* Список задач */}
            <ul className="todo-list">
                {todos.map((todo) => (
                    <li key={todo.id} className={`todo-item ${todo.is_completed ? 'completed' : ''}`}>

                        {editingTodo === todo.id ? (
                            // Режим редактирования
                            <div className="edit-form">
                                <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    className="edit-input"
                                />
                                <input
                                    type="text"
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    className="edit-input"
                                    placeholder="Description (optional)"
                                />
                                <div className="edit-actions">
                                    <button onClick={() => saveEdit(todo.id)} className="save-btn">
                                        Save
                                    </button>
                                    <button onClick={cancelEditing} className="cancel-btn">
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            // Режим просмотра
                            <div className="todo-content">
                                <div className="todo-text">
                                    <h3>{todo.title}</h3>
                                    {todo.description && <p>{todo.description}</p>}
                                    <small>
                                        Created: {new Date(todo.created_at).toLocaleDateString()}
                                    </small>
                                </div>
                                <div className="todo-actions">
                                    <button
                                        onClick={() => toggleTodo(todo.id, todo.is_completed)}
                                        className={todo.is_completed ? 'incomplete-btn' : 'complete-btn'}
                                    >
                                        {todo.is_completed ? 'Mark Incomplete' : 'Mark Complete'}
                                    </button>
                                    <button
                                        onClick={() => startEditing(todo)}
                                        className="edit-btn"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => deleteTodo(todo.id)}
                                        className="delete-btn"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default App;