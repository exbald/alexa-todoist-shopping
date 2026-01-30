const axios = require('axios');

const TODOIST_API_BASE = 'https://api.todoist.com/rest/v2';

class TodoistService {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this.client = axios.create({
      baseURL: TODOIST_API_BASE,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async getProjects() {
    try {
      const response = await this.client.get('/projects');
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch projects');
    }
  }

  async findProjectByName(name) {
    try {
      const projects = await this.getProjects();
      return projects.find(p => p.name.toLowerCase() === name.toLowerCase());
    } catch (error) {
      throw new Error('Failed to find project');
    }
  }

  async createProject(name) {
    try {
      const response = await this.client.post('/projects', {
        name: name
      });
      return response.data;
    } catch (error) {
      throw new Error('Failed to create project');
    }
  }

  async getTasks(projectId) {
    try {
      const response = await this.client.get('/tasks', {
        params: { project_id: projectId }
      });
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch tasks');
    }
  }

  async addTask(content, projectId, dueString = null) {
    try {
      const body = {
        content: content,
        project_id: projectId
      };
      if (dueString) {
        body.due_string = dueString;
      }
      const response = await this.client.post('/tasks', body);
      return response.data;
    } catch (error) {
      throw new Error('Failed to add task');
    }
  }

  async addMultipleTasks(items, projectId) {
    const results = [];
    for (const item of items) {
      try {
        const task = await this.addTask(item.content, projectId, item.dueDate);
        results.push({ success: true, task, content: item.content });
      } catch (error) {
        results.push({ success: false, content: item.content, error: error.message });
      }
    }
    return results;
  }

  async closeTask(taskId) {
    try {
      await this.client.post(`/tasks/${taskId}/close`);
      return true;
    } catch (error) {
      throw new Error('Failed to complete task');
    }
  }
}

module.exports = TodoistService;
