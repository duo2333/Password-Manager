class UI {
  constructor() {
    this.currentFilter = 'all';
    this.currentTag = null;
    this.searchQuery = '';
    this.entries = [];
    this.editingId = null;
    this.entryTags = [];
    this.deleteTargetId = null;
  }

  init() {
    this.bindEvents();
  }

  bindEvents() {
    // 窗口控制
    document.getElementById('btn-minimize').addEventListener('click', () => window.api.windowMinimize());
    document.getElementById('btn-maximize').addEventListener('click', () => window.api.windowMaximize());
    document.getElementById('btn-close').addEventListener('click', () => window.api.windowClose());

    // 解锁
    document.getElementById('unlock-btn').addEventListener('click', () => this.handleUnlock());
    document.getElementById('master-password').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleUnlock();
    });

    // 搜索
    document.getElementById('search-input').addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase();
      this.renderEntries();
    });

    // 操作按钮
    document.getElementById('btn-add').addEventListener('click', () => this.openEntryModal());
    document.getElementById('btn-add-first').addEventListener('click', () => this.openEntryModal());
    document.getElementById('btn-generator').addEventListener('click', () => this.openGeneratorModal());
    document.getElementById('btn-lock').addEventListener('click', () => location.reload());
    document.getElementById('btn-import').addEventListener('click', () => this.handleImport());
    document.getElementById('btn-export').addEventListener('click', () => this.handleExport());

    // 条目弹窗
    document.getElementById('modal-close').addEventListener('click', () => this.closeEntryModal());
    document.getElementById('btn-cancel').addEventListener('click', () => this.closeEntryModal());
    document.getElementById('btn-save').addEventListener('click', () => this.saveEntry());
    document.getElementById('toggle-password').addEventListener('click', () => this.togglePasswordVisibility());
    document.getElementById('btn-generate-small').addEventListener('click', () => {
      this.closeEntryModal();
      this.openGeneratorModal(true);
    });

    // 标签输入
    document.getElementById('tag-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.value.trim()) {
        e.preventDefault();
        this.addTag(e.target.value.trim());
        e.target.value = '';
      }
    });

    // 生成器弹窗
    document.getElementById('generator-close').addEventListener('click', () => this.closeGeneratorModal());
    document.getElementById('btn-regenerate').addEventListener('click', () => this.generatePassword());
    document.getElementById('btn-copy-generated').addEventListener('click', () => this.copyGenerated());
    document.getElementById('btn-use-password').addEventListener('click', () => this.useGeneratedPassword());
    document.getElementById('password-length').addEventListener('input', (e) => {
      document.getElementById('length-value').textContent = e.target.value;
      this.generatePassword();
    });
    ['opt-uppercase', 'opt-lowercase', 'opt-numbers', 'opt-symbols'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => this.generatePassword());
    });

    // 删除确认
    document.getElementById('confirm-close').addEventListener('click', () => this.closeConfirmModal());
    document.getElementById('btn-confirm-cancel').addEventListener('click', () => this.closeConfirmModal());
    document.getElementById('btn-confirm-delete').addEventListener('click', () => this.confirmDelete());
  }

  async handleUnlock() {
    const password = document.getElementById('master-password').value;
    const errorEl = document.getElementById('password-error');
    
    if (!password) {
      errorEl.textContent = '请输入密码';
      return;
    }

    const isFirstRun = await window.api.checkFirstRun();
    
    if (isFirstRun) {
      await window.api.setMasterPassword(password);
      this.showMainScreen();
    } else {
      const success = await window.api.unlock(password);
      if (success) {
        this.showMainScreen();
      } else {
        errorEl.textContent = '密码错误';
      }
    }
  }

  showMainScreen() {
    document.getElementById('unlock-screen').style.display = 'none';
    document.getElementById('main-screen').style.display = 'block';
    this.loadEntries();
  }

  async loadEntries() {
    this.entries = await window.api.getEntries();
    this.renderTags();
    this.renderEntries();
    this.updateCounts();
  }

  renderTags() {
    const tagMap = {};
    this.entries.forEach(entry => {
      (entry.tags || []).forEach(tag => {
        tagMap[tag] = (tagMap[tag] || 0) + 1;
      });
    });

    const container = document.getElementById('tags-list');
    container.innerHTML = Object.entries(tagMap).map(([tag, count]) => `
      <div class="tag-item ${this.currentTag === tag ? 'active' : ''}" data-tag="${tag}">
        <span class="tag-dot"></span>
        <span>${tag}</span>
        <span class="tag-count">${count}</span>
      </div>
    `).join('');

    container.querySelectorAll('.tag-item').forEach(el => {
      el.addEventListener('click', () => {
        this.currentTag = this.currentTag === el.dataset.tag ? null : el.dataset.tag;
        this.currentFilter = 'tag';
        this.renderTags();
        this.renderEntries();
        this.updateNavActive();
      });
    });
  }

  renderEntries() {
    let filtered = this.entries;

    if (this.currentFilter === 'tag' && this.currentTag) {
      filtered = filtered.filter(e => (e.tags || []).includes(this.currentTag));
    }

    if (this.searchQuery) {
      filtered = filtered.filter(e => 
        e.website.toLowerCase().includes(this.searchQuery) ||
        e.username.toLowerCase().includes(this.searchQuery) ||
        (e.tags || []).some(t => t.toLowerCase().includes(this.searchQuery))
      );
    }

    const container = document.getElementById('entries-list');
    const emptyState = document.getElementById('empty-state');

    if (filtered.length === 0) {
      container.innerHTML = '';
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';
    container.innerHTML = filtered.map(entry => this.createEntryCard(entry)).join('');

    container.querySelectorAll('.entry-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (!e.target.closest('.entry-action-btn')) {
          this.openEntryModal(card.dataset.id);
        }
      });
    });

    container.querySelectorAll('.btn-toggle-view').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = btn.closest('.entry-card');
        this.togglePasswordView(card.dataset.id);
      });
    });

    container.querySelectorAll('.btn-copy-password').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = btn.closest('.entry-card');
        this.copyPassword(card.dataset.id);
      });
    });

    container.querySelectorAll('.btn-edit-entry').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openEntryModal(btn.closest('.entry-card').dataset.id);
      });
    });

    container.querySelectorAll('.btn-delete-entry').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openConfirmModal(btn.closest('.entry-card').dataset.id);
      });
    });
  }

  createEntryCard(entry) {
    const tags = (entry.tags || []).map(t => `<span class="tag">${t}</span>`).join('');
    const date = new Date(entry.updatedAt).toLocaleDateString('zh-CN');
    
    return `
      <div class="entry-card" data-id="${entry.id}">
        <div class="entry-header">
          <div class="entry-website">${this.escapeHtml(entry.website)}</div>
          <div class="entry-actions">
            <button class="entry-action-btn btn-edit-entry" title="编辑">✏️</button>
            <button class="entry-action-btn btn-delete-entry" title="删除">🗑️</button>
          </div>
        </div>
        <div class="entry-username">${this.escapeHtml(entry.username)}</div>
        <div class="entry-password">
          <span class="password-mask">••••••••••••</span>
          <span class="password-plain" style="display:none">${this.escapeHtml(entry.password)}</span>
          <button class="entry-action-btn btn-toggle-view" title="显示/隐藏">👁️</button>
          <button class="entry-action-btn btn-copy-password" title="复制密码">📋</button>
        </div>
        <div class="entry-tags">${tags}</div>
        ${entry.notes ? `<div class="entry-footer"><div class="entry-notes">${this.escapeHtml(entry.notes)}</div><div class="entry-date">${date}</div></div>` : ''}
      </div>
    `;
  }

  togglePasswordView(id) {
    const card = document.querySelector(`.entry-card[data-id="${id}"]`);
    const mask = card.querySelector('.password-mask');
    const plain = card.querySelector('.password-plain');
    
    if (mask.style.display === 'none') {
      mask.style.display = 'inline';
      plain.style.display = 'none';
    } else {
      mask.style.display = 'none';
      plain.style.display = 'inline';
    }
  }

  async copyPassword(id) {
    const entry = this.entries.find(e => e.id === id);
    if (entry) {
      await window.api.copyToClipboard(entry.password);
    }
  }

  openEntryModal(id = null) {
    this.editingId = id;
    this.entryTags = [];
    
    if (id) {
      const entry = this.entries.find(e => e.id === id);
      document.getElementById('modal-title').textContent = '编辑密码';
      document.getElementById('entry-id').value = entry.id;
      document.getElementById('entry-website').value = entry.website;
      document.getElementById('entry-username').value = entry.username;
      document.getElementById('entry-password').value = entry.password;
      document.getElementById('entry-notes').value = entry.notes || '';
      this.entryTags = [...(entry.tags || [])];
    } else {
      document.getElementById('modal-title').textContent = '添加密码';
      document.getElementById('entry-id').value = '';
      document.getElementById('entry-website').value = '';
      document.getElementById('entry-username').value = '';
      document.getElementById('entry-password').value = '';
      document.getElementById('entry-notes').value = '';
    }

    this.renderEntryTags();
    document.getElementById('entry-modal').classList.add('active');
  }

  closeEntryModal() {
    document.getElementById('entry-modal').classList.remove('active');
    this.editingId = null;
    this.entryTags = [];
  }

  renderEntryTags() {
    const container = document.getElementById('entry-tags');
    container.innerHTML = this.entryTags.map(tag => `
      <span class="tag">
        ${this.escapeHtml(tag)}
        <span class="tag-remove" data-tag="${tag}">×</span>
      </span>
    `).join('');

    container.querySelectorAll('.tag-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        this.entryTags = this.entryTags.filter(t => t !== btn.dataset.tag);
        this.renderEntryTags();
      });
    });
  }

  addTag(tag) {
    if (!this.entryTags.includes(tag)) {
      this.entryTags.push(tag);
      this.renderEntryTags();
    }
  }

  togglePasswordVisibility() {
    const input = document.getElementById('entry-password');
    input.type = input.type === 'password' ? 'text' : 'password';
  }

  async saveEntry() {
    const website = document.getElementById('entry-website').value.trim();
    const username = document.getElementById('entry-username').value.trim();
    const password = document.getElementById('entry-password').value;
    const notes = document.getElementById('entry-notes').value.trim();

    if (!website || !username || !password) {
      alert('请填写网站、用户名和密码');
      return;
    }

    const now = Date.now();
    
    if (this.editingId) {
      const index = this.entries.findIndex(e => e.id === this.editingId);
      this.entries[index] = {
        ...this.entries[index],
        website,
        username,
        password,
        tags: [...this.entryTags],
        notes,
        updatedAt: now
      };
    } else {
      this.entries.push({
        id: now.toString() + Math.random().toString(36).substr(2, 9),
        website,
        username,
        password,
        tags: [...this.entryTags],
        notes,
        createdAt: now,
        updatedAt: now
      });
    }

    await window.api.saveEntries(this.entries);
    this.closeEntryModal();
    this.loadEntries();
  }

  openGeneratorModal(returnToEntry = false) {
    document.getElementById('generator-modal').classList.add('active');
    this.returnToEntry = returnToEntry;
    this.generatePassword();
  }

  closeGeneratorModal() {
    document.getElementById('generator-modal').classList.remove('active');
    if (this.returnToEntry) {
      this.openEntryModal(this.editingId);
    }
  }

  generatePassword() {
    const options = {
      length: parseInt(document.getElementById('password-length').value),
      uppercase: document.getElementById('opt-uppercase').checked,
      lowercase: document.getElementById('opt-lowercase').checked,
      numbers: document.getElementById('opt-numbers').checked,
      symbols: document.getElementById('opt-symbols').checked
    };
    const password = window.generatorInstance.generate(options);
    document.getElementById('generated-result').textContent = password;
  }

  async copyGenerated() {
    const password = document.getElementById('generated-result').textContent;
    if (password && password !== '点击生成密码') {
      await window.api.copyToClipboard(password);
    }
  }

  useGeneratedPassword() {
    const password = document.getElementById('generated-result').textContent;
    if (password && password !== '点击生成密码') {
      if (this.returnToEntry) {
        this.closeGeneratorModal();
        document.getElementById('entry-password').value = password;
      } else {
        this.closeGeneratorModal();
        this.openEntryModal();
        document.getElementById('entry-password').value = password;
      }
    }
  }

  openConfirmModal(id) {
    this.deleteTargetId = id;
    document.getElementById('confirm-modal').classList.add('active');
  }

  closeConfirmModal() {
    document.getElementById('confirm-modal').classList.remove('active');
    this.deleteTargetId = null;
  }

  async confirmDelete() {
    if (this.deleteTargetId) {
      this.entries = this.entries.filter(e => e.id !== this.deleteTargetId);
      await window.api.saveEntries(this.entries);
      this.closeConfirmModal();
      this.loadEntries();
    }
  }

  updateCounts() {
    document.getElementById('count-all').textContent = this.entries.length;
    document.getElementById('status-text').textContent = `共 ${this.entries.length} 条记录`;
  }

  updateNavActive() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.filter === this.currentFilter);
    });
    document.querySelectorAll('.tag-item').forEach(item => {
      item.classList.toggle('active', item.dataset.tag === this.currentTag);
    });
  }

  async handleExport() {
    const format = confirm('导出为 JSON 格式？\n\n点击"取消"导出为 CSV 格式') ? 'json' : 'csv';
    const data = await window.api.exportData(format);
    if (data) {
      const blob = new Blob([data], { type: format === 'json' ? 'application/json' : 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `passwords-export-${new Date().toISOString().split('T')[0]}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  async handleImport() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.csv';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const text = await file.text();
      const format = file.name.endsWith('.json') ? 'json' : 'csv';
      
      if (await window.api.importData(text, format)) {
        this.loadEntries();
        alert('导入成功！');
      }
    };
    input.click();
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export default UI;
