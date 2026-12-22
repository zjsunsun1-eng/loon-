def campaign:
  if type != "string" then false
  else try (fromjson | if type != "object" then false
   else (.icon | if type != "object" then false
    else ([.["2x"],.["3x"]] | all(.[]; type=="object" and ([.dark,.light] | all(.[]; type=="string" and test("^https://cdn[.]yinxiang[.]com/market/[^/]+/top/[^/?#]+[.](png|jpg|jpeg|webp|gif)$";"i")))))
    end) and (.url|type=="string") and (.activity_type|type=="number")
   end) catch false end;
 . as $root | try (if type=="object" and all(.[];type=="string") then
  reduce ["homepage_topbar","home_promotion_for_eight_years"][] as $key (.;
    if has($key) and (.[$key]|campaign) then .[$key]="{}" else . end)
else . end) catch $root
