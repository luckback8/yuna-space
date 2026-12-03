// 홈페이지: 주제 카드(태양·별 등)를 누르면 그 주제 문제를 슬라이드형 팝업으로 풀기
// (팝업 기능은 js/quiz-modal.js)
// - 카드에 data-quiz="주제" 를 붙이면, CSV의 '주제' 칸이 같은 문제들이 나옵니다.
// 문제 목록(homeQuiz)은 data/home-quiz.csv 에서 고치고 문제반영.bat 을 실행하세요.

document.querySelectorAll("[data-quiz]").forEach(card => {
  const topic = card.dataset.quiz;
  const icon = card.dataset.icon || "💫";
  const items = homeQuiz
    .filter(item => item.topic === topic)
    .map(item => ({
      title: icon + " " + topic + " 문제",
      q: item.q,
      options: item.options,
      answer: item.answer,
      explain: item.explain
    }));
  if (items.length === 0) return;

  // 카드 아래에 "문제 풀기" 안내 붙이기
  const hint = document.createElement("span");
  hint.className = "more";
  hint.textContent = "❓ 눌러서 문제 풀기 (" + items.length + "문제)";
  card.appendChild(hint);

  makeClickable(card, e => {
    if (e.target.closest("a")) return;   // 카드 안의 링크는 링크대로
    QuizModal.open(items, 0);
  });
});
