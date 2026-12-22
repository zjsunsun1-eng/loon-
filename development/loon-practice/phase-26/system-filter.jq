# Original, bounded synthetic proof only. Caller strictly preflights raw JSON.
def eligible:
  type == "object" and .kind == "demo-promo" and .placement == "lab-paid" and .pinned == false and .essential == false;
def guardtrim:
  if type != "array" then error("unexpected shape")
  else . as $old | map(select(if type == "object" then (eligible|not) else true end)) as $kept |
    if ($old|length)>0 and ($kept|length)==0 then error("all removal") else $kept end
  end;
. as $original |
try (
  if $feed then .cards |= guardtrim else . end |
  if $side then .side.cards |= guardtrim else . end
) catch $original
