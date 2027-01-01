/* 15초 사용 가이드 영상 팝업 (공개 페이지 전용 · GitHub Pages)
 * - 승부선·승부가격 확인 노트:  <script src="guide.js" data-page="note"></script>
 * - 분할매수 계산 노트:        <script src="../guide.js" data-page="calc"></script>
 * 방문 5회까지 자동 팝업 → 6회차부터 자동 팝업 없음(헤더 버튼으로 언제든 다시 보기)
 */
(function () {
  var script = document.currentScript;
  var PAGE = (script && script.getAttribute("data-page")) || "note";
  var VIDEO = (script && script.getAttribute("data-video")) || "guide.mp4";
  var VISIT_KEY = PAGE === "calc" ? "seungboo_calc_guide_visits" : "seungboo_note_guide_visits";
  var HIDE_KEY = PAGE === "calc" ? "seungboo_calc_guide_hide" : "seungboo_note_guide_hide";
  var MAX_AUTO_VISITS = 20;
  var BTN_TEXT = "▶ 15초 사용 가이드 보기";

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };

  var modal = null, backdrop = null, videoEl = null, lastFocus = null;

  function injectCss() {
    if (document.getElementById("sg-guide-style")) return;
    var css = [
      ".sg-open-btn{display:inline-flex;align-items:center;justify-content:center;margin-top:12px;min-height:46px;padding:12px 20px;border:0;border-radius:999px;background:#d4ae54;color:#0b1624;font-family:inherit;font-size:17px;font-weight:800;line-height:1.1;letter-spacing:-.02em;white-space:nowrap;box-shadow:0 4px 14px rgba(212,174,84,.45);cursor:pointer;-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;width:-moz-fit-content;width:fit-content}",
      ".sg-open-btn:active{transform:translateY(1px);filter:brightness(.96)}",
      "@media (max-width:380px){.sg-open-btn{font-size:15px;padding:11px 16px;min-height:44px}}",
      ".sg-backdrop{position:fixed;inset:0;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(4,10,18,.8);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}",
      ".sg-modal{position:relative;display:flex;flex-direction:column;width:100%;max-width:420px;max-height:92vh;max-height:92dvh;overflow:hidden;background:#0b1624;color:#fff;border:1.5px solid rgba(212,174,84,.6);border-radius:20px;box-shadow:0 18px 50px rgba(0,0,0,.6);font-family:Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo',sans-serif}",
      ".sg-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-shrink:0;padding:13px 12px 11px 18px;border-bottom:1px solid rgba(212,174,84,.22)}",
      ".sg-title{margin:0;font-size:17px;font-weight:800;letter-spacing:-.02em;color:#d4ae54;line-height:1.2}",
      ".sg-close{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:36px;height:36px;padding:0;border:1px solid rgba(255,255,255,.2);border-radius:50%;background:rgba(255,255,255,.07);color:#e8eef7;font-family:inherit;font-size:22px;font-weight:400;line-height:1;cursor:pointer;-webkit-appearance:none;appearance:none}",
      ".sg-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 14px 4px}",
      ".sg-video{display:block;width:auto;max-width:100%;height:auto;max-height:58vh;aspect-ratio:9/16;margin:0 auto;border-radius:14px;background:#000;object-fit:contain}",
      ".sg-foot{display:flex;gap:8px;flex-shrink:0;padding:10px 14px calc(14px + env(safe-area-inset-bottom))}",
      ".sg-btn{flex:1 1 0;min-height:48px;padding:8px 6px;border-radius:14px;font-family:inherit;font-size:15px;font-weight:800;letter-spacing:-.01em;line-height:1.2;cursor:pointer;-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;word-break:keep-all}",
      ".sg-btn:active{transform:translateY(1px)}",
      ".sg-btn-hide{background:rgba(255,255,255,.06);color:#cbd5e1;border:1.5px solid rgba(203,213,225,.4)}",
      ".sg-btn-ok{background:#d4ae54;color:#0b1624;border:1.5px solid #d4ae54;box-shadow:0 4px 12px rgba(212,174,84,.3)}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "sg-guide-style";
    st.appendChild(document.createTextNode(css));
    (document.head || document.documentElement).appendChild(st);
  }

  function buildModal() {
    if (modal) return;
    backdrop = document.createElement("div");
    backdrop.className = "sg-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "15초 사용 가이드");
    backdrop.style.display = "none";

    var box = document.createElement("div");
    box.className = "sg-modal";
    modal = box;

    var head = document.createElement("div");
    head.className = "sg-head";
    var title = document.createElement("div");
    title.className = "sg-title";
    title.textContent = "15초 사용 가이드";
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sg-close";
    closeBtn.setAttribute("aria-label", "닫기");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", close);
    head.appendChild(title);
    head.appendChild(closeBtn);

    var body = document.createElement("div");
    body.className = "sg-body";
    videoEl = document.createElement("video");
    videoEl.className = "sg-video";
    videoEl.setAttribute("src", VIDEO);
    videoEl.setAttribute("preload", "metadata");
    videoEl.setAttribute("playsinline", "");
    videoEl.setAttribute("webkit-playsinline", "");
    videoEl.setAttribute("muted", "");
    videoEl.setAttribute("loop", "");
    videoEl.setAttribute("controls", "");
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.autoplay = true;
    videoEl.playsInline = true;
    videoEl.setAttribute("aria-label", "15초 사용 가이드 영상");
    body.appendChild(videoEl);

    var foot = document.createElement("div");
    foot.className = "sg-foot";
    var hideBtn = document.createElement("button");
    hideBtn.type = "button";
    hideBtn.className = "sg-btn sg-btn-hide";
    hideBtn.textContent = "다시 보지 않기";
    hideBtn.addEventListener("click", function () {
      store.set(HIDE_KEY, "1");
      close();
    });
    var okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = "sg-btn sg-btn-ok";
    okBtn.textContent = "확인 · 시작하기";
    okBtn.addEventListener("click", close);
    foot.appendChild(hideBtn);
    foot.appendChild(okBtn);

    box.appendChild(head);
    box.appendChild(body);
    box.appendChild(foot);
    backdrop.appendChild(box);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) close();
    });
    document.body.appendChild(backdrop);
  }

  function onKey(e) {
    if (e.key === "Escape" || e.keyCode === 27) close();
  }

  function open() {
    buildModal();
    lastFocus = document.activeElement;
    backdrop.style.display = "flex";
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    try { videoEl.pause(); } catch (e) {}
    try { videoEl.currentTime = 0; } catch (e) {}
    videoEl.muted = true;
    var p = videoEl.play();
    if (p && typeof p.catch === "function") p.catch(function () {});
  }

  function close() {
    if (!backdrop || backdrop.style.display === "none") return;
    try { videoEl.pause(); } catch (e) {}
    backdrop.style.display = "none";
    document.documentElement.style.overflow = "";
    document.removeEventListener("keydown", onKey);
    if (lastFocus && typeof lastFocus.focus === "function") {
      try { lastFocus.blur(); } catch (e) {}
    }
    lastFocus = null;
  }

  function addHeaderButton() {
    var host = document.querySelector(".hdr-text") || document.querySelector(".hero-left") || document.querySelector("header");
    if (!host) return;
    if (host.querySelector(".sg-open-btn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sg-open-btn";
    btn.textContent = BTN_TEXT;
    btn.setAttribute("aria-label", "15초 사용 가이드 영상 다시 보기");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      open();
    });
    host.appendChild(btn);
  }

  function init() {
    injectCss();
    addHeaderButton();

    var visits = parseInt(store.get(VISIT_KEY) || "0", 10);
    if (!isFinite(visits) || visits < 0) visits = 0;
    visits += 1;
    store.set(VISIT_KEY, String(visits));

    if (store.get(HIDE_KEY) === "1") return;
    if (visits <= MAX_AUTO_VISITS) {
      window.setTimeout(open, 250);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
