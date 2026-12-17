// One cached still per visible cut. A tab-local cache avoids a dependency on a
// server or separate files. A relocated board gets its own namespace.
export function contactSheet(versions, screen, render, select, seek) {
  const byId = id => document.getElementById(id);
  const buttons = [];
  const saved = [];
  const stats = {hits:0, misses:0, invalidated:[]};
  const thumbs = document.createElement('canvas');
  const scale = 196 / Math.max(screen.width, screen.height);
  thumbs.width = Math.round(screen.width * scale);
  thumbs.height = Math.round(screen.height * scale);
  const thumb = thumbs.getContext('2d');
  const path = location.pathname;
  for (const [i, plan] of versions.entries()) {
    const button = document.createElement('button');
    button.className = 'version';
    button.dataset.id = plan.direction;
    button.onclick = () => select(plan.direction);
    const number = document.createElement('kbd');
    number.textContent = i + 1;
    const name = document.createElement('span');
    name.textContent = plan.title;
    button.append(number,name);
    byId('directions').append(button);
    buttons.push(button);
    const strip = [];
    for (const range of plan.ranges) {
      const slot = JSON.stringify(['studio-still-v1',path,plan.scene.id,plan.direction,range.id]);
      let entry;
      try { entry = JSON.parse(sessionStorage.getItem(slot)); } catch {}
      if (entry?.key === range.key && typeof entry.src === 'string' && entry.src.startsWith('data:image/jpeg;base64,')) {
        stats.hits++;
      } else {
        stats.misses++;
        if (entry) stats.invalidated.push({direction:plan.direction, span:range.span});
        render(i,range.frame);
        thumb.drawImage(screen,0,0,thumbs.width,thumbs.height);
        entry = {key:range.key,src:thumbs.toDataURL('image/jpeg',.86)};
        try { sessionStorage.setItem(slot,JSON.stringify(entry)); } catch {}
      }
      const still = document.createElement('button');
      const image = document.createElement('img');
      image.src = entry.src;
      image.alt = '';
      const label = document.createElement('span');
      label.textContent = range.id;
      still.append(image,label);
      still.onclick = () => seek(range.frame);
      still.title = 'Frame ' + range.frame;
      strip.push(still);
    }
    saved.push(strip);
  }
  return {
    stats,
    show(i) {
      buttons.forEach((button,index) => button.setAttribute('aria-pressed',String(i === index)));
      byId('cuts').replaceChildren(...saved[i]);
    },
    active(i,f) {
      versions[i].ranges.forEach(({span:[start,end]},j) => {
        saved[i][j].setAttribute('aria-current',String(f >= start && f < end));
      });
    }
  };
}
