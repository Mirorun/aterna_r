// 제공된 이름 및 초상화 이외의 설정은 미등록 상태입니다.
export const newFaculty = Object.fromEntries([
 ['kaian','Kaian Inferno','카이언 인페르노'],
 ['eiren','Eiren Velucian','에이렌 벨루시안'],
 ['lethe','Lethe Avalon','레테 아발론']
].map(([id,englishName,koreanName])=>[id,{id,englishName,koreanName,subtitle:'교원 · 기록 편찬 중',quote:'',specs:[],subTabs:['공식 기록'],overview:{summary:'해당 교원의 상세 기록은 아직 편찬되지 않았습니다.'},pending:true}]));
export const newFacultyCatalog = Object.fromEntries(Object.keys(newFaculty).map(id=>[id,{type:'faculty',affiliation:'에테르나',subject:'담당 과목 미등록',symbol:'star',color:'#c8b68b',secondary:'#a39379',motif:'sun',image:'assets/images/professors/'+id+'.jpg'}]));
