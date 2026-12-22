/* Loon Generic Script. Read-only, no persistentStore or network. */
(() => {
  const a = typeof $argument === "object" && $argument !== null ? $argument : {};
  const master = a.master === true;
  const choice = (value, inherited) =>
    value === "on" || (value === "inherit" && inherited);
  const result = {
    master,
    banner: master && choice(a.banner, false),
    badge: master && choice(a.badge, true),
    limit: master && [1, 3, 5].includes(a.limit) ? a.limit : 1
  };
  console.log(JSON.stringify(a.verbose === true ? result : {master}));
  $done();
})();
