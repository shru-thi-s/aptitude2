import API from './axios';
// Dashboard Stats
export const getDashboardStats = () => API.get('/admin/stats');

// User Management
export const getAllUsers = () => API.get('/admin/users');
export const createUser = (userData) => API.post('/admin/users', userData);
export const updateUser = (userId, userData) => API.put(`/admin/users/${userId}`, userData);
export const deleteUser = (userId) => API.delete(`/admin/users/${userId}`);
export const toggleUserStatus = (userId) => API.patch(`/admin/users/${userId}/toggle-status`);

// Content Management - Courses
export const getAllCourses = () => API.get('/admin/courses');
export const createCourse = (courseData) => API.post('/admin/courses', courseData);
export const updateCourse = (courseId, courseData) => API.put(`/admin/courses/${courseId}`, courseData);
export const deleteCourse = (courseId) => API.delete(`/admin/courses/${courseId}`);
export const toggleCourseStatus = (courseId) => API.patch(`/admin/courses/${courseId}/publish`);

// Content Management - Modules
export const getAllModules = () => API.get('/admin/modules');
export const createModule = (moduleData) => API.post('/admin/modules', moduleData);
export const updateModule = (moduleId, moduleData) => API.put(`/admin/modules/${moduleId}`, moduleData);
export const deleteModule = (moduleId) => API.delete(`/admin/modules/${moduleId}`);
export const toggleModuleStatus = (moduleId) => API.patch(`/admin/modules/${moduleId}/publish`);

// Content Management - Learning Units
export const getAllLearningUnits = () => API.get('/admin/units');
export const createLearningUnit = (unitData) => API.post('/admin/units', unitData);
export const updateLearningUnit = (unitId, unitData) => API.put(`/admin/units/${unitId}`, unitData);
export const deleteLearningUnit = (unitId) => API.delete(`/admin/units/${unitId}`);
export const toggleLearningUnitStatus = (unitId) => API.patch(`/admin/units/${unitId}/publish`);

// Content Management - MCQs
export const getAllMCQs = () => API.get('/admin/mcqs');
export const createMCQ = (mcqData) => API.post('/admin/mcqs', mcqData);
export const updateMCQ = (mcqId, mcqData) => API.put(`/admin/mcqs/${mcqId}`, mcqData);
export const deleteMCQ = (mcqId) => API.delete(`/admin/mcqs/${mcqId}`);
