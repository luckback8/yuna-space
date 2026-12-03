// 공용: 슬라이드형 문제 팝업 (모든 페이지가 함께 씀)
// 사용법:  QuizModal.open(문제목록, 시작번호)
//   문제목록: [{ title: "🪐 수성 문제", q: "문제", options: ["보기1","보기2","보기3","보기4"], answer: 0~3, explain: "해설" }, ...]
// - 결과 화면에서 틀린 문제의 "오답 풀이"(내 답 · 정답 · 해설)를 보여 줌
// - 문제를 풀어야 "다음 ▶"이 눌리고, 마지막엔 "결과 보기 ▶"
// - ◀ 이전, 키보드 ← →, ✕ / 바깥 클릭 / Esc 로 닫기

const QuizModal = (() => {
  // ---------- 팝업 틀 만들기 (HTML에 따로 쓸 필요 없음) ----------
  const modal = document.createElement("dialog");
  modal.className = "quiz modal";
  modal.setAttribute("aria-labelledby", "modal-title");
  modal.innerHTML = `
    <div class="modal-body">
      <button type="button" class="modal-close" aria-label="닫기">✕</button>
      <div class="progress"><div class="progress-bar"></div></div>
      <div class="slide">
        <span class="num" id="modal-title"></span>
        <p class="q"></p>
        <div class="options"></div>
        <p class="result"></p>
      </div>
      <div class="modal-nav">
        <button type="button" class="prev">◀ 이전</button>
        <span class="count"></span>
        <button type="button" class="next">다음 ▶</button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const slide = modal.querySelector(".slide");
  const titleEl = modal.querySelector(".num");
  const qEl = modal.querySelector(".q");
  const optionsEl = modal.querySelector(".options");
  const resultEl = modal.querySelector(".result");
  const progressBar = modal.querySelector(".progress-bar");
  const countEl = modal.querySelector(".count");
  const prevBtn = modal.querySelector(".prev");
  const nextBtn = modal.querySelector(".next");

  const answers = new Map();   // 문제 → 고른 보기 번호 (닫았다 열어도 기억)
  let items = [];              // 지금 풀고 있는 문제 목록
  let index = 0;               // 지금 문제 번호
  let showingSummary = false;  // 결과 화면인지

  // ---------- 화면 그리기 ----------
  function animate(direction) {
    slide.classList.remove("from-right", "from-left");
    if (!direction) return;
    void slide.offsetWidth; // 효과를 처음부터 다시 시작
    slide.classList.add(direction === "next" ? "from-right" : "from-left");
  }

  function updateNav() {
    const total = items.length;
    const solved = items.filter(item => answers.has(item)).length;
    progressBar.style.width = (solved / total * 100) + "%";

    if (showingSummary) {
      countEl.textContent = "완료!";
      prevBtn.disabled = false;
      nextBtn.hidden = true;
      return;
    }
    nextBtn.hidden = false;
    countEl.textContent = (index + 1) + " / " + total;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = !answers.has(items[index]);   // 풀어야 다음으로
    nextBtn.textContent = index === total - 1 ? "결과 보기 ▶" : "다음 ▶";
  }

  function showAnswer(item) {
    const chosen = answers.get(item);
    const buttons = optionsEl.querySelectorAll("button");
    buttons.forEach(b => b.disabled = true);
    buttons[item.answer].classList.add("correct");
    if (chosen === item.answer) {
      resultEl.textContent = "🎉 정답이에요!";
    } else {
      buttons[chosen].classList.add("wrong");
      resultEl.textContent = "정답은 '" + item.options[item.answer] + "'이에요.";
    }
  }

  function renderQuestion(direction) {
    showingSummary = false;
    const item = items[index];
    titleEl.textContent = item.title;
    qEl.textContent = item.q;
    resultEl.textContent = "";
    optionsEl.innerHTML = "";

    item.options.forEach((text, j) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = text;
      btn.addEventListener("click", () => {
        answers.set(item, j);
        showAnswer(item);
        updateNav();
        nextBtn.focus();
      });
      optionsEl.appendChild(btn);
    });

    if (answers.has(item)) showAnswer(item);   // 이미 푼 문제면 결과도 함께
    updateNav();
    animate(direction);
  }

  function renderSummary() {
    showingSummary = true;
    const total = items.length;
    const correct = items.filter(item => answers.get(item) === item.answer).length;

    titleEl.textContent = "🏆 결과";
    qEl.textContent = total + "문제 중 " + correct + "문제를 맞혔어요!";
    optionsEl.innerHTML = "";
    resultEl.textContent = "";

    // 점수 바로 아래 한마디
    const msg = document.createElement("p");
    msg.className = "summary-msg";
    if (correct === total) msg.textContent = "완벽해요! 우주 박사예요 🌟";
    else if (correct >= total / 2) msg.textContent = "잘했어요! 아래 오답 풀이를 읽어 볼까요?";
    else msg.textContent = "괜찮아요! 아래 오답 풀이를 읽고 다시 도전해 봐요.";
    optionsEl.appendChild(msg);

    // 📝 오답 풀이: 틀린 문제마다 내 답, 정답, 해설
    const wrongItems = items.filter(item => answers.has(item) && answers.get(item) !== item.answer);
    if (wrongItems.length > 0) {
      const review = document.createElement("div");
      review.className = "review";
      const heading = document.createElement("p");
      heading.className = "review-title";
      heading.textContent = "📝 오답 풀이 (" + wrongItems.length + "문제)";
      review.appendChild(heading);

      wrongItems.forEach(item => {
        const box = document.createElement("div");
        box.className = "review-item";
        const lines = [
          ["review-q", item.title.replace(/ 문제$/, "") + " · " + item.q],
          ["review-mine", "✗ 내 답: " + item.options[answers.get(item)]],
          ["review-answer", "✓ 정답: " + item.options[item.answer]]
        ];
        if (item.explain) lines.push(["review-explain", "💡 " + item.explain]);
        lines.forEach(([cls, text]) => {
          const p = document.createElement("p");
          p.className = cls;
          p.textContent = text;
          box.appendChild(p);
        });
        review.appendChild(box);
      });
      optionsEl.appendChild(review);
    }

    const restart = document.createElement("button");
    restart.type = "button";
    restart.className = "restart";
    restart.textContent = "🔄 처음부터 다시 풀기";
    restart.addEventListener("click", () => {
      items.forEach(item => answers.delete(item));
      index = 0;
      renderQuestion("next");
    });
    optionsEl.appendChild(restart);

    updateNav();
    animate("next");
  }

  // ---------- 버튼 · 키보드 ----------
  prevBtn.addEventListener("click", () => {
    if (showingSummary) {
      renderQuestion("prev");          // 결과 화면 → 마지막 문제로
    } else if (index > 0) {
      index--;
      renderQuestion("prev");
    }
  });

  nextBtn.addEventListener("click", () => {
    if (!answers.has(items[index])) return;
    if (index < items.length - 1) {
      index++;
      renderQuestion("next");
    } else {
      renderSummary();
    }
  });

  modal.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" && !nextBtn.hidden && !nextBtn.disabled) nextBtn.click();
    if (e.key === "ArrowLeft" && !prevBtn.disabled) prevBtn.click();
  });

  modal.querySelector(".modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", e => {
    if (e.target === modal) modal.close();   // 바깥(어두운 부분) 클릭
  });

  // ---------- 밖에서 쓰는 기능 ----------
  return {
    open(list, start = 0) {
      if (!list || list.length === 0) return;
      items = list;
      index = Math.min(Math.max(start, 0), list.length - 1);
      renderQuestion(null);
      if (!modal.open) modal.showModal();
    }
  };
})();

// 카드처럼 누르는 요소를 키보드(Enter/Space)로도 누를 수 있게 하는 도우미
function makeClickable(el, onClick) {
  el.classList.add("clickable");
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  el.addEventListener("click", onClick);
  el.addEventListener("keydown", e => {
    if (e.target !== el) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick(e);
    }
  });
}
