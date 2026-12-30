// Loon response script. Fail open; do not modify unrelated responses.
(function () {
  try {
    const a = typeof $argument === 'object' && $argument ? $argument : {};
    const on = k => a[k] === true || a[k] === 'true';
    const url = $request.url || '';
    const raw = $response.body;
    if (typeof raw !== 'string' || !raw) return $done({});
    const d = JSON.parse(raw);
    if (!d || d.code !== 0) return $done({});
    let changed = false;
    if (/\/@\/gameHome\/list\/sections\//i.test(url)) {
      let req;
      try { req = JSON.parse($request.body); } catch (_) { return $done({}); }
      if (!req || req.listName !== '游戏库/推荐列表' || d.listName !== req.listName ||
          d.pageIndex !== 0 || (req.pageIndex != null && req.pageIndex !== 0) ||
          !Array.isArray(d.listElements) || d.listElements.length < 2 || d.commentSetting) return $done({});
      const old = d.listElements;
      // Confirm the complete renderer template in this exact game-library route.
      // Neither display labels nor relative position or a neighboring header define identity.
      const obj = x => x && typeof x === 'object' && !Array.isArray(x);
      const carousel = x => x.type === 'huanDeng_Ai' && Array.isArray(x.childElements) &&
          x.childElements.length > 0 && x.childElements.every(c => obj(c) && c.type === 'xinWen' &&
          c.id === 0 && typeof c.contentUrl === 'string' && Array.isArray(c.thumbnailUrls));
      const secondary = x => x.type === 'anNiuZu_HengXiang_ZuoShangWenZiYouXiaTuBiao' &&
          Array.isArray(x.childElements) && x.childElements.length === 0 &&
          Array.isArray(x.buttonInfes) && x.buttonInfes.length > 0 &&
          x.buttonInfes.every(c => obj(c) && typeof c.contentUrl === 'string' &&
          typeof c.iconUrl === 'string' && typeof c.iconUrlDark === 'string');
      const filtered = old.filter(x => {
        if (!obj(x) || x.id !== 0) return true;
        if (on('game_library_carousel') && carousel(x)) return false;
        if (on('game_library_secondary_shortcuts') && secondary(x)) return false;
        return true;
      });
      if (filtered.length !== old.length) { d.listElements = filtered; changed = true; }
    } else if (/\/@\/lists\/getListElements\//i.test(url)) {
      let req;
      try { req = JSON.parse($request.body); } catch (_) { return $done({}); }
      if (!req || !Array.isArray(d.listElements) || d.commentSetting || req.listName === '评论列表') return $done({});
      if (on('related') && req.listName === '相关内容列表' && typeof req.contentUrl === 'string') {
        changed = d.listElements.length > 0;
        d.listElements = [];
      } else if (/^\d+_头条列表$/.test(req.listName || '')) {
        const old = d.listElements;
        const filtered = old.filter((x, i) => {
          if (!x || typeof x !== 'object') return true;
          // Only the first-page headline carousel, not strategy/game-library banners.
          if (on('headline_carousel') && req.listName === '2_头条列表' &&
              req.pageIndex === 0 && d.pageIndex === 0 && i === 0 &&
              x.type === 'huanDeng' && Array.isArray(x.childElements) &&
              x.childElements.length > 0) return false;
          if (on('ads') && Object.prototype.hasOwnProperty.call(x, 'adCategory') && x.adCategory != null && x.adCategory !== '') return false;
          if (on('hot') && (x.title === '近期热销推荐' || (x.type === 'biaoTiLan' && x.title === '正在热销') || (x.type === 'game_topic_list' && x.blockPosition === 9))) return false;
          return true;
        });
        // Keep a nonempty feed usable, including ad-only pages.
        if (filtered.length && filtered.length !== old.length) { d.listElements = filtered; changed = true; }
      } else if (on('game_shortcuts') && req.listName === '19_游戏列表' &&
                 req.pageIndex === 0 && d.pageIndex === 0 && d.listElements.length > 1) {
        // The whole WebView list element (not just its cached HTML) supplies four shortcut icons.
        const first = d.listElements[0];
        if (first && first.type === 'wangYe' && typeof first.contentUrl === 'string' &&
            /^https:\/\/app\.gamersky\.com\/zt\/channel_navigation\/banner_Channel_19_20_\d{14}\.html\?/i.test(first.contentUrl) &&
            /[?&]channelId=19(?:&|$)/.test(first.contentUrl)) {
          d.listElements = d.listElements.slice(1); changed = true;
        }
      }
    } else if (/\/@\/postPage\/index\//i.test(url)) {
      const p = d.post;
      if (!p || typeof p !== 'object' || Array.isArray(p)) return $done({});
      if (on('gamecard')) {
        if (Object.prototype.hasOwnProperty.call(p,'gameInfo') && p.gameInfo != null) { delete p.gameInfo; changed = true; }
        if (Array.isArray(p.widgetsName)) { const w = p.widgetsName.filter(x => x !== '游戏卡片'); if(w.length !== p.widgetsName.length) {p.widgetsName=w;changed=true;} }
      }
      if (typeof p.contentInHtml === 'string') {
        let h = p.contentInHtml;
        const tool = /https?:\/\/www\.gamersky\.com\/(?:tools\/map\/|zhuanti\/collectiontopic\/)/i;
        if (on('buy')) h = h.replace(/<p\b[^>]*\bclass=["']appGameBuyCardIframe["'][^>]*>(?:(?!<\/p>)[\s\S])*<\/p>/gi, '');
        if (on('collection')) h = h.replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*<\/p>/gi, m => tool.test(m) && /全收集/.test(m) && /<a\b/i.test(m) ? '' : m);
        if (on('qq')) h = h.replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*<\/p>/gi, m => /欢迎加入《[^<>]+》交流群[：:]/.test(m) && /qm\.qq\.com/i.test(m) ? '' : m);
        if (on('banner')) h = h.replace(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>/gi, m => /\bclass=["']ImageButton["']/i.test(m) && (tool.test(m) || /https?:\/\/wap\.gamersky\.com\/zhuanti\/tga2026\//i.test(m) || /https?:\/\/app\.gamersky\.com\/zt\/post\/topicPage\.html\?topicId=92\b/i.test(m)) ? '' : m);
        if (on('banner')) {
          // Match only the exact editorial promotion copy and its campaign link.
          const tga = /https?:\/\/(?:www|wap)\.gamersky\.com\/zhuanti\/(?:tga26ing|tga2026)\/(?:[?"']|$)/i;
          h = h.replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*<\/p>/gi, m => tga.test(m) && /TGA颁奖全程追踪中<\/a>[！!]\s*颁奖直播、全部奖项、相关资讯看这里就够了[！!]\s*<\/p>/i.test(m) ? '' : m);
          h = h.replace(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>/gi, m => tga.test(m) && /\bclass=["']ImageButton["']/i.test(m) ? '' : m);
          h = h.replace(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>\s*<p\b[^>]*>\s*你来决定年度最佳[！!]\s*<\/p>/gi, m => tga.test(m) && /TGA2026游民分会场开启[！!]\s*<\/a>/i.test(m) ? '' : m);
        }
        if (h !== p.contentInHtml) {p.contentInHtml=h;changed=true;}
      }
    }
    return $done(changed ? {body: JSON.stringify(d)} : {});
  } catch (_) { return $done({}); }
})();

