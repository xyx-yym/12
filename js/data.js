/**
 * 雨轩OnTrail - 数据管理模块
 * 支持从 JSON 文件加载，并通过 localStorage 持久化后台修改
 */
const DataManager = {
  STORAGE_KEY: 'yuxuan_ontrail_data',
  ADMIN_KEY: 'yuxuan_ontrail_admin_auth',

  async load() {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.warn('localStorage 数据解析失败，回退到 JSON 文件');
      }
    }

    try {
      const res = await fetch('data/content.json');
      if (!res.ok) throw new Error('无法加载 content.json');
      const data = await res.json();
      return data;
    } catch (e) {
      console.error('数据加载失败:', e);
      return null;
    }
  },

  save(data) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  },

  exportJSON(data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'content.json';
    a.click();
    URL.revokeObjectURL(url);
  },

  async importJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          this.save(data);
          resolve(data);
        } catch (err) {
          reject(new Error('JSON 文件格式无效'));
        }
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsText(file);
    });
  },

  reset() {
    localStorage.removeItem(this.STORAGE_KEY);
  },

  isAdmin() {
    return sessionStorage.getItem(this.ADMIN_KEY) === 'true';
  },

  login(password) {
    const defaultPassword = 'yuxuan2025';
    if (password === defaultPassword) {
      sessionStorage.setItem(this.ADMIN_KEY, 'true');
      return true;
    }
    return false;
  },

  logout() {
    sessionStorage.removeItem(this.ADMIN_KEY);
  },

  getDestination(data, id) {
    return data.destinations.find(d => d.id === id);
  }
};
