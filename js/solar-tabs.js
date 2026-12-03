// 태양계 페이지: 지구형 / 목성형 행성 탭 전환
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".tab-panel");

// name: 보여 줄 탭 패널의 id (terrestrial 또는 jovian)
function showTab(name) {
  tabs.forEach(tab => {
    const on = tab.dataset.tab === name;
    tab.classList.toggle("active", on);
    tab.setAttribute("aria-selected", on);
  });
  panels.forEach(panel => {
    panel.hidden = panel.id !== name;
  });
}

// 네비게이션 바 버튼을 누르면 전환
tabs.forEach(tab => {
  tab.addEventListener("click", () => showTab(tab.dataset.tab));
});

// 주소에 #mars 처럼 행성이 붙어서 들어오면 알맞은 탭 열기
const start = location.hash && document.querySelector(location.hash);
if (start && start.closest(".tab-panel")) {
  showTab(start.closest(".tab-panel").id);
  start.scrollIntoView({ block: "start" });
}
