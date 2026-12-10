export function curriculumScope(filters, unitId = null) {
 const match = unitId == null ? null : /^s-(kh|na)-g([1-6])-t([12])-u\d+$/.exec(unitId);
 const grade = match ? Number(match[2]) : Math.max(1, Math.min(6, Number(filters.grade) || 1));
 const publisher = match ? (match[1] === 'kh' ? '康軒' : '南一') : filters.publisher === '南一' ? '南一' : '康軒';
 const semester = match ? Number(match[3]) : Number(filters.semester) === 2 ? 2 : 1;
 return {grade,publisher,semester,key:`${publisher === '南一' ? 'na' : 'kh'}-g${grade}-t${semester}`};
}
export async function loadScopedCurriculum(filters, {unitId=null, signal, fetcher=fetch, exercises=true}={}) {
 const scope=curriculumScope(filters,unitId);
 const get=async name=>{const response=await fetcher(new URL(`../../data/science-curriculum/scoped/${scope.key}-${name}.json`,import.meta.url),{signal});if(!response.ok)throw Error('課程資料暫時無法讀取');return response.json();};
 const [catalog,content]=await Promise.all([get('catalog'),exercises?get('exercises'):null]);
 if(!catalog.units?.length||catalog.units.some(u=>u.grade!==scope.grade||u.publisher!==scope.publisher||u.semester!==scope.semester))throw Error('課程範圍不一致');
 return {catalog,content,scope};
}

/** Integrated curriculum loads only the chosen grade/semester, never all years. */
export async function loadIntegratedCurriculum(filters, {unitId=null,signal,fetcher=fetch,exercises=true}={}) {
 const {grade,semester}=curriculumScope(filters,unitId),key=`all-g${grade}-t${semester}`;
 const get=async name=>{const r=await fetcher(new URL(`../../data/science-curriculum/scoped/${key}-${name}.json`,import.meta.url),{signal});if(!r.ok)throw Error('課程資料暫時無法讀取');return r.json();};
 const [catalog,content]=await Promise.all([get('catalog'),exercises?get('exercises'):null]);
 if(!catalog.units?.length||catalog.units.some(u=>u.grade!==grade||u.semester!==semester))throw Error('課程範圍不一致');
 return {catalog,content,scope:{grade,semester,key}};
}

/** Publisher practice must never request a full grade bank at runtime. An alias is
 * resolved against the active catalog and only its canonical unit is fetched. */
export async function loadIntegratedUnitContent(catalog, requestedId, {signal,fetcher=fetch}={}) {
 const unit=catalog?.integrated===true&&catalog.units?.find(u=>u.id===requestedId||u.source_unit_ids?.includes(requestedId));
 if(!unit||!/^s-(?:kh|na)-g[1-6]-t[12]-u\d+$/.test(unit.id))throw new RangeError('指定的生活／自然單元不存在，沒有改開其他單元。');
 const url=new URL(`../../data/science-curriculum/scoped/unit-practice-v1/${unit.id}.json`,import.meta.url);
 const response=await fetcher(url,{signal});
 if(!response.ok)throw Error('單元練習暫時無法讀取');
 const content=await response.json();
 if(content.unit_id!==unit.id||!Array.isArray(content.questions)||!content.questions.length||content.questions.some(q=>q.unit_id!==unit.id)||!Array.isArray(content.tasks)||content.tasks.some(t=>!(t.applicable_unit_ids||[t.unit_id]).includes(unit.id)))throw Error('單元練習範圍不一致');
 return {unit,content};
}
