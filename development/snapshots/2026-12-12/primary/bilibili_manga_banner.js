try {
 const data = JSON.parse($response.body);
 if (data.code === 0 && Array.isArray(data.data)) {
 data.data = [];
 $done({body: JSON.stringify(data)});
 } else { $done({}); }
} catch(e) { $done({}); }
