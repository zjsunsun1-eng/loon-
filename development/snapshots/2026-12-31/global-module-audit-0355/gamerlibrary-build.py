from pathlib import Path
s=Path('gamersky-feed-v202612281721.js').read_text()
a=s.index('      const firstNormal =')
b=s.index('        return true;\n      });',a)
new='''      // Confirm the complete renderer template in this exact game-library route.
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
'''
Path('gamersky-feed-candidate.js').write_text(s[:a]+new+s[b:])
