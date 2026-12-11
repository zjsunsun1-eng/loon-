// 直播吧资讯大图精简：仅修改列表展示字段，异常响应原样放行。
try {
  const items = JSON.parse($response.body);
  let changed = 0;
  if (Array.isArray(items)) for (const item of items) {
    if (item && item.model === "news" && String(item.show_type) === "1" && typeof item.bigimg === "string" && typeof item.thumbnail === "string" && item.thumbnail) {
      delete item.show_type;
      delete item.bigimg;
      delete item.img_ratio;
      changed++;
    }
  }
  $done(changed ? {body: JSON.stringify(items)} : {});
} catch (e) { $done({}); }
