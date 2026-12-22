export const houses = [
 {id:'corvus',name:'코르부스',latin:'Corvus',animal:'까마귀',values:'지혜 · 지적 호기심 · 탐구 · 통찰',main:'#253B70',dark:'#141E38',accent:'#C4CDD8',image:'assets/images/houses/corvus.png',description:'지식과 탐구를 중시하는 기숙사. 세상의 이치와 마법의 본질을 이해하고자 하는 이들이 모인다. 단순히 뛰어난 학업 성적이나 많은 지식을 보유한 것보다, 새로운 사실을 발견하고 끊임없이 질문하며 스스로 사고하는 태도를 중요하게 여긴다.'},
 {id:'leonis',name:'레오니스',latin:'Leonis',animal:'사자',values:'용기 · 신념 · 결단력 · 행동력',main:'#8B2938',dark:'#42151F',accent:'#D9B568',image:'assets/images/houses/leonis.png',description:'용기와 신념을 중시하는 기숙사. 두려움이 없거나 무모하게 행동하는 사람보다는, 두려움 속에서도 자신의 신념에 따라 행동할 수 있는 이들을 중요하게 여긴다. 어려움 앞에서 물러서지 않는 의지와 결단력을 높이 평가한다.'},
 {id:'serpens',name:'세르펜스',latin:'Serpens',animal:'뱀',values:'야망 · 독창성 · 전략적 사고 · 자기 발전',main:'#20594A',dark:'#102E27',accent:'#C4CDD8',image:'assets/images/houses/serpens.png',description:'자신의 목표와 가능성을 끊임없이 추구하는 이들이 모이는 기숙사. 기존의 한계에 안주하지 않고 스스로 원하는 것을 이루려는 의지와 독창적인 사고를 중요하게 여긴다. 야망의 형태는 권력이나 명예에 국한되지 않으며, 학문적 성취나 마법의 발전, 개인적인 이상 등 다양한 형태로 나타날 수 있다.'},
 {id:'fidelis',name:'피델리스',latin:'Fidelis',animal:'오소리',values:'성실 · 충실함 · 인내 · 신뢰',main:'#C5A04C',dark:'#30271D',accent:'#E8D6A3',image:'assets/images/houses/fidelis.png',description:'성실함과 신뢰, 꾸준한 노력을 중시하는 기숙사. 화려한 재능이나 즉각적인 성취보다는 자신이 맡은 일과 소중하게 여기는 가치를 끝까지 지키는 태도를 중요하게 여긴다. 인내심과 책임감, 타인과의 신뢰를 소중히 여기는 이들이 모인다.'}
];
export const houseById = Object.fromEntries(houses.map(h=>[h.id,h]));
