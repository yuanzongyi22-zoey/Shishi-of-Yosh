export function cn(...values){return values.flatMap(v=>typeof v==="string"?[v]:v&&typeof v==="object"?Object.keys(v).filter(k=>v[k]):[]).join(" ")}
