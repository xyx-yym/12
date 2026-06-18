/**
 * 雨轩OnTrail - 后台管理
 */
const Admin = {
  data: null,

  async init() {
    this.bindLogin();
    if (DataManager.isAdmin()) {
      this.showApp();
      await this.loadData();
    }
  },

  bindLogin() {
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const pwd = document.getElementById('admin-password').value;
      if (DataManager.login(pwd)) {
        document.getElementById('login-error').style.display = 'none';
        this.showApp();
        this.loadData();
      } else {
        document.getElementById('login-error').style.display = 'block';
      }
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
      DataManager.logout();
      location.reload();
    });
  },

  showApp() {
    document.getElementById('login-overlay').classList.add('hidden');
    document.getElementById('admin-app').classList.remove('hidden');
    this.bindSidebar();
    this.bindHeaderActions();
  },

  async loadData() {
    this.data = await DataManager.load();
    this.renderSiteForm();
    this.renderDestSelect();
    this.renderMessages();
  },

  bindSidebar() {
    document.querySelectorAll('.admin-sidebar-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.admin-sidebar-item').forEach(i => i.classList.remove('active'));
        document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
        item.classList.add('active');
        document.getElementById('panel-' + item.dataset.panel).classList.add('active');
      });
    });
  },

  bindHeaderActions() {
    document.getElementById('btn-export').addEventListener('click', () => {
      DataManager.exportJSON(this.data);
      this.toast('数据已导出');
    });

    document.getElementById('btn-import').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        this.data = await DataManager.importJSON(file);
        this.renderSiteForm();
        this.renderDestSelect();
        this.renderMessages();
        this.toast('数据导入成功');
      } catch (err) {
        this.toast(err.message);
      }
      e.target.value = '';
    });

    document.getElementById('btn-reset').addEventListener('click', () => {
      if (confirm('确定要重置为默认数据吗？所有修改将丢失。')) {
        DataManager.reset();
        location.reload();
      }
    });
  },

  renderSiteForm() {
    const s = this.data.site;
    document.getElementById('site-name').value = s.name;
    document.getElementById('site-tagline').value = s.tagline;
    document.getElementById('site-description').value = s.description;
    document.getElementById('wechat-account').value = s.wechat.account;
    document.getElementById('wechat-qrcode').value = s.wechat.qrcode || '';
    document.getElementById('wechat-desc').value = s.wechat.description;
    document.getElementById('contact-note').value = s.contact.note;

    document.getElementById('save-site').onclick = () => {
      s.name = document.getElementById('site-name').value;
      s.tagline = document.getElementById('site-tagline').value;
      s.description = document.getElementById('site-description').value;
      s.wechat.account = document.getElementById('wechat-account').value;
      s.wechat.qrcode = document.getElementById('wechat-qrcode').value;
      s.wechat.description = document.getElementById('wechat-desc').value;
      s.contact.note = document.getElementById('contact-note').value;
      this.save();
    };
  },

  renderDestSelect() {
    const select = document.getElementById('dest-select');
    select.innerHTML = this.data.destinations.map((d, i) =>
      `<option value="${i}">${d.name}</option>`
    ).join('');

    select.onchange = () => this.renderDestEditor(parseInt(select.value));
    this.renderDestEditor(0);
  },

  renderDestEditor(index) {
    const dest = this.data.destinations[index];
    const editor = document.getElementById('dest-editor');

    editor.innerHTML = `
      <div class="admin-card">
        <h3 class="admin-card-title">基本信息</h3>
        <div class="admin-form-row">
          <div class="form-group"><label>名称</label><input type="text" id="d-name" value="${this.esc(dest.name)}"></div>
          <div class="form-group"><label>副标题</label><input type="text" id="d-subtitle" value="${this.esc(dest.subtitle)}"></div>
        </div>
        <div class="admin-form-row">
          <div class="form-group"><label>地区</label><input type="text" id="d-region" value="${this.esc(dest.region)}"></div>
          <div class="form-group"><label>最佳时节</label><input type="text" id="d-season" value="${this.esc(dest.season)}"></div>
        </div>
        <div class="form-group"><label>封面图 URL</label><input type="text" id="d-cover" value="${this.esc(dest.cover)}"></div>
        <div class="form-group"><label>简介</label><textarea id="d-summary" rows="3">${this.esc(dest.summary)}</textarea></div>
        <div class="form-group"><label>亮点（逗号分隔）</label><input type="text" id="d-highlights" value="${dest.highlights.join('，')}"></div>
      </div>

      <div class="admin-card">
        <h3 class="admin-card-title">游玩攻略</h3>
        <div class="admin-form-row">
          <div class="form-group"><label>游玩时长</label><input type="text" id="d-duration" value="${this.esc(dest.guide.duration)}"></div>
          <div class="form-group"><label>门票参考</label><input type="text" id="d-ticket" value="${this.esc(dest.guide.ticket)}"></div>
        </div>
        <div class="form-group"><label>交通方式</label><textarea id="d-transport" rows="2">${this.esc(dest.guide.transport)}</textarea></div>
        <div class="form-group"><label>实用贴士（每行一条）</label><textarea id="d-tips" rows="5">${dest.guide.tips.join('\n')}</textarea></div>
        <div class="form-group"><label>推荐行程（格式：Day 1|内容，每行一条）</label><textarea id="d-itinerary" rows="4">${dest.guide.itinerary.map(i => i.day + '|' + i.content).join('\n')}</textarea></div>
      </div>

      <div class="admin-card">
        <h3 class="admin-card-title">实拍图片</h3>
        <div id="d-photos-list"></div>
        <button class="btn btn-secondary btn-sm" id="add-photo" style="margin-top:12px;">+ 添加图片</button>
      </div>

      <div class="admin-card">
        <h3 class="admin-card-title">旅行干货</h3>
        <div id="d-drygoods-list"></div>
        <button class="btn btn-secondary btn-sm" id="add-drygoods" style="margin-top:12px;">+ 添加干货</button>
      </div>

      <button class="btn btn-primary" id="save-dest">保存目的地</button>
    `;

    this.renderPhotosList(dest);
    this.renderDryGoodsList(dest);

    document.getElementById('add-photo').onclick = () => {
      dest.photos.push({ url: '', title: '', description: '' });
      this.renderPhotosList(dest);
    };

    document.getElementById('add-drygoods').onclick = () => {
      dest.dryGoods.push({ title: '', content: '' });
      this.renderDryGoodsList(dest);
    };

    document.getElementById('save-dest').onclick = () => {
      dest.name = document.getElementById('d-name').value;
      dest.subtitle = document.getElementById('d-subtitle').value;
      dest.region = document.getElementById('d-region').value;
      dest.season = document.getElementById('d-season').value;
      dest.cover = document.getElementById('d-cover').value;
      dest.summary = document.getElementById('d-summary').value;
      dest.highlights = document.getElementById('d-highlights').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
      dest.guide.duration = document.getElementById('d-duration').value;
      dest.guide.ticket = document.getElementById('d-ticket').value;
      dest.guide.transport = document.getElementById('d-transport').value;
      dest.guide.tips = document.getElementById('d-tips').value.split('\n').filter(Boolean);
      dest.guide.itinerary = document.getElementById('d-itinerary').value.split('\n').filter(Boolean).map(line => {
        const [day, ...rest] = line.split('|');
        return { day: day.trim(), content: rest.join('|').trim() };
      });
      this.save();
      document.getElementById('dest-select').options[index].textContent = dest.name;
    };
  },

  renderPhotosList(dest) {
    const container = document.getElementById('d-photos-list');
    if (!container) return;

    container.innerHTML = dest.photos.map((photo, i) => `
      <div class="admin-list-item" data-index="${i}">
        <div class="admin-list-item-header">
          <span class="admin-list-item-title">图片 ${i + 1}</span>
          <button class="btn btn-danger btn-sm del-photo" data-index="${i}">删除</button>
        </div>
        <div class="form-group"><label>图片 URL</label><input type="text" class="photo-url" value="${this.esc(photo.url)}"></div>
        <div class="form-group"><label>标题</label><input type="text" class="photo-title" value="${this.esc(photo.title)}"></div>
        <div class="form-group"><label>情景描述</label><textarea class="photo-desc" rows="2">${this.esc(photo.description)}</textarea></div>
      </div>
    `).join('');

    container.querySelectorAll('.del-photo').forEach(btn => {
      btn.onclick = () => {
        dest.photos.splice(parseInt(btn.dataset.index), 1);
        this.renderPhotosList(dest);
      };
    });

    container.querySelectorAll('.admin-list-item').forEach((item, i) => {
      item.querySelector('.photo-url').oninput = (e) => { dest.photos[i].url = e.target.value; };
      item.querySelector('.photo-title').oninput = (e) => { dest.photos[i].title = e.target.value; };
      item.querySelector('.photo-desc').oninput = (e) => { dest.photos[i].description = e.target.value; };
    });
  },

  renderDryGoodsList(dest) {
    const container = document.getElementById('d-drygoods-list');
    if (!container) return;

    container.innerHTML = dest.dryGoods.map((item, i) => `
      <div class="admin-list-item">
        <div class="admin-list-item-header">
          <span class="admin-list-item-title">干货 ${i + 1}</span>
          <button class="btn btn-danger btn-sm del-drygoods" data-index="${i}">删除</button>
        </div>
        <div class="form-group"><label>标题</label><input type="text" class="dg-title" value="${this.esc(item.title)}"></div>
        <div class="form-group"><label>内容</label><textarea class="dg-content" rows="2">${this.esc(item.content)}</textarea></div>
      </div>
    `).join('');

    container.querySelectorAll('.del-drygoods').forEach(btn => {
      btn.onclick = () => {
        dest.dryGoods.splice(parseInt(btn.dataset.index), 1);
        this.renderDryGoodsList(dest);
      };
    });

    container.querySelectorAll('.admin-list-item').forEach((item, i) => {
      item.querySelector('.dg-title').oninput = (e) => { dest.dryGoods[i].title = e.target.value; };
      item.querySelector('.dg-content').oninput = (e) => { dest.dryGoods[i].content = e.target.value; };
    });
  },

  renderMessages() {
    const container = document.getElementById('messages-editor');
    if (!this.data.messages || this.data.messages.length === 0) {
      container.innerHTML = '<p style="color:var(--color-text-muted);">暂无留言</p>';
      return;
    }

    container.innerHTML = this.data.messages.map((msg, i) => `
      <div class="admin-list-item">
        <div class="admin-list-item-header">
          <span class="admin-list-item-title">${this.esc(msg.author)} · ${msg.date}</span>
          <button class="btn btn-danger btn-sm del-msg" data-index="${i}">删除</button>
        </div>
        ${msg.destination ? `<p style="font-size:0.8rem;color:var(--color-gold);margin-bottom:8px;"># ${msg.destination}</p>` : ''}
        <p style="font-size:0.9rem;color:var(--color-text-muted);">${this.esc(msg.content)}</p>
      </div>
    `).join('');

    container.querySelectorAll('.del-msg').forEach(btn => {
      btn.onclick = () => {
        this.data.messages.splice(parseInt(btn.dataset.index), 1);
        this.save();
        this.renderMessages();
      };
    });
  },

  save() {
    DataManager.save(this.data);
    this.toast('保存成功');
  },

  toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2500);
  },

  esc(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
};

document.addEventListener('DOMContentLoaded', () => Admin.init());
