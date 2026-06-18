/**
 * 雨轩OnTrail - 目的地页面渲染
 */
const DestinationPage = {
  async init(destId) {
    OnTrail.renderNav(destId + '.html');
    const data = await DataManager.load();
    if (!data) return;

    OnTrail.renderFooter(data);
    const dest = DataManager.getDestination(data, destId);
    if (!dest) {
      document.body.innerHTML = '<p style="text-align:center;padding:100px;">目的地未找到</p>';
      return;
    }

    document.title = `${dest.name} · 雨轩OnTrail`;

    document.getElementById('dest-region').textContent = dest.region;
    document.getElementById('dest-name').textContent = dest.name;
    document.getElementById('dest-subtitle').textContent = dest.subtitle;
    document.getElementById('dest-season').textContent = dest.season;
    document.getElementById('dest-summary').textContent = dest.summary;

    document.getElementById('dest-highlights').innerHTML =
      dest.highlights.map(h => `<span class="highlight-tag">${h}</span>`).join('');

    const guide = dest.guide;
    document.getElementById('guide-info').innerHTML = `
      <div class="guide-item">
        <p class="guide-item-label">游玩时长</p>
        <p class="guide-item-value">${guide.duration}</p>
      </div>
      <div class="guide-item">
        <p class="guide-item-label">交通方式</p>
        <p class="guide-item-value">${guide.transport}</p>
      </div>
      <div class="guide-item">
        <p class="guide-item-label">门票参考</p>
        <p class="guide-item-value">${guide.ticket}</p>
      </div>
    `;

    document.getElementById('guide-tips').innerHTML =
      guide.tips.map(t => `<li>${t}</li>`).join('');

    document.getElementById('guide-itinerary').innerHTML =
      guide.itinerary.map(item => `
        <div class="itinerary-day">
          <span class="itinerary-day-label">${item.day}</span>
          <span class="itinerary-day-content">${item.content}</span>
        </div>
      `).join('');

    document.getElementById('photo-gallery').innerHTML =
      dest.photos.map(photo => `
        <div class="photo-card">
          <div class="photo-card-img">
            <img src="${photo.url}" alt="${photo.title}" loading="lazy">
          </div>
          <div class="photo-card-body">
            <h3 class="photo-card-title">${photo.title}</h3>
            <p class="photo-card-desc">${photo.description}</p>
          </div>
        </div>
      `).join('');

    document.getElementById('dry-goods').innerHTML =
      dest.dryGoods.map(item => `
        <div class="dry-goods-card">
          <h3 class="dry-goods-title">${item.title}</h3>
          <p class="dry-goods-content">${item.content}</p>
        </div>
      `).join('');
  }
};
