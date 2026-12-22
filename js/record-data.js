import {characters as originalFaculty,catalog as originalCatalog,categories} from './characters.js';
import {newFaculty,newFacultyCatalog} from './new-faculty.js';
import {students,studentCatalog} from './students.js';
import {studentSummaries} from './student-summaries.js';
// 신장 정보는 별도 추가하여 기존 원본 교원 데이터 파일을 보존한다.
const heights={noe:'175cm',luciano:'186cm'};
const faculty=Object.fromEntries(Object.entries(originalFaculty).map(([id,c])=>[id,heights[id]?{...c,specs:[...c.specs,{label:'신장',value:heights[id]}]}:c]));
const studentRecords=Object.fromEntries(Object.entries(students).map(([id,c])=>[id,{
 ...c,sections:studentSummaries[id]||c.sections,
 overview:{summary:(studentSummaries[id]?.features||c.sections.features).split('\n\n')[0].replaceAll('**','')},
 ...(id==='niccolo'?{deepSecretId:'niccolo-incident'}:{})
}]));
export const characters={...faculty,...newFaculty,...studentRecords};
export const catalog=Object.fromEntries(Object.entries({...originalCatalog,...newFacultyCatalog,...studentCatalog}).map(([id,m])=>[id,{...m,thumb:"assets/images/thumbnails/"+id+".webp"}]));
export {categories};
