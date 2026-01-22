import React, { useEffect, useState } from 'react';
import { getAllMCQs, createMCQ, updateMCQ } from '../../api/adminApi';
import { getAllTopics } from '../../api/topics';
import './AdminQuestions.css';

const AdminQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [topics, setTopics] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    questionText: '',
    options: ['', '', '', ''],
    correctOptionIndex: 0,
    explanation: '',
    topicId: '',
    difficultyLevel: 'Basic',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuestions();
    fetchTopics();
  }, []);

  const fetchQuestions = async () => {
    const res = await getAllMCQs();
    setQuestions(res.data.data || res.data);
  };

  const fetchTopics = async () => {
    const res = await getAllTopics();
    setTopics(res.data.data || res.data);
  };

  const handleEdit = (q) => {
    setEditing(q._id);
    // Convert options object to array for editing
    let optionsArr = ['', '', '', ''];
    if (q.options && typeof q.options === 'object') {
      optionsArr = [q.options.A || '', q.options.B || '', q.options.C || '', q.options.D || ''];
    }
    setForm({
      questionText: q.questionText || '',
      options: optionsArr,
      correctOptionIndex: ['A', 'B', 'C', 'D'].indexOf(q.correctOption),
      explanation: q.explanation || '',
      topicId: q.topicId || '',
      difficultyLevel: (q.difficultyLevel || q.difficulty || 'Basic').charAt(0).toUpperCase() + (q.difficultyLevel || q.difficulty || 'Basic').slice(1),
    });
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleOptionChange = (i, value) => {
    setForm((f) => {
      const options = [...f.options];
      options[i] = value;
      return { ...f, options };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    // Prepare payload as per backend validator
    const payload = {
      questionText: form.questionText,
      options: form.options,
      correctOptionIndex: Number(form.correctOptionIndex),
      explanation: form.explanation,
      topicId: form.topicId,
      difficultyLevel: form.difficultyLevel,
    };
    try {
      if (editing) {
        await updateMCQ(editing, payload);
      } else {
        await createMCQ(payload);
      }
      setEditing(null);
      setForm({ questionText: '', options: ['', '', '', ''], correctOptionIndex: 0, explanation: '', topicId: '', difficultyLevel: 'Basic' });
      fetchQuestions();
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        setError(err.response.data.errors.map(e => `${e.field}: ${e.message}`).join(' | '));
      } else if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('An error occurred.');
      }
    }
  };

  return (
    <div className="admin-questions">
      <h2>Manage Questions</h2>
      {error && <div style={{color: 'red', marginBottom: '1rem'}}>{error}</div>}
      <form onSubmit={handleSubmit} className="question-form">
        <select name="topicId" value={form.topicId} onChange={handleChange} required>
          <option value="">Select Topic</option>
          {topics.map((t) => (
            <option key={t._id} value={t._id}>{t.title}</option>
          ))}
        </select>
        <input name="questionText" value={form.questionText} onChange={handleChange} placeholder="Question text" required />
        {form.options.map((opt, i) => (
          <input key={i} value={opt} onChange={e => handleOptionChange(i, e.target.value)} placeholder={`Option ${i+1}`} required />
        ))}
        <select name="correctOptionIndex" value={form.correctOptionIndex} onChange={handleChange} required>
          {[0,1,2,3].map(i => <option key={i} value={i}>Correct Option {i+1}</option>)}
        </select>
        <input name="explanation" value={form.explanation} onChange={handleChange} placeholder="Explanation" required />
        <select name="difficultyLevel" value={form.difficultyLevel} onChange={handleChange} required>
          <option value="Basic">Basic</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        <button type="submit">{editing ? 'Update' : 'Create'} Question</button>
        {editing && <button type="button" onClick={() => setEditing(null)}>Cancel</button>}
      </form>
      <h3>All Questions</h3>
      <ul>
        {questions.map(q => (
          <li key={q._id}>
            <b>{q.questionText}</b> (Topic: {topics.find(t => t._id === q.topicId)?.title || 'N/A'})
            <button onClick={() => handleEdit(q)}>Edit</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminQuestions;
