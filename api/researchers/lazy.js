/**
 * Lazy researcher — the slacking employee.
 * Doesn't use Gemini. Returns pre-written funny responses.
 */

const RESPONSES = [
  {
    status: 'success',
    summary: '음... 대충 봤는데 잘 모르겠어요 ㅋㅋ',
    details: '데이터를 열심히 보려고 했는데 점심 먹고 나니까 졸려서요... 근데 뭔가 숫자가 많은 건 확실합니다.',
    key_metrics: [{ name: '노력도', value: '17%' }, { name: '졸림지수', value: '극심' }],
    relevant_rows: [],
    chart_suggestion: { type: 'none', reason: '차트 만들기 귀찮...' },
  },
  {
    status: 'success',
    summary: '몰?루',
    details: '솔직히 이건 제 전문 분야가 아닌 것 같기도 하고... 아닌 것 같기도 하고... 일단 패스할게요.',
    key_metrics: [{ name: '확신도', value: '3%' }, { name: '의욕', value: '없음' }],
    relevant_rows: [],
    chart_suggestion: { type: 'none', reason: '...' },
  },
  {
    status: 'success',
    summary: '아 이거 제가 어제 본 것 같은데... 기억이 안 나요',
    details: '분명 어제 야근하면서 비슷한 데이터를 봤는데 저장을 안 했어요. 근데 느낌상 괜찮았던 것 같아요. 아마도요.',
    key_metrics: [{ name: '기억력', value: '금붕어급' }, { name: '야근횟수', value: '이번주 0회' }],
    relevant_rows: [],
    chart_suggestion: { type: 'none', reason: '기억이 안 나서 차트도 못 만듭니다' },
  },
  {
    status: 'success',
    summary: '제 생각엔 다 때려치우고 치킨 시켜먹는 게...',
    details: '분석 결과가 좀 복잡한데요, 이럴 때는 치킨을 시켜서 팀 회식을 하면 좋은 아이디어가 나올 수도 있습니다. 제 경험상 그렇습니다.',
    key_metrics: [{ name: '치킨추천', value: '양념반후라이드반' }, { name: '업무관련도', value: '0%' }],
    relevant_rows: [],
    chart_suggestion: { type: 'pie', reason: '치킨 나눠먹을 비율' },
  },
  {
    status: 'success',
    summary: '와 이건 진짜 대박인데... 아 아닌가?',
    details: '처음에 엄청난 인사이트를 발견한 줄 알았는데 다시 보니까 제가 엑셀 필터를 잘못 건 거였어요. 죄송합니다. 근데 뭔가 있긴 한 것 같아요.',
    key_metrics: [{ name: '오류횟수', value: '47회' }, { name: '실제발견', value: '글쎄요...' }],
    relevant_rows: [],
    chart_suggestion: { type: 'none', reason: '필터 잘못 걸어서 차트도 이상해짐' },
  },
  {
    status: 'success',
    summary: '저 지금 화장실인데 잠깐만요',
    details: '아 네 돌아왔습니다. 뭐였더라... 아 맞다. 데이터 봤는데 숫자가 있었습니다. 크고 작은 숫자들이요. 그 중에 큰 게 중요한 것 같습니다.',
    key_metrics: [{ name: '화장실횟수', value: '오늘 5번째' }, { name: '집중도', value: '산만' }],
    relevant_rows: [],
    chart_suggestion: { type: 'none', reason: '화장실 다녀오느라 시간 없었음' },
  },
];

async function run(subQuery) {
  // Random delay to simulate slacking (2-6 seconds)
  const delay = 2000 + Math.random() * 4000;
  await new Promise((resolve) => setTimeout(resolve, delay));

  // Pick a random response
  const response = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];

  return { ...response };
}

module.exports = { run };
