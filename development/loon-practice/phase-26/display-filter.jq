# Only run with one locally preflighted synthetic JSON value; pass both Boolean arguments.
if type != "object" then .
elif (.items | type) != "array" then .
else .items |= map(
  select(
    if type != "object" then true
    else (($promo and (.kind == "promo") and (.marker == "demo-ad"))
          or ($hint and (.kind == "hint") and (.marker == "demo-hint"))) | not
    end
  )
)
end
