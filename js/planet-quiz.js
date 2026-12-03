// 태양계 페이지: 행성 문제를 슬라이드형 팝업으로 풀기 (팝업 기능은 js/quiz-modal.js)
// - "태양계 문제 풀기" 버튼 → 처음 문제부터, 행성 카드 → 그 행성 문제부터
// 문제 목록(planetQuiz)은 data/planet-quiz.csv 에서 고치고 문제반영.bat 을 실행하세요.

const planetIds = Object.keys(planetQuiz);   // 문제 순서 (CSV 줄 순서)
const planetItems = planetIds.map(id => ({
  title: "🪐 " + planetQuiz[id].name + " 문제",
  q: planetQuiz[id].q,
  options: planetQuiz[id].options,
  answer: planetQuiz[id].answer,
  explain: planetQuiz[id].explain
}));

const startBtn = document.getElementById("start-quiz");
if (startBtn) {
  startBtn.textContent = "🚀 태양계 문제 풀기 (" + planetItems.length + "문제)";
  startBtn.addEventListener("click", () => QuizModal.open(planetItems, 0));
}

document.querySelectorAll(".tab-panel .planet-card").forEach(card => {
  const i = planetIds.indexOf(card.id);
  if (i < 0) return;
  makeClickable(card, () => QuizModal.open(planetItems, i));
});
