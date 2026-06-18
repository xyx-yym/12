/**
 * 雨轩OnTrail - 公共模块
 */
const OnTrail = {
  navItems: [
    { href: 'index.html', label: '首页' },
    { href: 'jiuzhaigou.html', label: '九寨沟' },
    { href: 'emeishan.html', label: '峨眉山' },
    { href: 'messages.html', label: '留言分享' },
    { href: 'about.html', label: '关于我' }
  ],

  renderNav(currentPage) {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    const links = this.navItems.map(item => {
      const active = currentPage === item.href ? ' active' : '';
      return `<li><a href="${item.href}" class="${active.trim()}">${item.label}</a></li>`;
    }).join('');

    nav.innerHTML = `
      <div class="nav-inner">
        <a href="index.html" class="nav-logo">雨轩<span>OnTrail</span></a>
        <button class="nav-toggle" aria-label="菜单">
          <span></span><span></span><span></span>
        </button>
        <ul class="nav-links">${links}</ul>
      </div>
    `;

    const toggle = nav.querySelector('.nav-toggle');
    const linksEl = nav.querySelector('.nav-links');
    toggle.addEventListener('click', () => linksEl.classList.toggle('open'));
  },

  renderFooter(data) {
    const footer = document.querySelector('.footer');
    if (!footer || !data) return;

    footer.innerHTML = `
      <div class="footer-logo">雨轩OnTrail</div>
      <p class="footer-text">${data.site.tagline}</p>
      <p class="footer-text">公众号：${data.site.wechat.account}</p>
      <div class="footer-admin"><a href="admin.html">管理后台</a></div>
    `;
  },

  formatDate(dateStr) {
    const d = new Date(dateStr);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  },

  getDestName(data, id) {
    const dest = DataManager.getDestination(data, id);
    return dest ? dest.name : id;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      document.querySelector('.nav-links')?.classList.toggle('open');
    });
  }
});
